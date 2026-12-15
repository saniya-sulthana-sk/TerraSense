from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field
from typing import Any

class FarmCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    owner_name: str = Field(min_length=1, max_length=120)
    location: str | None = Field(default=None, max_length=255)
    area_acres: float | None = Field(default=None, gt=0)
    owner_password: str | None = Field(default=None, min_length=8, max_length=256, exclude=True)

class FarmRead(BaseModel):
    name: str
    owner_name: str
    location: str | None = None
    area_acres: float | None = None
    id: int
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


class LoginRequest(BaseModel):
    owner_name: str = Field(min_length=1, max_length=120)
    password: str = Field(min_length=1, max_length=256)


class LoginRead(BaseModel):
    farm_id: int
    name: str
    owner_name: str
    message: str


class AssistantRequest(BaseModel):
    question: str = Field(min_length=1, max_length=1000)
    farm_id: int | None = None


class AssistantRead(BaseModel):
    answer: str
    context_available: bool
    disclaimer: str

class SoilRecordCreate(BaseModel):
    field_id: int
    nitrogen: float = Field(ge=0)
    phosphorus: float = Field(ge=0)
    potassium: float = Field(ge=0)
    ph: float = Field(ge=0, le=14)
    organic_matter: float | None = Field(default=None, ge=0)
    moisture: float | None = Field(default=None, ge=0, le=100)
    notes: str | None = None


class SoilRecordRead(SoilRecordCreate):
    id: int
    sampled_at: datetime
    soil_type: str | None = None
    soil_health_score: float | None = None
    overall_status: str | None = None
    model_config = ConfigDict(from_attributes=True)


# backward-compatible alias used in some routers
class SoilRecordOut(SoilRecordRead):
    pass

class ImageRead(BaseModel):
    id: int
    field_id: int | None
    original_filename: str
    content_type: str | None

    # AI prediction
    soil_type: str | None = None
    confidence: float | None = None

    uploaded_at: datetime

    model_config = ConfigDict(from_attributes=True)


class FieldCreate(BaseModel):
    farm_id: int
    name: str = Field(min_length=1, max_length=120)
    area_acres: float | None = Field(default=None, gt=0)


class FieldUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    area_acres: float | None = Field(default=None, gt=0)


class FieldRead(FieldCreate):
    id: int
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


class DeficiencyRecommendationCreate(BaseModel):
    nitrogen: float = Field(ge=0)
    phosphorus: float = Field(ge=0)
    potassium: float = Field(ge=0)
    ph: float = Field(ge=0, le=14)
    organic_matter: float | None = Field(default=None, ge=0)


class NutrientDeficiencyRead(BaseModel):
    nutrient: str
    measured_value: float
    minimum_reference_value: float
    severity: str
    suggested_product: str


class FertilizerApplicationRead(BaseModel):
    nutrient: str
    formulation: str
    indicative_dose_kg_per_ha: str
    schedule: dict[str, float]
    safety_note: str


class DeficiencyRecommendationRead(BaseModel):
    deficiencies: list[NutrientDeficiencyRead]
    fertilizer_types: list[str]
    applications: list[FertilizerApplicationRead]
    ph_guidance: str
    disclaimer: str


class FertilizerPredictionCreate(BaseModel):
    soil_type: str = Field(alias="Soil_Type")
    soil_ph: float = Field(alias="Soil_pH", ge=0, le=14)
    soil_moisture: float = Field(alias="Soil_Moisture", ge=0, le=100)
    organic_carbon: float = Field(alias="Organic_Carbon", ge=0)
    electrical_conductivity: float = Field(alias="Electrical_Conductivity", ge=0)
    nitrogen_level: float = Field(alias="Nitrogen_Level", ge=0)
    phosphorus_level: float = Field(alias="Phosphorus_Level", ge=0)
    potassium_level: float = Field(alias="Potassium_Level", ge=0)
    temperature: float = Field(alias="Temperature")
    humidity: float = Field(alias="Humidity", ge=0, le=100)
    rainfall: float = Field(alias="Rainfall", ge=0)
    crop_type: str = Field(alias="Crop_Type")
    crop_growth_stage: str = Field(alias="Crop_Growth_Stage")
    season: str = Field(alias="Season")
    irrigation_type: str = Field(alias="Irrigation_Type")
    previous_crop: str = Field(alias="Previous_Crop")
    region: str = Field(alias="Region")
    fertilizer_used_last_season: float = Field(alias="Fertilizer_Used_Last_Season", ge=0)
    yield_last_season: float = Field(alias="Yield_Last_Season", ge=0)

    model_config = ConfigDict(populate_by_name=True)


