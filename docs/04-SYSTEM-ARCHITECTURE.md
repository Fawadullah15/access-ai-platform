# 04 — System Architecture

## 1. Architectural Philosophy: The Modular Monolith

AccessAI is architected as a **Modular Monolith**. In an engineering environment requiring rapid iteration, robust transactions, and absolute data consistency (such as educational aid eligibility), distributed microservices introduce unnecessary operational friction: distributed transaction failures, network serialization overhead, complex RPC schemas, and multi-repository sync issues.

The modular monolith provides:
1. **Single Runtime, Clear Boundaries:** All business domains operate within a single, highly structured FastAPI process, enforcing domain boundaries via Python packages, explicit service interfaces, and Pydantic validation schemas.
2. **Unified Relational & Vector Persistence:** Transactional user data, opportunity records, and `pgvector` semantic embeddings share a single PostgreSQL 16 database, allowing atomic transactions and zero-latency cross-table joins.
3. **Decoupled Future Extraction:** Because every module communicates via typed interfaces (and never through raw cross-module database writes), any heavy module (e.g., Voice Processing or Web Ingestion) can be cleanly carved out into an independent microservice or serverless worker in the future.

```mermaid
flowchart TB
    subgraph ClientLayer ["Client Presentation Layer (React 19 + TypeScript)"]
        UI["UI Components (shadcn/ui + Tailwind CSS)"]
        I18n["Bidirectional Engine (Urdu/Pashto RTL + English LTR)"]
        WebAudio["Browser Web Audio API (MediaRecorder & Audio Player)"]
        State["State & Cache Layer (TanStack Query + Context API)"]
    end

    subgraph APILayer ["FastAPI Monolith Gateway (/api/v1)"]
        CORS["CORS & Security Middleware"]
        AuthMiddleware["JWT Bearer Authentication & RBAC Guard"]
        RateLimiter["Rate Limiting & Input Sanitization"]
        APIRouter["Versioned API Router"]
    end

    subgraph DomainLayer ["Core Domain Services Layer"]
        AuthSvc["Authentication Service"]
        ProfileSvc["User Profile Service"]
        OppSvc["Opportunity Management Service"]
        EligSvc["Deterministic Eligibility Engine"]
        SearchSvc["Hybrid Search Service (Exact + FTS + Vector)"]
        VoiceSvc["Voice & Speech Service (ASR + TTS)"]
        TrackingSvc["Application Tracking Service"]
    end

    subgraph AILayer ["AI Orchestration Layer"]
        Orchestrator["AccessAI Assistant Orchestrator"]
        ProviderInterface["BaseAIProvider (Abstraction Layer)"]
        GeminiImpl["Google Gemini Provider (google-genai SDK)"]
        QwenImpl["Qwen Provider Stub (Future Pluggable)"]
        ToolDispatcher["Controlled Tool Calling Dispatcher"]
        GroundingGuard["RAG Grounding & Anti-Hallucination Filter"]
    end

    subgraph DataLayer ["Persistence & Storage Tier"]
        PostgresDB[("PostgreSQL 16 (Users, Opps, Rules, Apps)")]
        PGVectorExt[("pgvector (1536d Multilingual Embeddings)")]
        ObjectStorage[("Local / S3 Storage (Audio Blobs & Docs)")]
    end

    ClientLayer <-->|HTTPS / REST / Audio Blobs| APILayer
    APILayer --> DomainLayer
    DomainLayer --> DataLayer
    DomainLayer <--> AILayer
    AILayer --> DataLayer
    ProviderInterface <|-- GeminiImpl
    ProviderInterface <|-- QwenImpl
```

---

## 2. Layer-by-Layer Responsibilities

### 2.1 Presentation Layer (`frontend/src/`)
- Developed in **React 19**, **TypeScript**, and **Vite**.
- Styled with **Tailwind CSS** and **shadcn/ui** components.
- Manages bidirectional rendering: automatically adjusts document direction (`dir="rtl"` vs `dir="ltr"`) and loads specialized typography (`Noto Nastaliq Urdu`, `Noto Sans Arabic`, and `Inter`).
- Audio capture: uses native browser `MediaRecorder` API to encode 16kHz audio blobs for voice interaction.

### 2.2 API Gateway & Security Layer (`backend/app/api/`)
- Exposes versioned REST APIs under `/api/v1`.
- Enforces JWT validation, user session state, and Role-Based Access Control (`user`, `moderator`, `admin`).
- Rate limiting protects compute-heavy AI and Voice endpoints from abuse.
- Formulates standardized JSON responses and RFC 7807 error structures.

### 2.3 Domain Services Layer (`backend/app/services/`)
- Contains pure business logic.
- **`services/eligibility/`:** Completely deterministic Python evaluator. Computes mathematical eligibility against stored rules. **Zero LLM invocation.**
- **`services/opportunities/`:** Manages opportunity lifecycle, verification statuses, and source integrity.
- **`services/search/`:** Executes hybrid search queries, merging SQL attribute filters, full-text search (`tsvector`), and `pgvector` cosine similarity via Reciprocal Rank Fusion (RRF).
- **`services/voice/`:** Audio preprocessing, normalization of regional characters, speech-to-text dispatch, and TTS synthesis.

