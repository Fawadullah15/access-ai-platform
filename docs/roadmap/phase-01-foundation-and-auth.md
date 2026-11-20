# Roadmap Phase 01: Foundation, Database & Authentication

## 1. Objective
Establish the FastAPI modular monolith framework, spin up PostgreSQL with `pgvector`, set up Alembic database migrations, implement secure JWT-based authentication, and provide CRUD endpoints for user accounts and minimal demographic profiles.

---

## 2. Prerequisites
- Python 3.12+ installed locally.
- Docker & Docker Compose running (for PostgreSQL container).
- `.env` configured from `.env.example`.

---

## 3. Repository Areas to Inspect
- `backend/app/core/` — Configuration, security utilities, and database connections.
- `backend/requirements.txt` — Dependency pinning.
- `docker-compose.yml` — Container specifications.
- `docs/06-DATABASE-DESIGN.md` & `docs/modules/authentication.md` — Schemas.

---

## 4. Exact Tasks

### Task 1.1: Dependency Pinning & Virtual Environment Setup
- Create `backend/requirements.txt`:
  ```text
  fastapi>=0.115.0
  uvicorn[standard]>=0.30.0
  pydantic[email]>=2.9.0
  pydantic-settings>=2.5.0
  sqlalchemy>=2.0.35
  alembic>=1.13.3
  asyncpg>=0.29.0
  psycopg2-binary>=2.9.9
  python-jose[cryptography]>=3.3.0
  passlib[bcrypt]>=1.7.4
  bcrypt>=4.0.1
  pytest>=8.3.0
  httpx>=0.27.0
  pytest-asyncio>=0.24.0
  ```

### Task 1.2: Environment & Core Configuration
- Implement `backend/app/core/config.py` using `pydantic_settings.BaseSettings`:
  - `APP_ENV`, `DATABASE_URL`, `SYNC_DATABASE_URL`, `SECRET_KEY`, `ALGORITHM`, `ACCESS_TOKEN_EXPIRE_MINUTES`.
- Implement `backend/app/core/database.py` with SQLAlchemy async session maker and `Base` declarative model.

### Task 1.3: Cryptography & Security Utilities
- Implement `backend/app/core/security.py`:
  - `verify_password(plain_password: str, hashed_password: str) -> bool`
  - `get_password_hash(password: str) -> str` (using bcrypt)
  - `create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str`
  - `decode_access_token(token: str) -> dict`

### Task 1.4: Database Models & Alembic Migration
- Implement `User` model in `backend/app/models/user.py`.
- Implement `Profile` model in `backend/app/models/profile.py`.
- Initialize Alembic (`alembic init migrations`) and configure `env.py` to target SQLAlchemy models.
- Create initial migration: `alembic revision --autogenerate -m "create_users_and_profiles"`.
- Apply migration: `alembic upgrade head`.

### Task 1.5: Pydantic Validation Schemas
- Implement `backend/app/schemas/auth.py`: `UserRegisterRequest`, `UserLoginRequest`, `TokenResponse`.
- Implement `backend/app/schemas/user.py`: `UserResponse`, `ProfileCreate`, `ProfileUpdate`, `ProfileResponse`.

### Task 1.6: Service Layer & API Controllers
- Implement `AuthService` in `backend/app/services/auth/service.py`.
- Implement `ProfileService` in `backend/app/services/users/service.py`.
- Implement dependency `get_current_user` in `backend/app/api/deps.py`.
- Build router endpoints in `backend/app/api/v1/auth.py` and `backend/app/api/v1/users.py`.
- Connect routers in `backend/app/main.py`.

---

## 5. Expected Files and Changes

