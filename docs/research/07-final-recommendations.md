# Open-Source Research 07: Final Technical Recommendations & Roadmap Updates

## 1. Actionable Engineering Synthesis

Based on our comparative evaluation of the five open-source repositories, we establish a definitive technical action plan:

```
+-----------------------------------------------------------------------------------------+
|                                Engineering Action Plan                                  |
+------------------------------+------------------------------+---------------------------+
| 🟢 ADOPT (Proven Best Ideas) | 🔴 REJECT (Anti-Patterns)    | 🛠️ BUILD OURSELVES (Moats) |
| - Evidence Quotation Schema  | - Stochastic LLM Match Blend | - Trilingual RTL Interface|
| - Aggregator Domain Blacklist| - Flat CSV / Text File DBs   | - Pashto/Urdu Normalizers |
| - Scraper SSRF IP Validator  | - Hardcoded Cloud API Keys   | - Whisper/EdgeTTS Voice   |
| - Profile Fingerprint Cache  | - English-Only Monoculture   | - Ternary 3-State Engine  |
| - Frozen Test Benchmark Sets | - Demanding Sensitive CNIC   | - PostgreSQL + pgvector   |
+------------------------------+------------------------------+---------------------------+
```

---

## 2. Technical Patterns to Adopt

### 2.1 Adopt the Evidence Quotation Pattern
- **From:** `helmis14/Scholarship-Intelligence-Agent` (MIT License)
- **Integration into AccessAI:** Update the opportunity schema in **Phase 02** so that every structured requirement (`min_cgpa`, `allowed_provinces`, `deadline`) can store an optional `verbatim_quote` extracted directly from the official notification. This guarantees that when Gemini explains a requirement, it can cite the exact official wording.

### 2.2 Adopt the Aggregator Domain Blacklist
- **From:** `helmis14/Scholarship-Intelligence-Agent` (MIT License)
- **Integration into AccessAI:** Incorporate `AGGREGATOR_BLACKLIST` into **Phase 02** and **Phase 16 (Data Verification Policy)**. Any ingested opportunity whose source URL resolves to an ad-revenue scraper blog (`ilmkidunya.com`, `opportunitiescorners.com`, `parhopakistan.com`) is rejected immediately.

### 2.3 Adopt SSRF Protection for Ingestion
- **From:** `Patrick-Grimes/coscholar`
- **Integration into AccessAI:** Integrate `is_safe_external_url()` into **Phase 02** administrative opportunity creation to ensure admin-supplied URLs do not resolve to local loopback (`127.0.0.1`) or cloud metadata endpoints (`169.254.169.254`).

### 2.4 Adopt Profile Fingerprint Caching
- **From:** `AsimAftab/Scholr`
- **Integration into AccessAI:** Integrate `compute_profile_fingerprint()` into **Phase 03 (Deterministic Eligibility Engine)**. If a user's academic and provincial parameters have not changed, return cached eligibility reports to maintain sub-10ms response times.

### 2.5 Adopt Frozen Evaluation Benchmarks
- **From:** `helmis14/Scholarship-Intelligence-Agent`
- **Integration into AccessAI:** In **Phase 08 (Testing & Quality)**, assemble a frozen benchmark dataset of 50 official Pakistani notifications to mathematically verify that the assistant produces $< 2\%$ wrong-claim errors.

---

## 3. Anti-Patterns to Reject

1. **Reject LLM-Blended Match Scoring:** Scholr blends LLM fit scores into its ranking. We strictly reject this to preserve our invariant: **Eligibility is 100% deterministic and reproducible.**
2. **Reject Flat CSV / Text File Persistence:** CoScholar's CSVs and AI-Scholar-Hunt's `.txt` files fail under multi-user concurrency and lack vector search capabilities. We maintain PostgreSQL 16 + `pgvector`.
3. **Reject Hardcoded API Keys & False "Zero API" Claims:** AI-Scholar-Hunt claimed 100% local AI while crashing without Groq. We maintain our clean `BaseAIProvider` abstraction.
4. **Reject English-Only Design:** None of the evaluated repositories supported Pashto, Urdu, or RTL typography. AccessAI will not compromise on regional linguistic inclusion.

---

## 4. Updates to the Master Roadmap

The findings from this research directly enhance our existing roadmap phases:

- **Phase 02 (Database & Opportunity Management):**
  - Added: `verbatim_quote` field to `eligibility_rules` schema.
  - Added: `AGGREGATOR_BLACKLIST` validator for source URLs.
  - Added: SSRF IP address validator for external URLs.
- **Phase 03 (Deterministic Eligibility Engine):**
  - Added: SHA-256 Profile Fingerprint caching to bypass redundant computations.
- **Phase 08 (Testing & Security Hardening):**
  - Added: Frozen test set evaluation benchmark measuring wrong-claim error rates against official notifications.
