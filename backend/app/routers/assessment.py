from __future__ import annotations

from typing import Any, cast

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db
from ..predictor import predict_soil
from ..recommendations import (
    deficiency_recommendation,
    predict_fertilizer,
)
from ..config import get_settings
from ..storage import local_image_path


router = APIRouter(
    prefix="/assessment",
    tags=["Soil Assessment"],
)


@router.post(
    "/",
    response_model=schemas.SoilAssessmentRead,
)
def complete_soil_assessment(
    payload: schemas.SoilAssessmentCreate,
    db: Session = Depends(get_db),
) -> dict[str, Any]:

    # --------------------------------------------------
    # 1. Get uploaded image
    # --------------------------------------------------

    image = db.get(
        models.SoilImage,
        payload.image_id,
    )

    if image is None:
        raise HTTPException(
            status_code=404,
            detail="Soil image not found.",
        )

    settings = get_settings()

    # SQLAlchemy/Pylance type clarification.
    image_file_path = cast(
        str,
        image.file_path,
    )

    # --------------------------------------------------
    # 2. Predict soil type using CNN
    # --------------------------------------------------

    with local_image_path(
        image_file_path,
        settings,
    ) as image_path:

        soil_prediction = predict_soil(
            image_path
        )

    # --------------------------------------------------
    # 3. Nutrient deficiency assessment
    # --------------------------------------------------

    deficiency = deficiency_recommendation(
        nitrogen=payload.nitrogen,
        phosphorus=payload.phosphorus,
        potassium=payload.potassium,
        ph=payload.ph,
        organic_matter=payload.organic_matter,
    )

    # --------------------------------------------------
    # 4. Fertilizer ML prediction
    # --------------------------------------------------

    fertilizer_features = {
        "Soil_Type": str(
            soil_prediction["soil_type"]
        ),
        "Soil_pH": payload.ph,
        "Soil_Moisture": payload.moisture,
        "Organic_Carbon": payload.organic_carbon,
        "Electrical_Conductivity": (
            payload.electrical_conductivity
        ),
        "Nitrogen_Level": payload.nitrogen,
        "Phosphorus_Level": payload.phosphorus,
        "Potassium_Level": payload.potassium,
        "Temperature": payload.temperature,
        "Humidity": payload.humidity,
        "Rainfall": payload.rainfall,
        "Crop_Type": payload.crop_type,
        "Crop_Growth_Stage": payload.crop_growth_stage,
        "Season": payload.season,
        "Irrigation_Type": payload.irrigation_type,
        "Previous_Crop": payload.previous_crop,
        "Region": payload.region,
        "Fertilizer_Used_Last_Season": (
            payload.fertilizer_used_last_season
        ),
        "Yield_Last_Season": (
            payload.yield_last_season
        ),
    }

    fertilizer = predict_fertilizer(
        fertilizer_features
    )

    # --------------------------------------------------
    # 5. Final assessment response
    # --------------------------------------------------

    return {
        "soil_type": soil_prediction["soil_type"],
        "soil_confidence": soil_prediction["confidence"],

        "deficiencies": deficiency[
            "deficiencies"
        ],

        "fertilizer_types": deficiency[
            "fertilizer_types"
        ],

        "applications": deficiency[
            "applications"
        ],

        "recommended_fertilizer": fertilizer,

        "ph_guidance": deficiency[
            "ph_guidance"
        ],

        "disclaimer": deficiency[
            "disclaimer"
        ],
    }