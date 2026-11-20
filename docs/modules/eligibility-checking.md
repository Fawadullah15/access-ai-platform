# Module Specification: Eligibility Checking Engine

## 1. Purpose & Responsibilities
The **Eligibility Checking Engine** is a deterministic, auditable software component responsible for evaluating a user's demographic and academic profile against an opportunity's official eligibility rules. It enforces a strict **Zero LLM Hallucination** policy by executing all qualification evaluations purely in Python code.

---

## 2. How the Module Works

```mermaid
flowchart TD
    UserReq["User requests eligibility check"] --> FetchData["Fetch User Profile & Opportunity Rules"]
    FetchData --> DeadlineCheck{"Has deadline passed?"}
    
    DeadlineCheck -->|Yes| IneligibleExpired["Return INELIGIBLE (Deadline elapsed)"]
    DeadlineCheck -->|No| RuleLoop["Iterate through mandatory rules"]
    
    RuleLoop --> EvalRule{"Evaluate single rule"}
    EvalRule -->|Violated| MarkFail["Record explicit failure reason"]
    EvalRule -->|Profile field is None| MarkMissing["Record missing profile attribute"]
    EvalRule -->|Satisfied| MarkPass["Record passed rule reason"]
    
    MarkFail & MarkMissing & MarkPass --> CheckRemaining{"More rules?"}
    CheckRemaining -->|Yes| RuleLoop
    CheckRemaining -->|No| AggregateState{"Aggregate Final Status"}
    
    AggregateState -->|Any rule violated| OutIneligible["INELIGIBLE"]
    AggregateState -->|No violations, but missing fields exist| OutPotential["POTENTIALLY_ELIGIBLE"]
    AggregateState -->|All mandatory rules strictly satisfied| OutEligible["ELIGIBLE"]
```

---

## 3. Inputs & Outputs

### 3.1 Input
- `user_id`: UUID of the authenticated user.
- `opportunity_id`: UUID of the target opportunity.

### 3.2 Output (`EligibilityReport`)
```json
{
  "opportunity_id": "7f87c956-6218-4b72-913a-a9da13db0f61",
  "status": "eligible",
  "reasons": [
    "Education level matches requirement (Undergraduate)",
    "Province matches requirement (Khyber Pakhtunkhwa)",
    "CGPA (3.45) meets minimum requirement (3.00)"
  ],
  "missing_information": [],
  "passed_rules": 3,
  "total_rules": 3
}
```

---

## 4. Internal Logic & Business Rules

### 4.1 Ternary Outcome Rules
1. **`eligible`:** All mandatory rules evaluated and strictly satisfied.
2. **`potentially_eligible`:** No rules violated, but $\ge 1$ mandatory rule could not be evaluated due to `None` values in user profile.
3. **`ineligible`:** $\ge 1$ mandatory condition failed, or deadline has passed.
4. **Dominance Rule:** Ineligibility strictly overrides missing information. If a user fails the province check and has not supplied their CGPA, the result is `ineligible`.

### 4.2 Supported Rule Primitives
- `min_education`: Evaluated against educational hierarchy (`Matric: 1`, `Intermediate: 2`, `Undergraduate: 3`, `Graduate: 4`, `Postgraduate: 5`).
- `allowed_provinces`: Domicile quota matching.
- `min_cgpa`: Strict float comparison ($user.cgpa \ge rule.min\_cgpa$).
- `age_range`: Boundaries ($min \le user.age \le max$).
- `max_income`: Ceiling test ($user.income \le max\_monthly\_pkr$).
- `deadline`: Current date check ($today \le opportunity.deadline$).

---

## 5. Database Tables & Relationships
- Reads from `profiles`, `opportunities`, and `eligibility_rules`.
- Zero database write overhead (computations executed entirely in memory).

---

## 6. API Endpoints
- `POST /api/v1/eligibility/check` — Evaluates a single opportunity for current user.
- `POST /api/v1/eligibility/batch` — Evaluates a list of opportunity IDs in parallel.

---

## 7. Error Handling
- Opportunity ID not found ➔ `404 Not Found`.
- User profile not found ➔ `404 Not Found`.

---

## 8. Security Requirements
- Requires active JWT authentication.
- Users cannot check eligibility on behalf of other users (IDOR prevention).

---

## 9. Testing Requirements & Acceptance Criteria
- Unit tests in `backend/app/tests/test_eligibility.py`:
  - 100% branch coverage across all rule primitives.
  - Verification of boundary conditions (e.g. 3.00 vs 2.99 CGPA).
  - Verification of ternary state transitions.
- **Acceptance Criteria:** Zero probabilistic LLM code in the evaluation path; execution time $< 5$ms per evaluation.

---

## 10. Dependencies on Other Modules
- Provides qualification reports to `opportunity-search.md` and `ai-assistant.md`.
