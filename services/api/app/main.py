from __future__ import annotations

import asyncio
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import get_settings
from app.core.logging import configure_logging
from app.database import async_session_factory, engine
from app.forensics.registry import sync_model_registry
from app.models import Base
from app.routers import admin, auth, billing, dashboard, health, investigations
from app.security.headers import RateLimitMiddleware, SecurityHeadersMiddleware

configure_logging()
logger = logging.getLogger("proofai.api")


@asynccontextmanager
async def lifespan(app: FastAPI):
    get_settings()
    try:
        async def _init_db() -> None:
            async with engine.begin() as conn:
                await conn.run_sync(Base.metadata.create_all)
            async with async_session_factory() as session:
                await sync_model_registry(session)

        await asyncio.wait_for(_init_db(), timeout=25.0)
        logger.info("PROOFAI API initialized and database synced", extra={"request_id": "startup"})
    except Exception:
        logger.exception("PROOFAI startup DB initialization warning", extra={"request_id": "startup"})
    yield
    await engine.dispose()


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title="PROOFAI API",
        version="1.0.0",
        description="Digital Content Authenticity & Forensic Intelligence Platform API",
        docs_url="/api/docs" if not settings.is_production else None,
        redoc_url="/api/redoc" if not settings.is_production else None,
        openapi_url="/api/openapi.json" if not settings.is_production else None,
        lifespan=lifespan,
    )

    app.add_middleware(SecurityHeadersMiddleware)
    app.add_middleware(RateLimitMiddleware)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.allowed_origins,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type", "X-Request-ID", "X-CSRF-Token"],
    )

    @app.exception_handler(Exception)
    async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
        req_id = getattr(request.state, "request_id", None)
        logger.exception("Unhandled server exception", extra={"request_id": req_id})
        return JSONResponse(
            status_code=500,
            content={
                "detail": "An unexpected internal error occurred.",
                "request_id": req_id,
            },
        )

    prefix = "/api/v1"
    app.include_router(health.router, prefix=prefix)
    app.include_router(auth.router, prefix=prefix)
    app.include_router(dashboard.router, prefix=prefix)
    app.include_router(investigations.router, prefix=prefix)
    app.include_router(billing.router, prefix=prefix)
    app.include_router(admin.router, prefix=prefix)

    return app


app = create_app()
