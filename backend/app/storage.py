"""Private image-storage adapters for local development, S3, and Google Cloud Storage."""

from __future__ import annotations

from contextlib import contextmanager
from pathlib import Path
from tempfile import NamedTemporaryFile
from uuid import uuid4

from fastapi import HTTPException

from .config import Settings


def store_image(content: bytes, filename: str, content_type: str | None, settings: Settings) -> str:
    key = f"soil-images/{uuid4().hex}-{filename}"
    if settings.storage_backend == "local":
        directory = Path(settings.upload_dir).resolve()
        directory.mkdir(parents=True, exist_ok=True)
        path = directory / f"{uuid4().hex}-{filename}"
        path.write_bytes(content)
        return str(path)
    if settings.storage_backend == "s3":
        if not settings.s3_bucket:
            raise HTTPException(status_code=500, detail="S3_BUCKET is required for S3 storage.")
        try:
            import boto3
            boto3.client("s3", region_name=settings.s3_region).put_object(
                Bucket=settings.s3_bucket, Key=key, Body=content,
                ContentType=content_type or "application/octet-stream", ServerSideEncryption="AES256",
            )
        except ImportError as exc:
            raise HTTPException(status_code=500, detail="Install boto3 to use S3 storage.") from exc
        return f"s3://{settings.s3_bucket}/{key}"
    if settings.storage_backend == "gcs":
        if not settings.gcs_bucket:
            raise HTTPException(status_code=500, detail="GCS_BUCKET is required for GCS storage.")
        try:
            from google.cloud import storage
            blob = storage.Client().bucket(settings.gcs_bucket).blob(key)
            blob.upload_from_string(content, content_type=content_type or "application/octet-stream")
        except ImportError as exc:
            raise HTTPException(status_code=500, detail="Install google-cloud-storage to use GCS storage.") from exc
        return f"gs://{settings.gcs_bucket}/{key}"
    raise HTTPException(status_code=500, detail="Unsupported STORAGE_BACKEND.")


@contextmanager
def local_image_path(location: str, settings: Settings):
    """Expose a private cloud object as a short-lived local file for inference."""
    if not location.startswith(("s3://", "gs://")):
        local_path = Path(location)
        # Backward compatibility for records created before absolute local paths.
        if not local_path.is_absolute():
            local_path = Path(settings.upload_dir).resolve().parent / local_path
        yield str(local_path)
        return
    suffix = Path(location).suffix or ".jpg"
    temporary = NamedTemporaryFile(suffix=suffix, delete=False)
    temporary.close()
    path = Path(temporary.name)
    try:
        if location.startswith("s3://"):
            try:
                import boto3
            except ImportError as exc:
                raise HTTPException(status_code=500, detail="Install boto3 to read S3 images.") from exc
            bucket, key = location.removeprefix("s3://").split("/", 1)
            boto3.client("s3", region_name=settings.s3_region).download_file(bucket, key, str(path))
        else:
            try:
                from google.cloud import storage
            except ImportError as exc:
                raise HTTPException(status_code=500, detail="Install google-cloud-storage to read GCS images.") from exc
            bucket, key = location.removeprefix("gs://").split("/", 1)
            storage.Client().bucket(bucket).blob(key).download_to_filename(str(path))
        yield str(path)
    finally:
        path.unlink(missing_ok=True)
