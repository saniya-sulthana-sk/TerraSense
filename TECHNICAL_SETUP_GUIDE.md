# Soil Health Assessment: Enterprise Soil Health Assessment System
## Project Documentation & Setup Guide

### 1. Project Overview
Soil Health Assessment is a professional-grade, mobile-first PWA designed for farmers to assess soil health using AI. It combines CNN-based soil classification with Ridge Regression for long-term trend analysis.

### 2. Key Features (Milestone 3 Complete)
- **PWA Capabilities**: Installable on Android/Chrome, mobile-optimized, and offline-ready via Service Workers.
- **AI Diagnostics**: Multilingual results (English, Hindi, Kannada) with integrated **Sarvam AI Voice** read-aloud functionality.
- **Long-Term Intelligence**: Automated soil degradation trend analysis using Ridge Regression.
- **Enterprise Reporting**: Comprehensive 2-page PDF report generation with embedded trend charts.
- **Premium UI**: High-fidelity Emerald/Cream interface optimized for low-end devices.

### 3. Setup Instructions

#### Backend (FastAPI)
1. **Prerequisites**: Python 3.9+, PostgreSQL.
2. **Installation**:
   ```bash
   cd backend
   pip install -r requirements.txt
   ```
3. **Configuration**: Create a `.env` file with `DATABASE_URL` and `SARVAM_API_KEY`.
4. **Run Server**:
   ```bash
   uvicorn app.main:app --reload
   ```

#### Frontend (Next.js)
1. **Prerequisites**: Node.js 18+.
2. **Installation**:
   ```bash
   cd frontend
   npm install
   ```
3. **Environment**: Set `NEXT_PUBLIC_API_URL` to your backend address.
4. **Run Development**:
   ```bash
   npm run dev
   ```
5. **Build for PWA**:
   ```bash
   npm run build
   ```

### 4. Technical Decisions
- **Ridge Regression (L2)**: Chosen for trend analysis to prevent overfitting with sparse historical data (minimum 3 records).
- **Hybrid Scoring**: Soil health scores (0-100) are derived from a combination of NPK levels and image-based soil type confidence.
- **PDF Generation**: `jsPDF` with asynchronous SVG-to-Canvas capture for high-resolution trend charts in 2-page reports.

### 5. Deployment
- **Storage**: Configured for managed object stores (AWS S3 / GCS) via `requirements-cloud.txt`.
- **Responsive Design**: Tested for full accessibility on low-end Android devices and tablets.
