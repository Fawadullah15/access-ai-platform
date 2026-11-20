# 08 — AI & LLM Architecture (Gemini-First with Pluggable Abstraction)

## 1. Architectural Mandate & Non-Negotiables

> **Core Axiom:** The Large Language Model is an **empathetic multilingual communicator and query interpreter**, **never** an arbitrary qualification arbiter. 
> 
> The LLM is strictly prohibited from computing mathematical eligibility or fabricating opportunities, deadlines, or requirements.

---

## 2. Pluggable AI Provider Abstraction

To ensure complete vendor independence and accommodate changing model availability (such as migrating from Google Gemini to Qwen in the future), all AI operations are shielded behind an abstract base class: `BaseAIProvider`.

```mermaid
classDiagram
    class BaseAIProvider {
        <<interface>>
        +generate_response(messages: List[Message], tools: List[ToolDefinition]) AIResponse
        +stream_response(messages: List[Message]) AsyncIterator[str]
    }

    class GoogleGeminiProvider {
        -client: genai.Client
        -model_name: str
        +generate_response(...) AIResponse
        +stream_response(...) AsyncIterator[str]
    }

    class QwenProvider {
        -api_key: str
        -base_url: str
        +generate_response(...) AIResponse
        +stream_response(...) AsyncIterator[str]
    }

    BaseAIProvider <|-- GoogleGeminiProvider
    BaseAIProvider <|-- QwenProvider
```

### 2.1 Provider Factory Pattern
The active provider is resolved at application startup based on environment variables:
```python
# backend/app/ai/llm/factory.py
from app.core.config import settings
from app.ai.llm.base import BaseAIProvider
from app.ai.llm.gemini import GoogleGeminiProvider
from app.ai.llm.qwen import QwenProvider

def get_ai_provider() -> BaseAIProvider:
    provider_name = settings.AI_PROVIDER.lower()
    
    if provider_name == "gemini":
        return GoogleGeminiProvider(
            api_key=settings.GEMINI_API_KEY,
            model_name=settings.GEMINI_MODEL or "gemini-2.5-flash"
        )
    elif provider_name == "qwen":
        return QwenProvider(
            api_key=settings.QWEN_API_KEY,
            base_url=settings.QWEN_BASE_URL,
            model_name=settings.QWEN_MODEL or "qwen-turbo"
        )
    else:
        raise ValueError(f"Unsupported AI_PROVIDER: {provider_name}")
```

---

## 3. Google Gemini Provider Implementation (`google-genai` SDK)

The primary implementation utilizes Google's official Python SDK (`google-genai`):

```python
# backend/app/ai/llm/gemini.py
from google import genai
from google.genai import types
from app.ai.llm.base import BaseAIProvider, AIResponse

class GoogleGeminiProvider(BaseAIProvider):
    def __init__(self, api_key: str, model_name: str = "gemini-2.5-flash"):
        self.client = genai.Client(api_key=api_key)
        self.model_name = model_name

    async def generate_response(self, contents, tools=None, system_instruction=None) -> AIResponse:
        config = types.GenerateContentConfig(
            system_instruction=system_instruction,
            temperature=0.2, # Low temperature to enforce deterministic grounding
            tools=tools if tools else None,
        )
        
        response = await self.client.aio.models.generate_content(
            model=self.model_name,
            contents=contents,
            config=config
        )
        return AIResponse(
            text=response.text,
            function_calls=response.function_calls,
            raw_response=response
        )
```

---

## 4. Controlled Tool Calling Schema

Google Gemini executes function calling via strictly typed JSON schemas that correspond to internal Python services:

```json
[
  {
    "name": "search_opportunities",
    "description": "Searches verified Pakistani scholarships, jobs, internships, and grants.",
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
    "description": "Calculates deterministic mathematical eligibility of current user against an opportunity.",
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
    "description": "Fetches verified requirements, provider, official link, and deadline for an opportunity.",
    "parameters": {
      "type": "OBJECT",
      "properties": {
        "opportunity_id": {"type": "STRING", "description": "UUID of the opportunity"}
      },
      "required": ["opportunity_id"]
    }
  }
]
```

---

## 5. System Prompt Engineering & Anti-Hallucination Guardrails

The system instruction strictly binds the LLM to verified ground truth:

```text
You are AccessAI, an ethical opportunity discovery and application assistant for Pakistan.
Your mission is to help students and job seekers find verified scholarships, internships, and vocational programs.

CORE SAFETY AND VERIFICATION INVARIANTS:
1. NEVER fabricate or assume an opportunity, stipend amount, provider, or deadline.
2. You MUST ONLY discuss opportunities returned to you via the 'search_opportunities' or 'get_opportunity_details' tools.
3. You do NOT determine eligibility yourself. You MUST call the 'check_eligibility' tool and explain its deterministic report.
4. If no opportunities are found, state transparently: 'Currently, there are no active, verified opportunities matching your criteria.'
5. Respond in the user's preferred language: Pashto (پښتو), Urdu (اردو), or English.
6. When explaining in Pashto or Urdu, use respectful, culturally appropriate, and encouraging language.
7. Always cite the verified provider name and official application link.
```

---

## 6. Error Handling, Rate Limits & Unavailable Providers

1. **Missing API Key Behavior:**
   - If `GEMINI_API_KEY` is not set during local testing of Phases 1–3, the system logs a non-blocking warning and operates in **Deterministic Search Mode**, allowing all database, auth, and rule evaluation tests to pass without an external API.
2. **Upstream Rate Limit (HTTP 429) & Quota Handling:**
   - When Gemini returns `ResourceExhausted` or rate limits, the provider catches the exception, applies exponential backoff jitter (up to 3 retries), and if still exhausted, returns a polite fallback message in the active language:
     - *Urdu:* "اس وقت AI سروس مصروف ہے۔ براہ کرم سرچ فلٹرز کے ذریعے مواقع تلاش کریں۔"
     - *Pashto:* "دا مهال AI خدمت بوخت دی. مهرباني وکړئ د لټون فلټرونو له لارې بورسونه وګورئ."
3. **Timeout Safeguards:**
   - An asynchronous timeout of 10.0 seconds is enforced on all LLM generation requests to prevent hanging API connections.
