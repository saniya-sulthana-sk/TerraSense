"""Seed data for the curated soil-to-crop compatibility catalogue.

The values are screening guardrails, not regional prescriptions. They should be
reviewed by an agronomist before adding a production crop or changing a range.
"""

from sqlalchemy import select
from sqlalchemy.orm import Session

from .models import CropCompatibility


CURATED_CROPS = [
    ("Rice", "Alluvial Soil,Clay Soil", 5.0, 7.0, 40, 20, 20, "Kharif,Rabi", "Performs best with reliable water management."),
    ("Wheat", "Alluvial Soil,Black Soil", 6.0, 7.5, 45, 20, 20, "Rabi", "Avoid waterlogging during early establishment."),
    ("Maize", "Alluvial Soil,Red Soil,Black Soil", 5.8, 7.5, 45, 20, 20, "Kharif,Rabi", "Use split nitrogen applications to reduce losses."),
    ("Cotton", "Black Soil,Alluvial Soil", 5.8, 8.0, 35, 18, 30, "Kharif", "Needs well-drained soil and careful nutrient balancing."),
    ("Groundnut", "Red Soil,Laterite Soil,Alluvial Soil", 5.5, 7.0, 20, 18, 25, "Kharif,Rabi", "Avoid standing water and ensure calcium availability."),
    ("Millet", "Red Soil,Laterite Soil,Black Soil", 5.5, 8.0, 20, 12, 18, "Kharif,Rabi", "A comparatively drought-tolerant option."),
    ("Sugarcane", "Alluvial Soil,Black Soil", 6.0, 7.8, 50, 25, 35, "Kharif,Rabi", "Requires sustained moisture and a long growing season."),
    ("Pigeon Peas", "Red Soil,Black Soil,Alluvial Soil", 6.0, 8.0, 15, 12, 18, "Kharif", "A legume option that supports crop rotation."),
]


def seed_crop_catalog(db: Session) -> None:
    if db.scalar(select(CropCompatibility.id).limit(1)) is not None:
        return
    for crop in CURATED_CROPS:
        db.add(CropCompatibility(
            crop=crop[0], compatible_soil_types=crop[1], ph_min=crop[2], ph_max=crop[3],
            nitrogen_min=crop[4], phosphorus_min=crop[5], potassium_min=crop[6],
            seasons=crop[7], notes=crop[8],
        ))
    db.commit()
