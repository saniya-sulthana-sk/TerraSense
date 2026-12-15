"""Farm & Field CRUD (supporting item 1.3 / per-field record keeping)."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models, schemas

router = APIRouter(tags=["farms"])


@router.post("/farms", response_model=schemas.FarmRead, status_code=201)
def create_farm(payload: schemas.FarmCreate, db: Session = Depends(get_db)) -> models.Farm:
    farm = models.Farm(**payload.model_dump())
    db.add(farm)
    db.commit()
    db.refresh(farm)
    return farm


@router.get("/farms", response_model=list[schemas.FarmRead])
def list_farms(db: Session = Depends(get_db)) -> list[models.Farm]:
    return list(db.scalars(select(models.Farm).order_by(models.Farm.id)))


@router.post("/fields", response_model=schemas.FieldRead, status_code=201)
def create_field(payload: schemas.FieldCreate, db: Session = Depends(get_db)) -> models.Field:
    if db.get(models.Farm, payload.farm_id) is None:
        raise HTTPException(status_code=404, detail=f"Farm {payload.farm_id} not found.")
    field = models.Field(**payload.model_dump())
    db.add(field)
    db.commit()
    db.refresh(field)
    return field


@router.get("/farms/{farm_id}/fields", response_model=list[schemas.FieldRead])
def list_fields(farm_id: int, db: Session = Depends(get_db)) -> list[models.Field]:
    if db.get(models.Farm, farm_id) is None:
        raise HTTPException(status_code=404, detail=f"Farm {farm_id} not found.")
    stmt = select(models.Field).where(models.Field.farm_id == farm_id).order_by(models.Field.id)
    return list(db.scalars(stmt))


@router.put("/fields/{field_id}", response_model=schemas.FieldRead)
def update_field(
    field_id: int,
    payload: schemas.FieldUpdate,
    db: Session = Depends(get_db),
) -> models.Field:
    field = db.get(models.Field, field_id)
    if field is None:
        raise HTTPException(status_code=404, detail=f"Field {field_id} not found.")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(field, key, value)
    db.commit()
    db.refresh(field)
    return field


@router.delete("/fields/{field_id}", status_code=204)
def delete_field(field_id: int, db: Session = Depends(get_db)) -> None:
    field = db.get(models.Field, field_id)
    if field is None:
        raise HTTPException(status_code=404, detail=f"Field {field_id} not found.")
    db.delete(field)
    db.commit()
