from __future__ import annotations

import hashlib
import re
import socket
import struct
from dataclasses import dataclass
from pathlib import Path

from app.config import get_settings

ALLOWED_EXTENSIONS: dict[str, tuple[str, str]] = {
    # ext: (modality, canonical_mime)
    ".jpg": ("image", "image/jpeg"),
    ".jpeg": ("image", "image/jpeg"),
    ".png": ("image", "image/png"),
    ".webp": ("image", "image/webp"),
    ".mp4": ("video", "video/mp4"),
    ".mov": ("video", "video/quicktime"),
    ".mp3": ("audio", "audio/mpeg"),
    ".wav": ("audio", "audio/wav"),
    ".pdf": ("document", "application/pdf"),
    ".txt": ("text", "text/plain"),
}


@dataclass(frozen=True)
class ValidatedUpload:
    original_filename: str
    sanitized_filename: str
    declared_extension: str
    detected_mime_type: str
    modality: str
    file_size_bytes: int
    sha256_hash: str
    sha512_hash: str
    malware_scan_status: str
    malware_scan_detail: str


def sanitize_filename(filename: str) -> str:
    base = Path(filename or "upload.bin").name
    cleaned = re.sub(r"[^A-Za-z0-9._-]+", "_", base).strip("._")
    if not cleaned:
        cleaned = "upload.bin"
    return cleaned[:200]


def detect_mime_from_magic(data: bytes, extension: str) -> tuple[str, str]:
    """Identify MIME type and modality from file magic bytes, refusing mismatched or executable files."""
    if not data:
        raise ValueError("Uploaded file is empty.")

    # Reject executable/script headers immediately
    if data[:2] == b"MZ" or data[:4] == b"\x7fELF" or data[:4] in (b"\xca\xfe\xba\xbe", b"\xcf\xfa\xed\xfe"):
        raise ValueError("Executable binaries are strictly prohibited.")

    head = data[:32]

    # Images
    if head[:3] == b"\xff\xd8\xff":
        return ("image", "image/jpeg")
    if head[:8] == b"\x89PNG\r\n\x1a\n":
        return ("image", "image/png")
    if head[:4] == b"RIFF" and head[8:12] == b"WEBP":
        return ("image", "image/webp")

    # Audio
    if head[:4] == b"RIFF" and head[8:12] == b"WAVE":
        return ("audio", "audio/wav")
    if head[:3] == b"ID3" or (len(head) >= 2 and head[0] == 0xFF and (head[1] & 0xE0) == 0xE0):
        return ("audio", "audio/mpeg")

    # Video (ISO Base Media / QuickTime)
    if len(head) >= 12 and head[4:8] == b"ftyp":
        brand = head[8:12]
        if brand in (b"qt  ", b"QT  "):
            return ("video", "video/quicktime")
        return ("video", "video/mp4")
    if len(head) >= 8 and head[4:8] in (b"moov", b"mdat", b"wide", b"free"):
        return ("video", "video/quicktime")

    # Document (PDF)
    if head[:5] == b"%PDF-":
        return ("document", "application/pdf")

    # Plain text (.txt): validate UTF-8 / printable text without NUL bytes
    if extension == ".txt":
        if b"\x00" in data[:8192]:
            raise ValueError("Binary NUL bytes detected in .txt upload; rejected for safety.")
        try:
            data[:8192].decode("utf-8")
        except UnicodeDecodeError as exc:
            try:
                data[:8192].decode("latin-1")
            except UnicodeDecodeError:
                raise ValueError("Text file is not valid UTF-8 or Latin-1 text.") from exc
        return ("text", "text/plain")

    raise ValueError(
        f"File header does not match a supported forensic format for extension '{extension}'."
    )


def scan_with_clamav(data: bytes) -> tuple[str, str]:
    """Optional ClamAV INSTREAM scanner. Never fabricates a 'clean' result if scanner is disabled."""
    settings = get_settings()
    if not settings.clamav_enabled:
        return (
            "scanner_unavailable",
            "ClamAV scanning is disabled in configuration (CLAMAV_ENABLED=false).",
        )
    try:
        with socket.create_connection((settings.clamav_host, settings.clamav_port), timeout=5.0) as sock:
            sock.sendall(b"zINSTREAM\x00")
            chunk_size = 65536
            for offset in range(0, len(data), chunk_size):
                chunk = data[offset : offset + chunk_size]
                sock.sendall(struct.pack("!I", len(chunk)) + chunk)
            sock.sendall(struct.pack("!I", 0))
            reply = sock.recv(4096).decode("utf-8", errors="replace").strip("\x00\r\n ")
        if reply.endswith("OK"):
            return ("clean", f"ClamAV verified clean: {reply}")
        if "FOUND" in reply:
            return ("infected", f"ClamAV detected malware signature: {reply}")
        return ("scanner_unavailable", f"ClamAV returned unrecognized status: {reply}")
    except OSError as exc:
        return ("scanner_unavailable", f"ClamAV daemon unreachable: {exc}")


def validate_uploaded_file(
    *,
    filename: str,
    data: bytes,
    max_upload_mb: int,
) -> ValidatedUpload:
    sanitized = sanitize_filename(filename)
    ext = Path(sanitized).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        supported = ", ".join(sorted(ALLOWED_EXTENSIONS.keys()))
        raise ValueError(f"Unsupported file extension '{ext or '(none)'}'. Supported: {supported}")

    max_bytes = max_upload_mb * 1024 * 1024
    if len(data) > max_bytes:
        raise ValueError(f"File exceeds maximum allowed size of {max_upload_mb} MB.")

    expected_modality, _ = ALLOWED_EXTENSIONS[ext]
    detected_modality, detected_mime = detect_mime_from_magic(data, ext)
    if detected_modality != expected_modality:
        raise ValueError(
            f"File content ({detected_mime}) does not match declared extension '{ext}'."
        )

    malware_status, malware_detail = scan_with_clamav(data)
    if malware_status == "infected":
        raise ValueError(f"Upload blocked by malware scanner: {malware_detail}")

    sha256_hash = hashlib.sha256(data).hexdigest()
    sha512_hash = hashlib.sha512(data).hexdigest()

    return ValidatedUpload(
        original_filename=filename[:255],
        sanitized_filename=sanitized,
        declared_extension=ext,
        detected_mime_type=detected_mime,
        modality=detected_modality,
        file_size_bytes=len(data),
        sha256_hash=sha256_hash,
        sha512_hash=sha512_hash,
        malware_scan_status=malware_status,
        malware_scan_detail=malware_detail,
    )
