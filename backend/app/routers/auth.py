import hashlib
import hmac
import secrets

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session
from ..database import get_db
from .. import models, schemas

router = APIRouter(tags=["auth"])


def _hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.scrypt(password.encode(), salt=salt, n=16384, r=8, p=1)
    return f"scrypt${salt.hex()}${digest.hex()}"


def _verify_password(password: str, stored: str | None) -> bool:
    if not stored:
        return True
    if stored.startswith("scrypt$"):
        _, salt_hex, digest_hex = stored.split("$", 2)
        digest = hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt_hex), n=16384, r=8, p=1)
        return hmac.compare_digest(digest.hex(), digest_hex)
    # Upgrade accounts created before password hashing was introduced.
    return hmac.compare_digest(stored, password)

@router.post("/login", response_model=schemas.LoginRead)
def login(payload: schemas.LoginRequest, db: Session = Depends(get_db)):
    stmt = select(models.Farm).where(models.Farm.owner_name == payload.owner_name)
    farm = db.execute(stmt).scalar_one_or_none()

    if not farm:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid owner name"
        )

    if not _verify_password(payload.password, farm.owner_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid password"
        )

    return {
        "farm_id": farm.id,
        "name": farm.name,
        "owner_name": farm.owner_name,
        "message": "Login successful"
    }

@router.post("/register", response_model=schemas.FarmRead, status_code=201)
def register(payload: schemas.FarmCreate, db: Session = Depends(get_db)):
    # Check if owner already exists
    stmt = select(models.Farm).where(models.Farm.owner_name == payload.owner_name)
    existing = db.execute(stmt).scalar_one_or_none()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Owner name already registered"
        )

    data = payload.model_dump()
    password = data.pop('owner_password', None)
    farm = models.Farm(**data, owner_password=_hash_password(password) if password else None)
    db.add(farm)
    db.commit()
    db.refresh(farm)
    return farm


