"""
Crop suitability ranking module.

Combines:
1. Curated crop-soil compatibility information.
2. Trained XGBoost crop prediction probabilities.
3. Soil nutrient suitability.
4. Soil pH suitability.
5. Season suitability.

Final ranking is transparent and explainable.
"""

from __future__ import annotations

from functools import lru_cache
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import xgboost as xgb

from sqlalchemy import select
from sqlalchemy.orm import Session

from .models import CropCompatibility


MODEL_DIR = (
    Path(__file__).resolve().parents[1]
    / "models"
    / "structured"
)


# ============================================================
# MODEL LOADING
# ============================================================

@lru_cache
def _load_crop_model():

    model_path = MODEL_DIR / "crop_xgb.json"

    encoder_path = (
        MODEL_DIR
        / "crop_label_encoder.joblib"
    )

    if not model_path.exists():
        return None

    if not encoder_path.exists():
        return None

    model = xgb.XGBClassifier()

    model.load_model(
        str(model_path)
    )

    label_encoder = joblib.load(
        encoder_path
    )

    return model, label_encoder


# ============================================================
# SOIL COMPATIBILITY
# ============================================================

def calculate_compatibility_score(
    item: Any,
    *,
    soil_type: str,
    nitrogen: float,
    phosphorus: float,
    potassium: float,
    ph: float,
    season: str | None,
) -> tuple[float, list[str]]:

    score = 0.0

    reasons: list[str] = []

    # --------------------------------------------------------
    # Soil type = 30 points
    # --------------------------------------------------------

    compatible_soils = {
        soil.strip().lower()
        for soil in item.compatible_soil_types.split(",")
    }

    if soil_type.lower() in compatible_soils:

        score += 30

        reasons.append(
            f"Compatible with {soil_type} soil"
        )

    else:

        reasons.append(
            f"Soil type may not be optimal for {item.crop}"
        )

    # --------------------------------------------------------
    # pH = 25 points
    # --------------------------------------------------------

    if item.ph_min <= ph <= item.ph_max:

        score += 25

        reasons.append(
            f"pH {ph:g} is within "
            f"{item.ph_min:g}-{item.ph_max:g}"
        )

    else:

        reasons.append(
            f"pH should ideally be "
            f"{item.ph_min:g}-{item.ph_max:g}"
        )

    # --------------------------------------------------------
    # Nitrogen = 10 points
    # --------------------------------------------------------

    if nitrogen >= item.nitrogen_min:

        score += 10

        reasons.append(
            "Nitrogen level is suitable"
        )

    else:

        reasons.append(
            "Nitrogen improvement recommended"
        )

    # --------------------------------------------------------
    # Phosphorus = 10 points
    # --------------------------------------------------------

    if phosphorus >= item.phosphorus_min:

        score += 10

        reasons.append(
            "Phosphorus level is suitable"
        )

    else:

        reasons.append(
            "Phosphorus improvement recommended"
        )

    # --------------------------------------------------------
    # Potassium = 10 points
    # --------------------------------------------------------

    if potassium >= item.potassium_min:

        score += 10

        reasons.append(
            "Potassium level is suitable"
        )

    else:

        reasons.append(
            "Potassium improvement recommended"
        )

    # --------------------------------------------------------
    # Season = 15 points
    # --------------------------------------------------------

    if season:

        seasons = {
            value.strip().lower()
            for value in item.seasons.split(",")
        }

        if season.lower() in seasons:

            score += 15

            reasons.append(
                f"Suitable for {season} season"
            )

    return score, reasons


# ============================================================
# MAIN CROP RANKER
# ============================================================

def recommend_crops(
    *,
    db: Session,
    soil_type: str,
    nitrogen: float,
    phosphorus: float,
    potassium: float,
    temperature: float,
    humidity: float,
    ph: float,
    rainfall: float,
    season: str | None = None,
    top_k: int = 5,
) -> list[dict[str, Any]]:
    """
    Rank suitable crops based on soil health profiles and environmental factors.

    Approach:
    1. Retrieve curated crop suitability constraints from the database.
    2. Calculate a 'Compatibility Score' (0-100) based on soil type, pH,
       nutrients, and season matching.
    3. Run a trained XGBoost classifier on environmental and nutrient features
        to get probability distributions for all known crops.
    4. Fuse the Compatibility Score (65% weight) and the ML probability (35% weight)
       to produce a final ranking.

    Inputs:
    - soil_type: Soil category (e.g., 'Alluvial Soil').
    - nitrogen, phosphorus, potassium, ph: Measured soil parameters.
    - temperature, humidity, rainfall: Environmental conditions.
    - season: Current agricultural season.

    Outputs:
    - ranked list: Top-K crops with confidence scores and rationale explanations.
    """

    # ========================================================
    # ML MODEL
    # ========================================================

    model_data = _load_crop_model()

    ml_scores: dict[str, float] = {}

    if model_data is not None:

        model, label_encoder = model_data

        features = np.asarray(
            [[
                nitrogen,
                phosphorus,
                potassium,
                temperature,
                humidity,
                ph,
                rainfall,
            ]],
            dtype=float,
        )

        probabilities = (
            model.predict_proba(features)[0]
        )

        for index, probability in enumerate(
            probabilities
        ):

            crop_name = str(
                label_encoder.classes_[index]
            ).lower()

            ml_scores[crop_name] = (
                float(probability) * 100
            )

    # ========================================================
    # CURATED DATABASE
    # ========================================================

    items = db.scalars(
        select(CropCompatibility)
    ).all()

    candidates = []

    for item in items:

        compatibility_score, reasons = (
            calculate_compatibility_score(
                item,
                soil_type=soil_type,
                nitrogen=nitrogen,
                phosphorus=phosphorus,
                potassium=potassium,
                ph=ph,
                season=season,
            )
        )

        ml_score = ml_scores.get(
            item.crop.lower(),
            0.0,
        )

        # ----------------------------------------------------
        # FINAL SCORE
        # ----------------------------------------------------
        #
        # 65% soil compatibility
        # 35% ML prediction
        #
        # ----------------------------------------------------

        final_score = (
            compatibility_score * 0.65
            + ml_score * 0.35
        )

        candidates.append(
            {
                "crop": item.crop,

                "confidence": round(
                    final_score,
                    2,
                ),

                "compatibility_score": round(
                    compatibility_score,
                    2,
                ),

                "ml_score": round(
                    ml_score,
                    2,
                ),

                "rationale": reasons[:3],
            }
        )

    # ========================================================
    # SORT
    # ========================================================

    ranked = sorted(
        candidates,
        key=lambda item: item["confidence"],
        reverse=True,
    )

    # Add ranking number

    for index, item in enumerate(
        ranked[:top_k],
        start=1,
    ):

        item["rank"] = index

    return ranked[:top_k]