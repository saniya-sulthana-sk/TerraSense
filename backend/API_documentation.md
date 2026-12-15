# Soil Health Assessment API

Run `uvicorn app.main:app --reload` from `backend/`. Interactive documentation is available at `http://127.0.0.1:8000/docs`.

- `GET /health` - API status
- `POST /farms` and `GET /farms` - create or list farms
- `POST /fields` - add a field to a farm
- `POST /images?field_id={field_id}` - upload a JPEG/PNG soil image
- `POST /soil-records` - save NPK, pH, moisture, and organic-matter readings
- `GET /soil-records/farm/{farm_id}` - list a farm's soil-record history
- `POST /recommendations/deficiency` - get rule-based N-P-K and pH screening
