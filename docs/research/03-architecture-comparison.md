# Open-Source Research 03: Architecture & System Design Comparison

## 1. System Topology & Architectural Patterns

```
AccessAI (Modular Monolith)
[React 19 + TypeScript (RTL/LTR)] <==REST==> [FastAPI Monolith Gateway]
                                                    │
                      ┌─────────────────────────────┼─────────────────────────────┐
                      ▼                             ▼                             ▼
              [Core Services]              [Deterministic Engine]        [AI Orchestrator]
                      │                             │                             │
                      └─────────────────────────────┼─────────────────────────────┘
                                                    ▼
                                  [PostgreSQL 16 + pgvector (1536d)]

Scholr (Separated Full-Stack)
[Next.js 14 Dashboard] <==REST==> [FastAPI Backend] <====> [PostgreSQL DB]
                                          ▲
                                          │ Ingestion
                                   [Playwright Crawler]

Scholarship-Intelligence-Agent (Local Intelligence Agent)
[CLI Interface] <====> [Verification / Matching Engine] <====> [JSON Registry / Dataclasses]

globalopportunities (Cloudflare Edge Proxy + Render Backend)
[Browser] <====> [Cloudflare Worker (Static UI + /api/* Proxy)] <====> [FastAPI on Render] <==> [Neon Postgres]

coscholar (Streamlit Monolithic Pipeline)
[Browser] <====> [Streamlit Runtime (app.py)] <====> [Pandas CSV Flat-Files]
```

---

## 2. In-Depth Comparative Architectural Evaluation

### 2.1 Backend Framework & Modularity
- **FastAPI Domination:** AccessAI, Scholr, and Global Opportunities all chose **FastAPI** over Django or Flask. The reasons are consistent: asynchronous event loop for concurrent scraping and AI streaming, automatic OpenAPI documentation, and Pydantic v2 validation.
- **Flask Monolith Weakness in AI-Scholar-Hunt:** Using Flask without an API separation or asynchronous request handling results in blocking LLM calls that freeze user requests during essay analysis.

### 2.2 Data Layer & Persistence Paradigms
- **Unified Relational + Vector vs. CSV/Text:**
  - *CoScholar* relies on `scholarship_database.csv` and `internship_database.csv`. This works for a local single-user prototype, but fails under concurrent writes.
  - *AI-Scholar-Hunt* parses raw `.txt` files with regex on every server startup, making faceted filtering computationally expensive.
  - *Scholr* uses PostgreSQL with Alembic, storing structured eligibility rules in JSONB.
  - *AccessAI* advances this architecture by integrating **`pgvector`** for multilingual cosine distance search, enabling true semantic retrieval across Pashto, Urdu, and English queries alongside exact relational filters.

### 2.3 Verification & Evidence Architecture
- *Scholarship-Intelligence-Agent* introduces a revolutionary architectural concept: **The Evidence Model**.
  ```python
  @dataclass
  class Evidence:
      value: Any
      source_url: str
      verbatim_sentence: str
      retrieved_at: datetime
      authority: SourceAuthority
      status: VerificationStatus
  ```
  Instead of storing a raw string `"CGPA 3.0 required"`, the system stores the exact sentence extracted from the university page: *"Applicants must have achieved a minimum CGPA of 3.0 out of 4.0 in their undergraduate studies"*. This provides a concrete mathematical anchor that eliminates LLM hallucination.

### 2.4 Caching Strategies: The Profile Fingerprint
- *Scholr* implements an elegant performance optimization:
  ```python
  def _profile_fingerprint(self, profile: ProfileRead) -> str:
      payload = profile.model_dump_json(exclude={"id", "created_at", "updated_at"})
      return hashlib.sha256(payload.encode()).hexdigest()
  ```
  If a user logs in and their profile fingerprint has not changed, the matching engine skips thousands of rule evaluations and returns precomputed matches from `user_scholarship_matches`.
- **AccessAI Adoption:** We will adopt this fingerprinting mechanism to cache deterministic eligibility reports in Phase 03.

### 2.5 Edge Proxying: The Cloudflare Worker Pattern
- *globalopportunities* solves CORS, API routing, and asset caching through a Cloudflare Worker:
  - Serves static assets from edge CDN.
  - Intercepts `/api/*` and proxies requests to the Render backend origin.
  - The browser interacts with a single domain (`globalopportunities.app`), preventing third-party cookie blocking and eliminating CORS configuration bugs.