### 2.4 AI Orchestration Layer (`backend/app/ai/`)
- Encapsulates all LLM interactions behind a provider abstraction interface (`BaseAIProvider`).
- **Primary Implementation:** `GoogleGeminiProvider` utilizing the official `google-genai` Python SDK.
- The model is restricted to calling internal tools (`search_opportunities`, `get_opportunity_details`, `check_eligibility`, `get_user_profile`).
- Grounding verification ensures that the assistant never references opportunities that were not returned by a verified tool call.

### 2.5 Data & Storage Tier
- **PostgreSQL 16:** Stores relational entities with UUID primary keys, foreign keys, and JSONB rule configurations.
- **`pgvector` Extension:** Stores 1536-dimensional or 1024-dimensional multilingual embeddings indexed via Hierarchical Navigable Small World (HNSW) graphs.
- **Object Storage:** Local file system during development; S3 / Cloudflare R2 in production for generated audio clips and user uploads.

---

## 3. Core Request & Execution Lifecycles

### 3.1 AI Conversational Assistant Flow (Tool Calling & Grounding)

```mermaid
sequenceDiagram
    autonumber
    actor User as User (Pashto / Urdu / English)
    participant UI as React Frontend
    participant API as FastAPI Gateway (/assistant/chat)
    participant Agent as AI Assistant Orchestrator
    participant Provider as Gemini Provider (google-genai)
    participant Tools as Tool Dispatcher
    participant DB as Postgres + pgvector + Engine

    User->>UI: Types or speaks question in Pashto
    UI->>API: POST /api/v1/assistant/chat {message, lang, conv_id}
    API->>Agent: Process message with active user profile
    Agent->>Provider: Send System Prompt + History + User Query + Tool Specs
    Provider-->>Agent: Function Call Request: search_opportunities(category="scholarship", province="KP")
    Agent->>Tools: Execute search_opportunities(...)
    Tools->>DB: SQL Filter + pgvector Cosine Search
    DB-->>Tools: 2 Verified Opportunity Records
    Tools-->>Agent: Tool Result [Opp1, Opp2]
    Agent->>Provider: Send Tool Outputs
    Provider-->>Agent: Function Call Request: check_eligibility(opportunity_id=Opp1.id)
    Agent->>Tools: Execute check_eligibility(...)
    Tools->>DB: Fetch user profile & evaluate deterministic rules
    DB-->>Tools: Status=Eligible, Reasons=[...]
    Tools-->>Agent: Eligibility Report [Status: Eligible]
    Agent->>Provider: Send Eligibility Result
    Provider-->>Agent: Final natural language response in Pashto with official URLs
    Agent->>Agent: Grounding Filter: Verify cited links against DB records
    Agent-->>API: Grounded message + Structured Opportunity Cards
    API-->>UI: JSON Response {answer, opportunities: [...], actions: [...]}
    UI-->>User: Displays Pashto response + Clickable Opportunity Cards
```

---

### 3.2 Voice Processing Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor User as User
    participant UI as React Audio Recorder
    participant API as Voice Gateway
    participant AudioSvc as Audio Normalization Service
    participant ASR as Whisper STT Engine
    participant Assistant as AI Assistant
    participant TTS as EdgeTTS Synthesis

    User->>UI: Taps Microphone & speaks in Pashto / Urdu
    UI->>UI: MediaRecorder captures audio blob (WebM, 16kHz)
    UI->>API: POST /api/v1/assistant/voice/transcribe (audio_file, lang_hint)
    API->>AudioSvc: Validate size (<5MB), duration (<30s) & transcode
    AudioSvc->>ASR: Transcribe audio to text
    ASR-->>AudioSvc: Raw text transcript
    AudioSvc->>AudioSvc: Normalize regional characters (Pashto/Urdu script)
    AudioSvc-->>API: Normalized transcript
    API-->>UI: {text: "...", language: "ps"}
    UI->>API: POST /api/v1/assistant/chat with transcript
    API->>Assistant: Generate grounded response
    Assistant-->>API: Text response in Pashto
    API->>TTS: POST /api/v1/assistant/voice/synthesize (text, lang="ps")
    TTS-->>API: Audio Stream (audio/mpeg)
    API-->>UI: Audio Stream + Message Payload
    UI-->>User: Plays spoken audio response & renders message
```

---

## 4. Cross-Cutting Architectural Concerns

1. **Structured Logging:** Standardized JSON log output capturing request IDs, endpoint durations, active AI provider tokens, and tool invocations.
2. **Unified Configuration:** `pydantic-settings` manages environment parameters (`DATABASE_URL`, `AI_PROVIDER`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `SECRET_KEY`).
3. **Graceful Degradation:** If the AI provider encounters upstream API downtime or rate limits, the system seamlessly degrades to deterministic keyword search and rule evaluation, informing the user that conversational mode is temporarily offline while search remains operational.
