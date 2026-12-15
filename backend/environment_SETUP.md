# Backend setup

1. Install `requirements.txt` from the repository root using your system Python interpreter.
2. Copy `.env.example` to `.env` and set `DATABASE_URL` to your PostgreSQL connection string.
3. In `backend/`, run `python -m uvicorn app.main:app --reload`.

PostgreSQL is required. Example: `postgresql+psycopg2://postgres:password@localhost:5432/soil_health`.

> The backend config now loads the workspace root `.env` file even when `uvicorn` is started from `backend/`.
