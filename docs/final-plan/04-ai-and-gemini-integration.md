# Final Plan 04: AI & Language Model Integration Plan

**Document:** `docs/final-plan/04-ai-and-gemini-integration.md`  
**Status:** Canonical Implementation Specification  
**Version:** 2.0 (Post-Review Update)  
**Target:** AI Engineers, Backend Developers, and System Architects  

---

## 1. AI Integration Architecture

AccessAI employs a strictly decoupled, vendor-neutral AI integration architecture. **Google Gemini** serves as the initial active language intelligence and tool orchestration engine, accessed via Google's official Python SDK: **`google-genai`**.

```
+-----------------------------------------------------------------------------------+
|                            Application Business Layer                             |
|                 (Assistant Controller, Chat Services, Discovery)                  |
+------------------------------------+----------------------------------------------+
                                     |
               +---------------------+---------------------+
               |                                           |
   Calls BaseAIProvider Interface             Calls BaseEmbeddingProvider Interface
               |                                           |
+--------------v--------------------+       +--------------v------------------------+
|   BaseAIProvider (LLM Interface)  |       | BaseEmbeddingProvider (Vector Model)  |
| - Text Generation                 |       | - embed_text(text: str) -> List[float]|
| - Structured JSON Output          |       | - embed_batch(texts) -> List[Vector]  |
| - Tool / Function Calling         |       | - dimension: int                      |
| - Streaming Responses             |       +-------------------+-------------------+
| - Token Usage Accounting          |                           |
| - Error Handling & Retries        |                           |
+--------------+--------------------+                           |
               |                                                |
   +-----------+-----------+                        +-----------+-----------+
   |                       |                        |                       |
+--v------------------+ +--v-------------------+ +--v------------------+ +--v-------------------+
| GoogleGeminiProvider| | MockAIProvider       | | GeminiEmbedding     | | MockEmbedding         |
| (Active Live LLM)   | | (Offline / Testing)  | | (text-embedding-004)| | (768d Deterministic)  |
| SDK: google-genai   | | Zero External API    | | Dimension: 768d     | | Zero External API     |
+---------------------+ +----------------------+ +---------------------+ +----------------------+
           |
           v (Future Provider - Not Implemented in Phase 01)
+----------------------------------------------+
| QwenProvider (Target: DashScope / OpenAI API)|
+----------------------------------------------+
```

---

## 2. Common LLM Provider Interface (`BaseAIProvider`)

All conversational AI interactions traverse `BaseAIProvider`. It defines a complete contract that any future model adapter must fulfill.

```python
# backend/app/ai/llm/base.py
from abc import ABC, abstractmethod
from typing import List, Dict, Any, Optional, AsyncIterator, Type
from pydantic import BaseModel, Field

class TokenUsage(BaseModel):
    prompt_tokens: int = 0
    completion_tokens: int = 0
    total_tokens: int = 0

class ToolCallRequest(BaseModel):
    id: Optional[str] = None
    name: str
    args: Dict[str, Any]

class AIResponse(BaseModel):
    text: Optional[str] = None
    tool_calls: List[ToolCallRequest] = Field(default_factory=list)
    structured_data: Optional[Dict[str, Any]] = None
    usage: TokenUsage = Field(default_factory=TokenUsage)
    finish_reason: Optional[str] = None
    raw_response: Any = None

class AIStreamChunk(BaseModel):
    text_delta: Optional[str] = None
    tool_call_delta: Optional[ToolCallRequest] = None
    is_complete: bool = False
    usage: Optional[TokenUsage] = None

class BaseAIProvider(ABC):
    """
    Common provider contract for language generation models.
    Every implementation must handle retries, errors, and token usage accounting.
    """

    @abstractmethod
    async def generate_response(
        self,
        contents: List[Any],
        tools: Optional[List[Dict[str, Any]]] = None,
        system_instruction: Optional[str] = None,
        temperature: float = 0.2,
        max_output_tokens: Optional[int] = None
    ) -> AIResponse:
        """Generate a complete response with optional tool calling."""
        pass

    @abstractmethod
    async def generate_structured(
        self,
        contents: List[Any],
        schema: Type[BaseModel],
        system_instruction: Optional[str] = None,
        temperature: float = 0.1
    ) -> BaseModel:
        """Generate structured JSON parsed and validated against a Pydantic schema."""
        pass

    @abstractmethod
    async def stream_response(
        self,
        contents: List[Any],
        tools: Optional[List[Dict[str, Any]]] = None,
        system_instruction: Optional[str] = None,
        temperature: float = 0.2
    ) -> AsyncIterator[AIStreamChunk]:
        """Stream response tokens and tool call fragments asynchronously."""
        pass

    @abstractmethod
    async def healthcheck(self) -> bool:
        """Verify API key validity and model accessibility without charging heavy tokens."""
        pass
```

