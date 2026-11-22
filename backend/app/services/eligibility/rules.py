from typing import Dict, Any, Optional
from decimal import Decimal
from datetime import date, datetime
from app.services.eligibility.schemas import RuleEvaluationResult

EDUCATION_HIERARCHY: Dict[str, int] = {
    "None": 0,
    "Matric": 1,
    "Intermediate": 2,
    "Vocational": 2,
    "Undergraduate": 3,
    "Graduate": 4,
    "Postgraduate": 5
}

INCOME_BRACKET_HIERARCHY: Dict[str, int] = {
    "below_40k": 1,
    "40k_to_80k": 2,
    "above_80k": 3,
    "prefer_not_to_say": 99
}


def evaluate_min_education(profile: dict, rule_val: dict, quote: Optional[str] = None) -> RuleEvaluationResult:
    allowed_levels = rule_val.get("levels", [])
    if not allowed_levels and "level" in rule_val:
        allowed_levels = [rule_val["level"]]
    
    user_level = profile.get("education_level")
    if not user_level:
        return RuleEvaluationResult(
            rule_type="min_education",
            passed=False,
            is_missing_data=True,
            missing_field="education_level",
            reason="Education level information is missing from your profile.",
            verbatim_quote=quote
        )
    
    user_tier = EDUCATION_HIERARCHY.get(user_level, -1)
    # Check if user meets minimum tier of any allowed level
    min_required_tier = min([EDUCATION_HIERARCHY.get(lvl, 99) for lvl in allowed_levels], default=0)
    
    if user_tier >= min_required_tier:
        return RuleEvaluationResult(
            rule_type="min_education",
            passed=True,
            reason=f"Your education level '{user_level}' satisfies the minimum requirement of '{', '.join(allowed_levels)}'.",
            verbatim_quote=quote,
            evidence={"user_level": user_level, "required_levels": allowed_levels}
        )
    else:
        return RuleEvaluationResult(
            rule_type="min_education",
            passed=False,
            is_missing_data=False,
            reason=f"Education level '{user_level}' is below the required minimum of '{', '.join(allowed_levels)}'.",
            verbatim_quote=quote,
            evidence={"user_level": user_level, "required_levels": allowed_levels}
        )


def evaluate_allowed_provinces(profile: dict, rule_val: dict, quote: Optional[str] = None) -> RuleEvaluationResult:
    allowed_provinces = [p.lower().strip() for p in rule_val.get("provinces", [])]
    user_province = (profile.get("province") or "").strip()
    
    if not user_province:
        return RuleEvaluationResult(
            rule_type="allowed_provinces",
            passed=False,
            is_missing_data=True,
            missing_field="province",
            reason="Province of residence is missing from your profile.",
            verbatim_quote=quote
        )
    
    # "All Pakistan" in rule passes for all Pakistani provinces
    if "all pakistan" in allowed_provinces or user_province.lower() in allowed_provinces:
        return RuleEvaluationResult(
            rule_type="allowed_provinces",
            passed=True,
            reason=f"Your province '{user_province}' is eligible for this opportunity.",
            verbatim_quote=quote,
            evidence={"user_province": user_province, "allowed_provinces": rule_val.get("provinces", [])}
        )
    else:
        return RuleEvaluationResult(
            rule_type="allowed_provinces",
            passed=False,
            is_missing_data=False,
            reason=f"Opportunity is restricted to residents of {', '.join(rule_val.get('provinces', []))}. Your profile lists '{user_province}'.",
            verbatim_quote=quote,
            evidence={"user_province": user_province, "allowed_provinces": rule_val.get("provinces", [])}
        )


def evaluate_allowed_countries(profile: dict, rule_val: dict, quote: Optional[str] = None) -> RuleEvaluationResult:
    allowed_countries = [c.lower().strip() for c in rule_val.get("countries", ["Pakistan"])]
    user_country = (profile.get("country") or "Pakistan").strip().lower()
    
    if user_country in allowed_countries:
        return RuleEvaluationResult(
            rule_type="allowed_countries",
            passed=True,
            reason=f"Country '{profile.get('country', 'Pakistan')}' satisfies the nationality criteria.",
            verbatim_quote=quote,
            evidence={"user_country": user_country, "allowed_countries": allowed_countries}
        )
    else:
        return RuleEvaluationResult(
            rule_type="allowed_countries",
            passed=False,
            is_missing_data=False,
            reason=f"Nationality criteria requires residence in {', '.join(rule_val.get('countries', []))}.",
            verbatim_quote=quote
        )


