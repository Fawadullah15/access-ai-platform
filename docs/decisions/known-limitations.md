# Known Limitations & Engineering Mitigations

## 1. Overview
To ensure technical honesty and prevent over-promising, this document details the known engineering, linguistic, and operational limitations of AccessAI v1.0 along with their architectural mitigations.

---

## 2. Technical Limitations Matrix

| Domain | Known Limitation | Engineering Impact | Production Mitigation |
|---|---|---|---|
| **Linguistics** | **Pashto Dialectal Variance:** Divergence between Northern (Peshawar) and Southern (Quetta) dialects. | Audio transcription accuracy may drop on heavily accented regional audio notes. | Unicode normalizer standardizes script codepoints; prompts ask user for clarification if acoustic confidence is $< 0.70$. |
| **Data Scope** | **Curated MVP Dataset:** The initial platform contains 20+ verified seed opportunities rather than a full national database. | Coverage is initially restricted to major federal and provincial schemes (HEC, KPITB, PEEF, NAVTTC, Systems Ltd). | Curation guarantees 100% verified URLs and zero hallucinations; automated crawlers planned for post-MVP. |
| **Application Process** | **No Direct Third-Party Submission:** The platform cannot submit formal applications into closed government portals. | Users must execute the final submission step on the official website. | AccessAI generates a complete preparation checklist, pre-verifies eligibility, and provides direct audited links. |
| **Network & Bandwidth** | **Cellular Throttling in Rural Pakistan:** Target users in remote Balochistan and KP often experience 2G/3G speeds. | Large assets or uncompressed audio files cause UI timeouts. | Frontend bundle is optimized via Vite code-splitting; audio recordings are compressed to 16kHz mono; fonts load via asynchronous CDN links. |
| **AI Upstream Quotas** | **Rate Limiting on Free Tier AI APIs:** Google Gemini or Qwen API keys may encounter 15 RPM limits on free tiers. | Rapid concurrent user queries could receive HTTP 429 errors. | Backend implements local caching of frequent queries, exponential backoff retries, and graceful fallback to deterministic search. |
| **Identity Verification** | **Self-Reported Academic Data:** Profile parameters (CGPA, income) are self-reported by the applicant. | A user could enter false data to see if they would qualify. | Clearly communicates to the user that AccessAI provides preliminary matching; the official awarding body will verify original transcripts and affidavits. |
