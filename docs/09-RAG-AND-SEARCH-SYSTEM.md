# 09 — RAG Pipeline & Hybrid Search System

## 1. Overview of the Hybrid Retrieval Strategy

Traditional vector-only search (dense retrieval) frequently fails on exact constraint queries (e.g., finding scholarships specifically for *Khyber Pakhtunkhwa* with a deadline *after December 1st*). Conversely, traditional keyword search (sparse retrieval) fails on conversational, synonymous, or multilingual queries (e.g., a user asking in Urdu about "کمپیوٹر سائنس کی مالی امداد" [financial aid for computer science]).

AccessAI employs **Tri-Modal Hybrid Retrieval**:
1. **Hard Structured Filtering (PostgreSQL SQL):** Enforces mandatory categorical and temporal constraints (`deadline >= CURRENT_DATE`, `category = 'scholarship'`).
2. **Full-Text Lexical Search (PostgreSQL FTS):** Uses `tsvector` and `tsquery` across English and transliterated keywords.
3. **Multilingual Vector Search (`pgvector`):** Uses 1536-dimensional cosine distance embeddings (`vector_cosine_ops`) to capture semantic intent across Pashto, Urdu, and English.

```mermaid
flowchart TD
    UserQuery["User Query (Pashto / Urdu / English)"] --> QueryParser["Query Understanding & Intent Extraction"]
    
    QueryParser --> HardFilters["1. Structured SQL Filter (Category, Active Deadline, Province)"]
    QueryParser --> FTS["2. Full-Text Lexical Search (GIN tsvector)"]
    QueryParser --> VectorEmbed["3. Query Vectorizer (Multilingual Embedding)"]
    
    VectorEmbed --> PGVectorSearch["pgvector Cosine Search (<=>)"]
    
    HardFilters --> MergeCandidate["Candidate Pool Generator"]
    FTS --> RRF["Reciprocal Rank Fusion (RRF) Re-Ranker"]
    PGVectorSearch --> RRF
    
    RRF --> VerifiedRecords["Top-K Verified Opportunity Records"]
    VerifiedRecords --> DeterministicEngine["Run Deterministic Eligibility Check"]
    DeterministicEngine --> LLMContext["Inject Grounded Knowledge into Gemini Prompt"]
    LLMContext --> FinalResponse["Grounded Multilingual Response + UI Cards"]
```

---

## 2. Ingestion & Indexing Pipeline

```
Raw Official Notification / Gazette
                │
                ▼
  Text Extraction & Normalization
                │
                ▼
  Structure Extraction (Pydantic Schema)
  - Title, Provider, Deadline, Source URL, Application URL
  - Declarative Rules (CGPA, Education, Province, Income)
                │
                ▼
  Admin Verification Audit (Status: 'verified')
                │
        ┌───────┴───────┐
        ▼               ▼
PostgreSQL Insert   Multilingual Vectorizer
(opportunities,     (text-embedding-3-small)
 eligibility_rules)     │
                        ▼
                pgvector Insert
                (opportunity_embeddings)
```

### Ingestion Steps:
1. **Source Ingestion:** Opportunity notices are curated from official federal (`.gov.pk`), provincial, and university portals.
2. **Schema Normalization:** Data is transformed into standard Pydantic models. Unverified, expired, or third-party blog links are rejected.
3. **Embedding Generation:** A unified chunk text is assembled:
   ```text
   Title: KP IT Board Undergraduate IT Scholarship
   Provider: Khyber Pakhtunkhwa Information Technology Board (KPITB)
   Category: scholarship
   Funding: 100% Tuition Fee + PKR 15,000 monthly stipend
   Description: Full tuition support for undergraduate Computer Science, Software Engineering, and AI students in KP public universities.
   Eligibility: Undergraduate degree, resident of Khyber Pakhtunkhwa, minimum CGPA 3.0.
   ```
4. **HNSW Vector Storage:** The resulting vector is stored in `opportunity_embeddings` with an HNSW cosine index.

---

## 3. Reciprocal Rank Fusion (RRF) Algorithm

Candidates from lexical and vector retrieval are re-ranked using weighted Reciprocal Rank Fusion:

$$RRF(d) = \sum_{m \in \{FTS, Vector\}} \frac{w_m}{k + r_m(d)}$$

Where:
- $k = 60$ (standard smoothing constant to prevent outlier bias).
- $w_{fts} = 0.4$ (weight for lexical exact keyword match).
- $w_{vector} = 0.6$ (weight for semantic multilingual similarity).
- $r_m(d)$ is the rank position of document $d$ in retrieval method $m$.

```python
# backend/app/services/search/rrf.py
from typing import Dict, List, Any

def reciprocal_rank_fusion(
    fts_results: List[Any], 
    vector_results: List[Any], 
    k: int = 60,
    w_fts: float = 0.4,
    w_vec: float = 0.6
) -> List[Any]:
    scores: Dict[str, float] = {}
    doc_map: Dict[str, Any] = {}

    for rank, doc in enumerate(fts_results):
        doc_id = str(doc.id)
        doc_map[doc_id] = doc
        scores[doc_id] = scores.get(doc_id, 0.0) + (w_fts / (k + rank + 1))

    for rank, doc in enumerate(vector_results):
        doc_id = str(doc.id)
        doc_map[doc_id] = doc
        scores[doc_id] = scores.get(doc_id, 0.0) + (w_vec / (k + rank + 1))

    sorted_doc_ids = sorted(scores.keys(), key=lambda x: scores[x], reverse=True)
    return [doc_map[doc_id] for doc_id in sorted_doc_ids]
```

---

## 4. Query Pipeline & Grounding Validation

1. **User Query Sanitization:** Incoming query text is stripped of dangerous characters and normalized (Pashto/Urdu script standardizer).
2. **Context Window Assembly:** The top 3–5 merged opportunities are injected into the Google Gemini prompt as strict ground-truth context.
3. **Post-Generation Output Verifier:**
   The backend scans Gemini's output before returning it to the user. Every opportunity title and link in the message must match an opportunity retrieved during that turn. If the model references an unverified entity, the citation is stripped, and the user is presented only with verified cards.
