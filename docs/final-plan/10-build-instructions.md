# AccessAI: Complete Developer Build & Setup Instructions

**Document:** `docs/final-plan/10-build-instructions.md`  
**Status:** Canonical Implementation Specification  
**Version:** 1.0  
**Target:** Software Engineers, Contributors, and Autonomous Agents  

---

## 1. Prerequisites

Ensure your development machine has the following tools installed before beginning:

| Software | Minimum Version | Verification Command |
| :--- | :--- | :--- |
| **Git** | 2.40+ | `git --version` |
| **Python** | 3.12.0+ | `python --version` |
| **Node.js** | 20.0.0+ (LTS) | `node --version` |
| **npm** | 10.0.0+ | `npm --version` |
| **Docker & Docker Compose** | 24.0+ | `docker compose version` |

---

## 2. Quickstart: Step-by-Step Local Setup

### Step 1: Clone and Configure Environment

```bash
# 1. Clone the repository (or navigate to existing workspace)
cd "e:\Projects\Access AI"

# 2. Copy the environment configuration template
cp .env.example .env
```

Open `.env` in your text editor and ensure the following keys are populated:
```ini
ENVIRONMENT=development
DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/accessai_dev
REDIS_URL=redis://localhost:6379/0
JWT_SECRET=dev_jwt_secret_key_change_in_production_min_32_chars_long
JWT_REFRESH_SECRET=dev_refresh_secret_key_change_in_production_min_32
AI_PROVIDER=gemini
GEMINI_API_KEY=your_actual_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

---

### Step 2: Start Supporting Services (Database & Cache)

Use Docker Compose to start PostgreSQL 16 (with `pgvector` enabled) and Redis:

```bash
# Start PostgreSQL and Redis in the background
docker compose up -d postgres redis

# Verify both containers are healthy
docker compose ps
```

*Note: The included `docker-compose.yml` automatically executes `CREATE EXTENSION IF NOT EXISTS vector;` during database initialization.*

---

### Step 3: Backend Setup & Migrations

```bash
# 1. Create and activate a Python virtual environment
python -m venv .venv

# On Windows (PowerShell):
.venv\Scripts\Activate.ps1
# On macOS / Linux:
# source .venv/bin/activate

# 2. Upgrade pip and install all backend dependencies
pip install --upgrade pip
pip install -r requirements.txt

# 3. Apply database migrations to create all 11 core tables
alembic upgrade head

