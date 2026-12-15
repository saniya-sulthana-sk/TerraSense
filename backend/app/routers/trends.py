from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..degradation import predict_degradation_trend


router = APIRouter(
    prefix="/trends",
    tags=["Soil Trends"],
)


@router.get(
    "/{field_id}"
)
def get_soil_degradation_trend(
    field_id: int,
    db: Session = Depends(get_db),
):

    try:

        result = predict_degradation_trend(
            db=db,
            field_id=field_id,
        )

        return result

    except Exception as exc:

        raise HTTPException(
            status_code=500,
            detail=str(exc),
        )