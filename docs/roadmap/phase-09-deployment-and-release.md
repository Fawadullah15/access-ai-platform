# Roadmap Phase 09: Deployment & Release

## 1. Objective
Containerize the FastAPI backend and React frontend, prepare cloud deployment configurations for Vercel (frontend) and Render/Railway (backend + PostgreSQL), configure production environment secrets, and verify that the staging release passes all health checks.

---

## 2. Prerequisites
- Phase 08 completed (All automated tests passing, security hardened).
- Cloud accounts provisioned (Render / Railway / Vercel).

---

## 3. Repository Areas to Inspect
- `docs/15-DEPLOYMENT-AND-INFRASTRUCTURE.md` — Container and hosting blueprints.
- `Dockerfile` & `docker-compose.yml` — Container definitions.

---

## 4. Exact Tasks

### Task 4.1: Production Dockerfile
- Create `backend/Dockerfile` using multi-stage Python 3.12-slim build with non-root security user.
- Add `.dockerignore` to exclude cache and environment secrets.

### Task 4.2: Health & Readiness Endpoints
- Implement `backend/app/api/v1/health.py`:
  - `GET /api/v1/health` (Checks API liveness).
  - `GET /api/v1/ready` (Verifies database connection and pgvector extension readiness).

### Task 4.3: Frontend Deployment Configuration
- Configure `frontend/vercel.json`:
  - Static routing rules and API proxy rewrites if applicable.

### Task 4.4: Cloud Deployment & Seed Execution
- Deploy PostgreSQL database with `pgvector` to managed provider.
- Run Alembic migrations on production database (`alembic upgrade head`).
- Execute production seed script: `python scripts/seed_opportunities.py`.
- Deploy backend service container to Render/Railway.
- Deploy frontend build to Vercel/Netlify.

---

## 5. Expected Files and Changes

```
backend/
├── Dockerfile
├── .dockerignore
└── app/api/v1/
    └── health.py
frontend/
└── vercel.json
render.yaml / railway.json (optional infrastructure manifests)
```

---

## 6. Database Changes
- Production database migrated to latest Alembic revision with 20+ verified seed opportunities.

---

## 7. API Changes
- `GET /api/v1/health` (Returns `{"status": "ok", "version": "1.0.0"}`).
- `GET /api/v1/ready` (Returns `{"status": "ready", "database": "connected"}`).

---

## 8. Frontend Changes
- Update `VITE_API_URL` to point to production backend gateway.

---

## 9. Security Requirements
- HTTPS enforced across all endpoints.
- Database credentials and `GEMINI_API_KEY` stored as encrypted environment secrets on hosting dashboard.
- Non-root user in Docker container.

---

## 10. Unit and Integration Tests
- `backend/app/tests/test_health.py`:
  - `test_health_check_returns_200`
  - `test_readiness_check_verifies_db`

---

## 11. Manual Verification Steps
1. Deploy containers to staging.
2. Curl health endpoint: `curl https://accessai-api.onrender.com/api/v1/health`.
3. Open live frontend URL; execute complete registration and search flow.
4. Test voice query in live staging environment.

---

## 12. Acceptance Criteria
- [ ] Staging and production URLs accessible globally via HTTPS.
- [ ] Database migrations execute without manual intervention.
- [ ] Frontend loads within 2.5 seconds on 4G mobile connections.

---

## 13. Definition of Done
- Deployed application passing all production health checks.
- Buildathon demonstration URL live, stable, and ready for judges.

---

## 14. Dependencies for the Next Phase
- Post-release enhancements managed via `future-improvements.md`.