# 4. Seed verified Pakistani educational opportunities (21 curated records)
python -m scripts.seed_opportunities
```

---

### Step 4: Run Backend Development Server

```bash
# Start FastAPI with hot reload on port 8000
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Verify backend services:
- **Interactive OpenAPI Documentation:** Open [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- **Liveness Healthcheck:** Open [http://127.0.0.1:8000/health](http://127.0.0.1:8000/health)
- **Readiness Check:** Open [http://127.0.0.1:8000/ready](http://127.0.0.1:8000/ready)

---

### Step 5: Frontend Setup & Dev Server

Open a new terminal window:

```bash
# 1. Navigate to the frontend directory
cd frontend

# 2. Install all frontend dependencies
npm install

# 3. Start the Vite development server
npm run dev
```

Verify frontend application:
- Open your browser to [http://localhost:5173](http://localhost:5173).
- The AccessAI landing page will load with English, Urdu, and Pashto localization support.

---

## 3. Running Automated Tests

### 3.1 Backend Test Execution

```bash
# Run all unit tests (including deterministic eligibility engine)
pytest tests/unit/ -v

# Run deterministic eligibility engine tests with coverage
pytest tests/unit/test_eligibility_engine.py --cov=app/services/eligibility_engine -v

# Run integration tests against database
pytest tests/integration/ -v

# Run full test suite with HTML coverage report
pytest --cov=app --cov-report=html
```

### 3.2 Frontend Test Execution

```bash
cd frontend

# Run component and store tests
npm run test

# Run Playwright end-to-end browser tests (headless)
npx playwright test
```

### 3.3 AI Grounding Benchmark Evaluation

```bash
# Run frozen benchmark test suite against Gemini
python -m scripts.eval_benchmarks --dataset data/benchmarks/frozen_pakistan_v1.json
```

---

## 4. Troubleshooting Common Issues

### Issue 1: `pgvector` Extension Error
- **Symptom:** `type "vector" does not exist` during migrations.
- **Fix:** Connect to PostgreSQL and manually execute:
  ```sql
  CREATE EXTENSION IF NOT EXISTS vector;
  ```
  Ensure you are using `pgvector/pgvector:pg16` Docker image, not standard Postgres.

### Issue 2: Gemini API Key Not Found or Quota Exceeded
- **Symptom:** Backend logs show `GeminiApiKeyMissing` or HTTP 429.
- **Fix:** Verify `GEMINI_API_KEY` is set in your `.env`. To develop offline without consuming API credits, set:
  ```ini
  AI_PROVIDER=mock
  ```
  The mock provider responds with deterministic canned responses for testing.

### Issue 3: Port Conflict (Port 5432 or 8000 in use)
- **Symptom:** Docker or Uvicorn fails with `bind: address already in use`.
- **Fix:** Check running processes (`netstat -ano | findstr :5432` on Windows) and stop existing instances, or adjust host port mappings in `docker-compose.yml` and `.env`.

### Issue 4: RTL Alignment Issues in Urdu/Pashto
- **Symptom:** Urdu or Pashto text renders left-to-right or clipped.
- **Fix:** Ensure `<html dir="rtl" lang="ur">` attribute is present. In React, inspect `useLanguage()` hook state in `frontend/src/context/LanguageContext.tsx`.

---

## 5. Repository Structure Map

```text
Access AI/
├── app/                          # FastAPI Backend Application
│   ├── api/                      # REST Endpoints (v1)
│   │   ├── auth.py               # Authentication & Tokens
│   │   ├── profiles.py           # User Profile Management
│   │   ├── opportunities.py      # Opportunities & Filters
│   │   ├── eligibility.py        # Eligibility Checking
│   │   ├── applications.py       # Application Tracker
│   │   ├── chat.py               # Multilingual AI Assistant
│   │   └── admin.py              # Ingestion & Verification
│   ├── core/                     # Application Core
│   │   ├── config.py             # Pydantic Settings
│   │   ├── security.py           # JWT & Password Hashing
│   │   └── database.py           # Async SQLAlchemy Engine
│   ├── models/                   # SQLAlchemy Database Models (11 tables)
│   ├── schemas/                  # Pydantic Request/Response Models
│   ├── services/                 # Business Logic
│   │   ├── eligibility_engine.py # Pure Deterministic Rule Engine
│   │   ├── ai/                   # AI Provider Architecture
│   │   │   ├── base.py           # BaseAIProvider Abstract Interface
│   │   │   ├── gemini.py         # Google Gemini Implementation
│   │   │   ├── qwen.py           # Qwen Implementation (Future)
│   │   │   └── mock.py           # Offline Mock Provider
│   │   ├── ai_assistant.py       # Orchestration & Tool Calling
│   │   └── embedding_service.py  # Text-Embedding-004 Generator
│   └── main.py                   # FastAPI Application Entrypoint
├── frontend/                     # React + Vite + TypeScript Frontend
│   ├── src/
│   │   ├── components/           # Reusable UI Components
│   │   ├── pages/                # Route Views (Home, Discover, Profile, etc.)
│   │   ├── context/              # Language (RTL) & Auth State
│   │   ├── locales/              # i18n JSON (en, ur, ps)
│   │   └── api/                  # Axios Client
├── data/
│   └── seed/
│       └── opportunities.json    # 21 Curated Pakistani Opportunities
├── docs/                         # Canonical Documentation & Specifications
│   ├── final-plan/               # 10 Final Implementation Plan Documents
│   ├── research/                 # Open-Source Research Reports
│   └── roadmap/                  # Development Phases
├── scripts/                      # Maintenance & Evaluation Scripts
│   ├── seed_opportunities.py     # Database Ingestion Script
│   └── eval_benchmarks.py        # Frozen Benchmark Test Harness
├── docker-compose.yml            # Local Development Stack
├── requirements.txt              # Backend Dependencies
└── .env.example                  # Environment Variables Template
```
