# Roadmap Phase 05: RAG & Opportunity Search (Hybrid Retrieval)

## 1. Objective
Build the hybrid opportunity discovery engine combining SQL constraint filters, PostgreSQL full-text search (`tsvector`), and `pgvector` semantic vector similarity using Reciprocal Rank Fusion (RRF). Generate multilingual embeddings for all opportunities and connect hybrid search to the AI assistant.

---

## 2. Prerequisites
- Phase 02 completed (Opportunities catalog).
- Phase 04 completed (AI Assistant and tool calling).
- PostgreSQL container running with `vector` extension enabled.

---

## 3. Repository Areas to Inspect
- `docs/09-RAG-AND-SEARCH-SYSTEM.md` — Hybrid search architecture and RRF algebra.
- `backend/app/models/opportunity.py` — Text fields for FTS and embeddings.
- `backend/app/ai/tools/registry.py` — Tool connection point.

---

## 4. Exact Tasks

### Task 4.1: Database Vector Extension & Embeddings Model
- Implement `OpportunityEmbedding` model in `backend/app/models/embedding.py`:
  - 1536-dimensional vector column (`embedding`).
  - HNSW index on `vector_cosine_ops`.
- Run migration: `alembic revision --autogenerate -m "create_opportunity_embeddings"`.
- Apply migration: `alembic upgrade head`.

### Task 4.2: Multilingual Vectorizer Service
- Implement `backend/app/ai/embeddings/generator.py`:
  - Supports generating embeddings via Gemini (`text-embedding-004`) or OpenAI (`text-embedding-3-small`).
  - Implements offline mock vectorizer for local CI environments.
- Create CLI script: `scripts/generate_embeddings.py` to index all seeded opportunities.

### Task 4.3: Hybrid Search & Reciprocal Rank Fusion
- Implement `backend/app/services/search/hybrid.py`:
  - Step 1: SQL filter for exact criteria (`category`, `province`, `deadline >= CURRENT_DATE`).
  - Step 2: Full-text search using `to_tsvector` and `plainto_tsquery`.
  - Step 3: Semantic search using `pgvector` cosine distance operator (`<=>`).
  - Step 4: Merge results via Reciprocal Rank Fusion ($k=60, w_{fts}=0.4, w_{vec}=0.6$).

### Task 4.4: Connect Search to API and AI Tool
- Expose search endpoint: `POST /api/v1/opportunities/search`.
- Update `search_opportunities` tool in `backend/app/ai/tools/registry.py` to route through `HybridSearchService`.

---

## 5. Expected Files and Changes

```
backend/
├── migrations/versions/
│   └── 004_create_opportunity_embeddings.py
└── app/
    ├── models/
    │   └── embedding.py
    ├── ai/
    │   └── embeddings/
    │       ├── __init__.py
    │       └── generator.py
    ├── services/search/
    │   ├── __init__.py
    │   ├── fts.py
    │   ├── vector.py
    │   ├── rrf.py
    │   └── hybrid.py
    └── tests/
        └── test_hybrid_search.py
scripts/
└── generate_embeddings.py
```

---

## 6. Database Changes
- Creates table `opportunity_embeddings` with HNSW index for cosine distance.
- Ensures GIN index on `opportunities(to_tsvector(...))` is populated.

---

## 7. API Changes
- `POST /api/v1/opportunities/search` (Executes hybrid search and returns scored results).

---

## 8. Frontend Changes
- Not applicable in Phase 05.

---

## 9. Security Requirements
- Parameterized queries prevent SQL injection during lexical full-text queries.
- Vector search operates only on `verified` opportunities.

---

## 10. Unit and Integration Tests
- `backend/app/tests/test_hybrid_search.py`:
  - `test_fts_keyword_search`
  - `test_vector_similarity_search`
  - `test_rrf_ranking_merges_candidates`
  - `test_hybrid_search_excludes_expired_deadlines`

---

## 11. Manual Verification Steps
1. Run `python scripts/generate_embeddings.py`.
2. Call `POST /api/v1/opportunities/search` with query *"artificial intelligence stipend"*.
3. Verify that the NAVTTC Hi-Tech program and KP IT Board scholarships are returned at the top of the list.

---

## 12. Acceptance Criteria
- [ ] Hybrid search returns accurate results for synonymous queries not sharing exact keywords.
- [ ] Expired opportunities are strictly excluded.
- [ ] Retrieval response times remain under 200ms.

---

## 13. Definition of Done
- Database vector embeddings populated for all 20+ opportunities.
- 100% of hybrid search tests pass.
- AI Assistant successfully uses hybrid search during conversational tool calling.

---

## 14. Dependencies for the Next Phase
- Phase 06 (Frontend) connects to `POST /api/v1/opportunities/search` for live faceted filtering.
