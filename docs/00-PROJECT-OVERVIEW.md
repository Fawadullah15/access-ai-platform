# 00 — Project Overview

> **Project:** AccessAI  
> **Tagline:** Every Opportunity, Within Everyone's Reach.  
> **Mission:** Democratize access to life-changing educational, career, and public assistance opportunities for individuals in Pakistan through trilingual, AI-assisted, and deterministically verified intelligence.  
> **Target Region:** Pakistan (National, Provincial, and Regional coverage)  
> **Primary Languages:** Pashto (پښتو), Urdu (اردو), English  
> **Primary AI Engine:** Google Gemini (Official `google-genai` SDK) via a pluggable provider abstraction layer (supporting future Qwen/OpenAI engines)  
> **Core Architecture:** Modular Monolith (FastAPI + React TypeScript + PostgreSQL / pgvector)

---

## 1. Executive Summary

AccessAI is a production-grade, AI-powered opportunity discovery and application assistance platform. In developing and multilingual regions such as Pakistan, millions of qualified students, job seekers, and marginalized citizens miss out on scholarships, government subsidies, technical apprenticeships, and vocational training programs. 

The primary causes are:
1. **Extreme Information Fragmentation:** Opportunities are scattered across obscure gazettes, provincial department portals, social media posts, and university notice boards.
2. **Language & Literacy Barriers:** Most official portals publish notices exclusively in formal English or bureaucratic Urdu, excluding millions of native Pashto speakers and voice-first users.
3. **Complex Eligibility Ambiguity:** Applicants struggle to interpret dense qualifying criteria (e.g., domicile rules, CGPA thresholds, household income ceilings, age brackets).
4. **Prevalence of Scams & Expired Information:** Social media channels routinely recirculate expired or fraudulent scholarship links.

AccessAI solves this by combining **audited real-world opportunity records**, a **deterministic software eligibility engine** (zero LLM hallucination on qualification), **Google Gemini-powered multilingual conversational guidance**, and **voice-first accessibility** in Pashto, Urdu, and English.

---

## 2. Core Product Tenets & Invariants

| Principle | Engineering Invariant |
|---|---|
| **Zero LLM Hallucination on Eligibility** | The LLM is **strictly forbidden** from determining eligibility. Eligibility is calculated by a deterministic Python rule engine using formal mathematical comparison against verified criteria. The LLM's role is solely to translate, explain, and guide. |
| **Strict Data Verification** | Every opportunity in the system must possess an audited provider, verified source URL, official application URL, explicit opening/closing dates, and a `last_verified_at` timestamp. Unverified records are quarantined. |
| **Pluggable AI Abstraction (Gemini First)** | Core application services communicate with AI via a unified `BaseAIProvider` interface. Google Gemini (`gemini-2.5-flash`) is the primary active provider using the official `google-genai` SDK. Future models (e.g. Qwen, Claude, local Ollama) can be plugged in via configuration without altering business logic. |
| **True Trilingual Parity** | Pashto, Urdu, and English are treated as first-class citizens. UI components dynamically support bidirectional layout (RTL for Pashto/Urdu, LTR for English), proper typographic cascading (Nastaliq and Naskh scripts), and regional phonetic normalization. |
| **Data Minimization & Privacy** | The platform does not collect sensitive identity documents (e.g., CNIC numbers, bank account statements) for search or eligibility matching. Only minimal demographic data (education, province, field of study) is gathered. |

---

## 3. High-Level System Topology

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
|  - User & Profile Service         | |  - AI Provider Interface          |
|  - Opportunity Management Service | |  - Google Gemini Provider         |
|  - Deterministic Eligibility Svc  | |  - Controlled Tool Calling        |
|  - Hybrid Search (Exact+FTS+Vector)| |  - RAG Grounding & Verification   |
|  - Application Tracking Service   | |  - Multilingual Prompt Chains     |
+-----------------+-----------------+ +---------------+-------------------+
                  |                                   |
