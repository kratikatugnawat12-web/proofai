from __future__ import annotations

from collections.abc import AsyncGenerator

from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from app.config import get_settings


def normalize_async_database_url(url: str) -> str:
    """Normalize standard PostgreSQL URLs (e.g. Render/Railway) to asyncpg driver."""
    if url.startswith("postgres://"):
        return "postgresql+asyncpg://" + url[len("postgres://") :]
    if url.startswith("postgresql://") and "+asyncpg" not in url and "+psycopg" not in url:
        return "postgresql+asyncpg://" + url[len("postgresql://") :]
    return url


def _build_engine(url: str) -> AsyncEngine:
    normalized = normalize_async_database_url(url)
    connect_args: dict[str, object] = {}
    if normalized.startswith("sqlite"):
        connect_args["check_same_thread"] = False
    return create_async_engine(
        normalized,
        echo=False,
        pool_pre_ping=True,
        connect_args=connect_args,
    )


settings = get_settings()
engine: AsyncEngine = _build_engine(settings.database_url)
async_session_factory = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with async_session_factory() as session:
        yield session
