from __future__ import annotations

import asyncio
import uuid

from celery import Celery

from app.config import get_settings

settings = get_settings()

celery_app = Celery(
    "proofai",
    broker=settings.celery_broker_url,
    backend=settings.celery_result_backend,
)

celery_app.conf.update(
    task_serializer="json",
    result_serializer="json",
    accept_content=["json"],
    timezone="UTC",
    enable_utc=True,
    task_always_eager=settings.celery_task_always_eager,
    task_track_started=True,
    task_routes={
        "proofai.run_investigation": {"queue": "default"},
    },
)


@celery_app.task(name="proofai.run_investigation", bind=True, max_retries=2)
def run_investigation_task(self, investigation_id: str, raw_text_override: str | None = None) -> dict[str, str]:
    from app.services.pipeline_runner import execute_investigation_pipeline

    inv_uuid = uuid.UUID(investigation_id)
    asyncio.run(execute_investigation_pipeline(inv_uuid, raw_text_override=raw_text_override))
    return {"investigation_id": investigation_id, "status": "dispatched"}
