"""Long-term soil degradation prediction using Ridge Regression."""

from __future__ import annotations

from typing import Any

import numpy as np
from sklearn.linear_model import Ridge
from sqlalchemy import select
from sqlalchemy.orm import Session

from .ml.structured import calculate_soil_health
from .models import SoilRecord


# Ridge Regression configuration
RIDGE_ALPHA = 1.0
MINIMUM_RECORDS = 3


def _record_score(record: SoilRecord) -> float:
    """Calculate soil-health score for one historical record."""

    return float(
        calculate_soil_health(
            {
                "nitrogen": record.nitrogen,
                "phosphorus": record.phosphorus,
                "potassium": record.potassium,
                "ph": record.ph,
                "organic_matter": record.organic_matter,
                "moisture": (
                    record.moisture
                    if record.moisture is not None
                    else 50
                ),
                "organic_carbon": 1.0,
            }
        )
    )


def predict_degradation_trend(
    db: Session,
    field_id: int,
) -> dict[str, Any]:
    """
    Predict long-term soil-health trend for a field using Ridge Regression.

    Approach:
    1. Retrieve all historical soil records for the given field_id, ordered by date.
    2. Calculate a consolidated 'soil health score' for each record using the
       internal structured-data scoring algorithm.
    3. Convert the timestamps into numerical 'days from baseline' values.
    4. Fit a Ridge Regression model (L2 penalty) to the health scores over time.
    5. Extrapolate the trend 90 days into the future.
    6. Determine the overall trend status (Improving, Stable, Declining) based
       on the regression slope.

    Inputs:
    - db: SQLAlchemy database session.
    - field_id: Unique identifier for the field to analyze.

    Outputs:
    - current_health_score: The health score of the most recent record.
    - predicted_health_score_90_days: The estimated score 3 months from now.
    - trend: Human-readable trend descriptor.
    - history: List of historical points for visualization.

    Assumptions:
    - At least 3 dated records are required to establish a meaningful trend.
    - Soil degradation follows a primarily linear path in the short term.
    """

    # ---------------------------------------------------------
    # 1. READ HISTORICAL SOIL RECORDS
    # ---------------------------------------------------------

    records = list(
        db.scalars(
            select(SoilRecord)
            .where(SoilRecord.field_id == field_id)
            .order_by(SoilRecord.sampled_at)
        ).all()
    )

    # ---------------------------------------------------------
    # 2. HANDLE NO RECORDS
    # ---------------------------------------------------------

    if not records:
        return {
            "field_id": field_id,
            "observations": 0,
            "current_health_score": None,
            "predicted_health_score_90_days": None,
            "slope_per_30_days": None,
            "trend": "Insufficient history",
            "history": [],
            "model": "Ridge Regression",
        }

    # ---------------------------------------------------------
    # 3. KEEP ONLY DATED RECORDS
    # ---------------------------------------------------------

    valid_records = [
        record
        for record in records
        if record.sampled_at is not None
    ]

    if len(valid_records) < MINIMUM_RECORDS:
        history = [
            {
                "date": record.sampled_at.isoformat()
                if record.sampled_at
                else None,
                "health_score": round(
                    _record_score(record),
                    2,
                ),
            }
            for record in valid_records
        ]

        current_score = (
            history[-1]["health_score"]
            if history
            else None
        )

        return {
            "field_id": field_id,
            "observations": len(valid_records),
            "current_health_score": current_score,
            "predicted_health_score_90_days": None,
            "slope_per_30_days": None,
            "trend": "Insufficient history",
            "history": history,
            "model": (
                "Ridge Regression "
                "(requires at least 3 dated readings)"
            ),
        }

    # ---------------------------------------------------------
    # 4. CALCULATE SOIL HEALTH SCORES
    # ---------------------------------------------------------

    scores = np.asarray(
        [
            _record_score(record)
            for record in valid_records
        ],
        dtype=np.float64,
    )

    # ---------------------------------------------------------
    # 5. CONVERT DATES TO DAYS
    # ---------------------------------------------------------

    baseline = valid_records[0].sampled_at

    days = np.asarray(
        [
            (
                record.sampled_at - baseline
            ).total_seconds() / 86400.0
            for record in valid_records
        ],
        dtype=np.float64,
    )

    # Ridge requires 2D input
    x = days.reshape(-1, 1)
    y = scores

    # ---------------------------------------------------------
    # 6. TRAIN RIDGE REGRESSION
    # ---------------------------------------------------------

    regression = Ridge(
        alpha=RIDGE_ALPHA,
    )

    regression.fit(
        x,
        y,
    )

    # ---------------------------------------------------------
    # 7. PREDICT 90 DAYS INTO FUTURE
    # ---------------------------------------------------------

    future_day = np.asarray(
        [
            [
                days[-1] + 90.0
            ]
        ],
        dtype=np.float64,
    )

    prediction = float(
        regression.predict(
            future_day
        )[0]
    )

    # Keep score between 0 and 100
    prediction = float(
        np.clip(
            prediction,
            0.0,
            100.0,
        )
    )

    # ---------------------------------------------------------
    # 8. CALCULATE TREND
    # ---------------------------------------------------------

    slope_per_day = float(
        regression.coef_[0]
    )

    slope_per_30_days = (
        slope_per_day * 30.0
    )

    if slope_per_30_days > 1:
        trend = "Improving"

    elif slope_per_30_days < -1:
        trend = "Declining"

    else:
        trend = "Stable"

    # ---------------------------------------------------------
    # 9. PREPARE HISTORY FOR FRONTEND CHART
    # ---------------------------------------------------------

    history = []

    for record, score in zip(
        valid_records,
        scores,
    ):
        history.append(
            {
                "date": record.sampled_at.isoformat(),
                "health_score": round(
                    float(score),
                    2,
                ),
                "nitrogen": record.nitrogen,
                "phosphorus": record.phosphorus,
                "potassium": record.potassium,
                "ph": record.ph,
                "organic_matter": record.organic_matter,
                "moisture": record.moisture,
            }
        )

    # ---------------------------------------------------------
    # 10. RETURN RESULT
    # ---------------------------------------------------------

    return {
        "field_id": field_id,
        "observations": len(valid_records),

        "current_health_score": round(
            float(scores[-1]),
            2,
        ),

        "predicted_health_score_90_days": round(
            prediction,
            2,
        ),

        "slope_per_30_days": round(
            slope_per_30_days,
            2,
        ),

        "trend": trend,

        "history": history,

        "model": (
            "Ridge Regression "
            "on dated soil-health scores"
        ),
    }