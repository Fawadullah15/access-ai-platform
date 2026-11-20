# Architecture Decision Records (ADRs)

## ADR 001: Selection of Modular Monolith over Microservices

### Status
**Accepted**

### Context
AccessAI is being built for rapid development, strict data integrity, and high reliability within a Buildathon and production pilot environment. Opportunities, user profiles, deterministic rules, and vector embeddings must be tightly coupled with atomic transactional consistency.

### Decision
We adopt a **Modular Monolith** architecture built with Python (FastAPI) and PostgreSQL 16. Domain services are organized into cleanly separated Python modules (`services/users`, `services/opportunities`, `services/eligibility`, `services/search`, `services/voice`).

### Consequences
- **Positive:** Single deployment target, zero inter-service network serialization latency, shared database transactions between relational records and pgvector embeddings, and simplified local Docker setup.
- **Negative:** Requires strict internal discipline to avoid direct cross-module database querying; all communication must traverse service interfaces.

---

## ADR 002: PostgreSQL 16 with pgvector over Standalone Vector Databases

### Status
**Accepted**

### Context
AccessAI requires semantic vector search across multilingual opportunities alongside strict relational filtering (e.g., matching category, active deadline, and province).

### Decision
We use PostgreSQL's native **`pgvector`** extension rather than external vector databases (such as Pinecone, Qdrant, or Milvus).

### Consequences
- **Positive:** A single database engine powers relational data, user profiles, audit logs, and 1536-dimensional embeddings. Unified ACID transactions prevent orphan vectors when opportunities are deleted or updated.
- **Negative:** Requires PostgreSQL 16 with pre-compiled pgvector (managed easily via `pgvector/pgvector:pg16` Docker image).

---

## ADR 003: Deterministic Software Rule Evaluation over LLM Qualification

### Status
**Accepted**

### Context
Large Language Models are probabilistic token predictors. When determining whether a student qualifies for educational aid or government funding, probabilistic guessing leads to hallucinations (e.g., falsely confirming eligibility for a student with a 2.7 CGPA when 3.0 is mandatory).

### Decision
All eligibility evaluations are executed by a **deterministic Python rule engine** using mathematical comparisons and ternary logic (`eligible`, `potentially_eligible`, `ineligible`). The LLM is strictly prohibited from determining eligibility and only explains backend evaluation reports.

### Consequences
- **Positive:** Absolute zero hallucination on qualification criteria; 100% auditable and reproducible decisions; complete transparency for applicants.
- **Negative:** Requires structuring and maintaining declarative JSONB rule schemas for each ingested opportunity.

---

## ADR 004: React 19 + Vite SPA over Server-Rendered Full-Stack Frameworks

### Status
**Accepted**

### Context
The application serves mobile and desktop users across Pakistan who frequently experience fluctuating cellular bandwidth. The user experience demands rapid client-side language and direction switching (LTR to RTL) and responsive Web Audio voice recording.

### Decision
We build the presentation layer as a client-side Single Page Application (SPA) using **React 19**, **TypeScript**, **Vite**, and **Tailwind CSS**, hosted on an edge CDN (Vercel/Netlify), communicating with the FastAPI backend via REST.

### Consequences
- **Positive:** Instant client-side RTL/LTR direction changes without full-page server reloads; seamless Web Audio MediaRecorder integration; clear decoupling between frontend and backend.
- **Negative:** Search engine optimization (SEO) requires static prerendering for public opportunity detail pages in future phases.

---

## ADR 005: Ethical Data Minimization over Heavy Identity Verification

### Status
**Accepted**

### Context
Many digital platforms in Pakistan prematurely demand sensitive personal records (National Identity Card - CNIC numbers, father's income tax slips, property documents) merely to browse or check eligibility, scaring away marginalized applicants.

### Decision
AccessAI strictly enforces **Data Minimization**: no CNIC numbers, passport scans, or bank account details are collected or stored for discovery or eligibility checks. Only self-reported demographic and academic parameters are requested.

### Consequences
- **Positive:** Maximizes user trust, lowers the onboarding friction to under 60 seconds, and completely eliminates the risk of sensitive financial data leaks.
- **Negative:** Eligibility checks remain preliminary guidance until the user completes official submission on the provider's verified portal.
