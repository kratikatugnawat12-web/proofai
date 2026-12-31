from __future__ import annotations

import asyncio
import base64
import logging
import smtplib
import ssl
from dataclasses import dataclass
from email.message import EmailMessage
from email.utils import formataddr, formatdate, make_msgid
from typing import Any

import httpx

from app.config import get_settings

logger = logging.getLogger("proofai.email")


@dataclass(slots=True)
class EmailAttachment:
    filename: str
    content: bytes
    mime_type: str = "application/pdf"


@dataclass(slots=True)
class EmailDeliveryResult:
    delivered: bool
    provider: str
    status: str  # sent | unconfigured | failed | test_skipped
    recipient: str
    detail: str | None = None
    message_id: str | None = None


def _normalized_smtp_password(raw: str) -> str:
    """Google App Passwords are often copied with spaces ('abcd efgh ijkl mnop'); strip whitespace safely."""
    return "".join(raw.split())


def get_email_configuration_status() -> dict[str, Any]:
    """Return safe, non-secret status of the transactional email transport."""
    settings = get_settings()
    smtp_user = settings.smtp_username.strip()
    smtp_pass = _normalized_smtp_password(settings.smtp_password)
    from_addr = (settings.email_from_address or smtp_user).strip()
    resend_key = settings.resend_api_key.strip()

    smtp_configured = bool(smtp_user and smtp_pass and settings.smtp_host.strip())
    resend_configured = bool(resend_key and from_addr)

    if smtp_configured:
        is_gmail = "gmail" in settings.smtp_host.lower() or smtp_user.lower().endswith("@gmail.com")
        provider = "gmail_smtp" if is_gmail else "custom_smtp"
        provider_label = "Gmail SMTP (TLS)" if is_gmail else f"SMTP ({settings.smtp_host})"
    elif resend_configured:
        provider = "resend_api"
        provider_label = "Resend HTTPS API"
    else:
        provider = "unconfigured"
        provider_label = "Not Configured"

    return {
        "configured": smtp_configured or resend_configured,
        "provider": provider,
        "provider_label": provider_label,
        "smtp_host": settings.smtp_host,
        "smtp_port": settings.smtp_port,
        "from_name": settings.email_from_name,
        "from_address": from_addr or None,
        "reply_to": settings.email_reply_to.strip() or None,
        "setup_hint": (
            "Set SMTP_USERNAME (your Gmail address) and SMTP_PASSWORD (16-character Google App Password) "
            "in environment variables to enable live Gmail delivery."
            if not (smtp_configured or resend_configured)
            else None
        ),
    }


def _build_mime_message(
    *,
    to_email: str,
    subject: str,
    plain_body: str,
    html_body: str,
    from_name: str,
    from_address: str,
    reply_to: str | None = None,
    attachments: list[EmailAttachment] | None = None,
) -> tuple[EmailMessage, str]:
    msg = EmailMessage()
    domain = from_address.split("@")[-1] if "@" in from_address else "proofai.local"
    msg_id = make_msgid(domain=domain)
    msg["Message-ID"] = msg_id
    msg["Date"] = formatdate(localtime=False)
    msg["From"] = formataddr((from_name, from_address))
    msg["To"] = to_email.strip()
    if reply_to:
        msg["Reply-To"] = reply_to.strip()
    msg["Subject"] = subject
    msg["X-Mailer"] = "PROOFAI-Forensics/1.1"
    msg["Auto-Submitted"] = "auto-generated"

    msg.set_content(plain_body, subtype="plain", charset="utf-8")
    msg.add_alternative(html_body, subtype="html", charset="utf-8")

    for att in attachments or []:
        maintype, _, subtype = att.mime_type.partition("/")
        msg.add_attachment(
            att.content,
            maintype=maintype or "application",
            subtype=subtype or "octet-stream",
            filename=att.filename,
        )
    return msg, msg_id


def _send_via_smtp_sync(
    *,
    host: str,
    port: int,
    use_tls: bool,
    use_ssl: bool,
    username: str,
    password: str,
    msg: EmailMessage,
) -> None:
    context = ssl.create_default_context()
    if use_ssl or port == 465:
        with smtplib.SMTP_SSL(host, port, timeout=15, context=context) as server:
            server.login(username, password)
            server.send_message(msg)
        return

    try:
        with smtplib.SMTP(host, port, timeout=15) as server:
            server.ehlo()
            if use_tls:
                server.starttls(context=context)
                server.ehlo()
            server.login(username, password)
            server.send_message(msg)
    except (OSError, smtplib.SMTPConnectError, TimeoutError):
        # Automatic fallback to implicit SSL on port 465 for Gmail if port 587 is blocked
        if host.lower() == "smtp.gmail.com" and port == 587:
            with smtplib.SMTP_SSL(host, 465, timeout=15, context=context) as server:
                server.login(username, password)
                server.send_message(msg)
        else:
            raise


