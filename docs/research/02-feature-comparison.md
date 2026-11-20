# Open-Source Research 02: Feature Comparison Matrix

## 1. Comprehensive Feature Comparison Matrix

| Feature Dimension | AccessAI (Our Blueprint) | Scholarship-Intelligence-Agent (`helmis14`) | AI-Scholar-Hunt (`Asad-Aziz-001`) | Scholr (`AsimAftab`) | globalopportunities (`adab-tech`) | coscholar (`Patrick-Grimes`) |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| **Primary Platform Architecture** | FastAPI + React 19 / TS + PostgreSQL / pgvector | Python CLI / Local Library | Flask + Jinja2 + SQLite | Next.js 14 + FastAPI + PostgreSQL | FastAPI + Neon Postgres + Cloudflare | Streamlit + Pandas CSV |
| **Eligibility Method** | **Deterministic 3-State (Non-LLM)** | Rule-based with verbatim evidence checks | Prompt-driven / keyword regex | Rule scoring + LLM fit score blending | Keyword / category tags | Multi-axis Pandas dataframe filtering |
| **Search Mechanism** | **Tri-Modal Hybrid (SQL + FTS + pgvector HNSW)** | SearXNG + Registry Adapters | String matching in text files | SQL filtering | RSS + Google Custom Search / You.com | DuckDuckGo search + deduplication |
| **Source Verification** | **Mandatory official URL + Provider audit log** | **Verbatim evidence quote + Authority levels 1–7** | Unverified text files | Unverified scraper results | Admin review queue (`admin.html`) | Clickable source URL link |
| **Aggregator Blacklist** | Planned (from research) | **Implemented (40+ domains blacklisted)** | None | None | None | None |
| **Regional Language Support** | **Native Pashto (پښتو) & Urdu (اردو) + English** | 42 search terms (English/Indonesian CLI) | English only (Pakistani users targeted) | English only | English only | English only |
| **Bidirectional RTL UI** | **Native RTL (Nastaliq & Naskh font cascading)** | None (CLI) | None (LTR English) | None (LTR English) | None (LTR English) | None (LTR English) |
| **Voice Interface (ASR/TTS)** | **Whisper STT + EdgeTTS Spoken Responses** | None | None | None | None | None |
| **Opportunity Scope** | **Pakistani Domestic (HEC, KPITB, PEEF, NAVTTC)** | Global International (DAAD, Campus France) | Global International (DAAD, Fulbright) | Global International | Global (Grants, Fellowships) | Global Scholarships & Internships |
| **Internship & Job Support** | **First-class categories (Jobs, Internships, Vocational)** | Scholarships only | Scholarships only | Scholarships only | Fellowships, Grants, Jobs | **Dual Mode Toggle (Scholarship vs Internship)** |
| **Application Assistant** | **Grounded Gemini Assistant (Checklists & Guidance)** | Verified document drafting & reviewer | Prompt-based SOP & CV generator | AI SOP & LOR Generator | None (Direct links) | RAG Cover Letter Drafter from Resume |
| **Application Tracker** | **Lifecycle Kanban (`draft` -> `submitted`)** | Local checklist & `.ics` reminder export | Application Tracker table | None | Email alerts for saved items | Local matches table |
| **User Data Minimization** | **Strict (Zero CNIC / Bank data collected)** | High (Local files only) | Low (Basic profile) | Moderate (Standard profile) | High (Email only for alerts) | High (Session-only in memory) |
| **AI Provider Support** | **Pluggable BaseAIProvider (Gemini Active, Qwen ready)** | Claude Haiku 5.5 (dry-run default) | Hardcoded to Groq cloud API | OpenAI (GPT-4o) | None for end users | **Multi-Provider (Gemini, Claude, OpenAI, Ollama)** |

---

## 2. Claimed vs. Implemented Analysis

### Repository 1: `helmis14/Scholarship-Intelligence-Agent`
- **Claimed:** Verbatim evidence quotations, zero hallucination, empirical error measurement (<2.1% error rate).
- **Implemented:** **Owner-Reported Metric (Requires Independent Validation).** The repository includes frozen test fixtures, hash validation routines, and automated scoring scripts executing an internal test suite across international circulars. However, the reported 2.1% error rate is the repository owner's self-reported metric on an internal test denominator, not an externally audited or peer-reviewed result. AccessAI adopts the methodological framework (verbatim citation verification, frozen test fixtures) while treating `< 2%` error as an engineering acceptance threshold to be independently proven on our Pakistani ground-truth dataset.

### Repository 2: `Asad-Aziz-001/AI-Scholar-Hunt`
- **Claimed:** "Zero External API Required · 100% Local AI".
- **Implemented:** **False claim.** The codebase imports `groq.Groq` and immediately halts if `GROQ_API_KEY` is absent. There is zero local model execution (no Ollama, no llama.cpp). Furthermore, the 51 scholarships are static text files rather than a queryable database.

### Repository 3: `AsimAftab/Scholr`
- **Claimed:** "Rule-based + AI-assisted scholarship matching".
- **Implemented:** **Verified.** Implements a dual-stage scoring pipeline. However, blending LLM fit scores into the final ranking violates strict determinism, as identical candidate queries on different days may receive varying scores from stochastic LLM calls.

### Repository 4: `adab-tech/globalopportunities`
- **Claimed:** "Real deadlines, refreshed automatically".
- **Implemented:** **Verified.** Production site runs scheduled refresh scripts and tracks expired deadlines automatically.

### Repository 5: `Patrick-Grimes/coscholar`
- **Claimed:** "Autonomous scout, extract, filter, and draft pipeline for scholarships and internships".
- **Implemented:** **Verified.** Both modes work effectively in Streamlit, although flat CSV persistence is vulnerable to concurrency conflicts.