### Typed Provider Exceptions
```python
# backend/app/ai/exceptions.py
class AIProviderError(Exception):
    """Base exception for all AI provider failures."""
    pass

class AIConfigurationError(AIProviderError):
    """Raised when environment variables or model identifiers are missing or invalid."""
    pass

class AIAuthenticationError(AIProviderError):
    """Raised when the provider API key is rejected (HTTP 401/403)."""
    pass

class AIRateLimitError(AIProviderError):
    """Raised when quota or concurrency is exceeded (HTTP 429)."""
    pass

class AIModelNotFoundError(AIProviderError):
    """Raised when the specified model identifier does not exist or is deprecated."""
    pass
```

---

## 3. Dedicated Embedding Provider Interface (`BaseEmbeddingProvider`)

> [!IMPORTANT]
> **Vector Dimension Decoupling:** Embedding generation is decoupled from the LLM chat provider. Switching chat providers (e.g., from Gemini to Qwen) does **not** change vector embeddings. Conversely, changing embedding models alters vector dimensions (e.g., `text-embedding-004` is 768 dimensions, while Qwen embeddings may be 1024 or 1536 dimensions) and requires an explicit database schema migration and full re-indexing of all records.

```python
# backend/app/ai/embeddings/base.py
from abc import ABC, abstractmethod
from typing import List

class BaseEmbeddingProvider(ABC):
    @property
    @abstractmethod
    def dimension(self) -> int:
        """Return the vector dimensionality (e.g. 768)."""
        pass

    @abstractmethod
    async def embed_text(self, text: str) -> List[float]:
        """Generate vector embedding for a single text chunk."""
        pass

    @abstractmethod
    async def embed_batch(self, texts: List[str]) -> List[List[float]]:
        """Generate vector embeddings for a batch of text chunks."""
        pass
```

---

## 4. Google Gemini Provider Implementation (`google-genai`)

### 4.1 Model Configuration & Fail-Fast Validation
The selected model is configured via `GEMINI_MODEL` (default: `gemini-2.5-flash`). On application startup, the provider tests the model's availability. If the model is deprecated, unrecognized, or unauthorized, the application **fails fast** with an `AIConfigurationError`. It **never silently switches models**.

