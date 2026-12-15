"""API endpoints for soil degradation prediction."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..degradation import predict_degradation_trend


router = APIRouter(
    prefix="/degradation",
    tags=["degradation"],
)


@router.get("/{field_id}")
def get_degradation_prediction(
    field_id: int,
    db: Session = Depends(get_db),
):
    """
    Return historical soil-health trend
    and 90-day Ridge Regression prediction.
    """

    result = predict_degradation_trend(
        db=db,
        field_id=field_id,
    )

    if result["observations"] == 0:
        raise HTTPException(
            status_code=404,
            detail="No soil records found for this field.",
        )

    return result