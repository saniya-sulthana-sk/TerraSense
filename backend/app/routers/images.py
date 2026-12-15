from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from .. import models, schemas
from ..config import get_settings
from ..database import get_db
from ..preprocessing import safe_upload_name, validate_image_upload
from ..predictor import predict_soil
from ..storage import local_image_path, store_image

router = APIRouter(prefix="/images", tags=["Images"])


@router.post("", response_model=schemas.ImageRead, status_code=status.HTTP_201_CREATED)
async def upload_image(
    field_id: int | None = None,
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    settings = get_settings()

    # 1. Validate image
    validate_image_upload(
        file,
        settings.max_upload_size_mb
    )

    # 2. Read image
    content = await file.read()

    if len(content) > settings.max_upload_size_mb * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail=f"Image must be at most {settings.max_upload_size_mb} MB."
        )

    # 3. Create safe filename and retain the object privately.
    original_name = safe_upload_name(
        file.filename
    )
    saved_path = store_image(content, original_name, file.content_type, settings)

    # 4. AI prediction (private cloud objects are downloaded only temporarily).
    try:
        with local_image_path(saved_path, settings) as inference_path:
            prediction = predict_soil(inference_path)

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Soil image prediction failed: {str(exc)}"
        )

    # 5. Create database record
    image = models.SoilImage(
        field_id=field_id,
        file_path=saved_path,
        original_filename=original_name,
        content_type=file.content_type,

        # AI result
        soil_type=prediction["soil_type"],
        confidence=prediction["confidence"]
    )

    # 6. Save to database
    db.add(image)
    try:
        db.commit()
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to save the uploaded image metadata."
        ) from exc
    db.refresh(image)

    # 7. Return metadata, never a public object URL.
    return image


@router.get("/{image_id}", response_model=schemas.ImageRead)
def get_image(image_id: int, db: Session = Depends(get_db)):
    image = db.get(models.SoilImage, image_id)
    if not image:
        raise HTTPException(status_code=404, detail="Image not found.")
    return image