```python
# backend/app/ai/llm/gemini.py
import logging
from typing import List, Dict, Any, Optional, AsyncIterator, Type
from pydantic import BaseModel
from google import genai
from google.genai import types
from google.genai.errors import APIError
from app.ai.llm.base import BaseAIProvider, AIResponse, ToolCallRequest, TokenUsage, AIStreamChunk
from app.ai.exceptions import (
    AIConfigurationError, AIAuthenticationError, AIRateLimitError, AIModelNotFoundError, AIProviderError
)

logger = logging.getLogger(__name__)

class GoogleGeminiProvider(BaseAIProvider):
    def __init__(self, api_key: str, model_name: str = "gemini-2.5-flash"):
        if not api_key:
            raise AIConfigurationError("GEMINI_API_KEY environment variable is missing.")
        if not model_name:
            raise AIConfigurationError("GEMINI_MODEL environment variable must be specified.")
            
        self.api_key = api_key
        self.model_name = model_name
        self.client = genai.Client(api_key=api_key)

    async def healthcheck(self) -> bool:
        """Verify model exists and API key is valid. Fail fast on error."""
        try:
            # Query model info to ensure model is accessible
            model_info = self.client.models.get(model=self.model_name)
            if not model_info:
                raise AIModelNotFoundError(f"Configured GEMINI_MODEL '{self.model_name}' was not found.")
            return True
        except APIError as e:
            if e.code in (401, 403):
                raise AIAuthenticationError(f"Gemini API authentication failed: {e.message}") from e
            elif e.code == 404:
                raise AIModelNotFoundError(f"Configured GEMINI_MODEL '{self.model_name}' does not exist.") from e
            elif e.code == 429:
                raise AIRateLimitError("Gemini API rate limit exceeded during startup check.") from e
            raise AIConfigurationError(f"Gemini healthcheck failed: {e.message}") from e

    async def generate_response(
        self,
        contents: List[Any],
        tools: Optional[List[Dict[str, Any]]] = None,
        system_instruction: Optional[str] = None,
        temperature: float = 0.2,
        max_output_tokens: Optional[int] = None
    ) -> AIResponse:
        config = types.GenerateContentConfig(
            system_instruction=system_instruction,
            temperature=temperature,
            max_output_tokens=max_output_tokens,
            tools=tools if tools else None,
        )
        try:
            response = await self.client.aio.models.generate_content(
                model=self.model_name,
                contents=contents,
                config=config
            )
            
            tool_calls = []
            if response.function_calls:
                for call in response.function_calls:
                    tool_calls.append(ToolCallRequest(
                        name=call.name,
                        args=dict(call.args)
                    ))

            usage = TokenUsage()
            if hasattr(response, "usage_metadata") and response.usage_metadata:
                usage = TokenUsage(
                    prompt_tokens=response.usage_metadata.prompt_token_count or 0,
                    completion_tokens=response.usage_metadata.candidates_token_count or 0,
                    total_tokens=response.usage_metadata.total_token_count or 0,
                )

            return AIResponse(
                text=response.text,
                tool_calls=tool_calls,
                usage=usage,
                raw_response=response
            )
        except APIError as e:
            if e.code == 429:
                raise AIRateLimitError("Gemini rate limit exceeded.") from e
            elif e.code in (401, 403):
                raise AIAuthenticationError("Invalid Gemini API credentials.") from e
            raise AIProviderError(f"Gemini generation error: {e.message}") from e

    async def generate_structured(
        self,
        contents: List[Any],
        schema: Type[BaseModel],
        system_instruction: Optional[str] = None,
        temperature: float = 0.1
    ) -> BaseModel:
        config = types.GenerateContentConfig(
            system_instruction=system_instruction,
            temperature=temperature,
            response_mime_type="application/json",
            response_schema=schema,
        )
        response = await self.client.aio.models.generate_content(
            model=self.model_name,
            contents=contents,
            config=config
        )
        return schema.model_validate_json(response.text)

    async def stream_response(
        self,
        contents: List[Any],
        tools: Optional[List[Dict[str, Any]]] = None,
        system_instruction: Optional[str] = None,
        temperature: float = 0.2
    ) -> AsyncIterator[AIStreamChunk]:
        config = types.GenerateContentConfig(
            system_instruction=system_instruction,
            temperature=temperature,
            tools=tools if tools else None,
        )
        response_stream = await self.client.aio.models.generate_content_stream(
            model=self.model_name,
            contents=contents,
            config=config
        )
        async for chunk in response_stream:
            yield AIStreamChunk(
                text_delta=chunk.text or "",
                is_complete=False
            )
        yield AIStreamChunk(text_delta="", is_complete=True)
```

