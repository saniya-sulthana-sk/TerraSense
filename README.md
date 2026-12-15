# Soil Health Assessment

## Run locally

1. Create a Python environment and install `requirements.txt`.
2. Copy `.env.example` to `.env`; set `DATABASE_URL` to your PostgreSQL database and `SARVAM_API_KEY` to enable Hindi/Kannada translation and spoken diagnostics.
3. Run the API with `uvicorn app.main:app --reload --app-dir backend`.
4. In `frontend`, run `npm install` and `npm run dev`.

The Next.js frontend is an installable PWA. HTTPS is required for camera capture, service workers, and Android Chrome installation outside localhost.

## Cloud deployment

`docker compose up --build` starts PostgreSQL, the API, and PWA containers. For managed storage, set `STORAGE_BACKEND=s3` plus `S3_BUCKET`/`S3_REGION`, or `STORAGE_BACKEND=gcs` plus `GCS_BUCKET`, then install `requirements-cloud.txt`. Objects remain private; only metadata and object keys are stored in PostgreSQL.

Before production, use a managed PostgreSQL database, restrict `CORS_ORIGINS` to the PWA domain, terminate TLS at the load balancer/CDN, and run Lighthouse against the HTTPS deployment (target: PWA score ≥90).

## backend command
python -m uvicorn app.main:app --reload

## analysis
{
  "image_id": 4,
  "field_id": 0,
  "nitrogen": 40,
  "phosphorus": 30,
  "potassium": 36,
  "ph": 6.6,
  "organic_matter": 2.1,
  "moisture": 40,
  "organic_carbon": 1.2,
  "electrical_conductivity": 0.8,
  "temperature": 30,
  "humidity": 70,
  "rainfall": 0,
  "crop_type": "Rice",
  "crop_growth_stage": "Vegetative",
  "season": "Kharif",
  "irrigation_type": "Irrigated",
  "previous_crop": "Rice",
  "region": "Guntur",
  "fertilizer_used_last_season": 50,
  "yield_last_season": 4
}

## recommendations/deficiency

{
  "nitrogen": 20,
  "phosphorus": 25,
  "potassium": 50,
  "ph": 6.5,
  "organic_matter": 0.4
}

## Project Task Documentation
Detailed explanations of the modules developed for the intern assignment (Fertilizer Dosage, Crop Suitability, Soil Degradation) can be found in [PROJECT_TASK_DOCUMENTATION.md](backend/PROJECT_TASK_DOCUMENTATION.md).

## mobile

cd frontend
npm run dev -- -H 0.0.0.0

ipconfig