class FertilizerPredictionRead(BaseModel):
    recommended_fertilizer: str | None
    model_available: bool
    message: str


class SoilAssessmentCreate(BaseModel):
    image_id: int
    field_id: int | None = None

    # Basic soil nutrients
    nitrogen: float = Field(ge=0)
    phosphorus: float = Field(ge=0)
    potassium: float = Field(ge=0)
    ph: float = Field(ge=0, le=14)

    organic_matter: float | None = Field(
        default=None,
        ge=0
    )

    moisture: float = Field(
        ge=0,
        le=100
    )

    # Fertilizer model features
    organic_carbon: float = Field(ge=0)
    electrical_conductivity: float = Field(ge=0)

    temperature: float
    humidity: float = Field(ge=0, le=100)
    rainfall: float = Field(ge=0)

    crop_type: str
    crop_growth_stage: str
    season: str
    irrigation_type: str
    previous_crop: str
    region: str

    fertilizer_used_last_season: float = Field(ge=0)
    yield_last_season: float = Field(ge=0)


class SoilAssessmentRead(BaseModel):
    soil_type: str
    soil_confidence: float

    deficiencies: list[NutrientDeficiencyRead]

    fertilizer_types: list[str]
    applications: list[FertilizerApplicationRead]

    recommended_fertilizer: str | None

    ph_guidance: str

    disclaimer: str


class DegradationRiskRead(BaseModel):
    risk_index: float
    risk_level: str
    reasons: list[str]


class HybridFusionRead(BaseModel):
    soil_type: str
    cnn_confidence: float
    structured_health_score: float
    hybrid_score: float
    overall_status: str
    degradation_risk: DegradationRiskRead


class GradCAMRead(BaseModel):
    predicted_class: str
    confidence: float
    activation_peak: float | None = None
    heatmap_base64: str


class SHAPFeatureRead(BaseModel):
    feature: str
    value: float
    shap_value: float
    impact: str


class SHAPRead(BaseModel):
    base_value: float
    features: list[SHAPFeatureRead]


class CropRecommendationRead(BaseModel):
    crop: str
    confidence: float
    compatibility_score: float
    rationale: list[str]


class DegradationTrendRead(BaseModel):
    field_id: int
    observations: int
    current_health_score: float | None
    predicted_health_score_90_days: float | None
    slope_per_30_days: float | None
    trend: str
    model: str


class TranslationRequest(BaseModel):
    text: str = Field(min_length=1, max_length=2000)
    language: str


class TranslationRead(BaseModel):
    translated_text: str
    language: str


class SpeechRequest(BaseModel):
    text: str = Field(min_length=1, max_length=2500)
    language: str


class SpeechRead(BaseModel):
    audio_base64: str
    mime_type: str


class SoilAnalysisRead(BaseModel):
    id: int
    field_id: int | None = None
    sampled_at: datetime | None = None
    soil_type: str
    soil_confidence: float

    # Original measurements are retained for the report detail and PDF export.
    nitrogen: float | None = None
    phosphorus: float | None = None
    potassium: float | None = None
    ph: float | None = None
    organic_matter: float | None = None
    moisture: float | None = None
    organic_carbon: float | None = None
    electrical_conductivity: float | None = None
    temperature: float | None = None
    humidity: float | None = None
    rainfall: float | None = None
    region: str | None = None
    crop_type: str | None = None
    overall_status: str | None = None

    soil_health_score: float

    deficiencies: list[NutrientDeficiencyRead]

    fertilizer_types: list[str]
    applications: list[FertilizerApplicationRead]

    recommended_crops: list[CropRecommendationRead]

    ph_guidance: str

    degradation_risk: DegradationRiskRead
    degradation_trend: DegradationTrendRead | None = None

    hybrid_fusion: HybridFusionRead

    gradcam: GradCAMRead

    shap: SHAPRead

    disclaimer: str
