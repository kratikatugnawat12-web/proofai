from __future__ import annotations

import hashlib
import re
import secrets
import uuid
from datetime import UTC, datetime, timedelta
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.core.plans import get_plan_config
from app.database import get_db
from app.models import (
    AuthToken,
    Organization,
    OrganizationMembership,
    RefreshSession,
    Subscription,
    User,
    UserProfile,
    Workspace,
)
from app.security.deps import (
    ACCESS_COOKIE_NAME,
    REFRESH_COOKIE_NAME,
    AuthContext,
    get_auth_context,
    record_audit_log,
)
from app.security.passwords import hash_password, verify_password
from app.security.tokens import (
    create_access_token,
    generate_refresh_token,
    hash_refresh_token,
)
from app.services.email import get_email_configuration_status, send_email
from app.services.email_templates import (
    render_password_reset_email,
    render_test_email,
    render_verification_email,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


def _utcnow() -> datetime:
    return datetime.now(UTC)


def _slugify(value: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-") or "org"
    return f"{base[:48]}-{secrets.token_hex(3)}"


def _set_auth_cookies(response: Response, access_token: str, refresh_token: str) -> None:
    settings = get_settings()
    cookie_kwargs: dict[str, Any] = {
        "httponly": True,
        "secure": settings.cookie_secure,
        "samesite": settings.cookie_samesite,
        "path": "/",
    }
    if settings.cookie_domain:
        cookie_kwargs["domain"] = settings.cookie_domain

    response.set_cookie(
        key=ACCESS_COOKIE_NAME,
        value=access_token,
        max_age=settings.access_token_ttl_minutes * 60,
        **cookie_kwargs,
    )
    response.set_cookie(
        key=REFRESH_COOKIE_NAME,
        value=refresh_token,
        max_age=settings.refresh_token_ttl_days * 86400,
        **cookie_kwargs,
    )


def _clear_auth_cookies(response: Response) -> None:
    settings = get_settings()
    domain = settings.cookie_domain or None
    response.delete_cookie(ACCESS_COOKIE_NAME, path="/", domain=domain)
    response.delete_cookie(REFRESH_COOKIE_NAME, path="/", domain=domain)


def _issue_auth_token(user_id: uuid.UUID, purpose: str, ttl_hours: int) -> tuple[str, AuthToken]:
    raw = secrets.token_urlsafe(32)
    hashed = hashlib.sha256(raw.encode("utf-8")).hexdigest()
    record = AuthToken(
        user_id=user_id,
        purpose=purpose,
        token_hash=hashed,
        expires_at=_utcnow() + timedelta(hours=ttl_hours),
    )
    return raw, record


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=10, max_length=128)
    full_name: str = Field(min_length=2, max_length=200)
    organization_name: str | None = Field(default=None, max_length=200)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str = Field(min_length=16, max_length=256)
    new_password: str = Field(min_length=10, max_length=128)


class VerifyEmailRequest(BaseModel):
    token: str = Field(min_length=16, max_length=256)


class UpdateProfileRequest(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=200)
    job_title: str | None = Field(default=None, max_length=160)
    department: str | None = Field(default=None, max_length=160)
    timezone: str | None = Field(default=None, max_length=64)
    default_retention_days: int | None = Field(default=None, ge=7, le=730)
    email_notifications_enabled: bool | None = None


class ChangePasswordRequest(BaseModel):
    current_password: str = Field(min_length=1, max_length=128)
    new_password: str = Field(min_length=10, max_length=128)


class TestEmailRequest(BaseModel):
    recipient_email: EmailStr | None = None


async def _serialize_me(db: AsyncSession, ctx: AuthContext) -> dict[str, Any]:
    prof_stmt = select(UserProfile).where(UserProfile.user_id == ctx.user.id)
    profile = (await db.execute(prof_stmt)).scalar_one_or_none()
    sub_stmt = select(Subscription).where(Subscription.organization_id == ctx.organization.id)
    sub = (await db.execute(sub_stmt)).scalar_one_or_none()

    return {
        "user": {
            "id": str(ctx.user.id),
            "email": ctx.user.email,
            "full_name": ctx.user.full_name,
            "email_verified": ctx.user.email_verified,
            "mfa_enabled": ctx.user.mfa_enabled,
            "last_login_at": ctx.user.last_login_at.isoformat() if ctx.user.last_login_at else None,
            "created_at": ctx.user.created_at.isoformat(),
        },
        "profile": {
            "job_title": profile.job_title if profile else None,
            "department": profile.department if profile else None,
            "timezone": profile.timezone if profile else "UTC",
            "default_retention_days": profile.default_retention_days if profile else ctx.organization.retention_days,
            "email_notifications_enabled": profile.email_notifications_enabled if profile else True,
        },
        "organization": {
            "id": str(ctx.organization.id),
            "name": ctx.organization.name,
            "slug": ctx.organization.slug,
            "plan_tier": ctx.organization.plan_tier,
            "retention_days": ctx.organization.retention_days,
            "role": ctx.role,
        },
        "workspace": {
            "id": str(ctx.workspace.id),
            "name": ctx.workspace.name,
            "slug": ctx.workspace.slug,
        },
        "subscription": {
            "plan_tier": sub.plan_tier if sub else ctx.organization.plan_tier,
            "status": sub.status if sub else "active",
            "monthly_investigation_limit": sub.monthly_investigation_limit if sub else 25,
            "max_upload_mb": sub.max_upload_mb if sub else 50,
        },
    }


@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register(
    payload: RegisterRequest,
    request: Request,
    response: Response,
    db: AsyncSession = Depends(get_db),
) -> dict[str, Any]:
    email_norm = payload.email.strip().lower()
    existing = (await db.execute(select(User).where(User.email == email_norm))).scalar_one_or_none()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    user = User(
        email=email_norm,
        password_hash=hash_password(payload.password),
        full_name=payload.full_name.strip(),
        is_active=True,
        email_verified=False,
        last_login_at=_utcnow(),
    )
    db.add(user)
    await db.flush()

    profile = UserProfile(user_id=user.id, timezone="UTC", default_retention_days=30)
    db.add(profile)

    org_name = (payload.organization_name or f"{user.full_name}'s Workspace").strip()
    free_plan = get_plan_config("FREE")
    org = Organization(
        name=org_name,
        slug=_slugify(org_name),
        plan_tier="FREE",
        retention_days=free_plan.retention_days,
    )
    db.add(org)
    await db.flush()

    membership = OrganizationMembership(organization_id=org.id, user_id=user.id, role="owner")
    workspace = Workspace(
        organization_id=org.id,
        name="Primary Investigations",
        slug="primary",
        description="Default digital authenticity investigation workspace",
        is_default=True,
    )
    subscription = Subscription(
        organization_id=org.id,
        plan_tier="FREE",
        status="active",
        provider="none",
        monthly_investigation_limit=free_plan.monthly_investigation_limit,
        max_upload_mb=free_plan.max_upload_mb,
    )
    db.add_all([membership, workspace, subscription])

    # Create email verification token
    verify_raw, verify_token = _issue_auth_token(user.id, "email_verification", ttl_hours=24)
    db.add(verify_token)

    # Issue access + refresh session
    access_token = create_access_token(
        user_id=user.id,
        organization_id=org.id,
        role=membership.role,
        email=user.email,
    )
    refresh_raw, refresh_hash = generate_refresh_token()
    settings = get_settings()
    session_row = RefreshSession(
        user_id=user.id,
        token_hash=refresh_hash,
        expires_at=_utcnow() + timedelta(days=settings.refresh_token_ttl_days),
        user_agent=(request.headers.get("user-agent") or "")[:500],
        ip_address=request.client.host if request.client else None,
    )
    db.add(session_row)

    await record_audit_log(
        db,
        action="auth.register",
        resource_type="user",
        resource_id=str(user.id),
        organization_id=org.id,
        actor_user_id=user.id,
        request=request,
    )
    await db.commit()
    _set_auth_cookies(response, access_token, refresh_raw)

    # Dispatch professional Welcome & Email Verification email via configured Gmail/SMTP transport
    verify_url = f"{settings.public_web_url}/auth/verify-email?token={verify_raw}"
    subj, plain_body, html_body = render_verification_email(
        full_name=user.full_name,
        organization_name=org.name,
        verify_url=verify_url,
        token=verify_raw,
        expires_hours=24,
    )
    delivery = await send_email(
        to_email=user.email,
        subject=subj,
        plain_body=plain_body,
        html_body=html_body,
    )

    ctx = AuthContext(user=user, organization=org, workspace=workspace, role=membership.role)
    me_data = await _serialize_me(db, ctx)
    out: dict[str, Any] = {
        **me_data,
        "access_token": access_token,
        "token_type": "bearer",
        "verification_email_sent": delivery.delivered,
        "email_delivery_status": delivery.status,
    }
    if not settings.is_production:
        out["dev_email_verification_token"] = verify_raw
    return out


@router.post("/login")
async def login(
    payload: LoginRequest,
    request: Request,
    response: Response,
    db: AsyncSession = Depends(get_db),
) -> dict[str, Any]:
    email_norm = payload.email.strip().lower()
    user = (await db.execute(select(User).where(User.email == email_norm))).scalar_one_or_none()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has been deactivated.",
        )

    membership = (
        await db.execute(
            select(OrganizationMembership)
            .where(OrganizationMembership.user_id == user.id)
            .order_by(OrganizationMembership.created_at.asc())
        )
    ).scalars().first()
    if not membership:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="No organization membership found.")

    org = await db.get(Organization, membership.organization_id)
    workspace = (
        await db.execute(
            select(Workspace)
            .where(Workspace.organization_id == membership.organization_id)
            .order_by(Workspace.is_default.desc())
        )
    ).scalars().first()
    if not org or not workspace:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Workspace integrity error.")

    user.last_login_at = _utcnow()
    access_token = create_access_token(
        user_id=user.id,
        organization_id=org.id,
        role=membership.role,
        email=user.email,
    )
    refresh_raw, refresh_hash = generate_refresh_token()
    settings = get_settings()
    db.add(
        RefreshSession(
            user_id=user.id,
            token_hash=refresh_hash,
            expires_at=_utcnow() + timedelta(days=settings.refresh_token_ttl_days),
            user_agent=(request.headers.get("user-agent") or "")[:500],
            ip_address=request.client.host if request.client else None,
        )
    )
    await record_audit_log(
        db,
        action="auth.login",
        resource_type="user",
        resource_id=str(user.id),
        organization_id=org.id,
        actor_user_id=user.id,
        request=request,
    )
    await db.commit()
    _set_auth_cookies(response, access_token, refresh_raw)

    ctx = AuthContext(user=user, organization=org, workspace=workspace, role=membership.role)
    me_data = await _serialize_me(db, ctx)
    return {**me_data, "access_token": access_token, "token_type": "bearer"}


