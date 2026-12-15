# 🌱 TerraSense – AI-Powered Soil Health Assessment System

<p align="center">
  <strong>Intelligent Soil Analysis • Nutrient Diagnostics • Sustainable Agriculture</strong>
</p>

<p align="center">
  An AI-powered soil intelligence platform that helps farmers understand soil conditions, identify nutrient deficiencies, and make informed agricultural decisions.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.9%2B-blue?logo=python" alt="Python">
  <img src="https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi" alt="FastAPI">
  <img src="https://img.shields.io/badge/Next.js-Frontend-black?logo=next.js" alt="Next.js">
  <img src="https://img.shields.io/badge/PyTorch-Deep%20Learning-ee4c2c?logo=pytorch" alt="PyTorch">
  <img src="https://img.shields.io/badge/PostgreSQL-Database-4169e1?logo=postgresql" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/PWA-Installable-purple" alt="PWA">
</p>

---

## 📌 Table of Contents

- [1. Project Overview](#-1-project-overview)
- [2. Problem Statement](#-2-problem-statement)
- [3. Key Features](#-3-key-features)
- [4. System Architecture](#-4-system-architecture)
- [5. Complete Application Workflow](#-5-complete-application-workflow)
- [6. Machine Learning Workflow](#-6-machine-learning-workflow)
- [7. Technology Stack](#-7-technology-stack)
- [8. Project Structure](#-8-project-structure)
- [9. Installation and Setup](#-9-installation-and-setup)
- [10. Environment Configuration](#-10-environment-configuration)
- [11. API Usage Examples](#-11-api-usage-examples)
- [12. Cloud Deployment](#-12-cloud-deployment)
- [13. Progressive Web App](#-13-progressive-web-app)
- [14. Documentation](#-14-documentation)
- [15. Future Enhancements](#-15-future-enhancements)

---

## 🌾 1. Project Overview

**TerraSense** is an AI-powered soil health assessment platform designed to make soil analysis more accessible, intelligent, and understandable.

The system combines computer vision, machine learning, soil parameter analysis, and agricultural recommendation systems to provide meaningful insights into soil conditions.

Users can upload soil images, enter laboratory soil measurements, manage farms and fields, and receive AI-assisted soil health assessments.

The platform also provides crop suitability recommendations, fertilizer guidance, soil degradation trend analysis, multilingual accessibility, and downloadable reports.

### 🎯 Project Vision

To empower farmers with accessible AI-driven soil intelligence and support better agricultural decision-making through data-based insights.

---

## ❗ 2. Problem Statement

Traditional soil testing and interpretation can be difficult for farmers because of:

- Limited access to soil testing facilities.
- Difficulty understanding soil nutrient measurements.
- Lack of timely nutrient deficiency information.
- Challenges in selecting suitable crops and fertilizers.
- Limited access to understandable agricultural information.
- Difficulty tracking changes in soil health over time.

### 💡 Our Solution

TerraSense provides a unified platform that combines soil image classification and structured soil measurements to generate understandable soil health insights and agricultural recommendations.

---

## 🚀 3. Key Features

### 🔬 AI-Based Soil Classification
- Upload soil images for analysis.
- CNN-based soil classification using ResNet18.
- Image preprocessing and prediction.
- Soil classification results with confidence information.

### 🧪 Soil Health Assessment
- Enter soil laboratory measurements.
- Analyze Nitrogen (N), Phosphorus (P), and Potassium (K).
- Evaluate pH, organic matter, moisture, and other parameters.
- Generate a combined soil health assessment.

### 🌿 Nutrient Deficiency Detection
- Identify potential nutrient deficiencies.
- Analyze NPK and soil-related parameters.
- Provide deficiency-related insights.

### 🌾 Crop Recommendation
- Evaluate soil conditions and agricultural parameters.
- Identify potentially suitable crops.
- Consider regional and seasonal information.

### 🧴 Fertilizer Recommendation
- Generate fertilizer recommendations based on soil conditions.
- Support nutrient management decisions.
- Provide fertilizer-related guidance.

### 📉 Soil Degradation Analysis
- Analyze historical soil assessment records.
- Estimate long-term soil health trends using Ridge Regression.
- Visualize changes in soil conditions.

### 📊 Dashboard and Farm Management
- Manage farms and fields.
- View previous soil assessments.
- Track soil health information.
- Access analysis history.

### 📄 PDF Reports
- Generate downloadable soil assessment reports.
- Include soil health information and trend charts.
- Present results in a structured format.

### 🌐 Multilingual Accessibility
- English, Hindi, Telugu, and Kannada interface support.
- Regional-language audio assistance through Sarvam AI integration.
- Voice-based reading of important soil diagnostic information.

### 📱 Progressive Web App
- Mobile-first responsive interface.
- Installable on supported devices.
- Service-worker-based application caching.
- Designed to support access in areas with limited connectivity.

---

## 🏗️ 4. System Architecture

TerraSense follows a frontend-backend architecture with separate machine learning, database, and storage components.

```mermaid
flowchart TB
    USER["👨‍🌾 Farmer / User"]

    subgraph FRONTEND["Frontend Layer"]
        UI["Next.js Application"]
        AUTH["Authentication Screens"]
        DASH["Dashboard and Farm Management"]
        INPUT["Soil Image and Lab Data Input"]
        RESULTS["Analysis Results and Reports"]
    end

    subgraph BACKEND["Backend Layer"]
        API["FastAPI REST API"]
        AUTHAPI["Authentication and User APIs"]
        ANALYSIS["Soil Analysis Service"]
        RECOMMEND["Recommendation Services"]
        TREND["Degradation Analysis"]
    end

    subgraph ML["Machine Learning Layer"]
        CNN["ResNet18 CNN"]
        STRUCT["Structured ML Models"]
        FUSION["Hybrid Fusion"]
        REG["Ridge Regression"]
    end

    subgraph DATA["Data and Storage Layer"]
        DB[("PostgreSQL")]
        STORAGE["Local / S3 / GCS Storage"]
        DATASET["Agricultural Datasets"]
        MODELS["Trained Model Files"]
    end

    EXTERNAL["Sarvam AI Services"]

    USER --> UI
    UI --> AUTH
    UI --> DASH
    UI --> INPUT
    UI --> RESULTS

    UI <--> API
    API --> AUTHAPI
    API --> ANALYSIS
    API --> RECOMMEND
    API --> TREND

    ANALYSIS --> CNN
    ANALYSIS --> STRUCT
    CNN --> FUSION
    STRUCT --> FUSION

    RECOMMEND --> STRUCT
    TREND --> REG

    API <--> DB
    API <--> STORAGE
    CNN --> MODELS
    STRUCT --> MODELS
    STRUCT --> DATASET

    API <--> EXTERNAL
```

### Architecture Components

| Component | Responsibility |
|---|---|
| Next.js | Frontend and user interface |
| FastAPI | Backend APIs and application logic |
| PostgreSQL | Persistent application data |
| PyTorch | CNN-based soil image classification |
| XGBoost | Structured prediction models |
| Hybrid Fusion | Combines image-based and structured analysis |
| Ridge Regression | Soil degradation trend analysis |
| Local / S3 / GCS | Soil image storage |
| Sarvam AI | Regional-language voice functionality |

---

## 🔄 5. Complete Application Workflow

The following diagram explains the overall user journey and soil assessment process.

<img width="1568" height="3920" alt="image" src="https://github.com/user-attachments/assets/b41d7e10-5786-4c40-8486-46c012bad25b" />

### Workflow Explanation

1. **User Authentication:** Users register or log in.
2. **Farm Selection:** Users create or select their farm and field.
3. **Soil Data Collection:** Users upload a soil image and enter available laboratory measurements.
4. **Backend Processing:** FastAPI receives and validates the assessment information.
5. **Image Analysis:** The CNN model processes the uploaded soil image.
6. **Structured Analysis:** Machine learning models analyze the numerical soil parameters.
7. **Hybrid Assessment:** Visual and structured information contribute to the soil health assessment.
8. **Recommendations:** The platform generates nutrient, crop, and fertilizer-related insights.
9. **Result Storage:** Assessment information is stored for future reference.
10. **Reports and Trends:** Users can review reports and historical soil health information.

---

## 🧠 6. Machine Learning Workflow

TerraSense combines computer vision and structured machine learning to analyze soil information.

### 6.1 CNN-Based Soil Classification

The image classification component uses a ResNet18-based CNN model.

**Processing Pipeline:**

<img width="1512" height="1804" alt="image" src="https://github.com/user-attachments/assets/3758a786-802f-473c-8dd2-3efa86dd0eb9" />


## 💻 7. Technology Stack
<img width="3614" height="1176" alt="image" src="https://github.com/user-attachments/assets/17659f7e-1684-4821-ba6c-aca0104cbe16" />



| Category | Technologies |
|---|---|
| Frontend | Next.js, React, JavaScript |
| Styling | CSS, Tailwind CSS |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy 2.0 |
| Deep Learning | PyTorch |
| Image Classification | ResNet18 |
| Structured ML | XGBoost |
| Trend Prediction | Ridge Regression |
| Data Processing | Pandas, NumPy |
| Image Processing | Pillow |
| Authentication | Backend authentication APIs |
| Cloud Storage | AWS S3 / Google Cloud Storage |
| Voice Integration | Sarvam AI |
| Reporting | jsPDF |
| Deployment | Docker, Docker Compose |
| Application Type | Progressive Web App |

---

## 📁 8. Project Structure

```text
TerraSense/
│
├── backend/
│   ├── app/
│   │   ├── ml/
│   │   │   ├── cnn.py
│   │   │   ├── fusion.py
│   │   │   └── structured.py
│   │   │
│   │   ├── routers/
│   │   │   ├── analysis.py
│   │   │   ├── assessment.py
│   │   │   ├── auth.py
│   │   │   ├── farms.py
│   │   │   ├── recommendations.py
│   │   │   └── soil_records.py
│   │   │
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── predictor.py
│   │   ├── preprocessing.py
│   │   └── recommendations.py
│   │
│   └── API_documentation.md
│
├── frontend/
│   ├── app/
│   │   ├── components/
│   │   ├── globals.css
│   │   ├── layout.jsx
│   │   └── page.jsx
│   │
│   ├── public/
│   │   ├── fonts/
│   │   ├── manifest.webmanifest
│   │   └── service worker files
│   │
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── lib/
│   │   └── screens/
│   │
│   ├── package.json
│   └── next.config.mjs
│
├── data/
│   ├── Crop_recommendation.csv
│   └── fertilizer_recommendation.csv
│
├── models/
│   ├── cnn/
│   │   ├── soil_model_resnet18.pth
│   │   └── soil_class_names.json
│   │
│   └── structured/
│       ├── crop_xgb.json
│       ├── fertilizer_xgb.json
│       ├── deficiency_n_xgb.json
│       ├── deficiency_p_xgb.json
│       ├── deficiency_k_xgb.json
│       └── deficiency_ph_xgb.json
│
├── notebooks/
│   ├── CNN_Soil_Model_Training.ipynb
│   ├── crop-recommendation.ipynb
│   └── deficiency-prediction.ipynb
│
├── postman/
│
├── .env.example
├── .gitignore
├── docker-compose.yml
├── requirements.txt
├── requirements-cloud.txt
├── DOCUMENTATION.md
├── TECHNICAL_SETUP_GUIDE.md
└── README.md
```

---

## ⚙️ 9. Installation and Setup

Follow these instructions to run TerraSense locally.

### Prerequisites

Install the following:

- Python 3.9 or higher.
- Node.js and npm.
- PostgreSQL.
- Git.
- A code editor such as Visual Studio Code.

### Step 1: Clone the Repository

```bash
git clone https://github.com/saniya-sulthana-sk/TerraSense.git
cd TerraSense
```

### Step 2: Create a Python Environment

```bash
python -m venv .venv
```

Activate the environment.

**Windows:**

```powershell
.venv\Scripts\activate
```

**Linux / macOS:**

```bash
source .venv/bin/activate
```

### Step 3: Install Backend Dependencies

From the project root:

```bash
pip install -r requirements.txt
```

### Step 4: Configure Environment Variables

Copy the example configuration:

**Windows:**

```powershell
Copy-Item .env.example .env
```

**Linux / macOS:**

```bash
cp .env.example .env
```

Update the required values in `.env`.

### Step 5: Start the Backend

From the project root:

```bash
python -m uvicorn app.main:app --reload --app-dir backend
```

The backend API should now be available at:

```text
http://127.0.0.1:8000
```

FastAPI interactive documentation:

```text
http://127.0.0.1:8000/docs
```

### Step 6: Install Frontend Dependencies

Open another terminal:

```bash
cd frontend
npm install
```

### Step 7: Configure Frontend API URL

Configure `NEXT_PUBLIC_API_URL` in the frontend environment file according to your backend address.

For local development, the API address is:

```text
http://127.0.0.1:8000
```

### Step 8: Start the Frontend

```bash
npm run dev
```

Open the application:

```text
http://localhost:3000
```

### Step 9: Build for Production

```bash
npm run build
```

---

## 🔐 10. Environment Configuration

The application uses environment variables to configure database access, external services, storage, and application behavior.

Important configuration values include:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL database connection |
| `SARVAM_API_KEY` | Sarvam AI integration |
| `NEXT_PUBLIC_API_URL` | Frontend backend API address |
| `CORS_ORIGINS` | Allowed frontend origins |
| `STORAGE_BACKEND` | Storage provider selection |
| `S3_BUCKET` | AWS S3 bucket |
| `S3_REGION` | AWS region |
| `GCS_BUCKET` | Google Cloud Storage bucket |

Refer to `.env.example` for the configuration template.

**Security Notes:**

- Never commit your actual `.env` file.
- Never expose API keys or database passwords.
- Use environment variables for production secrets.
- Restrict CORS origins in production.
- Keep uploaded soil images private.

---

## 🔌 11. API Usage Examples

TerraSense uses FastAPI to expose backend functionality.

### Example 1: Soil Analysis

Example JSON payload:

```json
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
```

### Example 2: Nutrient Deficiency / Recommendation Input

```json
{
  "nitrogen": 20,
  "phosphorus": 25,
  "potassium": 50,
  "ph": 6.5,
  "organic_matter": 0.4
}
```

These are example request payloads. Refer to the backend API documentation and FastAPI `/docs` page for the actual endpoint paths, validation requirements, and response formats.

---

## ☁️ 12. Cloud Deployment

TerraSense supports containerized deployment through Docker Compose.

### Start the Application

From the project root:

```bash
docker compose up --build
```

This starts the configured:

- PostgreSQL database.
- FastAPI backend.
- Next.js PWA frontend.

### Cloud Storage Configuration

TerraSense supports different image storage options.

**Local Storage**

```env
STORAGE_BACKEND=local
```

**AWS S3**

```env
STORAGE_BACKEND=s3
S3_BUCKET=your-bucket-name
S3_REGION=your-region
```

**Google Cloud Storage**

```env
STORAGE_BACKEND=gcs
GCS_BUCKET=your-bucket-name
```

For cloud storage deployments, install the additional dependencies:

```bash
pip install -r requirements-cloud.txt
```

Uploaded objects remain private. PostgreSQL stores associated metadata and object keys.

### Production Recommendations

Before deploying to production:

1. Use a managed PostgreSQL database.
2. Configure production environment variables.
3. Restrict `CORS_ORIGINS` to the deployed frontend domain.
4. Enable HTTPS through a load balancer or CDN.
5. Configure secure cloud storage permissions.
6. Run Lighthouse against the HTTPS deployment.
7. Target a PWA performance score of 90 or higher.

---

## 📱 13. Progressive Web App (PWA)

TerraSense is designed as an installable Progressive Web App.

### PWA Capabilities

- Mobile-responsive interface.
- Installable application experience.
- Service-worker-based caching.
- Web application manifest.
- Camera capture support.
- Access to cached application resources.

### Running on a Mobile Device

To access the development server from a mobile device on the same network:

```bash
cd frontend
npm run dev -- -H 0.0.0.0
```

Find your computer's local IP address:

**Windows:**

```powershell
ipconfig
```

Then open the frontend using your computer's local network IP address and port `3000`.

For example:

```text
http://YOUR_LOCAL_IP:3000
```

**Note:** HTTPS is required for camera capture, service workers, and Android Chrome PWA installation outside localhost. Use a secure HTTPS deployment for production testing.

---

## 📚 14. Documentation

Additional project documentation:

| Document | Description |
|---|---|
| [DOCUMENTATION.md](DOCUMENTATION.md) | Implementation decisions and milestone documentation |
| [TECHNICAL_SETUP_GUIDE.md](TECHNICAL_SETUP_GUIDE.md) | Technical architecture and setup guide |
| [Backend API Documentation](backend/API_documentation.md) | Backend API information |
| [Project Task Documentation](backend/PROJECT_TASK_DOCUMENTATION.md) | Fertilizer dosage, crop suitability, and soil degradation task documentation |

---

## 🔮 15. Future Enhancements

Potential areas for further development include:

- More advanced soil classification models.
- Expanded agricultural datasets.
- Improved personalized crop recommendations.
- Additional regional language support.
- More advanced soil health forecasting.
- Enhanced offline functionality.
- Integration with additional agricultural information sources.
- Expanded farm analytics and reporting.

---

## 🌍 Project Repository

**TerraSense – AI-Powered Soil Health Assessment System**

GitHub: https://github.com/saniya-sulthana-sk/TerraSense

---

<p align="center">
  <strong>🌱 TerraSense</strong><br>
  Making Soil Intelligence More Accessible Through AI.
</p>
