from __future__ import annotations

from typing import Any

import numpy as np


FEATURE_NAMES = [
    "Nitrogen",
    "Phosphorus",
    "Potassium",
    "pH",
    "Organic Matter",
    "Moisture",
    "Organic Carbon",
    "Electrical Conductivity",
    "Temperature",
    "Humidity",
    "Rainfall",
]


def calculate_soil_health(features: dict[str, Any]) -> float:
    """
    Calculate a normalized soil-health score from structured soil inputs.

    This is a screening score, not a laboratory-certified soil-health index.
    """

    score = 100.0

    nitrogen = float(features.get("nitrogen", 0))
    phosphorus = float(features.get("phosphorus", 0))
    potassium = float(features.get("potassium", 0))
    ph = float(features.get("ph", 7))
    organic_matter = features.get("organic_matter")
    moisture = float(features.get("moisture", 0))
    organic_carbon = float(
        features.get("organic_carbon", 0)
    )

    # Nitrogen
    if nitrogen < 90:
        score -= min(30, (90 - nitrogen) * 0.4)

    # Phosphorus
    if phosphorus < 55:
        score -= min(20, (55 - phosphorus) * 0.4)

    # Potassium
    if potassium < 70:
        score -= min(20, (70 - potassium) * 0.4)

    # pH
    if ph < 5.0 or ph > 8.5:
        score -= 25
    elif ph < 5.5 or ph > 8.0:
        score -= 15
    elif ph < 6.0 or ph > 7.5:
        score -= 8

    # Organic matter
    if organic_matter is not None:
        organic_matter = float(organic_matter)

        if organic_matter < 0.5:
            score -= 15
        elif organic_matter < 1.0:
            score -= 7

    # Moisture
    if moisture < 20:
        score -= 8
    elif moisture > 80:
        score -= 8

    # Organic carbon
    if organic_carbon < 0.5:
        score -= 8

    return round(
        max(0.0, min(100.0, score)),
        2
    )


def calculate_degradation_risk(
    features: dict[str, Any]
) -> dict[str, Any]:

    risk = 0.0
    reasons: list[str] = []

    nitrogen = float(features.get("nitrogen", 0))
    phosphorus = float(features.get("phosphorus", 0))
    potassium = float(features.get("potassium", 0))
    ph = float(features.get("ph", 7))
    organic_carbon = float(
        features.get("organic_carbon", 0)
    )
    moisture = float(
        features.get("moisture", 0)
    )

    if nitrogen < 50:
        risk += 15
        reasons.append("Low nitrogen")

    if phosphorus < 30:
        risk += 12
        reasons.append("Low phosphorus")

    if potassium < 40:
        risk += 12
        reasons.append("Low potassium")

    if ph < 5.5 or ph > 7.5:
        risk += 15
        reasons.append("pH outside the general range")

    if organic_carbon < 0.5:
        risk += 20
        reasons.append("Low organic carbon")

    if moisture < 20:
        risk += 10
        reasons.append("Low soil moisture")

    if moisture > 80:
        risk += 8
        reasons.append("Excessive soil moisture")

    risk = round(
        min(100.0, risk),
        2
    )

    if risk < 25:
        level = "Low"
    elif risk < 50:
        level = "Moderate"
    elif risk < 75:
        level = "High"
    else:
        level = "Very High"

    return {
        "risk_index": risk,
        "risk_level": level,
        "reasons": reasons,
    }


def _vector_to_features(
    vector: np.ndarray
) -> dict[str, Any]:

    return {
        "nitrogen": float(vector[0]),
        "phosphorus": float(vector[1]),
        "potassium": float(vector[2]),
        "ph": float(vector[3]),
        "organic_matter": float(vector[4]),
        "moisture": float(vector[5]),
        "organic_carbon": float(vector[6]),
        "electrical_conductivity": float(vector[7]),
        "temperature": float(vector[8]),
        "humidity": float(vector[9]),
        "rainfall": float(vector[10]),
    }


def generate_shap_explanation(
    features: dict[str, Any]
) -> dict[str, Any]:

    try:
        import shap
    except ImportError as exc:
        raise RuntimeError(
            "SHAP is not installed. Run: pip install shap"
        ) from exc

    values = np.array(
        [[
            float(features.get("nitrogen", 0)),
            float(features.get("phosphorus", 0)),
            float(features.get("potassium", 0)),
            float(features.get("ph", 7)),
            float(features.get("organic_matter", 0)),
            float(features.get("moisture", 0)),
            float(features.get("organic_carbon", 0)),
            float(features.get("electrical_conductivity", 0)),
            float(features.get("temperature", 0)),
            float(features.get("humidity", 0)),
            float(features.get("rainfall", 0)),
        ]],
        dtype=float
    )

    # Background values represent neutral/reference soil conditions.
    background = np.array(
        [[
            70,
            40,
            50,
            6.5,
            1.5,
            50,
            1.0,
            1.0,
            25,
            60,
            500,
        ]],
        dtype=float
    )

    def model_function(x):
        results = []

        for row in x:
            row_features = _vector_to_features(row)

            results.append(
                calculate_soil_health(row_features)
            )

        return np.asarray(
            results,
            dtype=float
        )

    explainer = shap.Explainer(
        model_function,
        background,
        feature_names=FEATURE_NAMES,
        algorithm="permutation",
        seed=42,
    )

    explanation = explainer(
        values,
        max_evals=100
    )

    shap_values = np.asarray(
        getattr(explanation, "values")
    )

    if shap_values.ndim == 2:
        shap_values = shap_values[0]

    contributions = []

    for name, value, shap_value in zip(
        FEATURE_NAMES,
        values[0],
        shap_values
    ):
        contributions.append(
            {
                "feature": name,
                "value": round(float(value), 4),
                "shap_value": round(
                    float(shap_value),
                    4
                ),
                "impact": (
                    "positive"
                    if shap_value > 0
                    else "negative"
                    if shap_value < 0
                    else "neutral"
                ),
            }
        )

    contributions.sort(
        key=lambda item: abs(item["shap_value"]),
        reverse=True
    )

    return {
    "base_value": round(
        float(
            np.asarray(
                getattr(explanation, "base_values")
            ).reshape(-1)[0]
        ),
        2
    ),
    "features": contributions,
}