def evaluate_min_cgpa(profile: dict, rule_val: dict, quote: Optional[str] = None) -> RuleEvaluationResult:
    required_cgpa = float(rule_val.get("min_cgpa", 0.0))
    user_cgpa_raw = profile.get("cgpa")
    
    if user_cgpa_raw is None or str(user_cgpa_raw).strip() == "":
        return RuleEvaluationResult(
            rule_type="min_cgpa",
            passed=False,
            is_missing_data=True,
            missing_field="cgpa",
            reason="CGPA is missing from your profile.",
            verbatim_quote=quote
        )
    
    user_cgpa = float(user_cgpa_raw)
    if user_cgpa >= required_cgpa:
        return RuleEvaluationResult(
            rule_type="min_cgpa",
            passed=True,
            reason=f"Your CGPA of {user_cgpa:.2f} satisfies the minimum required CGPA of {required_cgpa:.2f}.",
            verbatim_quote=quote,
            evidence={"user_cgpa": user_cgpa, "required_cgpa": required_cgpa}
        )
    else:
        return RuleEvaluationResult(
            rule_type="min_cgpa",
            passed=False,
            is_missing_data=False,
            reason=f"Your CGPA of {user_cgpa:.2f} is below the minimum required CGPA of {required_cgpa:.2f}.",
            verbatim_quote=quote,
            evidence={"user_cgpa": user_cgpa, "required_cgpa": required_cgpa}
        )


def evaluate_age_range(profile: dict, rule_val: dict, quote: Optional[str] = None) -> RuleEvaluationResult:
    min_age = rule_val.get("min_age")
    max_age = rule_val.get("max_age")
    user_age = profile.get("age")
    
    if user_age is None:
        return RuleEvaluationResult(
            rule_type="age_range",
            passed=False,
            is_missing_data=True,
            missing_field="age",
            reason="Age is missing from your profile.",
            verbatim_quote=quote
        )
    
    if min_age is not None and user_age < min_age:
        return RuleEvaluationResult(
            rule_type="age_range",
            passed=False,
            is_missing_data=False,
            reason=f"Your age ({user_age}) is below the minimum age requirement of {min_age}.",
            verbatim_quote=quote
        )
    
    if max_age is not None and user_age > max_age:
        return RuleEvaluationResult(
            rule_type="age_range",
            passed=False,
            is_missing_data=False,
            reason=f"Your age ({user_age}) exceeds the maximum eligible age of {max_age}.",
            verbatim_quote=quote
        )
    
    return RuleEvaluationResult(
        rule_type="age_range",
        passed=True,
        reason=f"Your age ({user_age}) falls within the eligible range.",
        verbatim_quote=quote
    )


def evaluate_max_income(profile: dict, rule_val: dict, quote: Optional[str] = None) -> RuleEvaluationResult:
    max_monthly_pkr = rule_val.get("max_monthly_pkr")
    allowed_brackets = rule_val.get("allowed_brackets")
    max_bracket = rule_val.get("max_bracket")
    user_bracket = profile.get("income_bracket")
    
    # Income bracket is required for need-based schemes
    if not user_bracket:
        return RuleEvaluationResult(
            rule_type="max_income",
            passed=False,
            is_missing_data=True,
            missing_field="income_bracket",
            reason="Household income bracket is missing from your profile.",
            verbatim_quote=quote
        )
    
    if user_bracket == "prefer_not_to_say":
        return RuleEvaluationResult(
            rule_type="max_income",
            passed=False,
            is_missing_data=True,
            missing_field="income_bracket",
            reason="Income disclosure is required for need-based qualification (marked 'prefer not to say').",
            verbatim_quote=quote
        )

    # If explicit allowed_brackets list is specified
    if allowed_brackets:
        if user_bracket in allowed_brackets:
            return RuleEvaluationResult(
                rule_type="max_income",
                passed=True,
                reason=f"Household income bracket '{user_bracket}' satisfies the eligibility criteria.",
                verbatim_quote=quote,
                evidence={"income_bracket": user_bracket, "allowed_brackets": allowed_brackets}
            )
        else:
            return RuleEvaluationResult(
                rule_type="max_income",
                passed=False,
                is_missing_data=False,
                reason=f"Income bracket '{user_bracket}' is not among allowed brackets ({', '.join(allowed_brackets)}).",
                verbatim_quote=quote,
                evidence={"income_bracket": user_bracket, "allowed_brackets": allowed_brackets}
            )

    # If max_bracket hierarchy is specified
    if max_bracket:
        user_rank = INCOME_BRACKET_HIERARCHY.get(user_bracket, 99)
        max_rank = INCOME_BRACKET_HIERARCHY.get(max_bracket, 0)
        if user_rank <= max_rank:
            return RuleEvaluationResult(
                rule_type="max_income",
                passed=True,
                reason=f"Household income bracket '{user_bracket}' satisfies the maximum requirement of '{max_bracket}'.",
                verbatim_quote=quote,
                evidence={"income_bracket": user_bracket, "max_bracket": max_bracket}
            )
        else:
            return RuleEvaluationResult(
                rule_type="max_income",
                passed=False,
                is_missing_data=False,
                reason=f"Household income bracket '{user_bracket}' exceeds the maximum allowed bracket '{max_bracket}'.",
                verbatim_quote=quote,
                evidence={"income_bracket": user_bracket, "max_bracket": max_bracket}
            )

    # Standard Pakistan need-based monetary ceiling evaluation
    if user_bracket == "below_40k":
        return RuleEvaluationResult(
            rule_type="max_income",
            passed=True,
            reason="Household income bracket (below PKR 40,000) qualifies for need-based schemes.",
            verbatim_quote=quote,
            evidence={"income_bracket": user_bracket}
        )

    if user_bracket == "40k_to_80k":
        if max_monthly_pkr and max_monthly_pkr < 40000:
            return RuleEvaluationResult(
                rule_type="max_income",
                passed=False,
                is_missing_data=False,
                reason=f"Household income bracket (PKR 40,000 - 80,000) exceeds the maximum ceiling of PKR {max_monthly_pkr:,}.",
                verbatim_quote=quote,
                evidence={"income_bracket": user_bracket, "max_monthly_pkr": max_monthly_pkr}
            )
        return RuleEvaluationResult(
            rule_type="max_income",
            passed=True,
            reason="Household income bracket (PKR 40,000 - 80,000) qualifies for need-based schemes.",
            verbatim_quote=quote,
            evidence={"income_bracket": user_bracket}
        )

    if user_bracket == "above_80k":
        if max_monthly_pkr and max_monthly_pkr <= 80000:
            return RuleEvaluationResult(
                rule_type="max_income",
                passed=False,
                is_missing_data=False,
                reason=f"Household income bracket (above PKR 80,000) exceeds the maximum need-based ceiling of PKR {max_monthly_pkr:,}.",
                verbatim_quote=quote,
                evidence={"income_bracket": user_bracket, "max_monthly_pkr": max_monthly_pkr}
            )
        return RuleEvaluationResult(
            rule_type="max_income",
            passed=True,
            reason="Household income criteria evaluated successfully.",
            verbatim_quote=quote,
            evidence={"income_bracket": user_bracket}
        )

    return RuleEvaluationResult(
        rule_type="max_income",
        passed=True,
        reason="Household income criteria evaluated successfully.",
        verbatim_quote=quote
    )


