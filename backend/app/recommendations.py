"""
Fertilizer dosage and application recommendation module.

This module:
1. Detects nutrient deficiencies.
2. Estimates fertilizer quantity from nutrient deficit.
3. Considers crop nutrient requirements.
4. Considers crop growth stage.
5. Converts required nutrient into fertilizer quantity.
6. Provides an application schedule.

IMPORTANT:
The dosage calculation is a decision-support estimate.
Actual fertilizer application should be validated using
a local soil laboratory report and agricultural guidance.
"""

from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path
from typing import Any


ARTIFACT_DIR = Path(__file__).resolve().parents[1] / "artifacts"


# ============================================================
# FERTILIZER NUTRIENT CONTENT
# ============================================================

FERTILIZER_CONTENT = {
    "Urea": {
        "nutrient": "nitrogen",
        "fraction": 0.46,
        "formula": "46-0-0",
    },
    "DAP": {
        "nutrient": "phosphorus",
        "fraction": 0.46,
        "formula": "18-46-0",
    },
    "SSP": {
        "nutrient": "phosphorus",
        "fraction": 0.16,
        "formula": "0-16-0",
    },
    "MOP": {
        "nutrient": "potassium",
        "fraction": 0.60,
        "formula": "0-0-60",
    },
}


# ============================================================
# DEFAULT DEMO CROP REQUIREMENTS
# ============================================================
#
# These values are configurable examples for the software
# decision-support module.
#
# For real agricultural deployment, replace these values
# with locally validated crop recommendations.
#
# Values = kg nutrient / hectare for the crop cycle.
# ============================================================

CROP_REQUIREMENTS = {
    "rice": {
        "nitrogen": 120.0,
        "phosphorus": 60.0,
        "potassium": 60.0,
    },
    "wheat": {
        "nitrogen": 120.0,
        "phosphorus": 60.0,
        "potassium": 40.0,
    },
    "maize": {
        "nitrogen": 120.0,
        "phosphorus": 60.0,
        "potassium": 40.0,
    },
    "cotton": {
        "nitrogen": 100.0,
        "phosphorus": 50.0,
        "potassium": 50.0,
    },
    "groundnut": {
        "nitrogen": 25.0,
        "phosphorus": 50.0,
        "potassium": 50.0,
    },
    "tomato": {
        "nitrogen": 100.0,
        "phosphorus": 60.0,
        "potassium": 100.0,
    },
}


# ============================================================
# SOIL REFERENCE VALUES
# ============================================================

SOIL_MINIMUMS = {
    "nitrogen": 50.0,
    "phosphorus": 30.0,
    "potassium": 40.0,
}


# ============================================================
# FERTILIZER SELECTION
# ============================================================

NUTRIENT_FERTILIZER = {
    "nitrogen": "Urea",
    "phosphorus": "DAP",
    "potassium": "MOP",
}


# ============================================================
# APPLICATION SCHEDULE
# ============================================================
#
# These represent the fraction of the total recommended dose
# to be applied at each growth stage.
# ============================================================

APPLICATION_SCHEDULE = {
    "nitrogen": {
        "planting": 0.30,
        "growth": 0.40,
        "flowering": 0.30,
    },
    "phosphorus": {
        "planting": 1.00,
        "growth": 0.0,
        "flowering": 0.0,
    },
    "potassium": {
        "planting": 0.50,
        "growth": 0.50,
        "flowering": 0.0,
    },
}


# ============================================================
# HELPER
# ============================================================

def _normalise_crop(crop: str | None) -> str:
    if not crop:
        return "rice"

    return crop.strip().lower()


def _get_crop_requirement(
    crop: str,
) -> dict[str, float]:

    crop_key = _normalise_crop(crop)

    return CROP_REQUIREMENTS.get(
        crop_key,
        CROP_REQUIREMENTS["rice"],
    )


# ============================================================
# DOSAGE CALCULATION
# ============================================================

