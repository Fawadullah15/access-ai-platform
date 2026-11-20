# Roadmap Phase 04: AI Provider & Assistant (Gemini-First)

## 1. Objective
Implement the AI Provider abstraction layer using the official Google Gemini SDK (`google-genai`), configure controlled tool calling (`search_opportunities`, `get_opportunity_details`, `check_eligibility`, `get_user_profile`), enforce strict anti-hallucination grounding guardrails, and implement conversational chat endpoints in Pashto, Urdu, and English.

---

## 2. Prerequisites
- Phase 01 completed (Auth and User Profiles).
- Phase 02 completed (Opportunities catalog).
- Phase 03 completed (Deterministic Eligibility Engine).
- Valid Google Gemini API Key configured in `GEMINI_API_KEY`.

---

## 3. Repository Areas to Inspect
- `docs/08-AI-AND-LLM-ARCHITECTURE.md` — AI architecture, tool schemas, and prompt templates.
- `docs/10-ELIGIBILITY-ENGINE.md` — Tool target for eligibility checking.
- `backend/app/core/config.py` — Settings configuration.

---

## 4. Exact Tasks

### Task 4.1: Install Google Gemini SDK
- Update `backend/requirements.txt`:
  ```text
  google-genai>=1.0.0
  ```

### Task 4.2: Abstract AI Provider Interface
- Implement `backend/app/ai/llm/base.py`:
  - `BaseAIProvider` abstract class.
  - `AIResponse` standard data container.
- Implement `backend/app/ai/llm/gemini.py`:
  - Concrete `GoogleGeminiProvider` using `genai.Client`.
  - Configurable model name (`gemini-2.5-flash`).
  - Low temperature ($0.2$) for strict grounding.
- Implement `backend/app/ai/llm/qwen.py`:
  - `QwenProvider` stub for future pluggability.
- Implement `backend/app/ai/llm/factory.py` to resolve provider dynamically from `AI_PROVIDER` env variable.

### Task 4.3: Controlled Tool Registry
- Implement `backend/app/ai/tools/registry.py`:
  - JSON function declarations: `search_opportunities`, `get_opportunity_details`, `check_eligibility`, `get_user_profile`.
  - Tool execution dispatcher that calls internal Python services.

### Task 4.4: Conversational History & Messages Schema
- Implement `Conversation` and `Message` models in `backend/app/models/conversation.py`.
- Run migration: `alembic revision --autogenerate -m "create_conversations_and_messages"`.
- Apply migration: `alembic upgrade head`.

### Task 4.5: Assistant Orchestrator & Grounding Guardrails
- Implement `backend/app/ai/agents/orchestrator.py`:
  - Multi-turn conversation handling.
  - Dynamic system instructions enforcing trilingual responses (Pashto, Urdu, English).
  - Grounding validator: Scans generated text to ensure any cited opportunity corresponds to an actual database record returned by a tool call in the same turn.
  - Rate limiting and retry backoff on upstream API errors.

### Task 4.6: API Endpoints
- Implement `backend/app/api/v1/assistant.py`:
  - `POST /api/v1/assistant/chat`
  - `GET /api/v1/assistant/conversations`
  - `GET /api/v1/assistant/conversations/{id}/messages`

---

## 5. Expected Files and Changes

```
backend/
├── migrations/versions/
│   └── 003_create_conversations_and_messages.py
└── app/
    ├── models/
    │   └── conversation.py
    ├── schemas/
    │   └── assistant.py
    ├── ai/
    │   ├── llm/
    │   │   ├── base.py
    │   │   ├── gemini.py
    │   │   ├── qwen.py
    │   │   └── factory.py
    │   ├── tools/
    │   │   └── registry.py
    │   └── agents/
    │       └── orchestrator.py
    ├── api/v1/
    │   └── assistant.py
    └── tests/
        └── test_ai_assistant.py
```

---

## 6. Database Changes
- Creates table `conversations` (UUID primary key, user_id foreign key, language, title).
- Creates table `messages` (UUID primary key, conversation_id foreign key, role, content, tool_calls, grounding_citations).

---

## 7. API Changes
- `POST /api/v1/assistant/chat` (Receives user message, triggers tool calling, returns grounded answer + opportunity cards).
- `GET /api/v1/assistant/conversations` (Lists user's chat history).
- `GET /api/v1/assistant/conversations/{id}/messages` (Fetches message history).

---

## 8. Frontend Changes
- Not applicable in Phase 04.

---

## 9. Security Requirements
- The model has **zero direct SQL or write access** to the database.
- Read-only tools validate all parameters with Pydantic before execution.
- System instructions prevent prompt injection overrides from user queries.
- `GEMINI_API_KEY` is loaded strictly from environment variables and never exposed to the client.

---

## 10. Unit and Integration Tests
- `backend/app/tests/test_ai_assistant.py`:
  - `test_gemini_provider_initialization`
  - `test_tool_execution_search_opportunities`
  - `test_tool_execution_check_eligibility`
  - `test_grounding_validator_blocks_hallucinated_links`
  - `test_assistant_chat_endpoint_urdu_query`
  - `test_assistant_chat_endpoint_pashto_query`

---

## 11. Manual Verification Steps
1. Configure `GEMINI_API_KEY` in `.env`.
2. Post message in Urdu: *"مجھے خیبر پختونخوا میں آئی ٹی سکالرشپ تلاش کرنی ہے"*.
3. Verify terminal logs indicate `search_opportunities` was called with KP province.
4. Verify response is grounded in KP IT Board Scholarship and returned in fluent Urdu with official link.
5. Post in Pashto: *"زما لپاره څه سکالرشپونه شته؟"*; verify Pashto response.

---

## 12. Acceptance Criteria
- [ ] Google Gemini initializes via `google-genai` SDK without errors.
- [ ] The model executes tool calls correctly and incorporates returned data.
- [ ] Zero hallucination on deadlines or eligibility requirements.
- [ ] Response payload contains both Markdown text and structured opportunity objects.

---

## 13. Definition of Done
- Gemini provider, tools, and orchestrator fully implemented and tested.
- All integration tests pass.
- Conversation history persists properly in the database.

---

## 14. Dependencies for the Next Phase
- Phase 05 will enhance the search tool with full-text and `pgvector` semantic retrieval.
