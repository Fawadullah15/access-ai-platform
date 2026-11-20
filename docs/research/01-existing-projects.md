# Open-Source Research 01: Existing Projects Detailed Evaluation

## 1. Executive Summary of Evaluated Repositories

To benchmark AccessAI against state-of-the-art open-source solutions, we conducted an in-depth source code, architectural, and security evaluation of five relevant repositories:

| Repository | Primary Author / Org | Tech Stack | License | Core Value Proposition |
|---|---|---|---|---|
| **1. Scholarship-Intelligence-Agent** | `helmis14` | Python 3.10+ (Stdlib-first), Dataclasses, optional pypdf & Claude | **MIT License** | Rigorous verification agent backing every field with official verbatim quotations; 2.1% error rate on frozen benchmark sets. |
| **2. AI-Scholar-Hunt** | `Asad-Aziz-001` | Flask, Jinja2, SQLite, Groq (Llama 3.3/Qwen), ReportLab | **MIT License** | All-in-one international scholarship prep suite targeted for Pakistani students (CV builder, SOP analyzer, chatbot). |
| **3. Scholr** | `AsimAftab` | Next.js 14, FastAPI, PostgreSQL, Alembic, Playwright, TinyFish | **No License (All Rights Reserved)** | SaaS scholarship discovery platform combining rule-based matching with LLM fit analysis and crawler ingestion. |
| **4. globalopportunities** | `adab-tech` | FastAPI, PostgreSQL (Neon), Cloudflare Workers, Vanilla JS | **Proprietary (All Rights Reserved)** | Global discovery site for grants and fellowships with edge proxying and automated RSS/custom search ingestion. |
| **5. coscholar** | `Patrick-Grimes` | Streamlit, BeautifulSoup, Pandas, Multi-LLM (Gemini, Claude, OpenAI) | **No License (All Rights Reserved)** | Autonomous scout-extract-filter-draft agent with scholarship/internship dual mode and RAG cover letter generation. |

---

## 2. In-Depth Repository Audits

### 2.1 Repository 1: `helmis14/Scholarship-Intelligence-Agent`
- **Repository URL:** `https://github.com/helmis14/Scholarship-Intelligence-Agent`
- **Architecture & Code Layout:**
  - Standard library-first modular Python package (`scholarship_agent/`).
  - Modules: `evidence.py`, `models.py`, `verify.py`, `match.py`, `rank.py`, `strategy.py`, `ai_check.py`, `accounts.py`, `web.py`.
  - Zero heavy framework dependencies; runs out of the box on Python 3.10+.
- **Data Model:**
  - Clean dataclasses with explicit schema versioning (`SCHEMA_VERSION = "1.0"`).
  - Every extracted field carries an `Evidence` object: verbatim quotation, source authority (Levels 1–7), retrieval timestamp, and verification status.
  - `SourceAuthority` categorizes sources from `1_official_programme_page` down to `6_aggregator_or_search_result` and `7_unverified_lead`. Levels 5–7 are strictly barred from confirming a value.
- **Implemented vs. Claimed Reality:**
  - **Claimed:** 5,388 scholarship records, 770 registry sources across 124 countries, 2.1% wrong-claim error rate on frozen test sets.
  - **Implemented:** Fully real. The repository includes frozen test sets (`set_m.json` through `set_x.json`), automated verification harnesses (`tests/decisions_eval.py`), and a built-in aggregator domain blacklist with over 40 known scraper domains (e.g. `scholars4dev.com`, `ilmkidunya.com`, `opportunitiescorners.com`).
- **Code Quality:** **Exceptional**. Industrial-strength defensive programming, quote-checking, conflict tracking, and empirical error rate measurement.
- **Limitations:** CLI-based interaction; no web UI, no regional Pakistani domestic focus (KPITB, PEEF, NAVTTC), and no Urdu or Pashto language support.

---

### 2.2 Repository 2: `Asad-Aziz-001/AI-Scholar-Hunt`
- **Repository URL:** `https://github.com/Asad-Aziz-001/AI-Scholar-Hunt`
- **Architecture & Code Layout:**
  - Flask monolithic backend (`app.py`, `blueprints/`, `templates/`, `static/`).
  - Tools implemented in standalone Python files (`chatbot.py`, `ats.py`, `essay.py`, `checklist_generator.py`, `cost_estimator.py`, `mats.py`).
- **Data Model:**
  - Scholarships stored as unstructured `.txt` and `.json` files in `scholarships/` folder (51 international programs like DAAD, Fulbright, Chevening, Australia Awards).
  - Plain file reading via `glob.glob()`; matching performed via basic string and regex checks.
  - SQLite database used only for basic user login (`User` model in `models.py`).