async def _send_via_resend(
    *,
    api_key: str,
    from_name: str,
    from_address: str,
    reply_to: str | None,
    to_email: str,
    subject: str,
    plain_body: str,
    html_body: str,
    attachments: list[EmailAttachment] | None = None,
) -> str | None:
    payload: dict[str, Any] = {
        "from": f"{from_name} <{from_address}>",
        "to": [to_email.strip()],
        "subject": subject,
        "text": plain_body,
        "html": html_body,
    }
    if reply_to:
        payload["reply_to"] = reply_to.strip()
    if attachments:
        payload["attachments"] = [
            {
                "filename": att.filename,
                "content": base64.b64encode(att.content).decode("ascii"),
            }
            for att in attachments
        ]
    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.post(
            "https://api.resend.com/emails",
            headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
            json=payload,
        )
        if resp.status_code >= 400:
            raise RuntimeError(f"Resend API error ({resp.status_code}): {resp.text[:240]}")
        data = resp.json()
        return str(data.get("id") or "")


async def send_email(
    *,
    to_email: str,
    subject: str,
    plain_body: str,
    html_body: str,
    attachments: list[EmailAttachment] | None = None,
) -> EmailDeliveryResult:
    """Deliver a professional multipart HTML + plain-text email via Gmail SMTP (or Resend fallback).

    Never fabricates delivery when credentials are absent and never raises uncaught errors on auth flows.
    """
    settings = get_settings()
    recipient = to_email.strip()
    status_info = get_email_configuration_status()

    if not status_info["configured"]:
        logger.info("Email delivery skipped (SMTP/Resend unconfigured) for recipient=%s subject=%s", recipient, subject)
        return EmailDeliveryResult(
            delivered=False,
            provider="unconfigured",
            status="unconfigured",
            recipient=recipient,
            detail="Email transport not configured. Set SMTP_USERNAME and SMTP_PASSWORD (Google App Password) to send emails.",
        )

    from_address = str(status_info["from_address"] or settings.smtp_username).strip()
    from_name = settings.email_from_name.strip() or "PROOFAI Forensics"
    reply_to = settings.email_reply_to.strip() or None

    # Build MIME message up front so structure/attachments are always validated
    msg, msg_id = _build_mime_message(
        to_email=recipient,
        subject=subject,
        plain_body=plain_body,
        html_body=html_body,
        from_name=from_name,
        from_address=from_address,
        reply_to=reply_to,
        attachments=attachments,
    )

    if settings.app_env == "test" and not settings.smtp_username.startswith("mock-live@"):
        return EmailDeliveryResult(
            delivered=False,
            provider=status_info["provider"],
            status="test_skipped",
            recipient=recipient,
            detail="Skipped outbound SMTP socket in test environment.",
            message_id=msg_id,
        )

    # Path A: Gmail / Custom SMTP
    if status_info["provider"] in ("gmail_smtp", "custom_smtp"):
        try:
            await asyncio.to_thread(
                _send_via_smtp_sync,
                host=settings.smtp_host.strip(),
                port=int(settings.smtp_port),
                use_tls=bool(settings.smtp_use_tls),
                use_ssl=bool(settings.smtp_use_ssl),
                username=settings.smtp_username.strip(),
                password=_normalized_smtp_password(settings.smtp_password),
                msg=msg,
            )
            logger.info("Email delivered via %s to=%s subject=%s msg_id=%s", status_info["provider"], recipient, subject, msg_id)
            return EmailDeliveryResult(
                delivered=True,
                provider=status_info["provider"],
                status="sent",
                recipient=recipient,
                detail=f"Delivered via {status_info['provider_label']}.",
                message_id=msg_id,
            )
        except smtplib.SMTPAuthenticationError as exc:
            logger.warning("SMTP authentication failed: %s", exc)
            return EmailDeliveryResult(
                delivered=False,
                provider=status_info["provider"],
                status="failed",
                recipient=recipient,
                detail=(
                    "Gmail SMTP authentication failed. Verify SMTP_USERNAME is your full Gmail address and "
                    "SMTP_PASSWORD is a 16-character Google App Password (with 2-Step Verification enabled)."
                ),
            )
        except Exception as exc:
            logger.warning("SMTP delivery failed to=%s: %s", recipient, exc)
            # Fall through to Resend if also configured
            if not settings.resend_api_key.strip():
                return EmailDeliveryResult(
                    delivered=False,
                    provider=status_info["provider"],
                    status="failed",
                    recipient=recipient,
                    detail=f"SMTP delivery failed: {type(exc).__name__}: {str(exc)[:180]}",
                )

    # Path B: Resend HTTPS API fallback
    if settings.resend_api_key.strip():
        try:
            resend_id = await _send_via_resend(
                api_key=settings.resend_api_key.strip(),
                from_name=from_name,
                from_address=from_address,
                reply_to=reply_to,
                to_email=recipient,
                subject=subject,
                plain_body=plain_body,
                html_body=html_body,
                attachments=attachments,
            )
            logger.info("Email delivered via resend_api to=%s subject=%s id=%s", recipient, subject, resend_id)
            return EmailDeliveryResult(
                delivered=True,
                provider="resend_api",
                status="sent",
                recipient=recipient,
                detail="Delivered via Resend HTTPS API.",
                message_id=resend_id or msg_id,
            )
        except Exception as exc:
            logger.warning("Resend API delivery failed to=%s: %s", recipient, exc)
            return EmailDeliveryResult(
                delivered=False,
                provider="resend_api",
                status="failed",
                recipient=recipient,
                detail=f"Resend delivery failed: {str(exc)[:180]}",
            )

    return EmailDeliveryResult(
        delivered=False,
        provider="unconfigured",
        status="unconfigured",
        recipient=recipient,
        detail="No active email provider succeeded.",
    )
