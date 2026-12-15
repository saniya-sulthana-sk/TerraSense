"""FastAPI application entry point."""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.exc import SQLAlchemyError

from .database import Base, SessionLocal, engine, migrate_existing_schema
from .config import get_settings
from .crop_catalog import seed_crop_catalog
from .routers import (
    farms,
    images,
    recommendations,
    soil_records,
    assessment,
    analysis,
    trends,
    translations,
    degradation,
    auth,
    assistant,
)

settings = get_settings()


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Create required PostgreSQL tables and reference data on application start."""
    try:
        Base.metadata.create_all(bind=engine)
        migrate_existing_schema()
        with SessionLocal() as seed_session:
            seed_crop_catalog(seed_session)
    except SQLAlchemyError as exc:
        raise RuntimeError(
            "PostgreSQL connection failed. Set DATABASE_URL to a valid PostgreSQL connection string."
        ) from exc
    yield


app = FastAPI(
    title="Soil Health Assessment API",
    version="1.0.0",
    lifespan=lifespan,
)

# Explicit development/production origins from CORS_ORIGINS.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://10.85.242.230:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/", tags=["meta"])
def home():
    return {"message": "FastAPI connected to database successfully!"}


# Register every application endpoint beneath one canonical API namespace.
for router in (
    farms.router, images.router, soil_records.router, recommendations.router,
    degradation.router, assessment.router, analysis.router, trends.router,
    translations.router, auth.router, assistant.router,
):
    app.include_router(router, prefix="/api")


@app.get("/api/health", tags=["meta"])
def health():
    return {"status": "ok", "app": app.title}
