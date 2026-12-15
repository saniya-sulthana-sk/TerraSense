from __future__ import annotations

import json
from typing import Any, cast

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db

from ..predictor import predict_soil
from ..recommendations import deficiency_recommendation
from ..crop_recommender import recommend_crops
from ..degradation import predict_degradation_trend
from ..config import get_settings
from ..storage import local_image_path

from ..ml.cnn import generate_gradcam
from ..ml.structured import (
    calculate_soil_health,
    calculate_degradation_risk,
    generate_shap_explanation,
)
from ..ml.fusion import hybrid_fusion


router = APIRouter(
    prefix="/analysis",
    tags=["Analysis"],
)


@router.get("/{analysis_id}", response_model=schemas.SoilAnalysisRead)
def get_analysis(analysis_id: int, db: Session = Depends(get_db)) -> dict[str, Any]:
    """Return a previously saved analysis for the report-detail page."""
    record = db.get(models.SoilRecord, analysis_id)
    if record is None or not record.analysis_json:
        raise HTTPException(status_code=404, detail="Analysis not found.")
    result = json.loads(record.analysis_json)
    # Older saved analyses predate the complete report payload.  Their core
    # laboratory values still exist on SoilRecord, so expose them as a safe
    # compatibility fallback for the report detail and PDF export.
    for key in ("nitrogen", "phosphorus", "potassium", "ph", "organic_matter", "moisture"):
        result.setdefault(key, getattr(record, key, None))
    result.setdefault("soil_health_score", record.soil_health_score)
    result.setdefault("overall_status", record.overall_status)
    result.update({"id": record.id, "field_id": record.field_id, "sampled_at": record.sampled_at})
    return result


@router.post(
    "",
    response_model=schemas.SoilAnalysisRead,
)
def complete_analysis(
    payload: schemas.SoilAssessmentCreate,
    db: Session = Depends(get_db),
) -> dict[str, Any]:

    # --------------------------------------------------
    # 1. Find uploaded image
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
    image_file_path = cast(str, image.file_path)

    # --------------------------------------------------
    # 2. CNN prediction
    # --------------------------------------------------

    with local_image_path(
        image_file_path,
        settings,
    ) as image_path:

        cnn_prediction = predict_soil(
            image_path
        )

    # --------------------------------------------------
    # 3. Structured data
    # --------------------------------------------------

    structured_features = {
        "nitrogen": payload.nitrogen,
        "phosphorus": payload.phosphorus,
        "potassium": payload.potassium,
        "ph": payload.ph,
        "organic_matter": (
            payload.organic_matter
            if payload.organic_matter is not None
            else 0
        ),
        "moisture": payload.moisture,
        "organic_carbon": payload.organic_carbon,
        "electrical_conductivity": (
            payload.electrical_conductivity
        ),
        "temperature": payload.temperature,
        "humidity": payload.humidity,
        "rainfall": payload.rainfall,
    }

    # --------------------------------------------------
    # 4. Nutrient deficiency + crop recommendation
    # --------------------------------------------------

    deficiency = deficiency_recommendation(
        nitrogen=payload.nitrogen,
        phosphorus=payload.phosphorus,
        potassium=payload.potassium,
        ph=payload.ph,
        organic_matter=payload.organic_matter,
    )

    recommended_crops = recommend_crops(
        db=db,
        soil_type=str(cnn_prediction["soil_type"]),
        nitrogen=payload.nitrogen,
        phosphorus=payload.phosphorus,
        potassium=payload.potassium,
        temperature=payload.temperature,
        humidity=payload.humidity,
        ph=payload.ph,
        rainfall=payload.rainfall,
        season=payload.season,
    )

    # --------------------------------------------------
    # 5. Soil health
    # --------------------------------------------------

    soil_health_score = calculate_soil_health(
        structured_features
    )

    # --------------------------------------------------
    # 6. Degradation risk + historical trend
    # --------------------------------------------------

    degradation_risk = calculate_degradation_risk(
        structured_features
    )

    degradation_trend = (
        predict_degradation_trend(
            db,
            payload.field_id,
        )
        if payload.field_id is not None
        else None
    )

    # --------------------------------------------------
    # 7. Hybrid CNN + structured-data fusion
    # --------------------------------------------------

    fusion = hybrid_fusion(
        cnn_prediction=cnn_prediction,
        structured_features=structured_features,
    )

    # --------------------------------------------------
    # 8. Grad-CAM explainability
    # --------------------------------------------------

    with local_image_path(
        image_file_path,
        settings,
    ) as image_path:

        gradcam = generate_gradcam(
            image_path
        )

    # --------------------------------------------------
    # 9. SHAP structured-data explanation
    # --------------------------------------------------

    shap_explanation = generate_shap_explanation(
        structured_features
    )

    # --------------------------------------------------
    # 10. Final analysis response
    # --------------------------------------------------

    result = {
        "soil_type": cnn_prediction["soil_type"],
        "soil_confidence": cnn_prediction["confidence"],

        # Keep the submitted measurements with the saved report so both the
        # report detail view and a later PDF export have the full context.
        "nitrogen": payload.nitrogen,
        "phosphorus": payload.phosphorus,
        "potassium": payload.potassium,
        "ph": payload.ph,
        "organic_matter": payload.organic_matter,
        "moisture": payload.moisture,
        "organic_carbon": payload.organic_carbon,
        "electrical_conductivity": payload.electrical_conductivity,
        "temperature": payload.temperature,
        "humidity": payload.humidity,
        "rainfall": payload.rainfall,
        "region": payload.region,
        "crop_type": payload.crop_type,

        "soil_health_score": soil_health_score,

        "deficiencies": deficiency[
            "deficiencies"
        ],

        "fertilizer_types": deficiency[
            "fertilizer_types"
        ],

        "applications": deficiency[
            "applications"
        ],

        "recommended_crops": recommended_crops,

        "ph_guidance": deficiency[
            "ph_guidance"
        ],

        "degradation_risk": degradation_risk,

        "degradation_trend": degradation_trend,

        "hybrid_fusion": fusion,
        "overall_status": fusion["overall_status"],

        "gradcam": gradcam,

        "shap": shap_explanation,

        "disclaimer": deficiency[
            "disclaimer"
        ],
    }

    # Persist the complete response so reports and detail pages can retrieve it
    # by a stable analysis ID.
    record = models.SoilRecord(
        field_id=payload.field_id,
        nitrogen=payload.nitrogen,
        phosphorus=payload.phosphorus,
        potassium=payload.potassium,
        ph=payload.ph,
        organic_matter=payload.organic_matter,
        moisture=payload.moisture,
        soil_type=str(cnn_prediction["soil_type"]),
        soil_health_score=soil_health_score,
        overall_status=str(fusion["overall_status"]),
        analysis_json=json.dumps(result),
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    result.update({"id": record.id, "field_id": record.field_id, "sampled_at": record.sampled_at})
    return result
