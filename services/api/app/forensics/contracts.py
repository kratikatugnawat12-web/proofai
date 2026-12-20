from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Literal

ExecutionStatus = Literal["completed", "baseline_only", "model_unavailable", "failed", "skipped"]
SeverityLevel = Literal["info", "low", "medium", "high"]
EvidenceCategory = Literal[
    "metadata",
    "artifact",
    "signal",
    "temporal",
    "acoustic",
    "linguistic",
    "provenance",
    "claim",
]


@dataclass
class EvidenceObservation:
    category: EvidenceCategory
    severity: SeverityLevel
    title: str
    detail: str
    metric_value: str | None = None
    location_json: dict[str, Any] | None = None


@dataclass
class ForensicModuleResult:
    module_name: str
    model_key: str
    model_name: str
    model_version: str
    execution_status: ExecutionStatus
    prediction_label: str | None
    confidence_score: float | None
    confidence_band: str | None
    observations: dict[str, Any]
    technical_explanation: str
    limitations: list[str]
    evidence_items: list[EvidenceObservation] = field(default_factory=list)
    artifacts: dict[str, Any] = field(default_factory=dict)
    generated_blobs: dict[str, tuple[bytes, str]] = field(default_factory=dict)
    duration_ms: int = 0


@dataclass(frozen=True)
class ModelSpec:
    key: str
    name: str
    version: str
    modality: str
    model_type: str
    provider: str
    limitations_summary: str
    eval_notes: dict[str, Any]