@router.post("/refresh")
async def refresh_session(
    request: Request,
    response: Response,
    db: AsyncSession = Depends(get_db),
) -> dict[str, Any]:
    raw_refresh = request.cookies.get(REFRESH_COOKIE_NAME)
    if not raw_refresh:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh session missing.")

    hashed = hash_refresh_token(raw_refresh)
    sess = (
        await db.execute(select(RefreshSession).where(RefreshSession.token_hash == hashed))
    ).scalar_one_or_none()
    if not sess:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh session.")

    now = _utcnow()
    if sess.revoked_at is not None:
        # Replay detection: revoke entire token family
        family_rows = (
            await db.execute(select(RefreshSession).where(RefreshSession.family_id == sess.family_id))
        ).scalars().all()
        for row in family_rows:
            row.revoked_at = now
        await db.commit()
        _clear_auth_cookies(response)
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh token reuse detected; session family revoked.")

    exp = sess.expires_at if sess.expires_at.tzinfo else sess.expires_at.replace(tzinfo=UTC)
    if exp < now:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh session expired.")

    user = await db.get(User, sess.user_id)
    if not user or not user.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Account inactive.")

    membership = (
        await db.execute(
            select(OrganizationMembership)
            .where(OrganizationMembership.user_id == user.id)
            .order_by(OrganizationMembership.created_at.asc())
        )
    ).scalars().first()
    if not membership:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="No organization membership.")

    # Rotate refresh token
    sess.revoked_at = now
    new_refresh_raw, new_refresh_hash = generate_refresh_token()
    settings = get_settings()
    db.add(
        RefreshSession(
            user_id=user.id,
            token_hash=new_refresh_hash,
            family_id=sess.family_id,
            expires_at=now + timedelta(days=settings.refresh_token_ttl_days),
            user_agent=(request.headers.get("user-agent") or "")[:500],
            ip_address=request.client.host if request.client else None,
        )
    )
    access_token = create_access_token(
        user_id=user.id,
        organization_id=membership.organization_id,
        role=membership.role,
        email=user.email,
    )
    await db.commit()
    _set_auth_cookies(response, access_token, new_refresh_raw)
    return {"access_token": access_token, "token_type": "bearer"}


