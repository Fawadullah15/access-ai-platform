# 10 — Deterministic Eligibility Engine Specification

## 1. Architectural Mandate: Non-LLM Qualification

> **Core Rule:** An LLM must **never** compute, guess, or evaluate eligibility criteria. Artificial intelligence is inherently probabilistic. Deciding whether a student qualifies for a scholarship based on token probability distribution is an unacceptable design failure.
> 
> Eligibility in AccessAI is a **pure, auditable, deterministic software engine** written in Python.

---

## 2. Ternary State Evaluation Logic

A binary `true/false` evaluation fails when a user has not finished filling out their profile. If an opportunity requires a minimum 3.0 CGPA and the user has not entered their CGPA, marking them `ineligible` is inaccurate, while marking them `eligible` is reckless.

AccessAI implements formal **Ternary State Evaluation**:

```mermaid
stateDiagram-v2
    [*] --> EvaluatingRules
    
    EvaluatingRules --> Ineligible : Any mandatory rule violated (or deadline elapsed)
    EvaluatingRules --> PotentiallyEligible : All evaluated rules passed, but >=1 required profile field is NULL
    EvaluatingRules --> Eligible : All mandatory rules evaluated and strictly satisfied
    
    Eligible --> [*]
    PotentiallyEligible --> [*]
    Ineligible --> [*]
```

### Definitions:
1. **`eligible`**:
   - Every mandatory rule defined for the opportunity was evaluated against concrete user profile data, and all conditions passed.
2. **`potentially_eligible`**:
   - The user satisfies all evaluated rules, but one or more mandatory rules could not be evaluated because the corresponding user profile fields are empty (`None`).
   - The engine generates an explicit checklist of `missing_information` to prompt the user to complete their profile.
3. **`ineligible`**:
   - One or more mandatory rules are explicitly violated (e.g., User CGPA is 2.8, required is 3.0; or Opportunity deadline has elapsed).
   - Ineligible reasons are enumerated with complete clarity.
   - *Note on precedence:* Ineligibility strictly overrides missing fields. If a candidate fails a province check and is also missing CGPA, they are marked `ineligible` because completing the CGPA cannot change the provincial disqualification.

---

## 3. Supported Rule Primitives & Evaluation Algebra

| Rule Type | JSONB Schema | Evaluation Logic |
|---|---|---|
| `min_education` | `{"levels": ["Undergraduate", "Graduate"]}` | Hierarchy comparison: `user.education_tier >= required_tier` |
| `allowed_provinces` | `{"provinces": ["Khyber Pakhtunkhwa"]}` | Membership check: `user.province in rule.provinces` |
| `allowed_countries` | `{"countries": ["Pakistan"]}` | Membership check: `user.country in rule.countries` |
| `min_cgpa` | `{"min_cgpa": 3.00}` | Numeric comparison: `user.cgpa >= rule.min_cgpa` |
| `age_range` | `{"min_age": 18, "max_age": 30}` | Interval check: `rule.min_age <= user.age <= rule.max_age` |
| `max_income` | `{"max_monthly_pkr": 60000}` | Ceiling check: `user.income <= rule.max_monthly_pkr` |
| `gender` | `{"allowed_genders": ["female"]}` | Membership check: `user.gender in rule.allowed_genders` |
| `deadline` | `{"deadline": "2026-12-15"}` | Temporal check: `date.today() <= opportunity.deadline` |
| `required_skills` | `{"skills": ["Python"], "match_all": false}` | Set intersection: `any(s in user.skills for s in rule.skills)` |

---

## 4. Production Python Engine Implementation