```
backend/
├── alembic.ini
├── migrations/
│   ├── env.py
│   └── versions/
│       └── 001_create_users_and_profiles.py
├── requirements.txt
└── app/
    ├── main.py
    ├── core/
    │   ├── config.py
    │   ├── database.py
    │   └── security.py
    ├── models/
    │   ├── __init__.py
    │   ├── user.py
    │   └── profile.py
    ├── schemas/
    │   ├── __init__.py
    │   ├── auth.py
    │   └── user.py
    ├── api/
    │   ├── deps.py
    │   └── v1/
    │       ├── __init__.py
    │       ├── auth.py
    │       └── users.py
    ├── services/
    │   ├── auth/
    │   │   └── service.py
    │   └── users/
    │       └── service.py
    └── tests/
        ├── conftest.py
        ├── test_auth.py
        └── test_profiles.py
```

---

## 6. Database Changes
- Creates table `users` (UUID primary key, unique email, bcrypt password hash, role).
- Creates table `profiles` (UUID primary key, user_id foreign key, minimal demographic fields).

---

## 7. API Changes
- `POST /api/v1/auth/register` (Registers new account, returns JWT).
- `POST /api/v1/auth/login` (Validates credentials, returns JWT).
- `GET /api/v1/users/me` (Returns authenticated user).
- `GET /api/v1/users/me/profile` (Returns demographic profile).
- `PUT /api/v1/users/me/profile` (Updates profile parameters).

---

## 8. Frontend Changes
- Not applicable in Phase 01 (Backend foundational phase).

---

## 9. Security Requirements
- Passwords must be hashed with bcrypt; plain text passwords never logged.
- Secret key must be loaded strictly from environment variables.
- Minimum password length of 8 characters enforced by Pydantic.
- Bearer tokens validated on all `/users/me/*` routes.

---

## 10. Unit and Integration Tests
- `backend/app/tests/test_auth.py`:
  - `test_register_user_success`
  - `test_register_duplicate_email_fails`
  - `test_login_invalid_password_fails`
  - `test_login_success_returns_jwt`
- `backend/app/tests/test_profiles.py`:
  - `test_get_profile_unauthorized_fails`
  - `test_update_profile_cgpa_and_province`

---

## 11. Manual Verification Steps
1. Run `docker compose up -d postgres`.
2. Run `alembic upgrade head`.
3. Launch server: `uvicorn app.main:app --reload`.
4. Open Swagger docs at `http://localhost:8000/docs`.
5. Execute registration and login; verify JWT token generation.
6. Call `GET /api/v1/users/me/profile` with Bearer token.

---

## 12. Acceptance Criteria & Verification Status
- [x] Database containers and migration pipeline operate cleanly (`001_initial` migration creates `users` and `profiles`).
- [x] Registration with valid payload returns HTTP 201 and User object.
- [x] Registration with duplicate email returns HTTP 400 with descriptive error.
- [x] Updating profile updates database and returns HTTP 200 with new data.
- [x] User isolation strictly enforced: users can only view and mutate their own profile.
- [x] Zero external AI API dependency: Phase 01 operates completely offline with `AI_PROVIDER=mock`.
- [x] 100% test pass rate across backend (23 tests) and frontend (7 tests).

---

## 13. Implementation Summary & Definition of Done
- **Status:** **COMPLETED & VERIFIED** (2026-11-20).
- **Backend Test Results:** 23/23 tests passing (`pytest backend/tests -c backend/pytest.ini`).
- **Frontend Test Results:** 7/7 tests passing (`npm run test` via Vitest).
- **Frontend Build Status:** Production bundle built successfully via Vite 6.
- **API Endpoints Live:** `/api/v1/auth/register`, `/api/v1/auth/login`, `/api/v1/auth/logout`, `/api/v1/auth/me`, `/api/v1/users/me/profile` (GET, POST, PUT), `/health`, `/ready`.
- **Database Tables:** `users`, `profiles`, `alembic_version`.

---

## 14. Dependencies for the Next Phase
- Phase 02 requires active `users` and `profiles` tables to attach opportunity bookmarks and admin verification audit logs.
