# Master Roadmap: AccessAI v1.0

## 1. Roadmap Structure & Engineering Governance

The implementation of AccessAI is governed by **9 Distinct Sequential Phases** and a dedicated **Future Improvements** backlog. 

```mermaid
gantt
    title AccessAI 9-Phase Engineering Lifecycle
    dateFormat  YYYY-MM-DD
    section Backend Foundation
    Phase 01: Foundation & Auth               :p1, 2026-11-20, 2d
    Phase 02: Database & Opp Management       :p2, after p1, 2d
    Phase 03: Deterministic Eligibility Engine :p3, after p2, 2d
    section AI & Intelligence
    Phase 04: AI Provider & Assistant (Gemini) :p4, after p3, 2d
    Phase 05: RAG & Opportunity Search        :p5, after p4, 2d
    section Presentation & Voice
    Phase 06: Frontend & User Experience      :p6, after p5, 3d
    Phase 07: Multilingual & Voice            :p7, after p6, 2d
    section Hardening & Release
    Phase 08: Testing & Security              :p8, after p7, 2d
    Phase 09: Deployment & Release            :p9, after p8, 1d
```

---

## 2. High-Level Phase Overview & Gates

| Phase | Phase Name | Core Responsibility | Completion Gate |
|---|---|---|---|
| **Phase 01** | Foundation & Auth | FastAPI framework, PostgreSQL, JWT auth, user/profile CRUD. | Pytest auth pass rate 100%; tokens validate. |
| **Phase 02** | Database & Opp Management | Opportunity schema, 20+ verified seed opportunities, Admin CRUD. | Database seeded; API retrieves active verified opportunities. |
| **Phase 03** | Eligibility Engine | Deterministic 3-state Python rule evaluator (`eligible`, `potential`, `ineligible`). | 100% unit test pass across edge cases (CGPA, province, deadlines). |
| **Phase 04** | AI Provider & Assistant | Google Gemini integration (`google-genai`), `BaseAIProvider`, tool calling. | Gemini invokes tools correctly; grounding validator active. |
| **Phase 05** | RAG & Opportunity Search | `pgvector` indexing, FTS `tsvector`, hybrid search via RRF. | Multilingual queries return accurate, verified matches. |
| **Phase 06** | Frontend & User Experience | React 19 + TypeScript + Tailwind + shadcn/ui, RTL layout, chat drawer. | Working end-to-end web interface with opportunity cards. |
| **Phase 07** | Multilingual & Voice | Whisper ASR, Pashto/Urdu text normalizers, EdgeTTS audio responses. | Spoken queries transcribed and answered with audio. |
| **Phase 08** | Testing & Security | OWASP LLM defenses, rate limiting, security scan, E2E test runs. | Full test suite passes; rate limits verify. |
| **Phase 09** | Deployment & Release | Multi-stage Docker, Vercel/Render deployment, health monitoring. | Staging deployment live and responding. |

---

## 3. Strict Phase Execution Rule

> **Invariant:** Development must proceed sequentially from Phase 01 to Phase 09. A phase cannot be marked complete until all **14 standard sections** and its **Definition of Done** are verified through automated tests and working code.

---

## 4. Phase Roadmap Links

1. [Phase 01: Foundation and Authentication](file:///e:/Projects/Access%20AI/docs/roadmap/phase-01-foundation-and-auth.md)
2. [Phase 02: Database and Opportunity Management](file:///e:/Projects/Access%20AI/docs/roadmap/phase-02-database-and-opportunity-management.md)
3. [Phase 03: Deterministic Eligibility Engine](file:///e:/Projects/Access%20AI/docs/roadmap/phase-03-eligibility-engine.md)
4. [Phase 04: AI Provider and Assistant (Gemini First)](file:///e:/Projects/Access%20AI/docs/roadmap/phase-04-ai-provider-and-assistant.md)
5. [Phase 05: RAG and Opportunity Search](file:///e:/Projects/Access%20AI/docs/roadmap/phase-05-rag-and-opportunity-search.md)
6. [Phase 06: Frontend and User Experience](file:///e:/Projects/Access%20AI/docs/roadmap/phase-06-frontend-and-user-experience.md)
7. [Phase 07: Multilingual and Voice Interface](file:///e:/Projects/Access%20AI/docs/roadmap/phase-07-multilingual-and-voice.md)
8. [Phase 08: Testing and Security Hardening](file:///e:/Projects/Access%20AI/docs/roadmap/phase-08-testing-and-security.md)
9. [Phase 09: Deployment and Release](file:///e:/Projects/Access%20AI/docs/roadmap/phase-09-deployment-and-release.md)
10. [Future Improvements Backlog](file:///e:/Projects/Access%20AI/docs/roadmap/future-improvements.md)

---

## 5. Integration of Open-Source Research Findings

Following a formal code audit of 5 benchmark open-source projects (`Scholarship-Intelligence-Agent`, `AI-Scholar-Hunt`, `Scholr`, `globalopportunities`, `coscholar`), the following verified technical patterns are formally adopted into the roadmap:

1. **Evidence Quotation Schema (Adopted in Phase 02):** Ingested opportunity rules store a `verbatim_quote` alongside numerical and categorical constraints to ground AI explanations directly in the official notification text.
2. **Aggregator Domain Blacklist (Adopted in Phase 02):** Automated rejection of ad-revenue blog domains (`ilmkidunya.com`, `opportunitiescorners.com`, etc.) to guarantee source authenticity.
3. **SSRF Guard for External URLs (Adopted in Phase 02):** DNS resolution validating that opportunity URLs do not target loopback (`127.0.0.1`) or private cloud metadata ranges (`169.254.169.254`).
4. **Profile Fingerprint Caching (Adopted in Phase 03):** Hashing the user's eligibility-affecting attributes to cache deterministic evaluation reports in memory, achieving $< 5$ms dashboard response times.
5. **Frozen Benchmark Sets (Adopted in Phase 08):** A frozen benchmark of 50 official Pakistani notifications to mathematically verify that LLM explanations achieve $< 2\%$ wrong-claim error rates.

See [docs/research/07-final-recommendations.md](file:///e:/Projects/Access%20AI/docs/research/07-final-recommendations.md) for full audit reports and legal licensing disclosures.
