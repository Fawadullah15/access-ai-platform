# Final Plan 07: Detailed Development Phases & Milestones

## 1. Development Sequence Overview

The engineering of AccessAI v1.0 is divided into **9 Sequential Phases**. Each phase operates as a self-contained work package with explicit prerequisites, database changes, API changes, automated tests, and a strict **Definition of Done**.

```mermaid
gantt
    title AccessAI Final Development Phases
    dateFormat  YYYY-MM-DD
    section Core Backend & Data
    Phase 01: Foundation & Auth               :p1, 2026-11-20, 2d
    Phase 02: Opportunity DB & Ingestion      :p2, after p1, 2d
    Phase 03: Deterministic Eligibility Engine:p3, after p2, 2d
    section AI Intelligence & Search
    Phase 04: AI Provider & Gemini Assistant :p4, after p3, 2d
    Phase 05: RAG & Hybrid Search (pgvector)  :p5, after p4, 2d
    section Presentation & Governance
    Phase 06: React 19 Frontend (RTL/LTR)     :p6, after p5, 3d
    Phase 07: Application Tracking & Admin    :p7, after p6, 2d
    section Quality & Release
    Phase 08: Testing, Security & Benchmarks  :p8, after p7, 2d
    Phase 09: Production Deployment & Staging :p9, after p8, 1d
```

---

## 2. Phase-by-Phase Specifications

### Phase 01: Foundation, Database & Authentication
- **Objective:** Establish the FastAPI modular monolith framework, PostgreSQL with `pgvector` containerization, Alembic migration pipeline, JWT authentication, and minimal demographic profile CRUD.
- **Key Invariant:** Phase 01 works 100% offline without requiring any AI API key (`AI_PROVIDER=mock`).
- **Tasks:**
  1. Pin dependencies in `backend/requirements.txt` (`fastapi`, `uvicorn`, `sqlalchemy>=2.0`, `alembic`, `asyncpg`, `python-jose`, `passlib[bcrypt]`, `pydantic-settings`).
  2. Implement `backend/app/core/config.py` and `database.py`.
  3. Implement `User` and `Profile` models in `backend/app/models/`.
  4. Create and run Alembic baseline migration: `001_create_users_and_profiles.py`.
  5. Implement `AuthService` (bcrypt hashing, JWT tokens) and `ProfileService`.
  6. Implement routes: `/api/v1/auth/register`, `/api/v1/auth/login`, `/api/v1/users/me/profile`.
- **Tests:** `backend/app/tests/test_auth.py` and `test_profiles.py`.
- **Status:** **COMPLETED & VERIFIED** (2026-11-20). 23 backend tests passed; 7 frontend tests passed; production build verified.
- **Definition of Done:** 100% test pass; users can register, log in, and update demographic profiles via JWT authentication without external network or AI dependencies.

---

### Phase 02: Opportunity Management & Verified Seed Ingestion
- **Objective:** Implement opportunity data models, structured eligibility rules with verbatim evidence quotes, audited source models, aggregator domain blacklisting, hardened SSRF guards, and seed the database with 21 verified Pakistani opportunities.
- **Tasks:**
  1. Implement `Opportunity`, `EligibilityRule` (with `verbatim_quote`), `Source`, and `AdminAuditLog` models. Include `rules_version` on opportunities.
  2. Run migration: `002_create_opportunities_rules_and_sources.py`.
  3. Implement `AGGREGATOR_BLACKLIST` (supplementary filter) and hardened multi-vector `is_safe_external_url()` SSRF validator (blocking IPv4/IPv6 private ranges, cloud metadata, redirects, and DNS rebinding).
  4. Enforce reviewed source registry validation (treating `.edu.pk` and `.gov.pk` as potential sources requiring official evidence, not automatic authority).
  5. Implement `scripts/seed_opportunities.py` to ingest 21 verified records from `data/seed/opportunities.json`.
  6. Implement routes: `GET /api/v1/opportunities`, `GET /api/v1/opportunities/{id}`.
