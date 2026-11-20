# 03 — Feature Specifications & Requirements

## 1. Feature Architecture Overview

AccessAI organizes its functional footprint into **9 Core Modules**, classified strictly into **Buildathon MVP Scope** and **Post-MVP / Future Scope**.

```
+-------------------------------------------------------------------------------+
|                               AccessAI Feature Map                             |
+---------------------------------------+---------------------------------------+
|  User-Facing Opportunities & Matching |   AI, Voice & Interaction Pipeline    |
|  - Minimal User Profiling (M1)        |   - Gemini AI Assistant (M5)          |
|  - Opportunity Catalog & Ingestion(M2)|   - Voice ASR & Audio Synthesis (M6)  |
|  - Faceted Search & Filtering (M3)    |   - Document Checklist Prep (M7)      |
|  - Deterministic Eligibility (M4)     |   - Application Kanban Tracker (M8)   |
+---------------------------------------+---------------------------------------+
|                        Platform & Governance Services                         |
|  - JWT Authentication & RBAC (M0)     |   - Admin Audit & Verification (M9)   |
+-------------------------------------------------------------------------------+
```

---

## 2. Detailed Functional Specifications

### Module 0: Authentication & Access Control (MVP)
- **FR-0.1 (Registration):** Users can register via email and password with optional preferred language (`ps`, `ur`, `en`).
- **FR-0.2 (Login & JWT):** Authenticates users and issues short-lived JWT access tokens (60 minutes) and secure refresh tokens.
- **FR-0.3 (RBAC):** Supports roles: `user`, `moderator`, and `admin`. Admin endpoints require verified `admin` role claims.
- **FR-0.4 (Password Security):** Enforces minimum 8 characters, hashed via `bcrypt` with salt rounds $\ge 12$.

### Module 1: Minimal User Profiling (MVP)
- **FR-1.1 (Demographic Data):** Captures `age`, `country`, `province` (KP, Punjab, Sindh, Balochistan, ICT, GB, AJK), and `city`.
- **FR-1.2 (Academic Data):** Captures `education_level` (Matric, Intermediate, Undergraduate, Graduate), `field_of_study`, and optional `cgpa` (0.00 to 4.00).
- **FR-1.3 (Skills & Preferences):** Captures array of skills, interest tags, and preferred language.
- **FR-1.4 (Need-Based Metric):** Optional self-reported `monthly_household_income` (PKR) used solely for need-based scholarship evaluation.
- **FR-1.5 (Privacy Invariant):** CNIC, passport numbers, family certificates, and bank account numbers are **never requested or stored**.

### Module 2: Opportunity Management & Verification (MVP)
- **FR-2.1 (Structured Opportunity Attributes):** Every opportunity stores `title`, `category`, `provider`, `description`, `funding_type`, `funding_amount`, `deadline`, `application_url`, `source_url`, `verification_status`, and `last_verified_at`.
- **FR-2.2 (Verification States):** Strict state machine: `draft` ➔ `pending` ➔ `verified` ➔ `expired` / `rejected`.
- **FR-2.3 (Source Auditing):** Only opportunities marked `verified` with an audited official source URL are exposed to standard users and AI tools.
- **FR-2.4 (Deadline Awareness):** Opportunities with passed deadlines (`deadline < CURRENT_DATE`) are marked `expired` and excluded from active discovery.

### Module 3: Discovery, Faceted Filtering & Search (MVP)
- **FR-3.1 (Category Filtering):** Instant tabs for `Scholarships`, `Jobs`, `Internships`, `Vocational`, `Aid`.
- **FR-3.2 (Faceted Refinement):** Filter by Province, Education Level, and Funding Type (`Fully Funded`, `Partially Funded`, `Paid`, `Stipend`).
- **FR-3.3 (Full-Text Search):** Multi-keyword search across opportunity titles, providers, and descriptions.
- **FR-3.4 (Hybrid Ranking):** Combines SQL exact matches, full-text ranking, and vector similarity via `pgvector`.

### Module 4: Deterministic Eligibility Engine (MVP)
- **FR-4.1 (Non-LLM Rule Evaluation):** Mathematical and logical rule evaluation executed exclusively in Python code.
- **FR-4.2 (Ternary Output):** Emits one of three states:
  - `eligible`: All mandatory requirements satisfied by user profile.
  - `potentially_eligible`: Evaluated rules passed, but required profile fields are empty.
  - `ineligible`: One or more mandatory rules explicitly violated.
