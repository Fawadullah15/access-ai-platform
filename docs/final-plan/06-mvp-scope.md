# Final Plan 06: MVP Scope & Feature Prioritization

## 1. Executive MVP Boundary

To guarantee an unassailable, crash-proof live demonstration during the Buildathon, AccessAI strictly isolates **Core MVP Requirements** from **Post-MVP Enhancements**:

> **Guiding Axiom:** A functioning, deterministic opportunity search and eligibility evaluation engine that answers questions accurately in Pashto, Urdu, and English is infinitely more valuable than an unreliable voice demo that hallucinates deadlines.

---

## 2. The 10 Essential MVP Features

| # | Essential MVP Feature | Core User Benefit | Acceptance Test Criterion |
|---|---|---|---|
| **1** | **User Registration & Onboarding** | Quick 60-second sign-up with language preference (`en`, `ur`, `ps`). | Returns valid JWT; creates initial demographic record. |
| **2** | **Minimal Demographic Profiling** | Captures province, city, education level, field of study, and optional CGPA. | Profile updates persist; zero CNIC/bank data requested. |
| **3** | **Verified Opportunity Catalog** | 20+ verified Pakistani schemes (HEC, KPITB, PEEF, NAVTTC, Systems Ltd). | Every opportunity has an audited provider, source URL, and active deadline. |
| **4** | **Faceted Search & Discovery** | Instant filtering by Category (Scholarships, Jobs, Internships, Vocational), Province, and Education. | Filter pills instantly update results without page reload. |
| **5** | **Deterministic Eligibility Engine** | Non-LLM mathematical rule evaluation with ternary states (`eligible`, `potential`, `ineligible`). | 100% accurate evaluations; missing fields generate actionable checklists. |
| **6** | **Gemini AI Assistant** | Multi-turn conversational guidance powered by `gemini-2.5-flash` with controlled tool calling. | Assistant invokes search and eligibility tools; answers in active language. |
| **7** | **Source Attribution & Direct Links** | Every result links directly to the official government or university application portal. | Cards display verified trust shields and outbound portal buttons. |
| **8** | **Trilingual Text & Native RTL** | Full bidirectional UI: Pashto & Urdu rendered in native script (RTL), English in LTR. | Language switcher instantly flips layout direction and font styling. |
| **9** | **Saved Opportunities & Applications** | Bookmarking opportunities and tracking preparation status (`draft`, `preparing`, `submitted`). | Dashboard displays saved opportunities and active deadlines counter. |
| **10** | **Admin Verification & Audit Queue** | Admin panel to review, verify, or reject opportunities with immutable audit logs. | Admin mutations require `admin` role claim and log entries to `admin_audit_logs`. |

---

## 3. Post-MVP Feature Backlog (Deferred Scope)

| Feature | Deferral Justification | Target Phase |
|---|---|:---:|
| **Voice Interface (Whisper ASR + EdgeTTS)** | Voice depends on working text chat; core text-based workflow must be verified first. | Post-Core Phase / v1.1 |
| **Automated Web Ingestion Crawlers** | Scraped data requires complex human verification; seed dataset of 20+ curated records suffices for MVP. | v1.2 |
| **WhatsApp Business Bot Integration** | Requires third-party Meta Business verification and webhook infrastructure. | v2.0 |
| **Automated Application Form Submissions** | Pakistani government portals lack public submission APIs; manual redirection is required. | v2.0 |
| **OCR Document Parsing** | Transcripts and certificates are not collected under our data minimization policy. | v2.1 |

---

## 4. Live Demonstration User Journey (Buildathon MVP Script)

1. **Step 1: Landing & Language Toggle (30 seconds):**
   - User arrives on the landing page in English.
   - User clicks the language picker to switch to **Pashto (پښتو)**. The entire interface mirrors to RTL with Noto Sans Arabic typography.
2. **Step 2: Rapid Onboarding (45 seconds):**
   - User signs up: selects `Khyber Pakhtunkhwa`, `Undergraduate`, `Computer Science`, and self-reports CGPA `3.45`.
3. **Step 3: Discovery & Opportunity Filtering (45 seconds):**
   - User filters by `Scholarships`. The system displays the **KP IT Board Undergraduate IT Scholarship**.
   - User clicks **"Check Eligibility"**: The deterministic engine instantly displays a green badge: *Eligible (All 3 criteria satisfied)*.
4. **Step 4: AI Conversational Guidance (60 seconds):**
   - User opens the AI assistant drawer and asks in Urdu: *"اس سکالرشپ کے لیے کون سے دستاویزات درکار ہیں؟"* (What documents are required for this scholarship?).
   - Gemini invokes `get_opportunity_details`, pulls verified requirements, and outlines a step-by-step document checklist in Urdu.
5. **Step 5: Official Application Hand-off (30 seconds):**
   - User clicks **"Official Application Link"** and is routed directly to `https://kpitb.gov.pk/scholarships`.
   - User clicks **"Save to My Applications"** to track their submission progress.
