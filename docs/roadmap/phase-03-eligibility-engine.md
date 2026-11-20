# Roadmap Phase 03: Deterministic Eligibility Engine

## 1. Objective
Implement the pure Python deterministic rule evaluation engine that evaluates a user's demographic profile against opportunity eligibility rules. The engine computes ternary results (`eligible`, `potentially_eligible`, `ineligible`) with transparent explanations, missing field checklists, and zero LLM hallucination.

---

## 2. Prerequisites
- Phase 01 completed (`User` and `Profile` models active).
- Phase 02 completed (`Opportunity` and `EligibilityRule` models active).

---

## 3. Repository Areas to Inspect
- `docs/10-ELIGIBILITY-ENGINE.md` — Complete rule algebra and mathematical definitions.
- `backend/app/models/eligibility_rule.py` — Database schema for rule storage.
- `backend/app/schemas/user.py` — User profile parameters.

---

## 4. Exact Tasks

### Task 3.1: Rule Evaluation Algebra Core
- Implement `backend/app/services/eligibility/evaluator.py`:
  - `DeterministicEligibilityEngine` class.
  - Education hierarchy evaluation (`Matric` < `Intermediate` < `Undergraduate` < `Graduate` < `Postgraduate`).
  - Domicile and province quota matching (`allowed_provinces`).
  - CGPA minimum threshold comparator (`min_cgpa`).
  - Age interval checker (`min_age`, `max_age`).
  - Need-based income ceiling checker (`max_monthly_pkr`).
  - Automatic deadline expiration blocker.

### Task 3.2: Ternary State Aggregation
- Implement state determination logic:
  - If any mandatory condition fails ➔ `ineligible`.
  - If all evaluated conditions pass, but some required fields are `None` in the profile ➔ `potentially_eligible`.
  - If all mandatory conditions pass and no data is missing ➔ `eligible`.

### Task 3.3: Missing Attribute Extractor
- Implement actionable feedback generator:
  - Constructs clear instructions for missing profile attributes (e.g. "Add your CGPA in your profile to verify your eligibility for this scholarship (Required: 3.0+)").

### Task 3.4: Service Layer & Batch Processing
- Implement `EligibilityService` in `backend/app/services/eligibility/service.py`:
  - `check_eligibility(user_id: UUID, opportunity_id: UUID) -> EligibilityReport`
  - `batch_check_eligibility(user_id: UUID, opportunity_ids: List[UUID]) -> Dict[UUID, EligibilityReport]`

### Task 3.5: API Endpoints
- Implement `backend/app/api/v1/eligibility.py`:
  - `POST /api/v1/eligibility/check`
  - `POST /api/v1/eligibility/batch`

---

## 5. Expected Files and Changes

```
backend/app/
├── schemas/
│   └── eligibility.py
├── services/eligibility/
│   ├── __init__.py
│   ├── evaluator.py
│   └── service.py
├── api/v1/
│   └── eligibility.py
└── tests/
    └── test_eligibility.py
```

---

## 6. Database Changes
- No schema migrations required (operates on existing tables created in Phases 01 & 02).

---

## 7. API Changes
- `POST /api/v1/eligibility/check` (Evaluates single opportunity against current user profile).
- `POST /api/v1/eligibility/batch` (Evaluates array of opportunities).

---

## 8. Frontend Changes
- Not applicable in Phase 03.

---

## 9. Security Requirements
- Requires authenticated user (`get_current_user`).
- Users can only evaluate opportunities against their own profile; preventing IDOR attacks.
- Pure Python in-memory evaluation avoids SQL injection.

---

## 10. Unit and Integration Tests
- `backend/app/tests/test_eligibility.py`:
  - `test_fully_qualified_user_returns_eligible`
  - `test_missing_cgpa_returns_potentially_eligible`
  - `test_below_minimum_cgpa_returns_ineligible`
  - `test_wrong_province_returns_ineligible`
  - `test_expired_deadline_returns_ineligible_immediately`
  - `test_ineligibility_dominates_missing_fields`

---

## 11. Manual Verification Steps
1. Create a user profile with: Undergraduate, KP, CGPA 3.4.
2. Call `POST /api/v1/eligibility/check` on KP IT Board Scholarship; verify `eligible`.
3. Set user CGPA to `null`; re-run; verify `potentially_eligible` with missing CGPA note.
4. Set user province to "Punjab"; re-run; verify `ineligible`.

---

## 12. Acceptance Criteria
- [ ] 100% of unit tests pass.
- [ ] Boundary condition: CGPA 3.00 passes $\ge 3.00$; CGPA 2.99 fails.
- [ ] Deadlines in the past immediately mark the opportunity `ineligible`.
- [ ] No LLM code or prompts used in the evaluation pipeline.

---

## 13. Definition of Done
- Engine is packaged cleanly in `services/eligibility/`.
- Full test matrix executed and green.
- API endpoints documented in OpenAPI spec.

---

## 14. Dependencies for the Next Phase
- Phase 04 (AI Assistant) and Phase 05 (Search) rely on `EligibilityService` to provide grounded evaluation data to Google Gemini tools.
