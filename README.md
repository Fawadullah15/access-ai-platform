# AccessAI: Every Opportunity, Within Everyone's Reach

> **Platform:** AI-Powered Multilingual Opportunity Discovery and Application Assistance Platform  
> **Target Audience:** Students, Job Seekers, and Youth in Pakistan (Scholarships, Internships, Vocational & Public Aid)  
> **Languages:** Pashto (پښتو), Urdu (اردو), English  
> **Primary AI Engine:** Google Gemini (Official `google-genai` SDK) via Pluggable `BaseAIProvider` (Qwen-Ready)  
> **Core Rule:** Zero AI hallucination on eligibility, deadlines, or source URLs  
> **Architecture:** Modular Monolith (FastAPI + React 19 / TypeScript + PostgreSQL 16 / pgvector)

---

## 🌟 1. Project Vision & Core Principles

AccessAI transforms how talent across Pakistan discovers and secures educational funding, technical apprenticeships, and government assistance. Rather than deploying an unconstrained conversational chatbot that guesses eligibility and hallucinates links, AccessAI operates under three strict engineering tenets:

1. **Zero Hallucination Policy:** Every opportunity listed on AccessAI is audited and backed by an official organization, verified source URL, application portal, and closing deadline.
2. **Deterministic Qualification Engine:** Artificial intelligence is **never** permitted to decide eligibility. A deterministic Python rule evaluator executes mathematical checks across user profile parameters (education, province, CGPA, household income) and emits ternary states: `eligible`, `potentially_eligible`, or `ineligible`. The LLM's role is strictly to translate, explain, and guide.
3. **Trilingual & Voice-First Accessibility:** Native support for Pashto (پښتو), Urdu (اردو), and English across both text and voice interfaces, featuring bidirectional (RTL/LTR) typography and regional phonetic normalization.

---

## 🏗️ 2. High-Level Architecture Topology

```
+-------------------------------------------------------------------------+
|                     Client Tier (Web & Mobile Browser)                  |
|          React 19 + TypeScript + Vite + Tailwind CSS + shadcn/ui        |
|          Trilingual i18n (Pashto & Urdu RTL / English LTR) + Web Audio  |
+------------------------------------+------------------------------------+
                                     |
                       HTTPS / REST / Audio Uploads
                                     |
+------------------------------------v------------------------------------+
|                  Backend API Gateway (FastAPI Modular Monolith)         |
|              Authentication, Security Guards, Rate Limiting             |
+-----------------+-----------------------------------+-------------------+
                  |                                   |
+-----------------v-----------------+ +---------------v-------------------+
|      Core Application Services     | |       AI Orchestration Layer      |
|  - User & Profile Service         | |  - BaseAIProvider Interface       |
|  - Opportunity Management Service | |  - Google Gemini Provider (Active)|
|  - Deterministic Eligibility Svc  | |  - Qwen Provider (Pluggable)      |
|  - Hybrid Search (Exact+FTS+Vector)| |  - Controlled Tool Calling        |
|  - Application Tracking Service   | |  - RAG Grounding & Verification   |
+-----------------+-----------------+ +---------------+-------------------+
                  |                                   |
+-----------------v-----------------------------------v-------------------+
|                            Persistence Tier                             |
|  - PostgreSQL 16 (Relational: Users, Opportunities, Rules, Applications)|
|  - pgvector Extension (1536d Multilingual Semantic Embeddings)          |
|  - Local / S3 Storage (Audio Blobs & Verification Evidence)             |
+-------------------------------------------------------------------------+
```

---

## 💻 3. Technology Stack

| Layer | Primary Technology | Purpose & Rationale |
|---|---|---|
| **Frontend** | React 19 + TypeScript + Vite | Type-safe, high-performance client SPA. |
| **Styling & RTL** | Tailwind CSS + `tailwindcss-rtl` | Dynamic bidirectional LTR/RTL support. |
| **UI Components** | shadcn/ui + Radix UI | Accessible, customizable component primitives. |
| **Backend** | Python 3.12+ & FastAPI | High-performance asynchronous REST API. |
| **Validation** | Pydantic v2 | High-speed data parsing and contract validation. |
| **Database** | PostgreSQL 16 + `pgvector` | Unified relational and 1536d vector persistence. |
| **ORM & Migrations**| SQLAlchemy 2.0 + Alembic | Declarative async persistence & versioned DDL. |
| **Primary AI Engine**| Google Gemini (`gemini-2.5-flash`) | Official `google-genai` SDK for reasoning & tools. |
| **AI Abstraction**| Pluggable `BaseAIProvider` | Allows seamless future switching to Qwen/Ollama. |
| **Speech-to-Text** | OpenAI Whisper (`large-v3` / `base`) | Multilingual audio transcription with language hints. |
| **Text-to-Speech** | Microsoft Edge-TTS (`edge-tts`) | Natural regional Urdu/Pashto neural audio streams. |

---

## 📁 4. Central Documentation Index

This repository contains a complete, 32-document software blueprint that serves as the single source of truth for all engineering phases:

