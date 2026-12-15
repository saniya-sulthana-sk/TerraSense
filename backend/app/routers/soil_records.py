"""Structured lab-test input API (Phase 1, item 1.6).

Captures NPK, pH, organic matter, moisture (+ optional environment) per field.
Historical rows per field feed the degradation-trend module in later phases.
"""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models, schemas

router = APIRouter(prefix="/soil-records", tags=["soil-records"])


@router.post("", response_model=schemas.SoilRecordOut, status_code=201)
def create_soil_record(
    payload: schemas.SoilRecordCreate, db: Session = Depends(get_db)
) -> models.SoilRecord:
    if db.get(models.Field, payload.field_id) is None:
        raise HTTPException(status_code=404, detail=f"Field {payload.field_id} not found.")

    data = payload.model_dump(exclude_none=True)
    record = models.SoilRecord(**data)
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


@router.get("/{record_id}", response_model=schemas.SoilRecordOut)
def get_soil_record(record_id: int, db: Session = Depends(get_db)) -> models.SoilRecord:
    record = db.get(models.SoilRecord, record_id)
    if record is None:
        raise HTTPException(status_code=404, detail="Soil record not found.")
    return record


@router.get("/field/{field_id}", response_model=list[schemas.SoilRecordOut])
def list_by_field(field_id: int, db: Session = Depends(get_db)) -> list[models.SoilRecord]:
    """Chronological history for a field (oldest first) — trend-ready."""
    if db.get(models.Field, field_id) is None:
        raise HTTPException(status_code=404, detail=f"Field {field_id} not found.")
    stmt = (
        select(models.SoilRecord)
        .where(models.SoilRecord.field_id == field_id)
        .order_by(models.SoilRecord.sampled_at)
    )
    return list(db.scalars(stmt))


@router.get("/farm/{farm_id}", response_model=list[schemas.SoilRecordOut])
def list_by_farm(farm_id: int, db: Session = Depends(get_db)) -> list[models.SoilRecord]:
    """Chronological history for a farm across all its fields."""
    if db.get(models.Farm, farm_id) is None:
        raise HTTPException(status_code=404, detail=f"Farm {farm_id} not found.")
    stmt = (
        select(models.SoilRecord)
        .join(models.Field)
        .where(models.Field.farm_id == farm_id)
        .order_by(models.SoilRecord.sampled_at)
    )
    return list(db.scalars(stmt))