- **Implemented vs. Claimed Reality:**
  - **Claimed:** *"Zero External API Required · 100% Local AI"*.
  - **Implemented Reality:** **Direct contradiction.** Code explicitly imports `groq.Groq` and throws a fatal exception if `GROQ_API_KEY` is missing (`if not GROQ_API_KEY: raise ValueError(...)`). The system is 100% reliant on Groq cloud API.
  - Tools are largely prompt-wrapper scripts rather than deep engineering engines.
- **Code Quality:** **Low to Moderate**. Monolithic architecture, large unstructured files (e.g., `essay.py` is 42KB), hardcoded strings, no database migrations, no automated test suite.
- **Relevance to AccessAI:** Highlights high user demand for CV building and document checklists among Pakistani students, but lacks verified data persistence and deterministic rule evaluation.

---

### 2.3 Repository 3: `AsimAftab/Scholr`
- **Repository URL:** `https://github.com/AsimAftab/Scholr`
- **Architecture & Code Layout:**
  - Modern decoupled full-stack architecture: Next.js 14 frontend + FastAPI backend + Playwright crawler.
  - Modular FastAPI layout: `app/models/`, `app/schemas/`, `app/services/`, `app/api/`.
- **Data Model & Matching Logic:**
  - Relational schema via SQLAlchemy 2.0 with Alembic migrations: `User`, `Profile`, `Scholarship`, `UserScholarshipMatch`.
  - Structured eligibility stored in JSONB column (`structured_eligibility`).
  - Rule scoring evaluates points: Country (+25), Degree (+18), GPA (+20), IELTS (+12), Nationality (+8), Field (+10).
  - Top matches are sent to an LLM (`ai.score_scholarship_fit`), which blends the score and provides reasoning.
  - Implements **Profile Fingerprint Caching** (`_profile_fingerprint(profile)`): matches are persisted in `user_scholarship_matches` and invalidated only when the user profile changes.
- **Implemented vs. Claimed Reality:**
  - Fully implemented SaaS product. Clean Docker Compose setup, comprehensive Pydantic schemas, health endpoints.
- **Code Quality:** **High**. Clean, professional, well-factored code.
- **Limitations:** LLM fit score modifies final rank (violates AccessAI's deterministic invariant); no multilingual support; proprietary / unlicensed code.

---

## 2.4 Repository 4: `adab-tech/globalopportunities`
- **Repository URL:** `https://github.com/adab-tech/globalopportunities`
- **Architecture & Code Layout:**
  - FastAPI backend deployed on Render; PostgreSQL hosted on Neon; Vanilla JavaScript frontend served via Cloudflare Workers.
- **Key Architectural Pattern:**
  - **Cloudflare Edge Proxy:** `worker/index.js` serves static assets from Cloudflare's edge while transparently proxying `/api/*`, `/health`, and `/docs` to the Render backend. The browser observes a single unified origin, completely eliminating CORS complexity and cross-origin cookie issues.
- **Implemented vs. Claimed Reality:**
  - Production-live at `globalopportunities.app`. Automated RSS and search scraper with Celery-like scheduled tasks, rate limiting, and subscriber email notifications.
- **Code Quality:** **High**. Strict security posture, rate limiters (`services/rate_limit.py`), audit logs.
- **Limitations:** Strictly proprietary portfolio license; English-only; no deterministic eligibility evaluation; general global opportunities.

---

## 2.5 Repository 5: `Patrick-Grimes/coscholar`
- **Repository URL:** `https://github.com/Patrick-Grimes/coscholar`
- **Architecture & Code Layout:**
  - Single-repository Python app built with Streamlit (`app.py`, `agent.py`, `llm.py`, `pipeline.py`, `drafter.py`).
- **Key Features:**
  - **Dual Mode Toggle:** Clean switch between **Scholarship Mode** and **Internship Mode**, dynamically adjusting profile fields, search queries, extraction schemas, and cover letter tone.
  - **Multi-LLM Provider Client (`llm.py`):** Unified interface for Google Gemini (official `google.genai`), Anthropic Claude, OpenAI, and local Ollama.
  - **Defensive Engineering:**
    - SSRF protection against private IP ranges (`127.0.0.1`, `10.0.0.0/8`, `192.168.0.0/16`) before executing web scrapers.
    - Prompt injection delimiters using `<content>` XML tags.
    - Rate limit retries via `tenacity`.
- **Implemented vs. Claimed Reality:**
  - Fully working Streamlit prototype.
- **Code Quality:** **Moderate**. Great security awareness in scraping, but relies on flat-file CSVs (`scholarship_database.csv`), lacks user auth, and lacks a relational database.