def calculate_fertilizer_quantity(
    nutrient: str,
    soil_value: float,
    crop_requirement: float,
    area_hectares: float = 1.0,
) -> dict[str, Any]:
    """
    Calculate the required fertilizer quantity for a specific nutrient.

    Approach:
    1. Identify the nutrient deficit relative to the soil minimum reference.
    2. Identify the nutrient requirement based on crop-specific targets.
    3. The final requirement is the higher of the soil-deficiency correction
       or the crop-specific maintenance dose.
    4. Convert the required nutrient mass (kg) into product mass (kg) based
       on the fertilizer's nutrient fraction (e.g., 46% N in Urea).
    5. Scale the per-hectare dose by the total field area.

    Inputs:
    - nutrient: 'nitrogen', 'phosphorus', or 'potassium'.
    - soil_value: Measured nutrient level in the soil.
    - crop_requirement: Ideal nutrient level for the target crop.
    - area_hectares: Total area of the field.

    Outputs:
    - suggested_product: The specific fertilizer to use (e.g., 'Urea').
    - total_quantity_kg: Total amount needed for the entire area.
    - severity: Qualitative assessment of the deficiency.
    """

    nutrient = nutrient.lower()

    minimum_reference = SOIL_MINIMUMS[nutrient]

    fertilizer_name = NUTRIENT_FERTILIZER[nutrient]

    fertilizer_info = FERTILIZER_CONTENT[
        fertilizer_name
    ]

    fertilizer_fraction = fertilizer_info["fraction"]

    # --------------------------------------------------------
    # Determine deficiency
    # --------------------------------------------------------

    deficiency = max(
        minimum_reference - soil_value,
        0.0,
    )

    # --------------------------------------------------------
    # Estimate nutrient requirement
    # --------------------------------------------------------
    #
    # We use the crop requirement as the upper target,
    # but limit the soil deficiency contribution.
    # --------------------------------------------------------

    nutrient_needed = max(
        crop_requirement - soil_value,
        0.0,
    )

    nutrient_needed = max(
        nutrient_needed,
        deficiency,
    )

    # --------------------------------------------------------
    # Convert nutrient requirement into fertilizer quantity
    # --------------------------------------------------------

    fertilizer_per_hectare = (
        nutrient_needed / fertilizer_fraction
    )

    total_fertilizer = (
        fertilizer_per_hectare * area_hectares
    )

    # --------------------------------------------------------
    # Severity
    # --------------------------------------------------------

    if soil_value < minimum_reference * 0.5:
        severity = "High"

    elif soil_value < minimum_reference:
        severity = "Moderate"

    else:
        severity = "Normal"

    return {
        "nutrient": nutrient.title(),
        # Legacy keys are retained for the existing API response schemas.
        "measured_value": round(soil_value, 2),
        "minimum_reference_value": minimum_reference,
        "suggested_product": fertilizer_name,
        "severity": severity,
        "soil_value": round(soil_value, 2),
        "reference_value": minimum_reference,
        "crop_requirement_kg_per_ha": round(
            crop_requirement,
            2,
        ),
        "nutrient_required_kg_per_ha": round(
            nutrient_needed,
            2,
        ),
        "fertilizer": fertilizer_name,
        "fertilizer_formula": fertilizer_info["formula"],
        "fertilizer_quantity_kg_per_ha": round(
            fertilizer_per_hectare,
            2,
        ),
        "total_quantity_kg": round(
            total_fertilizer,
            2,
        ),
        "area_hectares": area_hectares,
    }


# ============================================================
# MAIN RECOMMENDER
# ============================================================

