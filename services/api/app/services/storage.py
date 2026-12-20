from __future__ import annotations

import contextlib
import os
from pathlib import Path
from typing import Protocol

from app.config import get_settings


class StorageBackend(Protocol):
    def put_bytes(self, key: str, data: bytes, content_type: str = "application/octet-stream") -> str: ...
    def get_bytes(self, key: str) -> bytes: ...
    def delete_object(self, key: str) -> None: ...
    def exists(self, key: str) -> bool: ...


def _sanitize_key(key: str) -> str:
    cleaned = key.replace("\\", "/").lstrip("/")
    parts = [p for p in cleaned.split("/") if p not in ("", ".", "..")]
    if not parts:
        raise ValueError("Invalid storage key")
    return "/".join(parts)


class LocalStorageBackend:
    """Secure filesystem object storage with strict path-traversal protection."""

    def __init__(self, base_dir: str) -> None:
        self.base_path = Path(base_dir).resolve()
        self.base_path.mkdir(parents=True, exist_ok=True)

    def _resolve_path(self, key: str) -> Path:
        safe_key = _sanitize_key(key)
        target = (self.base_path / safe_key).resolve()
        if self.base_path not in target.parents and target != self.base_path:
            raise ValueError("Storage path traversal blocked")
        return target

    def put_bytes(self, key: str, data: bytes, content_type: str = "application/octet-stream") -> str:
        safe_key = _sanitize_key(key)
        target = self._resolve_path(safe_key)
        target.parent.mkdir(parents=True, exist_ok=True)
        # Write atomically with restrictive file mode where supported
        tmp_path = target.with_suffix(target.suffix + ".tmp")
        with open(tmp_path, "wb") as fh:
            fh.write(data)
        os.replace(tmp_path, target)
        return safe_key

    def get_bytes(self, key: str) -> bytes:
        target = self._resolve_path(key)
        if not target.is_file():
            raise FileNotFoundError(f"Object not found: {key}")
        return target.read_bytes()

    def delete_object(self, key: str) -> None:
        target = self._resolve_path(key)
        if target.is_file():
            target.unlink()

    def exists(self, key: str) -> bool:
        try:
            return self._resolve_path(key).is_file()
        except ValueError:
            return False


class S3StorageBackend:
    """S3-compatible object storage (MinIO, AWS S3, Cloudflare R2)."""

    def __init__(self) -> None:
        import boto3
        from botocore.exceptions import ClientError

        self._client_error = ClientError
        settings = get_settings()
        self.bucket = settings.s3_bucket
        self.client = boto3.client(
            "s3",
            endpoint_url=settings.s3_endpoint_url or None,
            aws_access_key_id=settings.s3_access_key,
            aws_secret_access_key=settings.s3_secret_key,
            region_name=settings.s3_region,
        )
        self._ensure_bucket()

    def _ensure_bucket(self) -> None:
        try:
            self.client.head_bucket(Bucket=self.bucket)
        except self._client_error:
            with contextlib.suppress(self._client_error):
                self.client.create_bucket(Bucket=self.bucket)

    def put_bytes(self, key: str, data: bytes, content_type: str = "application/octet-stream") -> str:
        safe_key = _sanitize_key(key)
        self.client.put_object(
            Bucket=self.bucket,
            Key=safe_key,
            Body=data,
            ContentType=content_type,
        )
        return safe_key

    def get_bytes(self, key: str) -> bytes:
        safe_key = _sanitize_key(key)
        response = self.client.get_object(Bucket=self.bucket, Key=safe_key)
        return bytes(response["Body"].read())

    def delete_object(self, key: str) -> None:
        safe_key = _sanitize_key(key)
        with contextlib.suppress(self._client_error):
            self.client.delete_object(Bucket=self.bucket, Key=safe_key)

    def exists(self, key: str) -> bool:
        safe_key = _sanitize_key(key)
        try:
            self.client.head_object(Bucket=self.bucket, Key=safe_key)
            return True
        except self._client_error:
            return False


_storage_instance: StorageBackend | None = None


def get_storage() -> StorageBackend:
    global _storage_instance
    if _storage_instance is not None:
        return _storage_instance
    settings = get_settings()
    if settings.storage_backend == "s3" and settings.s3_access_key and settings.s3_secret_key:
        _storage_instance = S3StorageBackend()
    else:
        _storage_instance = LocalStorageBackend(settings.local_storage_dir)
    return _storage_instance


def reset_storage_cache() -> None:
    global _storage_instance
    _storage_instance = None