@router.post("/logout")
async def logout(
    request: Request,
    response: Response,
    db: AsyncSession = Depends(get_db),
) -> dict[str, str]:
    raw_refresh = request.cookies.get(REFRESH_COOKIE_NAME)
    if raw_refresh:
        hashed = hash_refresh_token(raw_refresh)
        sess = (
            await db.execute(select(RefreshSession).where(RefreshSession.token_hash == hashed))
        ).scalar_one_or_none()
        if sess and sess.revoked_at is None:
            sess.revoked_at = _utcnow()
            await db.commit()
    _clear_auth_cookies(response)
    return {"status": "logged_out"}


@router.get("/me")
async def get_me(
    ctx: AuthContext = Depends(get_auth_context),
    db: AsyncSession = Depends(get_db),
) -> dict[str, Any]:
    return await _serialize_me(db, ctx)


@router.patch("/profile")
async def update_profile(
    payload: UpdateProfileRequest,
    request: Request,
    ctx: AuthContext = Depends(get_auth_context),
    db: AsyncSession = Depends(get_db),
) -> dict[str, Any]:
    if payload.full_name is not None:
        ctx.user.full_name = payload.full_name.strip()

    profile = (
        await db.execute(select(UserProfile).where(UserProfile.user_id == ctx.user.id))
    ).scalar_one_or_none()
    if not profile:
        profile = UserProfile(user_id=ctx.user.id)
        db.add(profile)

    if payload.job_title is not None:
        profile.job_title = payload.job_title.strip() or None
    if payload.department is not None:
        profile.department = payload.department.strip() or None
    if payload.timezone is not None:
        profile.timezone = payload.timezone.strip()
    if payload.default_retention_days is not None:
        profile.default_retention_days = payload.default_retention_days
    if payload.email_notifications_enabled is not None:
        profile.email_notifications_enabled = payload.email_notifications_enabled

    await record_audit_log(
        db,
        action="user.profile_updated",
        resource_type="user",
        resource_id=str(ctx.user.id),
        organization_id=ctx.organization.id,
        actor_user_id=ctx.user.id,
        request=request,
    )
    await db.commit()
    return await _serialize_me(db, ctx)


