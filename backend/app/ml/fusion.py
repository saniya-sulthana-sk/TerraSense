from __future__ import annotations

from typing import Any

from .structured import (
    calculate_soil_health,
    calculate_degradation_risk,
)


def hybrid_fusion(
    cnn_prediction: dict[str, Any],
    structured_features: dict[str, Any],
) -> dict[str, Any]:
    """
    Late-fusion of image and structured information.

    CNN confidence contributes 60%.
    Structured soil-health score contributes 40%.

    This is a baseline fusion strategy and should be validated
    on a held-out dataset before claiming improved accuracy.
    """

    cnn_confidence = float(
        cnn_prediction["confidence"]
    )

    structured_score = calculate_soil_health(
        structured_features
    )

    degradation = calculate_degradation_risk(
        structured_features
    )

    hybrid_score = (
        0.60 * cnn_confidence
        + 0.40 * structured_score
    )

    hybrid_score = round(
        max(0.0, min(100.0, hybrid_score)),
        2
    )

    if hybrid_score >= 75:
        status = "Healthy"
    elif hybrid_score >= 50:
        status = "Moderate"
    else:
        status = "Needs Attention"

    return {
        "soil_type": cnn_prediction["soil_type"],
        "cnn_confidence": cnn_confidence,
        "structured_health_score": structured_score,
        "hybrid_score": hybrid_score,
        "overall_status": status,
        "degradation_risk": degradation,
    }