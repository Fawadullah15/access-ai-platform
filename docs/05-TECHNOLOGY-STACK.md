# 05 — Technology Stack & Selection Rationale

## 1. Complete Technology Stack Matrix

```
+-------------------------------------------------------------------------------+
| Layer             | Technology                 | Version  | Primary Purpose   |
+-------------------+----------------------------+----------+-------------------+
| Frontend Core     | React + TypeScript         | 19 / 5.x | Web Presentation  |
| Build Tool        | Vite                       | 6.x      | Tooling & Bundling|
| Styling           | Tailwind CSS + tailwind-rtl| 3.4+     | Responsive / RTL  |
| UI Components     | shadcn/ui + Radix UI       | Latest   | Accessible Widgets|
| State & Cache     | TanStack Query (React Query| 5.x      | Data Synchronization|
| Icons             | Lucide React               | Latest   | Visual Hierarchy  |
+-------------------+----------------------------+----------+-------------------+
| Backend Core      | Python + FastAPI           | 3.12+/0.115+| High-Perf REST API|
| Data Validation   | Pydantic v2                | 2.10+    | Type & Payload I/O|
| ORM & DB Driver   | SQLAlchemy 2.0 + asyncpg   | 2.0+     | Async Persistence |
| DB Migrations     | Alembic                    | 1.14+    | Schema Versioning |
| Auth & Crypto     | python-jose + bcrypt       | 3.3+/4.0+| JWT & Passwords   |
| Testing           | Pytest + pytest-asyncio    | 8.x      | Automated Testing |
+-------------------+----------------------------+----------+-------------------+
| Database          | PostgreSQL                 | 16.x     | Relational Store  |
| Vector Extension  | pgvector                   | 0.7+     | Semantic Similarity|
| Vector Index      | HNSW (Cosine Distance)     | Native   | Sub-ms Retrieval  |
+-------------------+----------------------------+----------+-------------------+
| Primary AI Engine | Google Gemini (google-genai)| 1.0+    | Multilingual LLM  |
| Primary AI Model  | gemini-2.5-flash           | Latest   | Reasoning & Tools |
| Secondary AI Model| Qwen (OpenAI / DashScope)  | Optional | Future Pluggable  |
| Embeddings Model  | text-embedding-3-small     | 1536 dim | Vectorization     |
+-------------------+----------------------------+----------+-------------------+
| Speech-to-Text    | OpenAI Whisper / faster-w  | large-v3 | Audio Transcribe  |
| Text-to-Speech    | Microsoft Edge-TTS         | 6.1+     | Neural Voice Audio|
+-------------------+----------------------------+----------+-------------------+
| Containerization  | Docker & Docker Compose    | 26.x     | Dev & Staging Env |
| Web Hosting       | Vercel / Netlify           | Cloud    | Frontend Edge CDN |
| API Hosting       | Render / Railway           | Cloud    | FastAPI Container |
+-------------------------------------------------------------------------------+
```

---

## 2. Architectural Selection Rationale

### 2.1 Backend: Python 3.12 & FastAPI
- **Asynchronous Concurrency:** FastAPI leverages Python's `asyncio` loop with `uvicorn`, handling hundreds of concurrent streaming chat and voice requests with minimal RAM footprint.
- **Pydantic v2 Performance:** Pydantic's Rust-backed core delivers ultra-fast JSON serialization, automatic schema generation, and strict typing.
- **Python AI Ecosystem:** Python provides direct, native access to the official Google Gemini SDK (`google-genai`), PyTorch, Whisper, and audio processing libraries (`pydub`, `librosa`) without inter-process IPC overhead.

### 2.2 Frontend: React 19, TypeScript, and Tailwind CSS
- **React 19 & TypeScript:** Provides strict compile-time type safety across API contracts and component props, preventing common frontend runtime exceptions.
- **Vite:** Near-instant Hot Module Replacement (HMR) and optimized rollup production bundles.
- **Tailwind CSS & Bi-Directionality:** Tailwind's logical properties (`ms-`, `me-`, `start-`, `end-`) and `tailwindcss-rtl` allow seamless switching between Left-to-Right (English) and Right-to-Left (Urdu and Pashto) without duplicate style sheets.
- **shadcn/ui:** Headless, highly customizable, accessible component primitives based on Radix UI that can be styled to match regional typography.

### 2.3 Database: PostgreSQL 16 + pgvector
- **Single Source of Truth:** Eliminates the operational complexity of maintaining a separate standalone vector database (e.g., Pinecone or Milvus) alongside a relational database.
- **ACID Transactions Across Relations and Vectors:** Inserting an opportunity record, its structured eligibility rules, and its 1536-dimensional embedding occurs in a single database transaction.
- **HNSW Indexing:** Hierarchical Navigable Small World graphs in `pgvector` yield high retrieval accuracy and sub-millisecond query latency.

---

## 3. The AI Engine Decision: Google Gemini First

### Context & Decision
The initial concept referenced Qwen as the primary model. However, an active Qwen API key is not currently provisioned for development. Google Gemini provides a premier developer platform with world-class multilingual capabilities, structured function calling, and immediate availability through the official Google Gemini SDK (`google-genai`).

### Implementation Strategy:
1. **Google Gemini (`gemini-2.5-flash`) as Default:** 
   - Uses the official `google-genai` Python SDK.
   - Configured via `GEMINI_API_KEY` and `GEMINI_MODEL=gemini-2.5-flash`.
   - Offers rapid token generation, large context windows, and exceptional Pashto, Urdu, and English comprehension.
2. **Pluggable Provider Abstraction:**
   - All AI interactions pass through an abstract base class: `BaseAIProvider`.
   - The concrete `GoogleGeminiProvider` implements this interface.
   - A `QwenProvider` stub is maintained in `backend/app/ai/llm/qwen.py`, allowing instant activation once Qwen credentials become available by simply changing `AI_PROVIDER=qwen` in `.env`.
3. **Decoupling from Core Logic:**
   - Neither the database nor the deterministic eligibility engine depends on the AI provider.
   - If AI credentials are completely omitted during early testing phases, the entire core platform (user registration, profile management, opportunity catalog, deterministic matching, and application tracking) continues to function flawlessly.

---

## 4. Speech & Voice Stack

1. **Speech-to-Text (ASR):**
   - **Engine:** Whisper (`large-v3` or `base` for local fast CPU execution).
   - **Rationale:** State-of-the-art multilingual acoustic model with tested baseline comprehension of Urdu and Pashto phonetics.
2. **Text-to-Speech (TTS):**
   - **Engine:** `edge-tts` (Microsoft Edge neural speech service).
   - **Rationale:** Generates high-fidelity neural voices (`ur-PK-UzmaNeural`, `ur-PK-AsadNeural`) with natural regional intonation, zero cloud subscription cost, and minimal streaming latency.