@router.post("/change-password")
async def change_password(
    payload: ChangePasswordRequest,
    request: Request,
    ctx: AuthContext = Depends(get_auth_context),
    db: AsyncSession = Depends(get_db),
) -> dict[str, str]:
    if not verify_password(payload.current_password, ctx.user.password_hash):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Current password is incorrect.")
    ctx.user.password_hash = hash_password(payload.new_password)
    await record_audit_log(
        db,
        action="auth.password_changed",
        resource_type="user",
        resource_id=str(ctx.user.id),
        organization_id=ctx.organization.id,
        actor_user_id=ctx.user.id,
        request=request,
    )
    await db.commit()
    return {"status": "password_updated"}


@router.post("/forgot-password")
async def forgot_password(
    payload: ForgotPasswordRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
) -> dict[str, Any]:
    email_norm = payload.email.strip().lower()
    user = (await db.execute(select(User).where(User.email == email_norm))).scalar_one_or_none()
    dev_token = None
    settings = get_settings()
    if user and user.is_active:
        raw, token_row = _issue_auth_token(user.id, "password_reset", ttl_hours=2)
        db.add(token_row)
        await record_audit_log(
            db,
            action="auth.password_reset_requested",
            resource_type="user",
            resource_id=str(user.id),
            actor_user_id=user.id,
            request=request,
        )
        await db.commit()

        reset_url = f"{settings.public_web_url}/auth/reset-password?token={raw}"
        subj, plain_body, html_body = render_password_reset_email(
            full_name=user.full_name,
            reset_url=reset_url,
            token=raw,
            expires_hours=2,
            ip_address=request.client.host if request.client else None,
        )
        await send_email(
            to_email=user.email,
            subject=subj,
            plain_body=plain_body,
            html_body=html_body,
        )

        if not settings.is_production:
            dev_token = raw

    email_cfg = get_email_configuration_status()
    resp: dict[str, Any] = {
        "message": (
            "If an account exists for that email, password reset instructions have been sent to your inbox."
            if email_cfg["configured"]
            else "If an account exists for that email, a password reset link has been generated."
        ),
        "email_configured": email_cfg["configured"],
    }
    if dev_token:
        resp["dev_reset_token"] = dev_token
    return resp


