from __future__ import annotations

from collections.abc import AsyncGenerator

from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from app.config import get_settings


def normalize_async_database_url(url: str) -> tuple[str, dict[str, object]]:
    """Normalize standard PostgreSQL URLs (e.g. Render/Railway) to asyncpg driver safely."""
    connect_args: dict[str, object] = {}
    if url.startswith("postgres://"):
        url = "postgresql+asyncpg://" + url[len("postgres://") :]
    elif url.startswith("postgresql://") and "+asyncpg" not in url and "+psycopg" not in url:
        url = "postgresql+asyncpg://" + url[len("postgresql://") :]

    if url.startswith("sqlite"):
        connect_args["check_same_thread"] = False
        return url, connect_args

    if url.startswith("postgresql+asyncpg://"):
        parts = urlsplit(url)
        query_items = dict(parse_qsl(parts.query, keep_blank_values=True))
        sslmode = query_items.pop("sslmode", None)
        query_items.pop("channel_binding", None)
        if sslmode in ("require", "verify-ca", "verify-full"):
            connect_args["ssl"] = "require"
        connect_args["timeout"] = 15
        clean_url = urlunsplit(
            (parts.scheme, parts.netloc, parts.path, urlencode(query_items), parts.fragment)
        )
        return clean_url, connect_args

    return url, connect_args


def _build_engine(url: str) -> AsyncEngine:
    normalized, connect_args = normalize_async_database_url(url)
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
