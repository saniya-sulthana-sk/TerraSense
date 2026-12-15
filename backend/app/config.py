"""Application configuration loaded from environment variables."""

from functools import lru_cache
from pathlib import Path

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


def get_dotenv_path() -> Path:
    # Prefer the repository root .env file, even when uvicorn runs from backend/.
    root_env = Path(__file__).resolve().parents[2] / ".env"
    if root_env.exists():
        return root_env
    return Path.cwd() / ".env"


class Settings(BaseSettings):
    app_name: str = "Soil Health Assessment API"
    database_url: str = "postgresql+psycopg2://postgres:postgres@localhost:5432/soil_health"
    upload_dir: str = str(Path(__file__).resolve().parents[1] / "uploads")
    max_upload_size_mb: int = 10
    pycache_dir: str = "__pycache__"
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"
    storage_backend: str = "local"
    s3_bucket: str | None = None
    s3_region: str | None = None
    gcs_bucket: str | None = None
    sarvam_api_key: str | None = None

    model_config = SettingsConfigDict(env_file=get_dotenv_path(), extra="ignore")

    @field_validator("database_url")
    @classmethod
    def validate_postgresql_url(cls, value: str) -> str:
        # Accept PostgreSQL's common URL spelling but always use the installed driver.
        if value.startswith("postgres://"):
            value = "postgresql+psycopg2://" + value.removeprefix("postgres://")
        elif value.startswith("postgresql://"):
            value = "postgresql+psycopg2://" + value.removeprefix("postgresql://")
        if not value.startswith("postgresql+psycopg2://"):
            raise ValueError("DATABASE_URL must be a PostgreSQL URL, e.g. postgresql+psycopg2://user:password@host:5432/database")
        return value


@lru_cache
def get_settings() -> Settings:
    return Settings()
