# 14 — Testing & Quality Assurance Standards

## 1. Quality Strategy & The Testing Pyramid

AccessAI enforces rigorous automated testing across every tier to prevent regressions and eliminate hallucination:

```
              / \
             /   \      End-to-End User Journey Tests
            / E2E \     (Registration -> Search -> Eligibility -> Save)
           /-------\
          /  Integ  \   API Integration & DB Transaction Tests
         /   Tests   \  (FastAPI Routes, Hybrid Search, Tool Calling)
        /-------------\
       /  Unit Tests   \ Pure Logic Tests
      /                 \ (Eligibility Engine, Normalizers, Token Crypto)
     ---------------------
```

---

## 2. Test Suites & File Organization

```
backend/app/tests/
├── conftest.py                   # Pytest fixtures (test database, test client, mock AI)
├── test_auth.py                  # User registration, login, JWT validation
├── test_profiles.py              # Profile CRUD, validation, data minimization
├── test_opportunities.py         # Opportunity listing, category filtering, admin CRUD
├── test_eligibility.py           # Comprehensive unit tests for deterministic engine
├── test_hybrid_search.py         # SQL filters, FTS tsvector, pgvector retrieval
├── test_ai_provider.py           # Gemini provider tool calling & fallback handling
├── test_voice.py                 # Audio transcoding, Pashto/Urdu text normalization
└── test_e2e_flow.py              # Full end-to-end integration journeys
```

---

## 3. Mandatory Test Gates by Phase

| Test Gate | Scope | Acceptance Criteria |
|---|---|---|
| **Gate 1: Auth & Database** | `test_auth.py`, `test_profiles.py` | 100% pass; password hashes verify with bcrypt; JWT expiry strictly enforced. |
| **Gate 2: Opportunity Data** | `test_opportunities.py` | 20+ verified seed opportunities load with valid URLs, providers, and future deadlines. |
| **Gate 3: Deterministic Engine** | `test_eligibility.py` | Boundary checks pass: CGPA 3.0 vs 2.99; expired deadlines fail immediately; missing fields yield `potentially_eligible`. |
| **Gate 4: AI & RAG Tools** | `test_hybrid_search.py`, `test_ai_provider.py` | Search returns valid records; Gemini tool calling executes verified functions; grounding validator flags fabricated IDs. |
| **Gate 5: Voice Pipeline** | `test_voice.py` | Pashto Unicode characters normalize cleanly; audio uploads $\le 5$MB transcode to 16kHz WAV. |
| **Gate 6: E2E Integration** | `test_e2e_flow.py` | Complete user workflow from signup to official portal redirection runs with zero errors. |

---

## 4. Execution Commands

```bash
# Run complete test suite with execution timings
pytest backend/app/tests/ -v --durations=10

# Run only deterministic eligibility engine tests
pytest backend/app/tests/test_eligibility.py -v

# Run with coverage report
pytest --cov=app --cov-report=term-missing backend/app/tests/
```
