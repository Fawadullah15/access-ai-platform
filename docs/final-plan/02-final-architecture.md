# Final Plan 02: Final System Architecture

## 1. Architectural Philosophy: The Modular Monolith

AccessAI v1.0 is engineered as a **Modular Monolith**. Distributed microservices were evaluated and rejected due to network serialization overhead, distributed transaction failures, complex cross-service schemas, and deployment fragility.

The modular monolith provides:
1. **Single Runtime with Strict Boundaries:** Business domains operate within a single FastAPI process, communicating via typed service interfaces and Pydantic validation schemas.
2. **Unified Relational & Vector Persistence:** Transactional user accounts, opportunity records, audit logs, and `pgvector` semantic embeddings reside in a single PostgreSQL 16 database, enabling atomic transactions and zero-latency joins.
3. **Low-Latency Domain Execution:** Eligibility evaluations, hybrid search ranking, and user profile queries execute in-process without inter-service RPC latency. Sub-millisecond cached responses represent an unverified performance goal to benchmark, not an architectural guarantee.
4. **Future Scalability:** Every module has distinct boundaries, allowing any CPU-heavy service (e.g., crawler daemons or voice processing) to be split into an independent worker in the future if required.

```mermaid
flowchart TB
    subgraph ClientLayer ["Client Presentation Tier (React 19 + TypeScript)"]
        UI["UI Components (shadcn/ui + Tailwind CSS)"]
        I18n["Bidirectional Engine (Urdu/Pashto RTL + English LTR)"]
        State["State & Cache Layer (TanStack Query + Context API)"]
    end

    subgraph APILayer ["FastAPI Monolith Gateway (/api/v1)"]
        CORS["CORS & Security Middleware"]
        AuthGuard["JWT Bearer Authentication & RBAC Guard"]
        RateLimiter["Rate Limiting & Input Sanitization (slowapi)"]
        APIRouter["Versioned API Router"]
    end

    subgraph DomainLayer ["Core Domain Services Layer"]
        AuthSvc["Authentication Service"]
        ProfileSvc["User Profile Service (Minimal Data)"]
        OppSvc["Opportunity Management Service"]
        EligSvc["Deterministic Eligibility Engine (Ternary)"]
        SearchSvc["Hybrid Search Service (Exact + FTS + Vector)"]
        TrackingSvc["Application Tracking Service"]
        AdminSvc["Admin Verification & Audit Service"]
    end

    subgraph AILayer ["AI & Embeddings Orchestration Layer"]
        Orchestrator["AccessAI Assistant Orchestrator"]
        ProviderInterface["BaseAIProvider (LLM Abstraction)"]
        GeminiImpl["Google Gemini Provider (google-genai)"]
        QwenImpl["Qwen Provider Stub (Future Pluggable)"]
        MockImpl["MockAIProvider (Offline Testing)"]
        EmbeddingInterface["BaseEmbeddingProvider (Vector Abstraction)"]
        GeminiEmbed["Gemini Embedding Provider (text-embedding-004, 768d)"]
        MockEmbed["Mock Embedding Provider (Deterministic 768d)"]
        ToolDispatcher["Controlled Tool Calling Dispatcher"]
        GroundingGuard["RAG Grounding & Anti-Hallucination Filter"]
    end

    subgraph DataLayer ["Persistence & Storage Tier"]
        PostgresDB[("PostgreSQL 16 (Users, Opps, Rules, Apps, Audits)")]
        PGVectorExt[("pgvector (768d Multilingual Embeddings)")]
    end

    ClientLayer <-->|HTTPS / REST| APILayer
    APILayer --> DomainLayer
    DomainLayer --> DataLayer
    DomainLayer <--> AILayer
    AILayer --> DataLayer
    ProviderInterface <|-- GeminiImpl
    ProviderInterface <|-- QwenImpl
    ProviderInterface <|-- MockImpl
    EmbeddingInterface <|-- GeminiEmbed
    EmbeddingInterface <|-- MockEmbed
```

---

## 2. Domain Service Boundaries

All business logic is isolated within `backend/app/services/`:

| Service Module | Package Directory | Core Responsibilities |
|---|---|---|
| **Auth & Security** | `services/auth/` | Registration, login, password hashing (bcrypt), JWT generation and validation, RBAC. |
| **User Profiles** | `services/users/` | Demographic and academic profile CRUD; strict data minimization enforcement. |
| **Opportunity Management** | `services/opportunities/` | Opportunity lifecycle, status transitions (`draft`, `pending`, `verified`, `expired`), provider attribution, source auditing, SSRF checks, and aggregator domain blacklisting. |
| **Deterministic Eligibility** | `services/eligibility/` | Pure Python mathematical rule evaluation; ternary logic (`eligible`, `potentially_eligible`, `ineligible`); profile fingerprint caching. Zero LLM. |
| **Hybrid Search & Ranking** | `services/search/` | Multi-strategy search: SQL filtering, PostgreSQL full-text search (`tsvector`), `pgvector` cosine similarity, merged via Reciprocal Rank Fusion (RRF). |
| **Application Tracking** | `services/tracking/` | User application lifecycle tracker (`draft`, `preparing`, `submitted`, `accepted`, `rejected`). |
| **Admin & Governance** | `services/admin/` | Verification approval queue and immutable audit trail logging (`admin_audit_logs`). |
| **AI Orchestration** | `ai/llm/` | LLM client abstraction (`BaseAIProvider`), Gemini SDK implementation, controlled tool calling, trilingual system prompts, and output grounding verification. |
| **Embedding Generation** | `ai/embeddings/` | Dedicated embedding provider (`BaseEmbeddingProvider`), dimension-aware vector generation. Decoupled from LLM provider. |

---

## 3. Core Execution Lifecycle: AI Conversational Flow

```mermaid
sequenceDiagram
    autonumber
    actor User as User (Pashto / Urdu / English)
    participant UI as React Frontend
    participant API as FastAPI Gateway (/assistant/chat)
    participant Agent as Assistant Orchestrator
    participant Gemini as Google Gemini (google-genai)
    participant Tools as Tool Dispatcher
    participant DB as Postgres + pgvector + Engine

    User->>UI: Submits query (e.g. in Pashto or Urdu)
    UI->>API: POST /api/v1/assistant/chat {message, lang, conv_id}
    API->>Agent: Process message with authenticated user context
    Agent->>Gemini: System Prompt + History + User Message + Tool Definitions
    Gemini-->>Agent: Function Call: search_opportunities(category="scholarship", province="KP")
    Agent->>Tools: Execute search_opportunities(...)
    Tools->>DB: SQL Filter + GIN FTS + pgvector Cosine Search
    DB-->>Tools: 2 Verified Opportunity Records
    Tools-->>Agent: Tool Result [Opp1, Opp2]
    Agent->>Gemini: Submit Tool Outputs
    Gemini-->>Agent: Function Call: check_eligibility(opportunity_id=Opp1.id)
    Agent->>Tools: Execute check_eligibility(...)
    Tools->>DB: Evaluate profile parameters against deterministic rules
    DB-->>Tools: Status=Eligible, Reasons=[...]
    Tools-->>Agent: Eligibility Report [Status: Eligible]
    Agent->>Gemini: Submit Eligibility Report
    Gemini-->>Agent: Formulates grounded response in user's language with official links
    Agent->>Agent: Grounding Validator: Verifies cited links against DB records
    Agent->>DB: Persist conversation turns in messages table
    Agent-->>API: Grounded message + Structured Opportunity Cards array
    API-->>UI: JSON {answer, opportunities: [...], actions: [...]}
    UI-->>User: Displays message text & clickable, verified Opportunity Cards
```