+-----------------v-----------------------------------v-------------------+
|                            Persistence Tier                             |
|  - PostgreSQL 16 (Relational: Users, Opportunities, Rules, Applications)|
|  - pgvector Extension (Multilingual Semantic Document Vectors)          |
|  - Local/S3 Object Store (Audio Cache & Temporary Uploads)              |
+-------------------------------------------------------------------------+
```

---

## 4. Documentation Directory Sitemap

This documentation suite serves as the complete development manual and source of truth:

### Conceptual & Architectural Blueprints
- [01-PRODUCT-VISION.md](file:///e:/Projects/Access%20AI/docs/01-PRODUCT-VISION.md) — Product philosophy, long-term impact, and user journey.
- [02-PROBLEM-AND-TARGET-USERS.md](file:///e:/Projects/Access%20AI/docs/02-PROBLEM-AND-TARGET-USERS.md) — Regional context, user personas, and accessibility barriers.
- [03-FEATURE-SPECIFICATIONS.md](file:///e:/Projects/Access%20AI/docs/03-FEATURE-SPECIFICATIONS.md) — Exhaustive functional specifications and MVP scope.
- [04-SYSTEM-ARCHITECTURE.md](file:///e:/Projects/Access%20AI/docs/04-SYSTEM-ARCHITECTURE.md) — Modular monolith topology, service boundaries, and request flows.
- [05-TECHNOLOGY-STACK.md](file:///e:/Projects/Access%20AI/docs/05-TECHNOLOGY-STACK.md) — Technology selections, pinned versions, and architectural rationale.
- [06-DATABASE-DESIGN.md](file:///e:/Projects/Access%20AI/docs/06-DATABASE-DESIGN.md) — Complete relational schema, pgvector configuration, and indexing.
- [07-API-DOCUMENTATION.md](file:///e:/Projects/Access%20AI/docs/07-API-DOCUMENTATION.md) — OpenAPI v1 REST contracts, schemas, and error responses.
- [08-AI-AND-LLM-ARCHITECTURE.md](file:///e:/Projects/Access%20AI/docs/08-AI-AND-LLM-ARCHITECTURE.md) — Gemini-first architecture, tool calling, and provider abstraction.
- [09-RAG-AND-SEARCH-SYSTEM.md](file:///e:/Projects/Access%20AI/docs/09-RAG-AND-SEARCH-SYSTEM.md) — Hybrid search (SQL + FTS + pgvector) and RRF ranking.
- [10-ELIGIBILITY-ENGINE.md](file:///e:/Projects/Access%20AI/docs/10-ELIGIBILITY-ENGINE.md) — Deterministic ternary logic and rule evaluation algebra.
- [11-MULTILINGUAL-AND-VOICE.md](file:///e:/Projects/Access%20AI/docs/11-MULTILINGUAL-AND-VOICE.md) — Pashto/Urdu phonetics, text normalizers, and voice I/O.
- [12-FRONTEND-AND-UX.md](file:///e:/Projects/Access%20AI/docs/12-FRONTEND-AND-UX.md) — React architecture, RTL typography, design system, and state.
- [13-SECURITY-AND-PRIVACY.md](file:///e:/Projects/Access%20AI/docs/13-SECURITY-AND-PRIVACY.md) — Authentication, RBAC, OWASP Top 10 for LLMs, and data protection.
- [14-TESTING-AND-QUALITY.md](file:///e:/Projects/Access%20AI/docs/14-TESTING-AND-QUALITY.md) — Pytest suite, integration flows, and quality gates.
- [15-DEPLOYMENT-AND-INFRASTRUCTURE.md](file:///e:/Projects/Access%20AI/docs/15-DEPLOYMENT-AND-INFRASTRUCTURE.md) — Docker containerization, staging, and cloud release.
- [16-DATA-VERIFICATION-POLICY.md](file:///e:/Projects/Access%20AI/docs/16-DATA-VERIFICATION-POLICY.md) — Verification protocols, audit trails, and anti-fraud policies.
- [17-DEVELOPMENT-STANDARDS.md](file:///e:/Projects/Access%20AI/docs/17-DEVELOPMENT-STANDARDS.md) — Engineering rules, Git conventions, and code review criteria.
- [18-PROJECT-STATUS.md](file:///e:/Projects/Access%20AI/docs/18-PROJECT-STATUS.md) — Current implementation tracking across all components.

### Implementation Roadmaps
- [roadmap/00-MASTER-ROADMAP.md](file:///e:/Projects/Access%20AI/docs/roadmap/00-MASTER-ROADMAP.md) — 9-Phase execution plan and Buildathon MVP gates.
- [roadmap/phase-01-foundation-and-auth.md](file:///e:/Projects/Access%20AI/docs/roadmap/phase-01-foundation-and-auth.md)
- [roadmap/phase-02-database-and-opportunity-management.md](file:///e:/Projects/Access%20AI/docs/roadmap/phase-02-database-and-opportunity-management.md)
- [roadmap/phase-03-eligibility-engine.md](file:///e:/Projects/Access%20AI/docs/roadmap/phase-03-eligibility-engine.md)
- [roadmap/phase-04-ai-provider-and-assistant.md](file:///e:/Projects/Access%20AI/docs/roadmap/phase-04-ai-provider-and-assistant.md)
- [roadmap/phase-05-rag-and-opportunity-search.md](file:///e:/Projects/Access%20AI/docs/roadmap/phase-05-rag-and-opportunity-search.md)
- [roadmap/phase-06-frontend-and-user-experience.md](file:///e:/Projects/Access%20AI/docs/roadmap/phase-06-frontend-and-user-experience.md)
- [roadmap/phase-07-multilingual-and-voice.md](file:///e:/Projects/Access%20AI/docs/roadmap/phase-07-multilingual-and-voice.md)
- [roadmap/phase-08-testing-and-security.md](file:///e:/Projects/Access%20AI/docs/roadmap/phase-08-testing-and-security.md)
- [roadmap/phase-09-deployment-and-release.md](file:///e:/Projects/Access%20AI/docs/roadmap/phase-09-deployment-and-release.md)
- [roadmap/future-improvements.md](file:///e:/Projects/Access%20AI/docs/roadmap/future-improvements.md)

### Detailed Module Specifications
- [modules/authentication.md](file:///e:/Projects/Access%20AI/docs/modules/authentication.md)
- [modules/user-profiles.md](file:///e:/Projects/Access%20AI/docs/modules/user-profiles.md)
- [modules/opportunity-management.md](file:///e:/Projects/Access%20AI/docs/modules/opportunity-management.md)
- [modules/eligibility-checking.md](file:///e:/Projects/Access%20AI/docs/modules/eligibility-checking.md)
- [modules/ai-assistant.md](file:///e:/Projects/Access%20AI/docs/modules/ai-assistant.md)
- [modules/opportunity-search.md](file:///e:/Projects/Access%20AI/docs/modules/opportunity-search.md)
- [modules/saved-opportunities.md](file:///e:/Projects/Access%20AI/docs/modules/saved-opportunities.md)
- [modules/application-tracking.md](file:///e:/Projects/Access%20AI/docs/modules/application-tracking.md)
- [modules/admin-dashboard.md](file:///e:/Projects/Access%20AI/docs/modules/admin-dashboard.md)
- [modules/voice-assistant.md](file:///e:/Projects/Access%20AI/docs/modules/voice-assistant.md)

### Architectural Decision Records (ADRs)
- [decisions/architecture-decisions.md](file:///e:/Projects/Access%20AI/docs/decisions/architecture-decisions.md)
- [decisions/ai-provider-decisions.md](file:///e:/Projects/Access%20AI/docs/decisions/ai-provider-decisions.md)
- [decisions/known-limitations.md](file:///e:/Projects/Access%20AI/docs/decisions/known-limitations.md)
