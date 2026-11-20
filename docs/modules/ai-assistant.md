# Module Specification: AI Assistant (Gemini-Powered)

## 1. Purpose & Responsibilities
The **AI Assistant** module provides empathetic, natural-language opportunity discovery and application assistance in **Pashto**, **Urdu**, and **English**. It interprets user intent, calls controlled backend tools, synthesizes verified requirements, and explains eligibility outcomes without ever hallucinating or making qualification decisions independently.

---

## 2. How the Module Works

```mermaid
sequenceDiagram
    autonumber
    actor User as User
    participant API as Assistant Controller (/assistant/chat)
    participant Orchestrator as Assistant Orchestrator
    participant Gemini as Google Gemini (google-genai)
    participant Tools as Tool Dispatcher
    participant DB as Postgres & Engine

    User->>API: POST /assistant/chat {message, lang, conv_id}
    API->>Orchestrator: Process query with user context
    Orchestrator->>Gemini: Prompt + Conversation History + Tool Declarations
    Gemini-->>Orchestrator: Call Tool: search_opportunities(category="scholarship")
    Orchestrator->>Tools: Execute search
    Tools->>DB: Query verified opportunities
    DB-->>Tools: 2 Verified Records
    Tools-->>Orchestrator: Tool Result Data
    Orchestrator->>Gemini: Submit Tool Results
    Gemini-->>Orchestrator: Call Tool: check_eligibility(opportunity_id=...)
    Orchestrator->>Tools: Execute Deterministic Check
    Tools->>DB: Evaluate profile against rules
    DB-->>Tools: Status=Eligible
    Tools-->>Orchestrator: Eligibility Report
    Orchestrator->>Gemini: Submit Report
    Gemini-->>Orchestrator: Grounded response text in Pashto/Urdu/English
    Orchestrator->>Orchestrator: Grounding Verification Filter
    Orchestrator->>DB: Persist conversation & messages
    Orchestrator-->>API: JSON {message, opportunities: [...], actions: [...]}
    API-->>User: Display response text & interactive cards
```

---

## 3. Inputs & Outputs

### 3.1 Chat Input (`ChatRequest`)
- `conversation_id`: Optional UUID (creates new conversation if null).
- `message`: User query string in Pashto, Urdu, or English.
- `language`: `ps` | `ur` | `en`.

### 3.2 Chat Output (`ChatResponse`)
- `conversation_id`: UUID.
- `message`: Markdown-formatted assistant response in active language.
- `language`: Active response language.
- `opportunities`: Array of verified `OpportunityResponse` objects cited in response.
- `actions_taken`: List of tool calls executed during turn.

---

## 4. Internal Logic & Business Rules
1. **Gemini First:** The active AI engine is Google Gemini (`gemini-2.5-flash`) initialized via the official `google-genai` Python SDK.
2. **Pluggable Abstraction:** All LLM interactions call `BaseAIProvider`. Changing `AI_PROVIDER=qwen` allows swapping models without modifying business logic.
3. **Controlled Tool Calling:** Gemini can only call tools registered in `backend/app/ai/tools/registry.py`:
   - `search_opportunities`
   - `get_opportunity_details`
   - `check_eligibility`
   - `get_user_profile`
4. **Anti-Hallucination Grounding Filter:** Post-generation regex scans prevent the model from citing unverified opportunity titles or URLs.
5. **Missing API Key Fallback:** If `GEMINI_API_KEY` is omitted, the endpoint provides a graceful fallback to deterministic search, ensuring offline development works.

---

## 5. Database Tables & Relationships
- **Tables:** `conversations` (1:N with `messages`).
- Stores message history, tool execution payloads, and grounding citations.

---

## 6. API Endpoints
- `POST /api/v1/assistant/chat` — Primary multi-turn conversational endpoint.
- `GET /api/v1/assistant/conversations` — Retrieves conversation list for current user.
- `GET /api/v1/assistant/conversations/{id}/messages` — Retrieves turn history.

---

## 7. Error Handling
- Upstream Gemini timeout ($> 10.0$s) ➔ 3 retries with exponential backoff; returns polite fallback if exhausted.
- Rate limit exceeded (429) ➔ Catches exception, notifies user in active language.

---

## 8. Security Requirements
- Prompt injection protection: User query is wrapped in `<user_input>` XML tags.
- Read-only tools prevent LLM from executing database modifications.
- `GEMINI_API_KEY` is loaded from server environment only; never leaked to frontend.

---

## 9. Testing Requirements & Acceptance Criteria
- Unit tests in `backend/app/tests/test_ai_assistant.py`:
  - Tool execution and response formatting.
  - Verification that the model uses check_eligibility output.
  - Multi-language query handling.
- **Acceptance Criteria:** Assistant responds in correct language; every opportunity card links to official portal; zero hallucinated deadlines.

---

## 10. Dependencies on Other Modules
- Depends on `opportunity-search.md` and `eligibility-checking.md` for tool executions.
- Used by `voice-assistant.md` for spoken conversations.
