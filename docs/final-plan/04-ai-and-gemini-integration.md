# Final Plan 04: AI & Google Gemini Integration Plan

## 1. AI Integration Architecture

AccessAI employs **Google Gemini** as its primary language intelligence and tool orchestration engine, accessed via Google's official Python SDK: **`google-genai`**.

```
+-------------------------------------------------------------------------+
|                       Application Business Layer                        |
|             (Assistant Controller, Chat Services, Discovery)            |
+------------------------------------+------------------------------------+
                                     |
                       Calls BaseAIProvider Interface
                                     |
+------------------------------------v------------------------------------+
|                      BaseAIProvider (Abstract Layer)                    |
|             +generate_response(...)        +stream_response(...)        |
+-----------------+-----------------------------------+-------------------+
                  |                                   |
+-----------------v-----------------+ +---------------v-------------------+
|  GoogleGeminiProvider (Active)    | |     QwenProvider (Stub)           |
|  - SDK: google-genai              | |  - Target: DashScope / OpenAI API |
|  - Model: gemini-2.5-flash        | |  - Model: qwen-turbo              |
|  - Tool Calling & Grounding       | |  - Activated via AI_PROVIDER=qwen |
+-----------------------------------+ +-----------------------------------+
```

---

## 2. Pluggable AI Provider Abstraction

To guarantee complete vendor independence and allow switching models without rewriting business logic, all LLM communication traverses `BaseAIProvider`:

```python
# backend/app/ai/llm/base.py
from abc import ABC, abstractmethod
from typing import List, Dict, Any, Optional
from pydantic import BaseModel

class ToolCallRequest(BaseModel):
    name: str
    args: Dict[str, Any]

class AIResponse(BaseModel):
    text: Optional[str] = None
    tool_calls: List[ToolCallRequest] = []
    raw_response: Any = None

class BaseAIProvider(ABC):
    @abstractmethod
    async def generate_response(
        self,
        contents: List[Any],
        tools: Optional[List[Dict[str, Any]]] = None,
        system_instruction: Optional[str] = None,
        temperature: float = 0.2
    ) -> AIResponse:
        pass
```

### Dynamic Factory Resolution
```python
# backend/app/ai/llm/factory.py
from app.core.config import settings
from app.ai.llm.base import BaseAIProvider
from app.ai.llm.gemini import GoogleGeminiProvider
from app.ai.llm.qwen import QwenProvider
from app.ai.llm.mock import MockAIProvider

def get_ai_provider() -> BaseAIProvider:
    provider = settings.AI_PROVIDER.lower()
    if provider == "gemini":
        return GoogleGeminiProvider(
            api_key=settings.GEMINI_API_KEY,
            model_name=settings.GEMINI_MODEL or "gemini-2.5-flash"
        )
    elif provider == "qwen":
        return QwenProvider(
            api_key=settings.QWEN_API_KEY,
            base_url=settings.QWEN_BASE_URL,
            model_name=settings.QWEN_MODEL or "qwen-turbo"
        )
    elif provider == "mock":
        return MockAIProvider()
    raise ValueError(f"Unsupported AI_PROVIDER: {provider}")
```

---

## 3. Google Gemini Provider Implementation (`google-genai`)

```python
# backend/app/ai/llm/gemini.py
from google import genai
from google.genai import types
from app.ai.llm.base import BaseAIProvider, AIResponse, ToolCallRequest

class GoogleGeminiProvider(BaseAIProvider):
    def __init__(self, api_key: str, model_name: str = "gemini-2.5-flash"):
        if not api_key:
            raise ValueError("GEMINI_API_KEY must be provided.")
        self.client = genai.Client(api_key=api_key)
        self.model_name = model_name

    async def generate_response(
        self,
        contents: list,
        tools: list = None,
        system_instruction: str = None,
        temperature: float = 0.2
    ) -> AIResponse:
        config = types.GenerateContentConfig(
            system_instruction=system_instruction,
            temperature=temperature,
            tools=tools if tools else None,
        )
        response = await self.client.aio.models.generate_content(
            model=self.model_name,
            contents=contents,
            config=config
        )
        tool_calls = []
        if response.function_calls:
            for call in response.function_calls:
                tool_calls.append(ToolCallRequest(name=call.name, args=dict(call.args)))

        return AIResponse(
            text=response.text,
            tool_calls=tool_calls,
            raw_response=response
        )
```

---

## 4. Controlled Tool Calling Schemas

Gemini is strictly restricted to four read-only tools defined in `backend/app/ai/tools/registry.py`:

```json
[
  {
    "name": "search_opportunities",
    "description": "Searches verified Pakistani scholarships, jobs, internships, and grants using category, province, and keywords.",
    "parameters": {
      "type": "OBJECT",
      "properties": {
        "query": {"type": "STRING", "description": "Search keywords, e.g. 'undergraduate computer science'"},
        "category": {"type": "STRING", "enum": ["scholarship", "job", "internship", "vocational", "grant", "aid"]},
        "province": {"type": "STRING", "enum": ["Khyber Pakhtunkhwa", "Punjab", "Sindh", "Balochistan", "Islamabad Capital Territory", "Gilgit-Baltistan", "Azad Jammu and Kashmir"]}
      },
      "required": ["category"]
    }
  },
  {
    "name": "check_eligibility",
    "description": "Calculates deterministic mathematical eligibility of current user against an opportunity using Python rule engine.",
    "parameters": {
      "type": "OBJECT",
      "properties": {
        "opportunity_id": {"type": "STRING", "description": "UUID of the opportunity"}
      },
      "required": ["opportunity_id"]
    }
  },
  {
    "name": "get_opportunity_details",
    "description": "Fetches verified requirements, provider, official application link, and closing deadline.",
    "parameters": {
      "type": "OBJECT",
      "properties": {
        "opportunity_id": {"type": "STRING", "description": "UUID of the opportunity"}
      },
      "required": ["opportunity_id"]
    }
  },
  {
    "name": "get_user_profile",
    "description": "Reads current user's academic level, province, and field of study.",
    "parameters": {
      "type": "OBJECT",
      "properties": {}
    }
  }
]
```

---

## 5. System Prompt & Anti-Hallucination Guardrails

The system instruction strictly binds Gemini to verified ground truth:

```text
You are AccessAI, an ethical opportunity discovery and application assistance intelligence for Pakistan.
Your role is to help students, job seekers, and youth find verified scholarships, internships, and vocational schemes.

CRITICAL INVARIANTS:
1. NEVER fabricate or assume an opportunity, funding stipend, provider, or deadline.
2. You MUST ONLY recommend opportunities returned to you via 'search_opportunities' or 'get_opportunity_details'.
3. You DO NOT determine eligibility yourself. You MUST call the 'check_eligibility' tool and explain its deterministic report.
4. If no opportunities match, state honestly: 'Currently, there are no active, verified opportunities matching your criteria.'
5. Respond in the user's preferred language: Pashto (پښتو), Urdu (اردو), or English.
6. When explaining in Pashto or Urdu, use polite, encouraging, and natural regional phrasing.
7. Always provide the verified provider name and official application link.
```

---

## 6. Output Grounding Validation & Resilience

1. **Regex Grounding Filter:** Before sending any response to the user, the backend verifies that every opportunity title or URL mentioned in Gemini's response text matches an opportunity object returned by a tool call in the same turn.
2. **Upstream Resilience:** If Gemini returns HTTP 429 (`ResourceExhausted`), the provider applies exponential backoff jitter (up to 3 attempts). If still rate-limited, it falls back to deterministic search.
3. **Timeout Guard:** Asynchronous generation calls enforce an explicit 10.0-second timeout.