- **FR-4.3 (Transparent Reasons):** Generates human-readable lists of passed requirements, missing fields, and failure causes.
- **FR-4.4 (Deadline Override):** Any opportunity past its deadline automatically evaluates to `ineligible`.

### Module 5: AI Assistant (Gemini-Powered) (MVP)
- **FR-5.1 (Pluggable Provider Layer):** Uses Google Gemini (`gemini-2.5-flash`) via the official `google-genai` SDK, wrapped in a generic `BaseAIProvider`.
- **FR-5.2 (Controlled Tool Calling):** The model interacts with the backend strictly via registered tool schemas:
  - `search_opportunities`
  - `get_opportunity_details`
  - `check_eligibility`
  - `get_user_profile`
- **FR-5.3 (Anti-Hallucination):** The model is forbidden from inventing opportunities. All cited opportunities must correspond to tool call returns.
- **FR-5.4 (Trilingual Fluency):** Responds naturally in Pashto (پښتو), Urdu (اردو), or English based on user query language or profile preference.
- **FR-5.5 (Structured UI Payloads):** Responses include both Markdown text and a structured array of opportunity objects so the frontend can render trusted cards.

### Module 6: Voice & Regional Language Pipeline (MVP / Secondary Phase)
- **FR-6.1 (Voice Recording):** Browser-based audio capture (WebM/WAV) with visual waveform indication.
- **FR-6.2 (Speech-to-Text):** Backend audio transcription via Whisper model, with language hints (`ps`, `ur`, `en`).
- **FR-6.3 (Text Normalization):** Unicode normalization for Pashto regional letters and Urdu characters.
- **FR-6.4 (Text-to-Speech):** Synthesizes natural spoken responses in Urdu and Pashto via neural TTS (EdgeTTS/Piper).

### Module 7: Saved Opportunities & Application Tracking (MVP)
- **FR-7.1 (Bookmarking):** One-click save/unsave of opportunities to personal dashboard.
- **FR-7.2 (Application Kanban Tracker):** Tracks opportunity lifecycle states: `draft`, `preparing`, `submitted`, `accepted`, `rejected`.
- **FR-7.3 (Deadline Alerts):** Visual indicator for opportunities expiring in $< 7$ days.

### Module 8: Admin Dashboard & Audit Trail (MVP Core / Post-MVP Extended)
- **FR-8.1 (Opportunity Ingestion):** Admin form to create new opportunities with structured eligibility rules.
- **FR-8.2 (Verification Queue):** Interface to review, verify, or reject pending opportunities.
- **FR-8.3 (Audit Logging):** All administrative status modifications are logged to `admin_audit_logs`.

---

## 3. MVP vs. Post-MVP Feature Matrix

| Feature | Buildathon MVP | Post-MVP / Production |
|---|:---:|:---:|
| Email/Password Auth & JWT Sessions | ✅ Yes | ✅ Yes (Add Google OAuth) |
| Minimal User Profile (Education, Province, CGPA) | ✅ Yes | ✅ Yes |
| 20+ Verified Pakistani Opportunities (HEC, KPITB, PEEF) | ✅ Yes | 🔄 Automated Web Ingestion Pipeline |
| Faceted Search & Category Tabs | ✅ Yes | ✅ Yes |
| Deterministic Eligibility Rule Evaluator (Ternary) | ✅ Yes | ✅ Yes (Add Complex Nested Boolean Rules) |
| Google Gemini Tool Calling & Grounded Explanations | ✅ Yes | 🔄 Multi-Provider Fallback (Gemini + Qwen) |
| Trilingual UI (Pashto & Urdu RTL, English LTR) | ✅ Yes | ✅ Yes |
| Voice Note Recording & Speech-to-Text (Whisper) | ✅ Yes | 🔄 Ultra-Low Latency Streaming WebSockets |
| Text-to-Speech Spoken Audio Playback | ✅ Yes | ✅ Yes |
| Saved Opportunities & Application Tracker | ✅ Yes | 🔄 Automated SMS / Email Deadline Reminders |
| Direct Official Application Link Hand-off | ✅ Yes | 🔄 API Form Auto-Fill Integrations |
| Admin Ingestion & Audit Logs | ✅ Basic | 🔄 Advanced Multi-Admin RBAC & Analytics |