### System Architecture & Technical Specifications
- [00-PROJECT-OVERVIEW.md](file:///e:/Projects/Access%20AI/docs/00-PROJECT-OVERVIEW.md) — Master summary, principles, and system topology.
- [01-PRODUCT-VISION.md](file:///e:/Projects/Access%20AI/docs/01-PRODUCT-VISION.md) — Product philosophy and difference from generic chatbots.
- [02-PROBLEM-AND-TARGET-USERS.md](file:///e:/Projects/Access%20AI/docs/02-PROBLEM-AND-TARGET-USERS.md) — Pakistan regional context, user personas, and barriers.
- [03-FEATURE-SPECIFICATIONS.md](file:///e:/Projects/Access%20AI/docs/03-FEATURE-SPECIFICATIONS.md) — Comprehensive functional requirements and MVP matrix.
- [04-SYSTEM-ARCHITECTURE.md](file:///e:/Projects/Access%20AI/docs/04-SYSTEM-ARCHITECTURE.md) — Modular monolith topology, sequence flows, and layers.
- [05-TECHNOLOGY-STACK.md](file:///e:/Projects/Access%20AI/docs/05-TECHNOLOGY-STACK.md) — Technology stack selections and Gemini-first decision.
- [06-DATABASE-DESIGN.md](file:///e:/Projects/Access%20AI/docs/06-DATABASE-DESIGN.md) — Relational schema DDL, pgvector HNSW indexing, and ERD.
- [07-API-DOCUMENTATION.md](file:///e:/Projects/Access%20AI/docs/07-API-DOCUMENTATION.md) — OpenAPI v1 REST contracts and payload schemas.
- [08-AI-AND-LLM-ARCHITECTURE.md](file:///e:/Projects/Access%20AI/docs/08-AI-AND-LLM-ARCHITECTURE.md) — Gemini provider, tool calling, and prompt safety.
- [09-RAG-AND-SEARCH-SYSTEM.md](file:///e:/Projects/Access%20AI/docs/09-RAG-AND-SEARCH-SYSTEM.md) — Hybrid retrieval (SQL + FTS + pgvector) and RRF ranking.
- [10-ELIGIBILITY-ENGINE.md](file:///e:/Projects/Access%20AI/docs/10-ELIGIBILITY-ENGINE.md) — Deterministic ternary algebra and Python evaluator.
- [11-MULTILINGUAL-AND-VOICE.md](file:///e:/Projects/Access%20AI/docs/11-MULTILINGUAL-AND-VOICE.md) — Pashto/Urdu phonetics, normalizers, and speech I/O.
- [12-FRONTEND-AND-UX.md](file:///e:/Projects/Access%20AI/docs/12-FRONTEND-AND-UX.md) — React architecture, RTL typography, and component specs.
- [13-SECURITY-AND-PRIVACY.md](file:///e:/Projects/Access%20AI/docs/13-SECURITY-AND-PRIVACY.md) — RBAC, data minimization, and OWASP LLM defenses.
- [14-TESTING-AND-QUALITY.md](file:///e:/Projects/Access%20AI/docs/14-TESTING-AND-QUALITY.md) — Testing pyramid, Pytest suites, and quality gates.
- [15-DEPLOYMENT-AND-INFRASTRUCTURE.md](file:///e:/Projects/Access%20AI/docs/15-DEPLOYMENT-AND-INFRASTRUCTURE.md) — Docker containerization, staging, and hosting.
- [16-DATA-VERIFICATION-POLICY.md](file:///e:/Projects/Access%20AI/docs/16-DATA-VERIFICATION-POLICY.md) — Verification protocols and anti-fraud standards.
- [17-DEVELOPMENT-STANDARDS.md](file:///e:/Projects/Access%20AI/docs/17-DEVELOPMENT-STANDARDS.md) — Coding conventions, Git rules, and PR standards.
- [18-PROJECT-STATUS.md](file:///e:/Projects/Access%20AI/docs/18-PROJECT-STATUS.md) — Accurate tracking across planned, documented, and tested states.

### Implementation Roadmaps (Phase-by-Phase)
- [00-MASTER-ROADMAP.md](file:///e:/Projects/Access%20AI/docs/roadmap/00-MASTER-ROADMAP.md) — 9-Phase lifecycle and MVP Definition of Done.
- [Phase 01: Foundation & Auth](file:///e:/Projects/Access%20AI/docs/roadmap/phase-01-foundation-and-auth.md)
- [Phase 02: Database & Opportunity Management](file:///e:/Projects/Access%20AI/docs/roadmap/phase-02-database-and-opportunity-management.md)
- [Phase 03: Deterministic Eligibility Engine](file:///e:/Projects/Access%20AI/docs/roadmap/phase-03-eligibility-engine.md)
- [Phase 04: AI Provider & Assistant (Gemini First)](file:///e:/Projects/Access%20AI/docs/roadmap/phase-04-ai-provider-and-assistant.md)
- [Phase 05: RAG & Opportunity Search](file:///e:/Projects/Access%20AI/docs/roadmap/phase-05-rag-and-opportunity-search.md)
- [Phase 06: Frontend & User Experience](file:///e:/Projects/Access%20AI/docs/roadmap/phase-06-frontend-and-user-experience.md)
- [Phase 07: Multilingual & Voice Interface](file:///e:/Projects/Access%20AI/docs/roadmap/phase-07-multilingual-and-voice.md)
- [Phase 08: Testing & Security Hardening](file:///e:/Projects/Access%20AI/docs/roadmap/phase-08-testing-and-security.md)
- [Phase 09: Deployment & Release](file:///e:/Projects/Access%20AI/docs/roadmap/phase-09-deployment-and-release.md)
- [Future Improvements Backlog](file:///e:/Projects/Access%20AI/docs/roadmap/future-improvements.md)

### Detailed Module Specifications
- [authentication.md](file:///e:/Projects/Access%20AI/docs/modules/authentication.md) | [user-profiles.md](file:///e:/Projects/Access%20AI/docs/modules/user-profiles.md) | [opportunity-management.md](file:///e:/Projects/Access%20AI/docs/modules/opportunity-management.md)
- [eligibility-checking.md](file:///e:/Projects/Access%20AI/docs/modules/eligibility-checking.md) | [ai-assistant.md](file:///e:/Projects/Access%20AI/docs/modules/ai-assistant.md) | [opportunity-search.md](file:///e:/Projects/Access%20AI/docs/modules/opportunity-search.md)
- [saved-opportunities.md](file:///e:/Projects/Access%20AI/docs/modules/saved-opportunities.md) | [application-tracking.md](file:///e:/Projects/Access%20AI/docs/modules/application-tracking.md) | [admin-dashboard.md](file:///e:/Projects/Access%20AI/docs/modules/admin-dashboard.md) | [voice-assistant.md](file:///e:/Projects/Access%20AI/docs/modules/voice-assistant.md)

### Architecture Decision Records (ADRs)
- [architecture-decisions.md](file:///e:/Projects/Access%20AI/docs/decisions/architecture-decisions.md)
- [ai-provider-decisions.md](file:///e:/Projects/Access%20AI/docs/decisions/ai-provider-decisions.md)
- [known-limitations.md](file:///e:/Projects/Access%20AI/docs/decisions/known-limitations.md)

---

## ⚡ 5. Quick Start (Development Environment)

### Step 1: Clone and Configure Environment
```bash
git clone https://github.com/your-org/accessai.git
cd accessai
cp .env.example .env
# Open .env and insert your GEMINI_API_KEY
```

### Step 2: Spin Up PostgreSQL 16 with pgvector
```bash
docker compose up -d postgres
```

### Step 3: Set Up Backend
```powershell
cd backend
pip install -r requirements.txt
python -m alembic upgrade head
uvicorn app.main:app --reload --port 8000
```
Swagger API documentation will be available at `http://localhost:8000/docs`.

### Step 4: Run Backend Tests
```powershell
python -m pytest backend/tests -c backend/pytest.ini -v
```

### Step 5: Set Up Frontend
```powershell
cd frontend
npm install
npm run dev
```
Web client will be available at `http://localhost:5173`.

### Step 6: Run Frontend Tests & Build
```powershell
cd frontend
npm run test
npm run build
```

---

## 📊 6. Current Implementation Status

| Milestone Area | Status | Current Evidence |
|---|:---:|---|
| **Architecture & Design Blueprint** | ✅ **100% Complete** | 50 canonical specifications in `docs/final-plan/`, `docs/research/`, and `docs/roadmap/`. |
| **Phase 01: Foundation & Auth** | ✅ **COMPLETED & VERIFIED** | FastAPI backend, JWT auth, user profile CRUD, React client, 23/23 backend tests passed, 7/7 frontend tests passed. Zero external AI API required (`AI_PROVIDER=mock`). |
| **Phase 02: Opportunity DB & Admin** | ⏳ **Ready to Code** | Fully specified in `phase-02-database-and-opportunity-management.md`. |
| **Phase 03: Deterministic Rule Engine** | ⏳ **Ready to Code** | Fully specified in `phase-03-eligibility-engine.md`. |
| **Phase 04: Gemini AI Assistant** | ⏳ **Ready to Code** | Fully specified in `phase-04-ai-provider-and-assistant.md`. |
| **Phase 05: Hybrid RAG Search** | ⏳ **Ready to Code** | Fully specified in `phase-05-rag-and-opportunity-search.md`. |
| **Phase 06: React 19 Frontend (RTL)** | ⏳ **Ready to Code** | Fully specified in `phase-06-frontend-and-user-experience.md`. |
| **Phase 07: Voice Interface (Whisper/EdgeTTS)** | ⏳ **Deferred / Post-MVP** | Documented in `phase-07-multilingual-and-voice.md`. |
| **Phase 08: Security & Testing** | ⏳ **Ready to Code** | Fully specified in `phase-08-testing-and-security.md`. |
| **Phase 09: Cloud Deployment** | ⏳ **Ready to Code** | Fully specified in `phase-09-deployment-and-release.md`. |
