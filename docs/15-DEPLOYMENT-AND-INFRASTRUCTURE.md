# 15 — Deployment & Infrastructure Architecture

## 1. Hosting Architecture & Target Environments

```mermaid
flowchart TD
    subgraph Users ["Client Devices across Pakistan"]
        MobileUsers["Mobile & Desktop Web Browsers"]
    end

    subgraph EdgeCDN ["Edge Delivery Network (Vercel / Netlify)"]
        StaticAssets["Static React SPA Bundles (HTML/JS/CSS)"]
        EdgeCache["Global Edge Caching"]
    end

    subgraph BackendCluster ["Backend Cloud (Render / Railway / VPS)"]
        FastAPIContainer["FastAPI Docker Container (Uvicorn Workers)"]
        HealthEndpoint["/api/v1/health Monitor"]
    end

    subgraph CloudDB ["Managed Database Tier (Neon / Supabase / Railway)"]
        Postgres16[("PostgreSQL 16 Instance")]
        PGVectorExt[("pgvector Embeddings Index")]
    end

    subgraph ExternalAPIs ["External Intelligence Services"]
        GeminiAPI["Google Gemini API (gemini-2.5-flash)"]
        EdgeTTS["Edge-TTS Synthesis Service"]
    end

    MobileUsers --> EdgeCDN
    MobileUsers -->|REST API Requests| BackendCluster
    BackendCluster --> CloudDB
    BackendCluster --> ExternalAPIs
```

---

## 2. Local Development Environment (`docker-compose.yml`)

Local development uses a containerized PostgreSQL 16 image bundled with `pgvector`:

```yaml
version: '3.8'

services:
  postgres:
    image: pgvector/pgvector:pg16
    container_name: accessai_postgres
    environment:
      POSTGRES_USER: accessai
      POSTGRES_PASSWORD: accessai_secret
      POSTGRES_DB: accessai_db
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U accessai -d accessai_db"]
      interval: 5s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:
```

---

## 3. Production Multi-Stage Backend Dockerfile

```dockerfile
# Stage 1: Build dependencies
FROM python:3.12-slim as builder
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends gcc libpq-dev && rm -rf /var/lib/apt/lists/*
COPY requirements.txt .
RUN pip install --no-cache-dir --user -r requirements.txt

# Stage 2: Final runtime container
FROM python:3.12-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends libpq5 ffmpeg && rm -rf /var/lib/apt/lists/*
COPY --from=builder /root/.local /root/.local
ENV PATH=/root/.local/bin:$PATH

# Run as non-privileged security user
RUN useradd -u 8888 accessai && chown -R accessai:accessai /app
USER accessai

COPY app/ ./app
COPY migrations/ ./migrations
COPY alembic.ini .

EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "2"]
```

---

## 4. Environment Variables & Secret Separation

| Variable | Scope | Description |
|---|---|---|
| `APP_ENV` | Backend | `development`, `staging`, or `production` |
| `SECRET_KEY` | Backend | Min 32-character random string for JWT signing |
| `DATABASE_URL` | Backend | Async connection string: `postgresql+asyncpg://...` |
| `AI_PROVIDER` | Backend | Active provider: `gemini` (default) or `qwen` |
| `GEMINI_API_KEY` | Backend | Google Gemini API secret key (NEVER exposed to frontend) |
| `GEMINI_MODEL` | Backend | Target model: `gemini-2.5-flash` |
| `ALLOWED_ORIGINS` | Backend | Comma-separated list of allowed frontend domains |
| `VITE_API_URL` | Frontend | Public base URL for the backend API |
