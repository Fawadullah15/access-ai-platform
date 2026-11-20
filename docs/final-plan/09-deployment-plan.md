# AccessAI: Deployment and Infrastructure Plan

**Document:** `docs/final-plan/09-deployment-plan.md`  
**Status:** Canonical Implementation Specification  
**Version:** 1.0  
**Target:** DevOps, System Engineers, and Deployment Leads  

---

## 1. Deployment Topology

AccessAI is architected as a decoupled web application consisting of a static Single Page Application (SPA) frontend, a containerized FastAPI backend, and managed cloud database and caching instances.

```
                              [ Users & Students ]
                                       │
                      ┌────────────────┴────────────────┐
                      ▼                                 ▼
           [ Vercel Edge Global CDN ]        [ Render / Railway Cloud ]
           Frontend SPA (React/Vite)         FastAPI Backend (Docker)
           • Urdu / Pashto fonts cached      • REST & Chat endpoints
           • Instant edge distribution       • Deterministic Rule Engine
           • Zero server-side compute        • Async Worker (Background)
                      │                                 │
                      │ API Requests                    │ SQL & Vector queries
                      └────────────────►────────────────┼──────────────────┐
                                                        ▼                  ▼
                                              [ Managed PostgreSQL ] [ Upstash Redis ]
                                              (Neon / Supabase)      Session & Rate Limit
                                              • pgvector (768-dim)   • Fingerprint cache
                                              • 11 Core Tables       • Response cache
```

---

## 2. Environment Specifications

| Environment | Purpose | Frontend Hosting | Backend Hosting | Database Hosting | Cache Hosting |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Local Dev** | Rapid iteration & testing | Vite dev server (`:5173`) | Uvicorn reload (`:8000`) | Docker Compose (`:5432`) | Docker Compose (`:6379`) |
| **Staging** | CI verification & QA | Vercel Preview Deployments | Render Web Service (staging) | Neon Postgres (staging branch) | Upstash Redis (staging) |
| **Production** | Live student access | Vercel Production Domain | Render Web Service (prod) | Neon Postgres (prod compute) | Upstash Redis (prod) |

---

## 3. Backend Containerization (Dockerfile)

The backend utilizes a production-hardened, multi-stage Docker build running under a non-root system user to minimize container size and eliminate security vulnerabilities.

```dockerfile
# backend/Dockerfile

# ==========================================
# Stage 1: Build Dependencies
# ==========================================
FROM python:3.12-slim AS builder

WORKDIR /build

# Install system compilation dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install python dependencies in a virtual environment
RUN python -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"

COPY requirements.txt .
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# ==========================================
# Stage 2: Minimal Production Runtime
# ==========================================
FROM python:3.12-slim AS runtime

WORKDIR /app

# Install runtime PostgreSQL client library & curl for healthcheck
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq5 \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Copy virtual environment from builder
COPY --from=builder /opt/venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"

# Create non-root system user
RUN groupadd -g 10001 accessai && \
    useradd -u 10001 -g accessai -s /bin/bash -m accessai

# Copy application source code
COPY --chown=accessai:accessai . .

# Switch to unprivileged user
USER accessai:accessai

# Environment settings
ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PORT=8000

EXPOSE 8000

# Container liveness healthcheck
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:${PORT}/health || exit 1

# Production server start: Uvicorn with worker concurrency
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "2", "--proxy-headers", "--forwarded-allow-ips", "*"]
```

---

## 4. Database Provisioning & Migrations

### 4.1 Database Provisioning (Neon / Supabase)
1. Initialize a PostgreSQL 16 database.
2. Enable the `vector` extension:
   ```sql
   CREATE EXTENSION IF NOT EXISTS vector;
   ```
3. Set connection pooling limits: Configure minimum 10 and maximum 30 pooled connections for FastAPI async SQLAlchemy sessions.

### 4.2 Automated Migration Pipeline
On container startup or deployment release phase, migrations run automatically before web traffic is routed:
```bash
# Release Command (executed in Render/Railway build phase)
alembic upgrade head && python -m scripts.seed_opportunities --skip-existing
```

---

## 5. Frontend Build & Static Hosting

The React frontend compiles into optimized static bundles (HTML, CSS, JS, WOFF2 fonts) deployed to edge CDNs.

### 5.1 Build Configuration
```bash
# Build command
cd frontend
npm ci
npm run build
```

### 5.2 Vercel Configuration (`vercel.json`)
```json
{
  "rewrites": [
    {
      "source": "/api/v1/:match*",
      "destination": "https://api.accessai.pk/api/v1/:match*"
    },
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "X-XSS-Protection", "value": "1; mode=block" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
        { "key": "Permissions-Policy", "value": "camera=(), microphone=(self), geolocation=()" }
      ]
    },
    {
      "source": "/fonts/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }
      ]
    }
  ]
}
```

---

## 6. Environment Variables and Secret Management

All runtime secrets must be injected via platform environment variables. No secrets are committed to Git.

### 6.1 Backend Production Variables

| Variable Name | Required | Example / Description |
| :--- | :--- | :--- |
| `ENVIRONMENT` | Yes | `production` |
| `PORT` | Yes | `8000` |
| `DATABASE_URL` | Yes | `postgresql+asyncpg://user:pass@ep-xyz.neon.tech/accessai?ssl=require` |
| `REDIS_URL` | Yes | `rediss://default:token@xyz.upstash.io:6379` |
| `JWT_SECRET` | Yes | 64-char cryptographically random hex string |
| `JWT_REFRESH_SECRET` | Yes | 64-char cryptographically random hex string |
| `AI_PROVIDER` | Yes | `gemini` (or `qwen`, `mock`) |
| `GEMINI_API_KEY` | Yes | Google Gemini API Key |
| `GEMINI_MODEL` | No | `gemini-2.5-flash` (default) |
| `CORS_ORIGINS` | Yes | `https://accessai.pk,https://www.accessai.pk` |
| `RATE_LIMIT_PER_MINUTE`| No | `60` |

### 6.2 Frontend Production Variables

| Variable Name | Required | Example / Description |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | Yes | `https://api.accessai.pk` |
| `VITE_APP_NAME` | No | `AccessAI` |
| `VITE_ENABLE_ANALYTICS`| No | `false` |

---

## 7. Healthchecks & Observability

### 7.1 Liveness & Readiness Probes

FastAPI exposes two operational status endpoints:

1. **Liveness Probe (`GET /health`)**:
   - Returns `200 OK` if the process is responsive.
   - Used by container orchestrators to restart frozen containers.
   ```json
   { "status": "healthy", "timestamp": "2026-11-20T12:00:00Z" }
   ```

2. **Readiness Probe (`GET /ready`)**:
   - Executes `SELECT 1` on PostgreSQL and `PING` on Redis.
   - Returns `200 OK` if ready to serve traffic; `503 Service Unavailable` if database is down.
   ```json
   {
     "status": "ready",
     "database": "connected",
     "redis": "connected",
     "ai_provider": "gemini"
   }
   ```

### 7.2 Structured Logging & Error Tracking
- Application logs are output as structured JSON to `stdout`.
- Sensitive fields (`password`, `token`, `cnic`, `email`) are scrubbed by a custom logging filter before emission.
- Unhandled HTTP 500 exceptions capture traceback and context for debugging without exposing stack traces to clients.
