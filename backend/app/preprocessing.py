"""Validation helpers for soil-image uploads."""
from pathlib import Path
from fastapi import HTTPException, UploadFile, status

ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png"}
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png"}

def validate_image_upload(file: UploadFile, max_size_mb: int) -> None:
    filename = file.filename or ""
    extension = Path(filename).suffix.lower()

    # Check file extension
    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="Only JPG, JPEG and PNG soil images are supported."
        )

    # Check MIME type when available
    if file.content_type and file.content_type not in ALLOWED_IMAGE_TYPES:
        # Allow common generic MIME type from Postman/clients
        if file.content_type != "application/octet-stream":
            raise HTTPException(
                status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
                detail=f"Unsupported image type: {file.content_type}"
            )

    # Check size
    if file.size and file.size > max_size_mb * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail=f"Image must be at most {max_size_mb} MB."
        )

def safe_upload_name(filename: str | None) -> str:
    return Path(filename or "soil-image.jpg").name
