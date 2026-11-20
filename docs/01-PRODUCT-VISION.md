# 01 — Product Vision

> **Tagline:** Every Opportunity, Within Everyone's Reach.

---

## 1. The Core Vision

AccessAI is engineered as a **real software product and public utility**, not an ephemeral conversational toy or a superficial chatbot wrapper. Its mission is to level the socioeconomic playing field in Pakistan by bridging the immense gap between available educational/career opportunities and the talented, deserving individuals who qualify for them.

In Pakistan, billions of rupees in government endowments (such as HEC Need-Based Scholarships, PEEF, KPITB IT Initiatives, Ehsaas programs, and NAVTTC vocational grants) go underutilized or fail to reach eligible candidates outside elite metropolitan networks. Meanwhile, millions of passionate students and young professionals fail to apply because they do not know these programs exist, cannot decipher the complex eligibility paperwork, or cannot read formal English portals.

AccessAI exists to guarantee that **no qualified individual in Pakistan misses a life-altering opportunity due to language, location, or information complexity.**

---

## 2. Why Conventional AI Chatbots Fail at Opportunities

General-purpose LLM interfaces (e.g. ChatGPT, Claude, Copilot) are fundamentally ill-suited to serve as opportunity advisors when deployed without strict architectural guardrails:

```
+------------------------------------+------------------------------------+
|  Conventional Chatbot Approach     |      AccessAI Engineering Model    |
+------------------------------------+------------------------------------+
| ❌ Hallucinates deadlines & amounts | ✅ Only returns verified records    |
| ❌ Guesses eligibility probabilistically| ✅ Deterministic rule engine logic|
| ❌ Returns outdated or dead links  | ✅ Audited provider URLs & sources |
| ❌ Struggles with regional Pashto   | ✅ Native Pashto/Urdu normalizers  |
| ❌ No state or application tracking| ✅ Saved items & application status|
+------------------------------------+------------------------------------+
```

1. **Probabilistic Qualification Risk:** When a user asks a general chatbot, *"Am I eligible for this scholarship with a 2.9 CGPA?"*, the model may generate a polite, agreeable answer based on statistical token prediction rather than the official HEC requirement (which mandates a strict 3.0 CGPA minimum). A false positive wastes weeks of student effort; a false negative crushes legitimate ambition.
2. **Fabricated Links & Deadlines:** Large language models routinely invent plausible-sounding URLs (`hec.gov.pk/apply-now-2026`) that lead to 404 errors or, worse, phishing sites.
3. **Linguistic Marginalization:** While state-of-the-art models handle conversational Urdu and Pashto moderately well, they lack regional dialect awareness (e.g., Peshawar vs. Quetta Pashto) and cannot perform phonetic transliteration for Romanized inputs without deliberate system design.

---

## 3. The AccessAI Product Principles

To build a reliable platform, AccessAI operates under four non-negotiable engineering principles:

### Principle 1: Retrieve First, Calculate Second, Explain Last
1. **Retrieve:** When a user inquires about aid or careers, the system retrieves **only verified, active records** from PostgreSQL and pgvector.
2. **Calculate:** The candidate opportunities are passed through the **Deterministic Eligibility Engine**, which compares user profile parameters (education, province, CGPA, income) against official published constraints.
3. **Explain:** The LLM (Google Gemini) receives the verified records along with the mathematical eligibility results. Its sole job is to formulate a culturally empathetic, linguistically natural explanation in the user's preferred language (Pashto, Urdu, or English).

### Principle 2: Complete Source Transparency & Audited Proof
Every opportunity card rendered on AccessAI exhibits:
- Official Provider Name (e.g., "Khyber Pakhtunkhwa Information Technology Board").
- Direct Official Source Link (e.g., gazette notification or official `.gov.pk` domain).
- Official Application Link (where the user submits their dossier).
- Verification Badge with `last_verified_at` timestamp.
- Explicit Closing Date countdown.

### Principle 3: Non-Intrusive Privacy & Ethical Data Minimization
AccessAI strictly adheres to data minimization:
- Users do **not** need to upload National Identity Cards (CNIC), family registration certificates, or bank statements to discover opportunities or check eligibility.
- Qualification checks rely on minimal, self-reported demographic and academic parameters.

### Principle 4: Multimodal & Dialect-Inclusive Delivery
Text literacy must not be a prerequisite for educational funding. AccessAI provides:
- Seamless Right-to-Left (RTL) typography for Urdu Nastaliq and Pashto Naskh.
- Voice-first interaction: audio question recording, speech-to-text transcription, and spoken neural audio responses.

---

## 4. End-to-End User Experience Journey

```mermaid
flowchart TD
    A["1. User Landing"] -->|Selects Language: Pashto / Urdu / English| B["2. Quick Onboarding"]
    B -->|Provides Education, Province, Field of Study| C["3. Personalized Dashboard"]
    C -->|AI & Hybrid Search Matches Opportunities| D["4. Discovery & Filtering"]
    D -->|Selects Opportunity| E["5. Deterministic Eligibility Check"]
    
    E --> F{"Engine Result"}
    F -->|Eligible| G["Green Badge: Explicit Qualification Criteria Satisfied"]
    F -->|Potentially Eligible| H["Amber Badge: Missing Profile Items Checklist"]
    F -->|Ineligible| I["Red Badge: Specific Constraint Mismatch Explained"]
    
    G --> J["6. Application Assistant"]
    H --> J
    J -->|Gemini Generates Step-by-Step Checklist| K["7. Track in 'My Applications'"]
    K -->|User Clicks Verified Link| L["8. Apply on Official Government/University Portal"]
```

---

## 5. Buildathon MVP Scope vs. Future Platform Horizons

| Dimension | Buildathon MVP (Demonstration Scope) | Long-Term Production Vision |
|---|---|---|
| **Opportunity Inventory** | 20+ Curated, Verified Pakistani Opportunities (HEC, KPITB, PEEF, NAVTTC, Systems Ltd). | 5,000+ Automated, crawler-assisted & human-audited opportunities nationwide. |
| **Categories** | Scholarships, Internships, Vocational Training, Need-Based Aid. | Full spectrum: Micro-grants, agricultural subsidies, disability stipends, civil service exams. |
| **AI Provider** | Google Gemini (`gemini-2.5-flash`) via `google-genai` SDK + pluggable fallback. | Multi-model routing (Gemini for speed/RAG, Qwen for deep Pashto reasoning, local Ollama for zero-cost edge). |
| **Voice Interface** | Client-side MediaRecorder + Backend Whisper ASR + EdgeTTS Audio Playback. | Dedicated low-latency streaming WebSockets with regional fine-tuned Pashto ASR. |
| **Application Process** | Prepares document checklist, guidance, and directs to official portal. | Automated application drafting, pre-filled form generation, and authenticated API submission where supported. |
