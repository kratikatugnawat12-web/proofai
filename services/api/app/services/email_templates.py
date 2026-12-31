from __future__ import annotations

import html
from datetime import UTC, datetime


def _esc(val: str | None) -> str:
    return html.escape(str(val or ""), quote=True)


def _wrap_html_layout(
    *,
    preheader: str,
    badge_label: str,
    badge_color: str,
    heading: str,
    body_html: str,
    footer_note: str,
) -> str:
    year = datetime.now(UTC).year
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light only" />
  <title>{_esc(heading)} — PROOFAI</title>
</head>
<body style="margin:0;padding:0;background-color:#F1F5F9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0F172A;-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">{_esc(preheader)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F1F5F9;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;width:100%;background-color:#FFFFFF;border-radius:12px;overflow:hidden;border:1px solid #E2E8F0;box-shadow:0 4px 20px rgba(15,23,42,0.06);">
          <!-- Header -->
          <tr>
            <td style="background-color:#080B10;padding:28px 32px;border-bottom:3px solid #7C6BFF;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td style="vertical-align:middle;">
                    <span style="display:inline-block;font-family:'Courier New',Courier,monospace;font-size:20px;font-weight:800;letter-spacing:0.14em;color:#FFFFFF;">PROOF<span style="color:#7C6BFF;">AI</span></span>
                    <div style="margin-top:4px;font-family:'Courier New',Courier,monospace;font-size:10px;letter-spacing:0.18em;text-transform:uppercase;color:#94A3B8;">TRUST WHAT YOU CAN VERIFY</div>
                  </td>
                  <td align="right" style="vertical-align:middle;">
                    <span style="display:inline-block;padding:5px 10px;border-radius:4px;background-color:{badge_color};color:#FFFFFF;font-family:'Courier New',Courier,monospace;font-size:10px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;">{_esc(badge_label)}</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- Main Body -->
          <tr>
            <td style="padding:32px;">
              <h1 style="margin:0 0 16px 0;font-size:22px;line-height:1.3;font-weight:700;color:#0F172A;">{_esc(heading)}</h1>
              {body_html}
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background-color:#F8FAFC;padding:20px 32px;border-top:1px solid #E2E8F0;">
              <p style="margin:0 0 6px 0;font-size:12px;line-height:1.5;color:#475569;">{_esc(footer_note)}</p>
              <p style="margin:0;font-family:'Courier New',Courier,monospace;font-size:11px;color:#94A3B8;">
                PROOFAI Digital Content Authenticity &amp; Forensic Intelligence &bull; &copy; {year}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>"""


def render_verification_email(
    *,
    full_name: str,
    organization_name: str,
    verify_url: str,
    token: str,
    expires_hours: int = 24,
) -> tuple[str, str, str]:
    """Return (subject, plain_text, html_body) for Welcome & Email Verification."""
    subject = "Verify your PROOFAI email address"
    plain = (
        f"Welcome to PROOFAI, {full_name}.\n\n"
        f"Your forensic intelligence workspace ({organization_name}) has been provisioned.\n"
        f"Please verify your email address within {expires_hours} hours by opening the link below:\n\n"
        f"{verify_url}\n\n"
        f"Verification token (manual entry fallback): {token}\n\n"
        "If you did not create a PROOFAI account, you can safely ignore this message.\n\n"
        "— PROOFAI Forensics\n"
        "Trust What You Can Verify."
    )
    body_html = f"""
      <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">
        Hello <strong>{_esc(full_name)}</strong>,
      </p>
      <p style="margin:0 0 20px 0;font-size:15px;line-height:1.6;color:#334155;">
        Welcome to <strong>PROOFAI</strong>. Your isolated forensic workspace <strong>{_esc(organization_name)}</strong>
        is ready. Confirm your email address to activate full security alerts, PDF report delivery, and account recovery.
      </p>
      <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:24px 0;">
        <tr>
          <td style="border-radius:6px;background-color:#7C6BFF;">
            <a href="{_esc(verify_url)}" target="_blank" style="display:inline-block;padding:13px 26px;font-size:14px;font-weight:600;color:#FFFFFF;text-decoration:none;border-radius:6px;">
              Verify Email Address &rarr;
            </a>
          </td>
        </tr>
      </table>
      <p style="margin:0 0 12px 0;font-size:13px;line-height:1.6;color:#64748B;">
        This verification link expires in <strong>{expires_hours} hours</strong>. If the button does not open, paste this URL into your browser:
      </p>
      <div style="padding:12px 14px;background-color:#F8FAFC;border:1px solid #E2E8F0;border-radius:6px;font-family:'Courier New',Courier,monospace;font-size:11px;color:#334155;word-break:break-all;">
        {_esc(verify_url)}
      </div>
      <div style="margin-top:14px;padding:10px 14px;background-color:#0F172A;border-radius:6px;font-family:'Courier New',Courier,monospace;font-size:11px;color:#E2E8F0;word-break:break-all;">
        <span style="color:#94A3B8;display:block;margin-bottom:3px;font-size:10px;text-transform:uppercase;letter-spacing:0.1em;">Manual Verification Token</span>
        {_esc(token)}
      </div>
    """
    html_body = _wrap_html_layout(
        preheader=f"Verify your email to secure your {organization_name} PROOFAI workspace.",
        badge_label="ACCOUNT VERIFICATION",
        badge_color="#7C6BFF",
        heading="Verify your email address",
        body_html=body_html,
        footer_note="If you did not register for PROOFAI, no action is required and your email will remain unverified.",
    )
    return subject, plain, html_body


def render_password_reset_email(
    *,
    full_name: str,
    reset_url: str,
    token: str,
    expires_hours: int = 2,
    ip_address: str | None = None,
) -> tuple[str, str, str]:
    """Return (subject, plain_text, html_body) for Password Reset."""
    subject = "PROOFAI Password Reset Request"
    ip_line = f"Request origin IP: {ip_address}\n" if ip_address else ""
    plain = (
        f"Hello {full_name},\n\n"
        "We received a request to reset the password for your PROOFAI account.\n"
        f"{ip_line}"
        f"Use the secure link below within {expires_hours} hours to set a new password:\n\n"
        f"{reset_url}\n\n"
        f"Reset token (manual entry fallback): {token}\n\n"
        "Resetting your password will automatically revoke all existing active sessions for your security.\n"
        "If you did not request a password reset, you can safely ignore this email.\n\n"
        "— PROOFAI Security"
    )
    ip_badge = (
        f'<p style="margin:0 0 16px 0;font-family:\'Courier New\',Courier,monospace;font-size:11px;color:#64748B;">Request IP: {_esc(ip_address)}</p>'
        if ip_address
        else ""
    )
    body_html = f"""
      <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">
        Hello <strong>{_esc(full_name)}</strong>,
      </p>
      <p style="margin:0 0 18px 0;font-size:15px;line-height:1.6;color:#334155;">
        We received a request to reset the password for your PROOFAI analyst account.
        Click the button below to choose a new password. All existing sessions will be revoked once the reset completes.
      </p>
      {ip_badge}
      <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:24px 0;">
        <tr>
          <td style="border-radius:6px;background-color:#142DFF;">
            <a href="{_esc(reset_url)}" target="_blank" style="display:inline-block;padding:13px 26px;font-size:14px;font-weight:600;color:#FFFFFF;text-decoration:none;border-radius:6px;">
              Reset Password &rarr;
            </a>
          </td>
        </tr>
      </table>
      <p style="margin:0 0 12px 0;font-size:13px;line-height:1.6;color:#64748B;">
        This link is single-use and expires in <strong>{expires_hours} hours</strong>:
      </p>
      <div style="padding:12px 14px;background-color:#F8FAFC;border:1px solid #E2E8F0;border-radius:6px;font-family:'Courier New',Courier,monospace;font-size:11px;color:#334155;word-break:break-all;">
        {_esc(reset_url)}
      </div>
      <div style="margin-top:14px;padding:10px 14px;background-color:#0F172A;border-radius:6px;font-family:'Courier New',Courier,monospace;font-size:11px;color:#E2E8F0;word-break:break-all;">
        <span style="color:#94A3B8;display:block;margin-bottom:3px;font-size:10px;text-transform:uppercase;letter-spacing:0.1em;">Manual Reset Token</span>
        {_esc(token)}
      </div>
    """
    html_body = _wrap_html_layout(
        preheader=f"Reset your PROOFAI password (expires in {expires_hours} hours).",
        badge_label="SECURITY ALERT",
        badge_color="#DC2626",
        heading="Reset your PROOFAI password",
        body_html=body_html,
        footer_note="If you did not request a password reset, your password has not changed and you may safely ignore this email.",
    )
    return subject, plain, html_body


def render_investigation_report_email(
    *,
    sender_name: str,
    organization_name: str,
    reference_code: str,
    title: str,
    modality: str,
    overall_label: str,
    assessment_tone: str,
    confidence_band: str,
    filename: str | None,
    file_sha256: str | None,
    provenance_status: str,
    summary_note: str,
    key_findings: list[str],
    report_sha256: str,
    investigation_url: str,
    analyst_note: str | None = None,
) -> tuple[str, str, str]:
    """Return (subject, plain_text, html_body) for Forensic Investigation Report PDF Delivery."""
    subject = f"[PROOFAI Forensic Report] {reference_code} — {title}"
    tone_colors = {
        "verified": "#059669",
        "amber": "#D97706",
        "alert": "#DC2626",
        "neutral": "#475569",
    }
    badge_bg = tone_colors.get(assessment_tone, "#475569")

    findings_plain = "\n".join(f"  - {item}" for item in key_findings[:6]) or "  - Full forensic telemetry attached in PDF dossier."
    note_plain = f"\nAnalyst Note:\n{analyst_note}\n" if analyst_note else ""
    plain = (
        f"PROOFAI Forensic Investigation Dossier\n"
        f"Shared by: {sender_name} ({organization_name})\n"
        f"Reference: {reference_code}\n"
        f"Title: {title}\n"
        f"Modality: {modality.upper()}\n"
        f"Overall Assessment: {overall_label} (Confidence: {confidence_band.upper()})\n"
        f"Provenance (C2PA): {provenance_status}\n"
        f"Artifact Filename: {filename or 'Direct Text Input'}\n"
        f"Artifact SHA-256: {file_sha256 or 'N/A'}\n"
        f"Attached PDF SHA-256: {report_sha256}\n"
        f"{note_plain}\n"
        f"Executive Summary:\n{summary_note}\n\n"
        f"Key Evidence Findings:\n{findings_plain}\n\n"
        f"Open in PROOFAI Workbench: {investigation_url}\n\n"
        "Note: Forensic indicators and confidence bands must be reviewed alongside full provenance and contextual evidence.\n"
        "— PROOFAI Forensics"
    )

    analyst_note_html = ""
    if analyst_note:
        analyst_note_html = f"""
        <div style="margin:0 0 20px 0;padding:14px 16px;background-color:#EEF2FF;border-left:4px solid #7C6BFF;border-radius:0 6px 6px 0;">
          <div style="font-family:'Courier New',Courier,monospace;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.12em;color:#4F46E5;margin-bottom:6px;">
            Note from {_esc(sender_name)}
          </div>
          <div style="font-size:14px;line-height:1.55;color:#1E293B;white-space:pre-line;">{_esc(analyst_note)}</div>
        </div>
        """

    findings_li = "".join(
        f'<li style="margin:0 0 8px 0;font-size:13px;line-height:1.55;color:#334155;">{_esc(item)}</li>'
        for item in key_findings[:6]
    ) or '<li style="margin:0;font-size:13px;color:#475569;">See attached SHA-256 hashed PDF report for complete forensic observations.</li>'

    body_html = f"""
      <p style="margin:0 0 18px 0;font-size:14px;line-height:1.6;color:#475569;">
        <strong>{_esc(sender_name)}</strong> from <strong>{_esc(organization_name)}</strong> shared a verified PROOFAI forensic dossier with you.
        The SHA-256 hashed PDF report is attached directly to this email.
      </p>
      {analyst_note_html}
      <!-- Evidence Summary Card -->
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 22px 0;border:1px solid #E2E8F0;border-radius:8px;overflow:hidden;">
        <tr>
          <td colspan="2" style="background-color:#0F172A;padding:14px 18px;">
            <span style="font-family:'Courier New',Courier,monospace;font-size:12px;font-weight:700;color:#A5B4FC;">{_esc(reference_code)}</span>
            <span style="float:right;display:inline-block;padding:3px 9px;border-radius:4px;background-color:{badge_bg};color:#FFFFFF;font-family:'Courier New',Courier,monospace;font-size:10px;font-weight:700;text-transform:uppercase;">{_esc(overall_label)}</span>
          </td>
        </tr>
        <tr>
          <td style="padding:10px 18px;border-bottom:1px solid #E2E8F0;font-size:12px;color:#64748B;width:36%;">Investigation</td>
          <td style="padding:10px 18px;border-bottom:1px solid #E2E8F0;font-size:13px;font-weight:600;color:#0F172A;">{_esc(title)}</td>
        </tr>
        <tr>
          <td style="padding:10px 18px;border-bottom:1px solid #E2E8F0;font-size:12px;color:#64748B;">Modality &amp; Confidence</td>
          <td style="padding:10px 18px;border-bottom:1px solid #E2E8F0;font-family:'Courier New',Courier,monospace;font-size:12px;color:#0F172A;text-transform:uppercase;">{_esc(modality)} &bull; {_esc(confidence_band)} confidence</td>
        </tr>
        <tr>
          <td style="padding:10px 18px;border-bottom:1px solid #E2E8F0;font-size:12px;color:#64748B;">C2PA Provenance</td>
          <td style="padding:10px 18px;border-bottom:1px solid #E2E8F0;font-family:'Courier New',Courier,monospace;font-size:12px;color:#0F172A;">{_esc(provenance_status)}</td>
        </tr>
        <tr>
          <td style="padding:10px 18px;border-bottom:1px solid #E2E8F0;font-size:12px;color:#64748B;">Inspected Asset</td>
          <td style="padding:10px 18px;border-bottom:1px solid #E2E8F0;font-family:'Courier New',Courier,monospace;font-size:12px;color:#0F172A;word-break:break-all;">{_esc(filename or "Direct Text Input")}</td>
        </tr>
        <tr>
          <td style="padding:10px 18px;font-size:12px;color:#64748B;">PDF Report SHA-256</td>
          <td style="padding:10px 18px;font-family:'Courier New',Courier,monospace;font-size:11px;color:#334155;word-break:break-all;">{_esc(report_sha256)}</td>
        </tr>
      </table>

      <div style="margin:0 0 18px 0;">
        <div style="font-family:'Courier New',Courier,monospace;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.12em;color:#475569;margin-bottom:8px;">
          Evidence-Based Assessment
        </div>
        <p style="margin:0;font-size:14px;line-height:1.6;color:#1E293B;">{_esc(summary_note)}</p>
      </div>

      <div style="margin:0 0 24px 0;">
        <div style="font-family:'Courier New',Courier,monospace;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.12em;color:#475569;margin-bottom:8px;">
          Key Telemetry Findings
        </div>
        <ul style="margin:0;padding-left:20px;">
          {findings_li}
        </ul>
      </div>

      <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:20px 0 8px 0;">
        <tr>
          <td style="border-radius:6px;background-color:#7C6BFF;">
            <a href="{_esc(investigation_url)}" target="_blank" style="display:inline-block;padding:12px 24px;font-size:13px;font-weight:600;color:#FFFFFF;text-decoration:none;border-radius:6px;">
              Open Full Investigation Workbench &rarr;
            </a>
          </td>
        </tr>
      </table>
    """
    html_body = _wrap_html_layout(
        preheader=f"{reference_code}: {overall_label} — Forensic PDF dossier attached.",
        badge_label="FORENSIC DOSSIER",
        badge_color=badge_bg,
        heading=f"Forensic Report: {reference_code}",
        body_html=body_html,
        footer_note="Epistemic Notice: Missing provenance credentials never prove forgery, and synthetic indicators are never automatic proof of falsehood.",
    )
    return subject, plain, html_body


def render_test_email(
    *,
    full_name: str,
    organization_name: str,
    sender_address: str,
    provider_label: str,
    web_url: str,
) -> tuple[str, str, str]:
    """Return (subject, plain_text, html_body) for SMTP/Gmail Configuration Test."""
    subject = "PROOFAI Gmail Delivery Test — Connection Verified"
    ts = datetime.now(UTC).strftime("%Y-%m-%d %H:%M:%S UTC")
    plain = (
        f"Hello {full_name},\n\n"
        f"Your PROOFAI email delivery system for {organization_name} is active and verified.\n\n"
        f"Transport: {provider_label}\n"
        f"Sender: {sender_address}\n"
        f"Timestamp: {ts}\n\n"
        "PROOFAI is now ready to send professional HTML account verification emails, password resets, "
        "and SHA-256 hashed PDF forensic reports directly to Gmail and enterprise inboxes.\n\n"
        f"Dashboard: {web_url}/dashboard/settings\n\n"
        "— PROOFAI Forensics"
    )
    body_html = f"""
      <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">
        Hello <strong>{_esc(full_name)}</strong>,
      </p>
      <p style="margin:0 0 20px 0;font-size:15px;line-height:1.6;color:#334155;">
        This test confirms that <strong>PROOFAI</strong> can professionally deliver transactional emails and
        PDF forensic dossiers from your configured mail transport.
      </p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 22px 0;background-color:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;">
        <tr>
          <td style="padding:10px 16px;border-bottom:1px solid #E2E8F0;font-size:12px;color:#64748B;">Organization</td>
          <td style="padding:10px 16px;border-bottom:1px solid #E2E8F0;font-size:13px;font-weight:600;color:#0F172A;">{_esc(organization_name)}</td>
        </tr>
        <tr>
          <td style="padding:10px 16px;border-bottom:1px solid #E2E8F0;font-size:12px;color:#64748B;">Transport Provider</td>
          <td style="padding:10px 16px;border-bottom:1px solid #E2E8F0;font-family:'Courier New',Courier,monospace;font-size:12px;color:#059669;font-weight:700;">{_esc(provider_label)}</td>
        </tr>
        <tr>
          <td style="padding:10px 16px;border-bottom:1px solid #E2E8F0;font-size:12px;color:#64748B;">Sender Address</td>
          <td style="padding:10px 16px;border-bottom:1px solid #E2E8F0;font-family:'Courier New',Courier,monospace;font-size:12px;color:#0F172A;">{_esc(sender_address)}</td>
        </tr>
        <tr>
          <td style="padding:10px 16px;font-size:12px;color:#64748B;">Verified At</td>
          <td style="padding:10px 16px;font-family:'Courier New',Courier,monospace;font-size:12px;color:#334155;">{_esc(ts)}</td>
        </tr>
      </table>
      <table role="presentation" cellspacing="0" cellpadding="0" border="0">
        <tr>
          <td style="border-radius:6px;background-color:#059669;">
            <a href="{_esc(web_url)}/dashboard" target="_blank" style="display:inline-block;padding:12px 24px;font-size:13px;font-weight:600;color:#FFFFFF;text-decoration:none;border-radius:6px;">
              Return to PROOFAI Dashboard &rarr;
            </a>
          </td>
        </tr>
      </table>
    """
    html_body = _wrap_html_layout(
        preheader="Your PROOFAI Gmail SMTP delivery connection is live and verified.",
        badge_label="DELIVERY VERIFIED",
        badge_color="#059669",
        heading="Gmail email delivery is active",
        body_html=body_html,
        footer_note="Sent via PROOFAI Settings -> Email Delivery Test.",
    )
    return subject, plain, html_body
