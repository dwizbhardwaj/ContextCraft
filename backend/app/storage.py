"""Object storage (AWS S3 / Cloudflare R2) helpers.

boto3 is imported lazily so the app can boot without storage configured.
"""

from __future__ import annotations

import os
import uuid

from app.config import get_settings


def _client():
    import boto3  # lazy

    settings = get_settings()
    return boto3.client(
        "s3",
        endpoint_url=settings.s3_endpoint_url or None,
        aws_access_key_id=settings.s3_access_key_id or None,
        aws_secret_access_key=settings.s3_secret_access_key or None,
        region_name=settings.s3_region or None,
    )


def is_configured() -> bool:
    settings = get_settings()
    return bool(settings.s3_bucket and settings.s3_access_key_id)


def upload_bytes(data: bytes, filename: str, content_type: str) -> str:
    """Upload raw bytes and return the object URL.

    Falls back to a local temp file when storage is not configured so local
    development still works end to end.
    """
    settings = get_settings()
    key = f"documents/{uuid.uuid4()}/{filename}"

    if not is_configured():
        local_dir = os.path.join(settings.local_storage_dir, os.path.dirname(key))
        os.makedirs(local_dir, exist_ok=True)
        path = os.path.join(settings.local_storage_dir, key)
        with open(path, "wb") as fh:
            fh.write(data)
        return f"file://{path}"

    client = _client()
    client.put_object(
        Bucket=settings.s3_bucket,
        Key=key,
        Body=data,
        ContentType=content_type,
    )
    base = settings.s3_public_base_url or f"{settings.s3_endpoint_url}/{settings.s3_bucket}"
    return f"{base.rstrip('/')}/{key}"


def delete_object(s3_url: str) -> None:
    """Best-effort delete of a previously uploaded object."""
    settings = get_settings()

    if s3_url.startswith("file://"):
        path = s3_url[len("file://") :]
        if os.path.exists(path):
            os.remove(path)
        return

    if not is_configured():
        return

    # Derive the object key from the stored URL.
    key = s3_url.split(f"/{settings.s3_bucket}/", 1)[-1]
    if key == s3_url:  # public base form
        base = (settings.s3_public_base_url or "").rstrip("/")
        key = s3_url[len(base) + 1 :] if base and s3_url.startswith(base) else s3_url

    client = _client()
    client.delete_object(Bucket=settings.s3_bucket, Key=key)
