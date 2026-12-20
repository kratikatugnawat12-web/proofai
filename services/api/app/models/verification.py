from __future__ import annotations

import uuid
from datetime import datetime
from typing import Any

from sqlalchemy import Boolean, DateTime, ForeignKey, Index, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, JSONType, TimestampMixin, utcnow


class ProvenanceRecord(Base):
    __tablename__ = "provenance_records"
    __table_args__ = (
        Index("ix_provenance_records_org_inv", "organization_id", "investigation_id"),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    organization_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("organizations.id", ondelete="CASCADE"),
        nullable=False,
    )
    investigation_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("investigations.id", ondelete="CASCADE"),
        nullable=False,
    )
    file_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("uploaded_files.id", ondelete="CASCADE"),
        nullable=True,
    )

    c2pa_detected: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    # provenance_verified | manifest_present_unverified | no_credentials_found | signature_invalid | verification_unavailable
    verification_status: Mapped[str] = mapped_column(
        String(48),
        default="no_credentials_found",
        nullable=False,
    )
    signature_valid: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    claim_generator: Mapped[str | None] = mapped_column(String(240), nullable=True)
    issuer: Mapped[str | None] = mapped_column(String(240), nullable=True)
    signing_time: Mapped[str | None] = mapped_column(String(120), nullable=True)
    actions_json: Mapped[list[dict[str, Any]]] = mapped_column(JSONType, default=list, nullable=False)
    assertions_json: Mapped[dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)
    raw_manifest_json: Mapped[dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)
    limitations_note: Mapped[str] = mapped_column(Text, default="", nullable=False)
    checked_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=utcnow,
        nullable=False,
    )


class ExtractedClaim(Base, TimestampMixin):
    __tablename__ = "extracted_claims"
    __table_args__ = (Index("ix_extracted_claims_org_inv", "organization_id", "investigation_id"),)

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    organization_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("organizations.id", ondelete="CASCADE"),
        nullable=False,
    )
    investigation_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("investigations.id", ondelete="CASCADE"),
        nullable=False,
    )

    claim_text: Mapped[str] = mapped_column(Text, nullable=False)
    context_snippet: Mapped[str | None] = mapped_column(Text, nullable=True)
    # supported | contradicted | disputed | insufficient_evidence | unable_to_verify
    verification_status: Mapped[str] = mapped_column(
        String(32),
        default="unable_to_verify",
        nullable=False,
    )
    rationale: Mapped[str] = mapped_column(Text, default="", nullable=False)

    sources: Mapped[list[SourceReference]] = relationship(
        back_populates="claim",
        cascade="all, delete-orphan",
    )


class SourceReference(Base):
    __tablename__ = "evidence_sources"
    __table_args__ = (
        Index("ix_evidence_sources_org_inv", "organization_id", "investigation_id"),
        Index("ix_evidence_sources_claim", "claim_id"),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    organization_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("organizations.id", ondelete="CASCADE"),
        nullable=False,
    )
    investigation_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("investigations.id", ondelete="CASCADE"),
        nullable=False,
    )
    claim_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("extracted_claims.id", ondelete="CASCADE"),
        nullable=True,
    )

    title: Mapped[str] = mapped_column(String(300), nullable=False)
    url: Mapped[str] = mapped_column(String(1024), nullable=False)
    domain: Mapped[str] = mapped_column(String(255), nullable=False)
    publisher: Mapped[str | None] = mapped_column(String(200), nullable=True)
    published_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    # supporting | contradicting | contextual | unclassified
    stance: Mapped[str] = mapped_column(String(32), default="unclassified", nullable=False)
    credibility_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    excerpt: Mapped[str | None] = mapped_column(Text, nullable=True)
    # connector | analyst_submitted
    retrieval_method: Mapped[str] = mapped_column(
        String(32),
        default="analyst_submitted",
        nullable=False,
    )
    retrieved_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=utcnow,
        nullable=False,
    )

    claim: Mapped[ExtractedClaim | None] = relationship(back_populates="sources")