- **Tests:** `backend/app/tests/test_opportunities.py` and SSRF validator test suite.
- **Definition of Done:** Database contains $\ge 20$ verified opportunities; blacklisted domains rejected; public endpoints return active opportunities with official links.

---

### Phase 03: Deterministic Eligibility Engine & Profile Fingerprinting
- **Objective:** Build the pure Python deterministic rule evaluator that compares user demographic profiles against opportunity criteria, emitting ternary states (`eligible`, `potentially_eligible`, `ineligible`) with missing attribute checklists and versioned profile fingerprint caching. Zero LLM.
- **Tasks:**
  1. Implement `DeterministicEligibilityEngine` in `services/eligibility/evaluator.py` supporting education hierarchy, province quotas, CGPA thresholds, age limits, household income limits, and expired deadline overrides.
  2. Implement missing information checklist extractor for `potentially_eligible` users.
  3. Implement `compute_profile_fingerprint()` to cache evaluation results using compound keys: `elig:{opp_id}:v{rules_version}:{profile_fingerprint}`.
  4. Implement routes: `POST /api/v1/eligibility/check`, `POST /api/v1/eligibility/batch`.
- **Tests:** `backend/app/tests/test_eligibility.py` covering all boundary conditions (CGPA 3.00 vs 2.99, province mismatch, expired deadline, missing attributes).
- **Definition of Done:** 100% test pass across edge cases; zero LLM calls in evaluation; low-latency in-memory execution (with sub-millisecond cached lookups as an aspirational performance target).

---

### Phase 04: AI Provider Abstraction & Google Gemini Assistant
- **Objective:** Implement the pluggable `BaseAIProvider` and `BaseEmbeddingProvider` abstraction layers using the official Google Gemini SDK (`google-genai`), configure controlled read-only tools, establish trilingual prompt guardrails, and implement conversational chat endpoints.
- **Tasks:**
  1. Install `google-genai` and implement `BaseAIProvider`, `GoogleGeminiProvider`, and `MockAIProvider`. (Qwen is documented for future implementation; no Qwen key required in Phase 01).
  2. Implement fail-fast Gemini model verification on startup (raising `AIConfigurationError` if `GEMINI_MODEL` is unavailable; never silently switching models).
  3. Implement provider adapter contract test suite (`test_provider_contracts.py`) covering text generation, structured JSON, tool calling, streaming, error handling, and token accounting.
  4. Implement controlled tool schemas: `search_opportunities`, `get_opportunity_details`, `check_eligibility`, `get_user_profile`.
  5. Create `conversations` and `messages` tables via Alembic migration `003_create_conversations_and_messages.py`.
  6. Implement `AccessAIOrchestrator` with output grounding validation.
  7. Implement route: `POST /api/v1/assistant/chat`.
- **Tests:** `backend/app/tests/test_ai_assistant.py` and `test_provider_contracts.py`.
- **Definition of Done:** Gemini executes function calls correctly; answers in Pashto, Urdu, or English; zero hallucination on deadlines or eligibility.

---

### Phase 05: RAG & Hybrid Opportunity Search
- **Objective:** Implement tri-modal hybrid search combining exact SQL filtering, PostgreSQL full-text search (`tsvector`), and multilingual `pgvector` cosine similarity using Reciprocal Rank Fusion (RRF).
- **Tasks:**
  1. Implement `OpportunityEmbedding` model with 768-dimensional vector and HNSW index (`004_create_opportunity_embeddings.py`) coupled to `BaseEmbeddingProvider` (`text-embedding-004`).
  2. Implement multilingual embedding generator in `ai/embeddings/generator.py` and `MockEmbeddingProvider`.
  3. Implement `HybridSearchService` with Reciprocal Rank Fusion ($k=60, w_{fts}=0.4, w_{vec}=0.6$).
  4. Connect hybrid search to `POST /api/v1/opportunities/search` and the `search_opportunities` AI tool.
  5. Run `scripts/generate_embeddings.py` to index all 21 opportunities.
