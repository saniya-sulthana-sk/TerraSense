"""Context-aware, farmer-friendly soil assistant."""

from __future__ import annotations

import json

from fastapi import APIRouter, Depends
from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db
from ..recommendations import deficiency_recommendation

router = APIRouter(prefix="/assistant", tags=["assistant"])

DISCLAIMER = "AI guidance is informational. For critical decisions, consult a local agricultural expert."


def _latest_record(db: Session, farm_id: int | None) -> models.SoilRecord | None:
    if not farm_id:
        return None
    return db.scalars(
        select(models.SoilRecord)
        .join(models.Field)
        .where(models.Field.farm_id == farm_id)
        .order_by(desc(models.SoilRecord.sampled_at))
        .limit(1)
    ).first()


@router.post("", response_model=schemas.AssistantRead)
def ask_assistant(
    payload: schemas.AssistantRequest,
    db: Session = Depends(get_db),
) -> dict[str, object]:
    record = _latest_record(db, payload.farm_id)
    if record is None:
        return {
            "answer": "There is no saved soil analysis yet. Start a soil check so I can explain your own readings.",
            "context_available": False,
            "disclaimer": DISCLAIMER,
        }

    try:
        result = json.loads(record.analysis_json or "{}")
    except json.JSONDecodeError:
        result = {}

    deficiencies = result.get("deficiencies") or deficiency_recommendation(
        nitrogen=record.nitrogen,
        phosphorus=record.phosphorus,
        potassium=record.potassium,
        ph=record.ph,
        organic_matter=record.organic_matter,
    )["deficiencies"]
    question = payload.question.lower()
    score = result.get("soil_health_score", record.soil_health_score)
    crops = result.get("recommended_crops") or []
    applications = result.get("applications") or []

    if "crop" in question:
        top_crop = crops[0]["crop"] if crops and isinstance(crops[0], dict) else None
        answer = (
            f"Your latest analysis ranks {top_crop} as the best available match. "
            f"That ranking uses the measured pH and nutrient readings; check the crop guide for the reasons."
            if top_crop
            else "Your latest analysis does not have a crop ranking yet. Review the soil readings and run the analysis again."
        )
    elif "fertilizer" in question or "urea" in question or "dap" in question:
        names = [item.get("formulation", item.get("nutrient", "")) for item in applications if isinstance(item, dict)]
        answer = (
            f"The latest analysis found these nutrient-support applications: {', '.join(names)}. "
            "Use the displayed schedule only as decision support and follow the product label."
            if names
            else "No fertilizer application was generated from the reference limits in your latest analysis."
        )
    elif "nitrogen" in question or "phosphorus" in question or "potassium" in question or "wrong" in question:
        details = [
            f"{item.get('nutrient', 'Nutrient').title()} is {item.get('severity', 'being reviewed')} "
            f"(measured {item.get('measured_value', 'not available')})"
            for item in deficiencies
            if isinstance(item, dict)
        ]
        answer = ". ".join(details) + "." if details else "No primary nutrient deficiency was detected by the current reference limits."
    elif "ph" in question:
        answer = result.get("ph_guidance") or f"Your latest soil pH reading is {record.ph:g}. Review the pH guidance in the report."
    else:
        answer = (
            f"Your latest soil-health score is {round(float(score), 1) if score is not None else 'not available'} out of 100. "
            "Ask about a nutrient, pH, crop, or fertilizer to get a more specific explanation."
        )

    return {"answer": answer, "context_available": True, "disclaimer": DISCLAIMER}