def deficiency_recommendation(
    nitrogen: float,
    phosphorus: float,
    potassium: float,
    ph: float,
    organic_matter: float | None = None,
    crop: str = "rice",
    area_hectares: float = 1.0,
    growth_stage: str = "planting",
) -> dict[str, Any]:

    crop_key = _normalise_crop(crop)

    crop_requirement = _get_crop_requirement(
        crop_key
    )

    soil_values = {
        "nitrogen": float(nitrogen),
        "phosphorus": float(phosphorus),
        "potassium": float(potassium),
    }

    deficiencies = []

    applications = []

    for nutrient, soil_value in soil_values.items():

        if soil_value < SOIL_MINIMUMS[nutrient]:

            result = calculate_fertilizer_quantity(
                nutrient=nutrient,
                soil_value=soil_value,
                crop_requirement=crop_requirement[
                    nutrient
                ],
                area_hectares=area_hectares,
            )

            deficiencies.append(result)

            schedule = APPLICATION_SCHEDULE[
                nutrient
            ]

            applications.append(
                {
                    "nutrient": nutrient.title(),
                    "fertilizer": result[
                        "fertilizer"
                    ],
                    "quantity_kg_per_ha": result[
                        "fertilizer_quantity_kg_per_ha"
                    ],
                    "total_quantity_kg": result[
                        "total_quantity_kg"
                    ],
                    "schedule": schedule,
                    # Compatibility with FertilizerApplicationRead.
                    "formulation": result["fertilizer_formula"],
                    "indicative_dose_kg_per_ha": (
                        f"{result['fertilizer_quantity_kg_per_ha']} kg/ha"
                    ),
                    "safety_note": (
                        "Confirm the final dose with a local soil laboratory "
                        "and agricultural-extension guidance."
                    ),
                }
            )

    # ========================================================
    # ORGANIC MATTER
    # ========================================================

    organic_matter_message = None

    if (
        organic_matter is not None
        and organic_matter < 0.5
    ):

        organic_matter_message = (
            "Low organic matter detected. "
            "Consider organic matter improvement "
            "using locally recommended compost or "
            "well-decomposed farmyard manure."
        )

    # ========================================================
    # PH
    # ========================================================

    if ph < 5.5:

        ph_guidance = (
            "Acidic soil detected. "
            "Confirm liming requirement using "
            "a soil laboratory recommendation."
        )

    elif ph > 7.5:

        ph_guidance = (
            "Alkaline soil detected. "
            "Check micronutrient availability, "
            "especially zinc and iron."
        )

    else:

        ph_guidance = (
            "Soil pH is within the general "
            "crop-production range."
        )

    # ========================================================
    # RESULT
    # ========================================================

    if deficiencies:

        status = "Nutrient deficiency detected"

    else:

        status = "No primary N-P-K deficiency detected"

    return {
        "status": status,
        "crop": crop_key,
        "area_hectares": area_hectares,
        "growth_stage": growth_stage,
        "deficiencies": deficiencies,
        "fertilizer_types": (
            [item["fertilizer"] for item in deficiencies]
            or ["No primary N-P-K deficiency detected by these reference limits."]
        ),
        "applications": applications,
        "organic_matter_guidance": organic_matter_message,
        "ph_guidance": ph_guidance,
        "message": (
            "Fertilizer quantities are software-generated "
            "decision-support estimates. Validate the "
            "final application with a local soil test, "
            "crop stage, irrigation conditions and "
            "agricultural-extension recommendations."
        ),
        "disclaimer": (
            "This is a decision-support estimate, not a fertilizer dose "
            "prescription. Confirm dosage with local soil-test and "
            "crop-specific agronomy guidance."
        ),
    }


@lru_cache
def _load_fertilizer_model() -> tuple[Any, list[str]] | None:
    """Load the optional fertilizer classifier and its expected features."""
    model_path = ARTIFACT_DIR / "fertilizer_model.joblib"
    columns_path = ARTIFACT_DIR / "fertilizer_feature_columns.json"
    if not model_path.exists() or not columns_path.exists():
        return None

    import joblib

    return joblib.load(model_path), json.loads(columns_path.read_text(encoding="utf-8"))


def predict_fertilizer(features: dict[str, Any]) -> str | None:
    """Return the trained fertilizer label, or None when no model is present."""
    loaded = _load_fertilizer_model()
    if loaded is None:
        return None

    model, columns = loaded
    import pandas as pd

    frame = pd.DataFrame([{column: features[column] for column in columns}])
    return str(model.predict(frame)[0])
