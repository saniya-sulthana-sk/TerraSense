"""PostgreSQL SQLAlchemy connection and session dependency."""
from collections.abc import Generator
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker
from .config import get_settings

settings = get_settings()
engine = create_engine(
    settings.database_url,
    pool_pre_ping=True,
    pool_size=5,
    max_overflow=10,
    pool_recycle=1800,
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine, expire_on_commit=False)

class Base(DeclarativeBase):
    pass


def migrate_existing_schema() -> None:
    """Apply additive schema updates for databases created before new columns."""
    inspector = inspect(engine)

    if "farms" in inspector.get_table_names():
        farm_columns = {column["name"] for column in inspector.get_columns("farms")}
        if "owner_password" not in farm_columns:
            with engine.begin() as connection:
                connection.execute(
                    text("ALTER TABLE farms ADD COLUMN IF NOT EXISTS owner_password VARCHAR(256)")
                )

    if "soil_images" not in inspector.get_table_names():
        return

    columns = {column["name"]: column for column in inspector.get_columns("soil_images")}
    additions = {
        "soil_type": "VARCHAR",
        "confidence": "DOUBLE PRECISION",
    }

    with engine.begin() as connection:
        for column, column_type in additions.items():
            if column not in columns:
                connection.execute(
                    text(
                        f"ALTER TABLE soil_images "
                        f"ADD COLUMN IF NOT EXISTS {column} {column_type}"
                    )
                )

        # Older versions required farm_id, while the current upload endpoint
        # allows image uploads before a farm or field has been selected.
        if "farm_id" in columns and not columns["farm_id"]["nullable"]:
            connection.execute(
                text("ALTER TABLE soil_images ALTER COLUMN farm_id DROP NOT NULL")
            )

    if "soil_records" not in inspector.get_table_names():
        return

    record_columns = {
        column["name"]: column
        for column in inspector.get_columns("soil_records")
    }
    record_additions = {
        "field_id": "INTEGER",
        "sampled_at": "TIMESTAMP",
        "soil_type": "VARCHAR(80)",
        "soil_health_score": "DOUBLE PRECISION",
        "overall_status": "VARCHAR(40)",
        "analysis_json": "TEXT",
    }

    with engine.begin() as connection:
        for column, column_type in record_additions.items():
            if column not in record_columns:
                connection.execute(
                    text(
                        f"ALTER TABLE soil_records "
                        f"ADD COLUMN IF NOT EXISTS {column} {column_type}"
                    )
                )

        if "farm_id" in record_columns and not record_columns["farm_id"]["nullable"]:
            connection.execute(
                text("ALTER TABLE soil_records ALTER COLUMN farm_id DROP NOT NULL")
            )

        if "recorded_at" in record_columns:
            connection.execute(
                text(
                    "UPDATE soil_records SET sampled_at = recorded_at "
                    "WHERE sampled_at IS NULL"
                )
            )

def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()
