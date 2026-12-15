from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from .database import Base


class Farm(Base):
    __tablename__ = "farms"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    owner_name = Column(String(120), nullable=False)
    location = Column(String(255), nullable=True)
    area_acres = Column(Float, nullable=True)
    owner_password = Column(String(256), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    fields = relationship("Field", back_populates="farm", cascade="all, delete-orphan")


class SoilRecord(Base):
    __tablename__ = "soil_records"

    id = Column(Integer, primary_key=True, index=True)
    field_id = Column(Integer, ForeignKey("fields.id"), nullable=False, index=True)
    nitrogen = Column(Float, nullable=False)
    phosphorus = Column(Float, nullable=False)
    potassium = Column(Float, nullable=False)
    ph = Column(Float, nullable=False)
    organic_matter = Column(Float, nullable=True)
    moisture = Column(Float, nullable=True)
    notes = Column(Text, nullable=True)
    soil_type = Column(String(80), nullable=True)
    soil_health_score = Column(Float, nullable=True)
    overall_status = Column(String(40), nullable=True)
    analysis_json = Column(Text, nullable=True)

    # Legacy field required by schema NOT NULL constraint
    recorded_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    sampled_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    field = relationship("Field", back_populates="soil_records")


class SoilImage(Base):
    __tablename__ = "soil_images"

    id = Column(Integer, primary_key=True, index=True)
    field_id = Column(Integer, ForeignKey("fields.id"), nullable=True, index=True)

    file_path = Column(String, nullable=False)
    original_filename = Column(String, nullable=False)
    content_type = Column(String, nullable=True)

    # AI prediction
    soil_type = Column(String, nullable=True)
    confidence = Column(Float, nullable=True)

    uploaded_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    field = relationship("Field", back_populates="images")

    
class Field(Base):
    __tablename__ = "fields"

    id = Column(Integer, primary_key=True, index=True)
    farm_id = Column(Integer, ForeignKey("farms.id"), nullable=False, index=True)
    name = Column(String(120), nullable=False)
    area_acres = Column(Float, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    farm = relationship("Farm", back_populates="fields")
    soil_records = relationship("SoilRecord", back_populates="field", cascade="all, delete-orphan")
    images = relationship("SoilImage", back_populates="field", cascade="all, delete-orphan")


class CropCompatibility(Base):
    """Curated agronomy constraints used alongside the crop classifier."""

    __tablename__ = "crop_compatibilities"

    id = Column(Integer, primary_key=True)
    crop = Column(String(80), nullable=False, unique=True, index=True)
    compatible_soil_types = Column(String(255), nullable=False)
    ph_min = Column(Float, nullable=False)
    ph_max = Column(Float, nullable=False)
    nitrogen_min = Column(Float, nullable=False)
    phosphorus_min = Column(Float, nullable=False)
    potassium_min = Column(Float, nullable=False)
    seasons = Column(String(120), nullable=False)
    notes = Column(Text, nullable=False)