@router.post("/reset-password")
async def reset_password(
    payload: ResetPasswordRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
) -> dict[str, str]:
    token_hash = hashlib.sha256(payload.token.encode("utf-8")).hexdigest()
    token_row = (
        await db.execute(
            select(AuthToken).where(
                AuthToken.token_hash == token_hash,
                AuthToken.purpose == "password_reset",
            )
        )
    ).scalar_one_or_none()
    now = _utcnow()
    if not token_row or token_row.consumed_at is not None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid or already used reset token.")
    exp = token_row.expires_at if token_row.expires_at.tzinfo else token_row.expires_at.replace(tzinfo=UTC)
    if exp < now:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Reset token has expired.")

    user = await db.get(User, token_row.user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

    user.password_hash = hash_password(payload.new_password)
    token_row.consumed_at = now
    # Revoke active refresh sessions after password reset
    sessions = (
        await db.execute(select(RefreshSession).where(RefreshSession.user_id == user.id, RefreshSession.revoked_at.is_(None)))
    ).scalars().all()
    for s in sessions:
        s.revoked_at = now

    await record_audit_log(
        db,
        action="auth.password_reset_completed",
        resource_type="user",
        resource_id=str(user.id),
        actor_user_id=user.id,
        request=request,
    )
    await db.commit()
    return {"status": "password_reset_complete"}


@router.post("/verify-email")
async def verify_email(
    payload: VerifyEmailRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
) -> dict[str, str]:
    token_hash = hashlib.sha256(payload.token.encode("utf-8")).hexdigest()
    token_row = (
        await db.execute(
            select(AuthToken).where(
                AuthToken.token_hash == token_hash,
                AuthToken.purpose == "email_verification",
            )
        )
    ).scalar_one_or_none()
    now = _utcnow()
    if not token_row or token_row.consumed_at is not None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid or already used verification token.")
    exp = token_row.expires_at if token_row.expires_at.tzinfo else token_row.expires_at.replace(tzinfo=UTC)
    if exp < now:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Verification token has expired.")

    user = await db.get(User, token_row.user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

    user.email_verified = True
    token_row.consumed_at = now
    await record_audit_log(
        db,
        action="auth.email_verified",
        resource_type="user",
        resource_id=str(user.id),
        actor_user_id=user.id,
        request=request,
    )
    await db.commit()
    return {"status": "email_verified"}


@router.post("/resend-verification")
async def resend_verification(
    request: Request,
    ctx: AuthContext = Depends(get_auth_context),
    db: AsyncSession = Depends(get_db),
) -> dict[str, Any]:
    if ctx.user.email_verified:
        return {"status": "already_verified", "delivered": False}
    raw, token_row = _issue_auth_token(ctx.user.id, "email_verification", ttl_hours=24)
    db.add(token_row)
    await db.commit()

    settings = get_settings()
    verify_url = f"{settings.public_web_url}/auth/verify-email?token={raw}"
    subj, plain_body, html_body = render_verification_email(
        full_name=ctx.user.full_name,
        organization_name=ctx.organization.name,
        verify_url=verify_url,
        token=raw,
        expires_hours=24,
    )
    delivery = await send_email(
        to_email=ctx.user.email,
        subject=subj,
        plain_body=plain_body,
        html_body=html_body,
    )
    await record_audit_log(
        db,
        action="email.verification_dispatched",
        resource_type="user",
        resource_id=str(ctx.user.id),
        organization_id=ctx.organization.id,
        actor_user_id=ctx.user.id,
        request=request,
        metadata={"delivered": delivery.delivered, "status": delivery.status, "provider": delivery.provider},
    )
    await db.commit()

    resp: dict[str, Any] = {
        "status": "verification_sent" if delivery.delivered else "verification_issued",
        "delivered": delivery.delivered,
        "delivery_status": delivery.status,
        "provider": delivery.provider,
        "detail": delivery.detail,
    }
    if not settings.is_production:
        resp["dev_email_verification_token"] = raw
    return resp


@router.get("/email/status")
async def email_transport_status(
    ctx: AuthContext = Depends(get_auth_context),
) -> dict[str, Any]:
    """Return safe, non-secret status of Gmail / SMTP transactional email delivery."""
    _ = ctx
    return get_email_configuration_status()


@router.post("/email/test")
async def send_test_delivery(
    payload: TestEmailRequest,
    request: Request,
    ctx: AuthContext = Depends(get_auth_context),
    db: AsyncSession = Depends(get_db),
) -> dict[str, Any]:
    """Send a real professional test email to verify Gmail SMTP credentials and inbox delivery."""
    settings = get_settings()
    cfg = get_email_configuration_status()
    recipient = str(payload.recipient_email or ctx.user.email).strip()

    subj, plain_body, html_body = render_test_email(
        full_name=ctx.user.full_name,
        organization_name=ctx.organization.name,
        sender_address=str(cfg.get("from_address") or "unconfigured"),
        provider_label=str(cfg.get("provider_label") or "Not Configured"),
        web_url=settings.public_web_url,
    )
    delivery = await send_email(
        to_email=recipient,
        subject=subj,
        plain_body=plain_body,
        html_body=html_body,
    )
    await record_audit_log(
        db,
        action="email.test_delivery",
        resource_type="user",
        resource_id=str(ctx.user.id),
        organization_id=ctx.organization.id,
        actor_user_id=ctx.user.id,
        request=request,
        metadata={
            "recipient": recipient,
            "delivered": delivery.delivered,
            "status": delivery.status,
            "provider": delivery.provider,
        },
    )
    await db.commit()
    return {
        "delivered": delivery.delivered,
        "provider": delivery.provider,
        "status": delivery.status,
        "recipient": delivery.recipient,
        "detail": delivery.detail,
        "message_id": delivery.message_id,
    }


@router.get("/sessions")
async def list_sessions(
    ctx: AuthContext = Depends(get_auth_context),
    db: AsyncSession = Depends(get_db),
) -> list[dict[str, Any]]:
    rows = (
        await db.execute(
            select(RefreshSession)
            .where(RefreshSession.user_id == ctx.user.id)
            .order_by(RefreshSession.created_at.desc())
            .limit(20)
        )
    ).scalars().all()
    return [
        {
            "id": str(s.id),
            "created_at": s.created_at.isoformat(),
            "expires_at": s.expires_at.isoformat(),
            "revoked_at": s.revoked_at.isoformat() if s.revoked_at else None,
            "active": s.revoked_at is None,
            "ip_address": s.ip_address,
            "user_agent": s.user_agent,
        }
        for s in rows
    ]


@router.delete("/sessions/{session_id}")
async def revoke_session(
    session_id: uuid.UUID,
    ctx: AuthContext = Depends(get_auth_context),
    db: AsyncSession = Depends(get_db),
) -> dict[str, str]:
    sess = await db.get(RefreshSession, session_id)
    if not sess or sess.user_id != ctx.user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found.")
    sess.revoked_at = _utcnow()
    await db.commit()
    return {"status": "revoked"}