- **Tests:** `backend/app/tests/test_hybrid_search.py`.
- **Definition of Done:** Synonymous multilingual search queries retrieve accurate opportunities; retrieval latency $< 150$ms.

---

### Phase 06: Responsive Trilingual Web Frontend (React 19 + RTL)
- **Objective:** Construct the React 19 + TypeScript + Vite web interface using Tailwind CSS and shadcn/ui. Implement dynamic bidirectional RTL layout, user onboarding, faceted search, interactive eligibility modal, and floating assistant drawer.
- **Tasks:**
  1. Scaffold React 19 + Vite in `frontend/`; configure Tailwind with RTL logical properties.
  2. Implement `LanguageContext` supporting instant switching between English (LTR), Urdu (RTL), and Pashto (RTL).
  3. Build `LoginPage`, `RegisterPage`, and 3-step `OnboardingWizard`.
  4. Build `DiscoverPage` with category filter pills and faceted sidebar.
  5. Build `OpportunityCard` with dynamic eligibility badge (🟢 Green, 🟡 Amber, 🔴 Red, ⚪ Gray).
  6. Build `EligibilityModal` and `ChatDrawer` assistant stream.
- **Tests:** Frontend component unit tests (Vitest).
- **Definition of Done:** `npm run build` succeeds with zero errors; UI renders seamlessly on 375px mobile viewports; full bidirectional parity verified.

---

### Phase 07: Application Tracking & Admin Verification
- **Objective:** Implement saved opportunity bookmarks, the application preparation Kanban tracker, and the administrative verification queue with audit logging.
- **Tasks:**
  1. Implement `saved_opportunities` and `applications` tables (`005_create_saved_and_applications.py`).
  2. Implement routes: `POST /api/v1/opportunities/{id}/save`, `GET /api/v1/applications`, `PATCH /api/v1/applications/{id}/status`.
  3. Implement admin routes: `POST /api/v1/admin/opportunities`, `PATCH /api/v1/admin/opportunities/{id}`, `GET /api/v1/admin/audit-logs`.
  4. Build `ApplicationsPage` in frontend.
- **Tests:** `backend/app/tests/test_applications.py` and `test_admin.py`.
- **Definition of Done:** Users track application lifecycles; admin mutations require `admin` role and record entries in `admin_audit_logs`.

---

### Phase 08: Testing, Security Hardening & Frozen Benchmarks
- **Objective:** Implement rate limiting middleware, security headers, adversarial prompt injection tests, and frozen benchmark evaluation measuring wrong-claim error rates.
- **Tasks:**
  1. Configure `slowapi` rate limiting on auth, chat, and search routes.
  2. Implement security headers middleware (`CSP`, `nosniff`, `DENY`).
  3. Execute adversarial test cases against prompt injection and fake scholarship queries.
  4. Run frozen evaluation benchmark recording $N, M, C, U, I, D$ with human review audit, validating the target acceptance criterion of wrong-claim error rate $< 2.0\%$.
  5. Run complete end-to-end integration journey tests.
- **Tests:** `backend/app/tests/test_e2e_flow.py` and `test_adversarial_prompt.py`.
- **Definition of Done:** 100% test pass across all backend suites; security audit fully signed off.

---

### Phase 09: Production Deployment & Staging Release
- **Objective:** Package the multi-stage Docker container for the backend, deploy managed PostgreSQL with `pgvector`, deploy frontend to Vercel, deploy backend to Render/Railway, and verify health endpoints.
- **Tasks:**
  1. Build multi-stage `backend/Dockerfile` with non-root security user.
  2. Implement health endpoints: `GET /api/v1/health`, `GET /api/v1/ready`.
  3. Deploy managed PostgreSQL with `pgvector`; apply Alembic migrations; execute seed script.
  4. Deploy backend to Render/Railway and frontend to Vercel.
  5. Conduct smoke tests on staging URLs.
- **Tests:** `backend/app/tests/test_health.py` and live HTTP smoke checks.
- **Definition of Done:** Live staging application operational; passes all health checks; ready for Buildathon demonstration.