---

## 5. Offline Mock Provider (`MockAIProvider`)

To ensure the deterministic engine, authentication, database migrations, and CI test pipelines function without an active internet connection or API credits, `MockAIProvider` and `MockEmbeddingProvider` are fully implemented:

- **Zero External API:** Never makes network requests.
- **Deterministic Responses:** Recognizes standard test prompts and responds with pre-computed tool calls or explanations.
- **Contract Compliant:** Implements all `BaseAIProvider` and `BaseEmbeddingProvider` methods.

---

## 6. Adapter Contract Test Suite

Every provider adapter (Gemini, Mock, and future Qwen) must pass a standardized test suite before deployment:

```python
# backend/tests/unit/ai/test_provider_contracts.py
import pytest
from pydantic import BaseModel
from app.ai.llm.base import BaseAIProvider

class SampleSchema(BaseModel):
    summary: str
    confidence: float

@pytest.mark.asyncio
async def test_provider_text_generation(provider: BaseAIProvider):
    res = await provider.generate_response(contents=["Ping"])
    assert res.text is not None
    assert res.usage.total_tokens >= 0

@pytest.mark.asyncio
async def test_provider_structured_output(provider: BaseAIProvider):
    res = await provider.generate_structured(
        contents=["Provide a summary with confidence 0.9"],
        schema=SampleSchema
    )
    assert isinstance(res, SampleSchema)
    assert 0.0 <= res.confidence <= 1.0

@pytest.mark.asyncio
async def test_provider_tool_calling(provider: BaseAIProvider):
    tools = [{
        "name": "search_opportunities",
        "description": "Search test",
        "parameters": {"type": "OBJECT", "properties": {"query": {"type": "STRING"}}}
    }]
    res = await provider.generate_response(
        contents=["Search for engineering scholarships in KP"],
        tools=tools
    )
    assert len(res.tool_calls) > 0
    assert res.tool_calls[0].name == "search_opportunities"

@pytest.mark.asyncio
async def test_provider_streaming(provider: BaseAIProvider):
    chunks = []
    async for chunk in provider.stream_response(contents=["Count 1 to 3"]):
        chunks.append(chunk)
    assert len(chunks) > 0
    assert chunks[-1].is_complete is True
```

---

## 7. Future Qwen Integration Roadmap (Non-Phase 01)

When a Qwen API key becomes available in the future:
1. **Scope:** Qwen will be implemented as `QwenProvider(BaseAIProvider)`.
2. **Switching Complexity:** Switching providers is **not** a simple one-variable swap. It requires:
   - Validating Qwen endpoint and model compatibility (`qwen-max`, `qwen-turbo`).
   - Adapting tool-calling serialization to Qwen's specific JSON function schema.
   - Running and passing the complete Adapter Contract Test Suite.
   - Verifying multilingual phrasing (Urdu/Pashto) against the prompt guardrails.
   - If adopting Qwen embeddings: running an explicit vector migration and re-embedding all database records.
3. **Current Invariant:** Phase 01 does **not** implement Qwen, does **not** require a Qwen API key, and does **not** introduce any runtime dependencies on Qwen.

---

## 8. Controlled Tool Calling Schemas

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

## 9. System Prompt & Anti-Hallucination Guardrails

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

## 10. Output Grounding Validation & Resilience

1. **Regex Grounding Filter:** Before sending any response to the user, the backend verifies that every opportunity title or URL mentioned in Gemini's response text matches an opportunity object returned by a tool call in the same turn.
2. **Upstream Resilience:** If Gemini returns HTTP 429 (`ResourceExhausted`), the provider applies exponential backoff jitter (up to 3 attempts). If still rate-limited, it falls back to deterministic search.
3. **Timeout Guard:** Asynchronous generation calls enforce an explicit 10.0-second timeout.
