# Module Specification: Opportunity Search & Hybrid Retrieval

## 1. Purpose & Responsibilities
The **Opportunity Search & Hybrid Retrieval** module enables fast, accurate discovery of opportunities by combining structured relational SQL filtering, PostgreSQL full-text search (`tsvector`), and multilingual semantic vector search (`pgvector`). It re-ranks candidate results using Reciprocal Rank Fusion (RRF) to satisfy both exact keyword and natural conversational queries.

---

## 2. How the Module Works

```mermaid
flowchart TD
    Req["Search Request (query, category, province)"] --> Fork["Parallel Query Dispatcher"]
    
    Fork --> SQLFilter["1. SQL Filter (Category, Active Deadline, Province)"]
    Fork --> FTS["2. Full-Text Search (PostgreSQL GIN tsvector)"]
    Fork --> VectorGen["3. Multilingual Embedding Generation"]
    
    VectorGen --> VectorSearch["pgvector Cosine Search (<=>)"]
    
    SQLFilter --> CandidatePool["Merge Valid Candidates"]
    FTS --> RRF["Reciprocal Rank Fusion (RRF) Engine"]
    VectorSearch --> RRF
    CandidatePool --> RRF
    
    RRF --> RankedResults["Ranked Verified Opportunities List"]
```

---

## 3. Inputs & Outputs

### 3.1 Search Input (`SearchRequest`)
- `query`: Optional natural language search string (in Pashto, Urdu, or English).
- `category`: Optional category filter (`scholarship`, `job`, `internship`, `vocational`, `aid`).
- `province`: Optional province filter.
- `education_level`: Optional education level filter.
- `page`: Integer (default: 1).
- `limit`: Integer (default: 10, max: 50).

### 3.2 Search Output (`SearchResponse`)
```json
{
  "total": 1,
  "page": 1,
  "limit": 10,
  "results": [
    {
      "id": "7f87c956-6218-4b72-913a-a9da13db0f61",
      "title": "KP IT Board Undergraduate IT Scholarship",
      "category": "scholarship",
      "provider": "Khyber Pakhtunkhwa Information Technology Board",
      "funding_type": "fully_funded",
      "funding_amount": "100% Tuition Fee + PKR 15,000 monthly stipend",
      "deadline": "2026-12-15",
      "application_url": "https://kpitb.gov.pk/scholarships",
      "source_url": "https://kpitb.gov.pk",
      "verification_status": "verified",
      "relevance_score": 0.94
    }
  ]
}
```

---

## 4. Internal Logic & Business Rules
1. **Temporal Guard:** Enforces `deadline >= CURRENT_DATE` on all public queries.
2. **Verification Guard:** Enforces `verification_status = 'verified'` and `is_active = true`.
3. **Reciprocal Rank Fusion (RRF):**
   $$RRF(d) = \sum_{m \in \{FTS, Vector\}} \frac{w_m}{60 + r_m(d)}$$
   Weights: $w_{fts} = 0.4$, $w_{vector} = 0.6$.
4. **Graceful Fallback:** If vector generation fails or is offline, the system falls back to lexical full-text search with structured SQL filtering.

---

## 5. Database Tables & Relationships
- **Tables:** `opportunities` and `opportunity_embeddings`.
- **Indexes:**
  - GIN on `to_tsvector('english', title || ' ' || provider || ' ' || description)`.
  - HNSW on `opportunity_embeddings(embedding vector_cosine_ops)`.

---

## 6. API Endpoints
- `POST /api/v1/opportunities/search` — Primary hybrid search route.

---

## 7. Error Handling
- Page number $< 1$ ➔ `422 Unprocessable Entity`.
- Limit $> 50$ ➔ `422 Unprocessable Entity`.

---

## 8. Security Requirements
- Parameterized SQL prevents injection during full-text and vector querying.
- Public route (no authentication required for discovery, maximizing accessibility).

---

## 9. Testing Requirements & Acceptance Criteria
- Unit tests in `backend/app/tests/test_hybrid_search.py`:
  - Verify lexical exact match ranking.
  - Verify semantic vector retrieval on synonymous terms.
  - Verify automatic exclusion of expired opportunities.
- **Acceptance Criteria:** Query latency $< 150$ms for top-10 candidate retrieval.

---

## 10. Dependencies on Other Modules
- Serves as the search engine for `ai-assistant.md` and the frontend discovery catalog.