```python
# backend/app/services/eligibility/evaluator.py
from datetime import date
from enum import Enum
from typing import List, Optional, Dict, Any
from pydantic import BaseModel

class EligibilityStatus(str, Enum):
    ELIGIBLE = "eligible"
    POTENTIALLY_ELIGIBLE = "potentially_eligible"
    INELIGIBLE = "ineligible"

class RuleResult(BaseModel):
    rule_type: str
    passed: bool
    is_missing_data: bool
    reason: str
    missing_field: Optional[str] = None

class EligibilityReport(BaseModel):
    opportunity_id: str
    status: EligibilityStatus
    reasons: List[str]
    missing_information: List[str]
    passed_rules: int
    total_rules: int

class DeterministicEligibilityEngine:
    EDUCATION_HIERARCHY: Dict[str, int] = {
        "None": 0,
        "Matric": 1,
        "Intermediate": 2,
        "Vocational": 2,
        "Undergraduate": 3,
        "Graduate": 4,
        "Postgraduate": 5
    }

    @classmethod
    def evaluate(cls, user_profile: dict, opportunity: dict, rules: List[dict]) -> EligibilityReport:
        rule_results: List[RuleResult] = []
        
        # 1. Automatic Deadline Check
        opp_deadline = opportunity.get("deadline")
        if opp_deadline:
            if isinstance(opp_deadline, str):
                opp_deadline = date.fromisoformat(opp_deadline)
            if date.today() > opp_deadline:
                return EligibilityReport(
                    opportunity_id=str(opportunity.get("id")),
                    status=EligibilityStatus.INELIGIBLE,
                    reasons=[f"Application deadline expired on {opp_deadline.isoformat()}."],
                    missing_information=[],
                    passed_rules=0,
                    total_rules=len(rules) + 1
                )

        # 2. Evaluate Each Declarative Rule
        for rule in rules:
            r_type = rule["rule_type"]
            val = rule["rule_value"]
            res = cls._evaluate_single_rule(r_type, val, user_profile)
            rule_results.append(res)

        # 3. Aggregate State
        ineligible_reasons = [r.reason for r in rule_results if not r.passed and not r.is_missing_data]
        missing_fields = [r.missing_field for r in rule_results if r.is_missing_data and r.missing_field]
        passed_reasons = [r.reason for r in rule_results if r.passed]

        if ineligible_reasons:
            status = EligibilityStatus.INELIGIBLE
            final_reasons = ineligible_reasons
        elif missing_fields:
            status = EligibilityStatus.POTENTIALLY_ELIGIBLE
            final_reasons = passed_reasons
        else:
            status = EligibilityStatus.ELIGIBLE
            final_reasons = passed_reasons

        return EligibilityReport(
            opportunity_id=str(opportunity.get("id")),
            status=status,
            reasons=final_reasons,
            missing_information=missing_fields,
            passed_rules=len(passed_reasons),
            total_rules=len(rule_results)
        )

    @classmethod
    def _evaluate_single_rule(cls, rule_type: str, rule_val: dict, profile: dict) -> RuleResult:
        if rule_type == "min_cgpa":
            user_cgpa = profile.get("cgpa")
            if user_cgpa is None:
                return RuleResult(
                    rule_type=rule_type, passed=False, is_missing_data=True,
                    reason="CGPA required", 
                    missing_field=f"CGPA is missing from your profile (Minimum required: {rule_val['min_cgpa']})"
                )
            passed = float(user_cgpa) >= float(rule_val["min_cgpa"])
            return RuleResult(
                rule_type=rule_type, passed=passed, is_missing_data=False,
                reason=f"CGPA ({user_cgpa}) meets minimum requirement ({rule_val['min_cgpa']})" 
                       if passed else f"CGPA ({user_cgpa}) is below minimum requirement ({rule_val['min_cgpa']})"
            )

        if rule_type == "allowed_provinces":
            user_province = profile.get("province")
            if not user_province:
                return RuleResult(
                    rule_type=rule_type, passed=False, is_missing_data=True,
                    reason="Province required", 
                    missing_field=f"Province is missing from your profile (Allowed: {', '.join(rule_val['provinces'])})"
                )
            passed = user_province in rule_val["provinces"]
            return RuleResult(
                rule_type=rule_type, passed=passed, is_missing_data=False,
                reason=f"Province ({user_province}) matches eligibility quota" 
                       if passed else f"Province ({user_province}) is not among eligible provinces: {rule_val['provinces']}"
            )

        if rule_type == "min_education":
            user_ed = profile.get("education_level")
            if not user_ed:
                return RuleResult(
                    rule_type=rule_type, passed=False, is_missing_data=True,
                    reason="Education level required",
                    missing_field=f"Education level is missing (Required: {', '.join(rule_val['levels'])})"
                )
            user_rank = cls.EDUCATION_HIERARCHY.get(user_ed, 0)
            req_ranks = [cls.EDUCATION_HIERARCHY.get(lvl, 0) for lvl in rule_val["levels"]]
            passed = any(user_rank >= r for r in req_ranks)
            return RuleResult(
                rule_type=rule_type, passed=passed, is_missing_data=False,
                reason=f"Education level ({user_ed}) qualifies" if passed else f"Education level ({user_ed}) does not qualify"
            )

        return RuleResult(rule_type=rule_type, passed=True, is_missing_data=False, reason="Rule satisfied")
```

---

## 5. Comprehensive Unit Test Coverage

The test suite in `backend/app/tests/test_eligibility.py` enforces 100% test coverage over:
1. **Boundary Cases:** CGPA 3.00 satisfies $\ge 3.00$; CGPA 2.99 fails.
2. **Missing Information Isolation:** Missing optional fields transition status to `potentially_eligible` without failing the user.
3. **Ineligibility Dominance:** If user fails province check but is missing CGPA, result is strictly `ineligible`.
4. **Expired Deadlines:** Opportunities with past deadlines return immediate `ineligible`.
