# Final Plan 01: Product Definition & Core Principles

## 1. Product Identity

- **Product Name:** AccessAI
- **Tagline:** Every Opportunity, Within Everyone's Reach.
- **Platform Type:** AI-Powered Multilingual Opportunity Discovery and Application Assistance Platform
- **Target Region:** Pakistan (Federal, Provincial, and Regional coverage)
- **Primary Languages:** Pashto (پښتو), Urdu (اردو), English
- **Target Audience:** Students, job seekers, and career changers across Pakistan (specifically targeting under-informed youth in Khyber Pakhtunkhwa, Punjab, Sindh, Balochistan, Islamabad, Gilgit-Baltistan, and Azad Jammu & Kashmir)
- **Primary AI Model:** Google Gemini (`gemini-2.5-flash`) via the official `google-genai` SDK, operating behind a pluggable `BaseAIProvider` abstraction layer (Qwen-ready)

---

## 2. Problem Statement & Mission

In Pakistan, billions of rupees in government endowments, higher education scholarships (HEC Need-Based, PEEF, KP Chief Minister EEF, BEEF, Sindh HEC), public aid, and corporate technical apprenticeships (such as Systems Ltd and NAVTTC Hi-Tech programs) go underutilized every cycle. 

Deserving talent misses these life-altering opportunities due to:
1. **Severe Information Fragmentation:** Opportunities are scattered across obscure PDF circulars, provincial portals, and newspaper advertisements.
2. **Linguistic Exclusion:** Portals are published almost exclusively in formal English or bureaucratic Urdu, disenfranchising native Pashto speakers and voice-first users.
3. **Complex Eligibility Ambiguity:** Applicants cannot decipher intricate multi-variable rules (domicile quotas, CGPA thresholds, household income limits).
4. **Prevalence of Scams & Outdated Information:** Ad-revenue scraper blogs and social media circulate expired deadlines and fake grant schemes.

**AccessAI's Mission:** Democratize access to life-changing educational, career, and public assistance opportunities for individuals in Pakistan through trilingual, AI-assisted, and deterministically verified intelligence.

---

## 3. Non-Negotiable Core Engineering Principles

| Principle | Engineering Invariant |
|---|---|
| **Zero LLM Hallucination on Eligibility** | The LLM is **strictly forbidden** from determining whether a user qualifies. All qualification checks are calculated by a pure Python deterministic rule engine using mathematical comparison. The LLM's role is strictly to explain requirements, guide application prep, and converse in the user's preferred language. |
| **Strict Data Verification & Evidence** | Every opportunity must possess an official organization name, audited source URL, application portal link, closing deadline, and last verified timestamp. Third-party ad-revenue scraper blogs are blacklisted. Opportunities store verbatim evidence quotes from official circulars. |
| **Pluggable AI Provider Layer (Gemini First)** | The core platform interacts with AI exclusively through an abstract `BaseAIProvider` interface. Google Gemini (`gemini-2.5-flash`) is the default active engine via `google-genai`. Future providers (e.g. Qwen, Claude, local Ollama) can be activated via configuration without changing business logic. |
| **True Trilingual Equity** | Pashto, Urdu, and English are treated as equal first-class citizens across data structures, AI prompts, and user interfaces (bidirectional RTL/LTR support, Noto Nastaliq Urdu, and Noto Sans Arabic typography). |
| **Ethical Data Minimization** | Users are **never** required to upload or provide sensitive identity records (CNIC numbers, family registration certificates, tax slips, or bank statements) for search or eligibility matching. Only minimal demographic and academic parameters are requested. |

---

## 4. Opportunity Categories

The platform supports five core opportunity categories:
1. **Scholarships:** Merit-based, need-based, and provincial quota educational funding (HEC, KPITB, PEEF, BEEF, Sindh HEC).
2. **Internships:** Paid and stipend-backed early career apprenticeships (Systems Ltd, SBP Young Professionals, Jazz Summer Internship).
3. **Jobs:** Entry-level technical and public sector opportunities.
4. **Vocational Training:** Government technical and digital skills programs (NAVTTC Hi-Tech, KP Youth Employment Program, DigiSkills).
5. **Public Assistance & Grants:** Need-based educational subsidies and emergency student relief schemes (Ehsaas Undergraduate Aid).
