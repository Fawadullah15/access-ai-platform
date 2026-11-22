from typing import List, Dict, Any, Optional
from datetime import date
from app.services.eligibility.schemas import (
    EligibilityStatus, RuleEvaluationResult, EligibilityReport
)
from app.services.eligibility.rules import (
    evaluate_min_education,
    evaluate_allowed_provinces,
    evaluate_allowed_countries,
    evaluate_min_cgpa,
    evaluate_age_range,
    evaluate_max_income,
    evaluate_required_skills,
    evaluate_domicile,
    evaluate_field_of_study,
)


class DeterministicEligibilityEngine:
    """
    Pure Python deterministic software eligibility engine.
    Zero probabilistic inference, zero LLM guesses.
    Adheres strictly to the Ternary State Evaluation algebra:
      1. INELIGIBLE: At least one mandatory condition is explicitly violated.
      2. POTENTIALLY_ELIGIBLE: All evaluated conditions passed, but >=1 mandatory profile detail is missing.
      3. ELIGIBLE: All mandatory conditions are evaluated and satisfied.
    """

    EVALUATORS = {
        "min_education": evaluate_min_education,
        "allowed_provinces": evaluate_allowed_provinces,
        "allowed_countries": evaluate_allowed_countries,
        "min_cgpa": evaluate_min_cgpa,
        "age_range": evaluate_age_range,
        "max_income": evaluate_max_income,
        "required_skills": evaluate_required_skills,
        "domicile": evaluate_domicile,
        "field_of_study": evaluate_field_of_study,
    }

    @classmethod
    def evaluate(
        cls,
        user_profile: Dict[str, Any],
        opportunity_data: Dict[str, Any],
        rules: List[Dict[str, Any]],
        user_id: Optional[str] = None
    ) -> EligibilityReport:
        opp_id = str(opportunity_data.get("id", "unknown"))
        rules_version = int(opportunity_data.get("rules_version", 1))

        # Check deadline temporal rule first
        deadline_raw = opportunity_data.get("application_deadline")
        if deadline_raw:
            if isinstance(deadline_raw, str):
                try:
                    deadline_date = date.fromisoformat(deadline_raw.split("T")[0])
                except Exception:
                    deadline_date = None
            elif isinstance(deadline_raw, date):
                deadline_date = deadline_raw
            else:
                deadline_date = None

            if deadline_date and date.today() > deadline_date:
                expired_rule = RuleEvaluationResult(
                    rule_type="deadline",
                    is_mandatory=True,
                    passed=False,
                    is_missing_data=False,
                    reason=f"The application deadline of {deadline_date.isoformat()} has passed."
                )
                return EligibilityReport(
                    opportunity_id=opp_id,
                    user_id=user_id,
                    status=EligibilityStatus.INELIGIBLE,
                    summary="This opportunity is no longer accepting applications because the deadline has expired.",
                    requirements_checked=1,
                    requirements_passed=0,
                    requirements_failed=1,
                    requirements_missing=0,
                    missing_information=[],
                    reasons=[expired_rule.reason],
                    rule_results=[expired_rule],
                    rules_version=rules_version
                )

        results: List[RuleEvaluationResult] = []
        missing_fields: List[str] = []
        reasons: List[str] = []

        passed_count = 0
        failed_count = 0
        missing_count = 0
        mandatory_failed_count = 0
        mandatory_missing_count = 0

        for r in rules:
            r_type = r.get("rule_type", "")
            r_val = r.get("rule_value", {})
            r_quote = r.get("verbatim_quote")
            is_mandatory = r.get("is_mandatory", True)

            evaluator = cls.EVALUATORS.get(r_type)
            if not evaluator:
                # Unsupported rule type: report as missing/unsupported, do not silently ignore
                res = RuleEvaluationResult(
                    rule_type=r_type,
                    is_mandatory=is_mandatory,
                    passed=False,
                    is_missing_data=True,
                    missing_field=r_type,
                    reason=f"Criteria '{r_type}' requires manual review (unsupported automated rule).",
                    verbatim_quote=r_quote
                )
            else:
                res = evaluator(user_profile, r_val, r_quote)
                res.is_mandatory = is_mandatory

            results.append(res)

            if res.passed:
                passed_count += 1
                prefix = "[PASS]" if is_mandatory else "[OPTIONAL PASS]"
                reasons.append(f"{prefix} {res.reason}")
            elif res.is_missing_data:
                missing_count += 1
                if is_mandatory:
                    mandatory_missing_count += 1
                    if res.missing_field and res.missing_field not in missing_fields:
                        missing_fields.append(res.missing_field)
                    reasons.append(f"[MISSING] {res.reason}")
                else:
                    reasons.append(f"[OPTIONAL MISSING] {res.reason}")
            else:
                failed_count += 1
                if is_mandatory:
                    mandatory_failed_count += 1
                    reasons.append(f"[FAIL] {res.reason}")
                else:
                    reasons.append(f"[OPTIONAL FAIL] {res.reason}")

        # Ternary precedence algebra (governed strictly by mandatory requirements)
        if mandatory_failed_count > 0:
            status = EligibilityStatus.INELIGIBLE
            summary = (
                f"You are currently ineligible because {mandatory_failed_count} mandatory "
                f"{'requirement was' if mandatory_failed_count == 1 else 'requirements were'} not met."
            )
        elif mandatory_missing_count > 0:
            status = EligibilityStatus.POTENTIALLY_ELIGIBLE
            summary = (
                f"You satisfy all evaluated academic criteria, but {mandatory_missing_count} profile "
                f"{'field is' if mandatory_missing_count == 1 else 'fields are'} needed to confirm complete qualification."
            )
        else:
            status = EligibilityStatus.ELIGIBLE
            summary = "You satisfy all documented mandatory criteria for this opportunity!"

        return EligibilityReport(
            opportunity_id=opp_id,
            user_id=user_id,
            status=status,
            summary=summary,
            requirements_checked=len(results),
            requirements_passed=passed_count,
            requirements_failed=failed_count,
            requirements_missing=missing_count,
            missing_information=missing_fields,
            reasons=reasons,
            rule_results=results,
            rules_version=rules_version
        )
