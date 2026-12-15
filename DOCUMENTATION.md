# AI Soil Health Assessment System - Milestone 3 Task 2

## Setup and Configuration

### Frontend (PWA)
- **Framework**: Next.js with App Router.
- **PWA Configuration**: Powered by `@ducanh2912/next-pwa`.
  - Service worker and `manifest.webmanifest` are configured in `frontend/public`.
  - Installable on Android Chrome via standard PWA prompts.
- **Localization**: Custom multilingual state management in `App.jsx`.
  - Supports English, Hindi, Telugu and Kannada.
  - Standard UI strings are translated using a `TRANSLATIONS` mapping.
- **Sarvam AI Integration**: 
  - Integrated via FastAPI backend proxy.
  - Provides regional language audio readouts of soil type, health score, pH guidance, and crop recommendations.

### Backend (FastAPI)
- **Database**: PostgreSQL with SQLAlchemy 2.0 (Mapped/mapped_column style).
- **Analysis Engine**:
  - CNN-based soil classification for photo analysis.
  - Ridge Regression for long-term soil degradation trend prediction.
  - Hybrid fusion combining visual and structured lab data.
- **Storage**: Private local or cloud-based (S3/GCS) image storage adapter.

## Key Implementation Decisions

### 1. Unified Analysis Workflow
Instead of separate "photo" and "lab" tests, the system uses a single unified `/api/analysis` endpoint. This allows for hybrid fusion where both visual features and chemical readings contribute to the final health score.

### 2. SQLAlchemy 2.0 Type Safety
The database layer was refactored to use SQLAlchemy 2.0's type-annotated style (`Mapped`). This ensures better IDE support and runtime validation, preventing common type mismatch errors.

### 3. Progressive Web App (PWA)
The app is designed to be mobile-first and offline-ready. Service workers cache the app shell and recent reports, ensuring farmers can access their data even in areas with poor rural connectivity.

### 4. Regional Language Accessibility
Recognizing the diverse demographic of Indian farmers, the app prioritizes accessibility through:
- Icon-driven UI elements.
- Multilingual text support.
- One-tap audio feedback via Sarvam AI.

## Deployment Guide
1. **Environment**: Use Docker or a virtual environment.
2. **Database**: Configure `DATABASE_URL` in `.env`.
3. **Storage**: Configure `STORAGE_BACKEND` (local, s3, or gcs).
4. **Sarvam AI**: Provide `SARVAM_API_KEY` for audio features.