def evaluate_required_skills(profile: dict, rule_val: dict, quote: Optional[str] = None) -> RuleEvaluationResult:
    req_skills = [s.lower().strip() for s in rule_val.get("skills", [])]
    match_all = rule_val.get("match_all", False)
    user_skills = [s.lower().strip() for s in (profile.get("skills") or [])]
    
    if not user_skills:
        return RuleEvaluationResult(
            rule_type="required_skills",
            passed=False,
            is_missing_data=True,
            missing_field="skills",
            reason="No skills are currently listed in your profile.",
            verbatim_quote=quote
        )
    
    matched = [s for s in req_skills if s in user_skills]
    if match_all:
        passed = len(matched) == len(req_skills)
    else:
        passed = len(matched) > 0
        
    if passed:
        return RuleEvaluationResult(
            rule_type="required_skills",
            passed=True,
            reason=f"Matched required skills: {', '.join(matched)}.",
            verbatim_quote=quote,
            evidence={"matched_skills": matched, "required_skills": rule_val.get("skills", [])}
        )
    else:
        return RuleEvaluationResult(
            rule_type="required_skills",
            passed=False,
            is_missing_data=False,
            reason=f"Profile does not have required skills: {', '.join(rule_val.get('skills', []))}.",
            verbatim_quote=quote
        )


def evaluate_domicile(profile: dict, rule_val: dict, quote: Optional[str] = None) -> RuleEvaluationResult:
    allowed_domiciles = [d.lower().strip() for d in rule_val.get("domiciles", [])]
    user_domicile = (profile.get("domicile") or profile.get("district") or "").strip().lower()
    
    if not user_domicile:
        return RuleEvaluationResult(
            rule_type="domicile",
            passed=False,
            is_missing_data=True,
            missing_field="domicile",
            reason="District / Domicile is missing from your profile.",
            verbatim_quote=quote
        )
        
    if user_domicile in allowed_domiciles:
        return RuleEvaluationResult(
            rule_type="domicile",
            passed=True,
            reason=f"Your district / domicile '{user_domicile}' matches the eligible quota.",
            verbatim_quote=quote
        )
    else:
        return RuleEvaluationResult(
            rule_type="domicile",
            passed=False,
            is_missing_data=False,
            reason=f"Quota is restricted to domiciles of: {', '.join(rule_val.get('domiciles', []))}.",
            verbatim_quote=quote
        )


def evaluate_field_of_study(profile: dict, rule_val: dict, quote: Optional[str] = None) -> RuleEvaluationResult:
    allowed_fields = [f.lower().strip() for f in rule_val.get("fields", [])]
    user_field = (profile.get("field_of_study") or "").strip().lower()
    
    if not user_field:
        return RuleEvaluationResult(
            rule_type="field_of_study",
            passed=False,
            is_missing_data=True,
            missing_field="field_of_study",
            reason="Field of study is missing from your profile.",
            verbatim_quote=quote
        )
        
    matched = any(f in user_field or user_field in f for f in allowed_fields) or "all fields" in allowed_fields
    if matched:
        return RuleEvaluationResult(
            rule_type="field_of_study",
            passed=True,
            reason=f"Your field of study '{profile.get('field_of_study')}' is eligible.",
            verbatim_quote=quote
        )
    else:
        return RuleEvaluationResult(
            rule_type="field_of_study",
            passed=False,
            is_missing_data=False,
            reason=f"Restricted to fields: {', '.join(rule_val.get('fields', []))}.",
            verbatim_quote=quote
        )
