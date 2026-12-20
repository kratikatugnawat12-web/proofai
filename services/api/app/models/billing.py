from __future__ import annotations

import uuid
from datetime import datetime

from sqlalchemy import BigInteger, DateTime, ForeignKey, Index, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base, TimestampMixin, utcnow


class Subscription(Base, TimestampMixin):
    __tablename__ = "subscriptions"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    organization_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("organizations.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
    )
    # FREE | PRO | BUSINESS | ENTERPRISE
    plan_tier: Mapped[str] = mapped_column(String(32), default="FREE", nullable=False)
    # active | trialing | past_due | canceled | unconfigured
    status: Mapped[str] = mapped_column(String(32), default="active", nullable=False)
    provider: Mapped[str] = mapped_column(String(32), default="none", nullable=False)
    external_customer_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    external_subscription_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    monthly_investigation_limit: Mapped[int] = mapped_column(Integer, default=25, nullable=False)
    max_upload_mb: Mapped[int] = mapped_column(Integer, default=50, nullable=False)
    current_period_start: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=utcnow,
        nullable=False,
    )
    current_period_end: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )


class UsageRecord(Base):
    __tablename__ = "usage_records"
    __table_args__ = (Index("ix_usage_records_org_period", "organization_id", "period_month"),)

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    organization_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("organizations.id", ondelete="CASCADE"),
        nullable=False,
    )
    period_month: Mapped[str] = mapped_column(String(7), nullable=False)  # YYYY-MM
    investigations_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    bytes_ingested: Mapped[int] = mapped_column(BigInteger, default=0, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=utcnow,
        onupdate=utcnow,
        nullable=False,
    )
