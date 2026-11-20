# Architecture Decision Record: AI Provider Strategy (Gemini-First with Pluggable Abstraction)

## 1. Context & Problem Statement
The initial project brief proposed Qwen as the primary language reasoning engine. However, during repository review and environment inspection, **no active Qwen API key or enterprise DashScope endpoint is provisioned**. 

To ensure continuous development and reliable Buildathon demonstration without stalling, we must establish a working AI intelligence tier immediately while preserving the ability to activate Qwen or other foundation models in the future.

---

## 2. Decision: Google Gemini First with Abstract Provider Layer

We adopt **Google Gemini** as the primary active AI provider for AccessAI v1.0, implemented strictly behind a decoupled **`BaseAIProvider`** abstraction:

```mermaid
flowchart TD
    AppServices["Application Services (Assistant, Search)"] --> BaseInterface["BaseAIProvider (Interface)"]
    
    BaseInterface -->|AI_PROVIDER=gemini| GeminiProvider["GoogleGeminiProvider (Active Default)\n- Uses official google-genai SDK\n- Model: gemini-2.5-flash"]
    BaseInterface -->|AI_PROVIDER=qwen| QwenProvider["QwenProvider (Future Pluggable)\n- Uses OpenAI/DashScope compatible format\n- Model: qwen-turbo"]
    BaseInterface -->|AI_PROVIDER=mock| MockProvider["MockAIProvider (Offline CI Testing)\n- Deterministic keyword responses"]
```

---

## 3. Key Architectural Requirements Enforced

1. **Official Google Gemini SDK:** Implementation utilizes Google's official Python SDK: `google-genai` (replacing legacy `google-generativeai`).
2. **Environment-Driven Configuration:**
   - Active provider chosen via `AI_PROVIDER=gemini`.
   - Model name configurable via `GEMINI_MODEL=gemini-2.5-flash`.
   - API key loaded via `GEMINI_API_KEY`.
3. **Strict Credential Isolation:**
   - API keys are stored exclusively in backend environment variables (`.env`).
   - Keys are **never** committed to version control and **never** exposed to the frontend bundle.
4. **Independent Non-Blocking Core:**
   - Neither the PostgreSQL database nor the Deterministic Eligibility Engine depends on the AI provider.
   - If an AI API key is completely absent during early development (Phases 01–03), all database migrations, user auth, opportunity listings, and rule evaluation unit tests run and pass without obstruction.
5. **Upstream Resilience:**
   - The provider layer implements automated retries with exponential backoff on HTTP 429 (`ResourceExhausted`) and enforces an asynchronous request timeout of 10.0 seconds.

---

## 4. Migration Path to Qwen or Other Providers

Because all business logic interacts solely with `BaseAIProvider`, switching to Qwen in the future requires only:
1. Setting `AI_PROVIDER=qwen` in `.env`.
2. Providing `QWEN_API_KEY` and `QWEN_BASE_URL`.
3. Zero lines of business logic, database queries, or frontend code need to be modified.
