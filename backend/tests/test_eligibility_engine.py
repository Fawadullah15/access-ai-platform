import pytest
from datetime import date, timedelta
from app.services.eligibility import (
    DeterministicEligibilityEngine,
    EligibilityStatus,
)


@pytest.fixture
def base_opportunity():
    return {
        "id": "opp-test-101",
        "title": "National Talent Scholarship 2026",
        "application_deadline": (date.today() + timedelta(days=30)).isoformat(),
        "rules_version": 1
    }


def test_eligible_when_all_mandatory_rules_pass(base_opportunity):
    profile = {
        "education_level": "Undergraduate",
        "province": "Khyber Pakhtunkhwa",
        "cgpa": 3.45,
        "country": "Pakistan",
        "income_bracket": "below_40k",
        "skills": ["Python", "Machine Learning"]
    }

    rules = [
        {"rule_type": "min_education", "rule_value": {"levels": ["Undergraduate"]}, "is_mandatory": True},
        {"rule_type": "allowed_provinces", "rule_value": {"provinces": ["Khyber Pakhtunkhwa", "Punjab"]}, "is_mandatory": True},
        {"rule_type": "min_cgpa", "rule_value": {"min_cgpa": 3.0}, "is_mandatory": True},
        {"rule_type": "max_income", "rule_value": {"max_monthly_pkr": 60000}, "is_mandatory": True},
        {"rule_type": "required_skills", "rule_value": {"skills": ["Python"]}, "is_mandatory": True},
    ]

    report = DeterministicEligibilityEngine.evaluate(profile, base_opportunity, rules)
    assert report.status == EligibilityStatus.ELIGIBLE
    assert report.requirements_passed == 5
    assert report.requirements_failed == 0
    assert report.requirements_missing == 0
    assert len(report.missing_information) == 0


def test_potentially_eligible_when_data_missing(base_opportunity):
    profile = {
        "education_level": "Undergraduate",
        "province": "Punjab",
        # cgpa is missing!
        # income_bracket is missing!
    }

    rules = [
        {"rule_type": "min_education", "rule_value": {"levels": ["Undergraduate"]}, "is_mandatory": True},
        {"rule_type": "allowed_provinces", "rule_value": {"provinces": ["Punjab"]}, "is_mandatory": True},
        {"rule_type": "min_cgpa", "rule_value": {"min_cgpa": 3.0}, "is_mandatory": True},
        {"rule_type": "max_income", "rule_value": {"max_monthly_pkr": 50000}, "is_mandatory": True},
    ]

    report = DeterministicEligibilityEngine.evaluate(profile, base_opportunity, rules)
    assert report.status == EligibilityStatus.POTENTIALLY_ELIGIBLE
    assert report.requirements_passed == 2
    assert report.requirements_failed == 0
    assert report.requirements_missing == 2
    assert "cgpa" in report.missing_information
    assert "income_bracket" in report.missing_information


def test_ineligibility_overrides_missing_information(base_opportunity):
    # Candidate fails province requirement, AND has missing CGPA
    profile = {
        "education_level": "Undergraduate",
        "province": "Sindh",  # Not in allowed provinces
        "cgpa": None          # Missing
    }

    rules = [
        {"rule_type": "allowed_provinces", "rule_value": {"provinces": ["Punjab"]}, "is_mandatory": True},
        {"rule_type": "min_cgpa", "rule_value": {"min_cgpa": 3.0}, "is_mandatory": True},
    ]

    report = DeterministicEligibilityEngine.evaluate(profile, base_opportunity, rules)
    # INELIGIBLE must strictly override POTENTIALLY_ELIGIBLE
    assert report.status == EligibilityStatus.INELIGIBLE
    assert report.requirements_failed == 1
    assert report.requirements_missing == 1


def test_optional_rules_do_not_downgrade_eligibility(base_opportunity):
    """
    DEF-02 Verification:
    Non-mandatory (is_mandatory=False) rules must never cause INELIGIBLE
    or POTENTIALLY_ELIGIBLE when mandatory requirements are satisfied.
    """
    profile = {
        "education_level": "Undergraduate",
        "province": "Punjab",
        "cgpa": 3.5,
        "income_bracket": "below_40k",
        "skills": ["JavaScript"]  # Does not have optional Python skill
    }

    # Case A: Optional rule fails (missing required skill "Python") -> Must remain ELIGIBLE
    rules_optional_fail = [
        {"rule_type": "min_education", "rule_value": {"levels": ["Undergraduate"]}, "is_mandatory": True},
        {"rule_type": "allowed_provinces", "rule_value": {"provinces": ["Punjab"]}, "is_mandatory": True},
        {"rule_type": "min_cgpa", "rule_value": {"min_cgpa": 3.0}, "is_mandatory": True},
        {"rule_type": "required_skills", "rule_value": {"skills": ["Python"]}, "is_mandatory": False},  # Optional
    ]
    report_a = DeterministicEligibilityEngine.evaluate(profile, base_opportunity, rules_optional_fail)
    assert report_a.status == EligibilityStatus.ELIGIBLE
    assert report_a.requirements_passed == 3
    assert report_a.requirements_failed == 1
    assert any("[OPTIONAL FAIL]" in r for r in report_a.reasons)

    # Case B: Optional rule missing data (age is not in profile) -> Must remain ELIGIBLE
    rules_optional_missing = [
        {"rule_type": "min_education", "rule_value": {"levels": ["Undergraduate"]}, "is_mandatory": True},
        {"rule_type": "allowed_provinces", "rule_value": {"provinces": ["Punjab"]}, "is_mandatory": True},
        {"rule_type": "age_range", "rule_value": {"min_age": 18, "max_age": 28}, "is_mandatory": False},  # Optional
    ]
    report_b = DeterministicEligibilityEngine.evaluate(profile, base_opportunity, rules_optional_missing)
    assert report_b.status == EligibilityStatus.ELIGIBLE
    assert report_b.requirements_passed == 2
    assert report_b.requirements_missing == 1
    # Missing information list should NOT require optional fields
    assert "age" not in report_b.missing_information
    assert any("[OPTIONAL MISSING]" in r for r in report_b.reasons)

    # Case C: Mandatory failure overrides any optional outcome
    rules_mandatory_fail = [
        {"rule_type": "allowed_provinces", "rule_value": {"provinces": ["Sindh"]}, "is_mandatory": True},  # Fails
        {"rule_type": "required_skills", "rule_value": {"skills": ["JavaScript"]}, "is_mandatory": False},  # Passes
    ]
    report_c = DeterministicEligibilityEngine.evaluate(profile, base_opportunity, rules_mandatory_fail)
    assert report_c.status == EligibilityStatus.INELIGIBLE
    assert report_c.requirements_failed == 1
    assert report_c.requirements_passed == 1

    # Case D: Mandatory missing data sets POTENTIALLY_ELIGIBLE even if optional fails
    profile_no_cgpa = {
        "education_level": "Undergraduate",
        "skills": []
    }
    rules_mandatory_missing = [
        {"rule_type": "min_education", "rule_value": {"levels": ["Undergraduate"]}, "is_mandatory": True},
        {"rule_type": "min_cgpa", "rule_value": {"min_cgpa": 3.0}, "is_mandatory": True},  # Missing
        {"rule_type": "required_skills", "rule_value": {"skills": ["Rust"]}, "is_mandatory": False},  # Optional fail
    ]
    report_d = DeterministicEligibilityEngine.evaluate(profile_no_cgpa, base_opportunity, rules_mandatory_missing)
    assert report_d.status == EligibilityStatus.POTENTIALLY_ELIGIBLE
    assert "cgpa" in report_d.missing_information
    assert "skills" not in report_d.missing_information


def test_education_hierarchy_evaluation(base_opportunity):
    # Graduate satisfies Undergraduate minimum requirement
    profile = {"education_level": "Graduate"}
    rules = [{"rule_type": "min_education", "rule_value": {"levels": ["Undergraduate"]}, "is_mandatory": True}]
    report = DeterministicEligibilityEngine.evaluate(profile, base_opportunity, rules)
    assert report.status == EligibilityStatus.ELIGIBLE

    # Matric does not satisfy Undergraduate minimum requirement
    profile_matric = {"education_level": "Matric"}
    report_matric = DeterministicEligibilityEngine.evaluate(profile_matric, base_opportunity, rules)
    assert report_matric.status == EligibilityStatus.INELIGIBLE


def test_cgpa_boundary_values(base_opportunity):
    rules = [{"rule_type": "min_cgpa", "rule_value": {"min_cgpa": 3.00}, "is_mandatory": True}]

    # Exactly 3.00 passes
    report_exact = DeterministicEligibilityEngine.evaluate({"cgpa": 3.00}, base_opportunity, rules)
    assert report_exact.status == EligibilityStatus.ELIGIBLE

    # 2.99 fails
    report_below = DeterministicEligibilityEngine.evaluate({"cgpa": 2.99}, base_opportunity, rules)
    assert report_below.status == EligibilityStatus.INELIGIBLE


def test_age_range_boundaries(base_opportunity):
    rules = [{"rule_type": "age_range", "rule_value": {"min_age": 18, "max_age": 25}, "is_mandatory": True}]

    # Under min: 17 fails
    assert DeterministicEligibilityEngine.evaluate({"age": 17}, base_opportunity, rules).status == EligibilityStatus.INELIGIBLE

    # Exactly min: 18 passes
    assert DeterministicEligibilityEngine.evaluate({"age": 18}, base_opportunity, rules).status == EligibilityStatus.ELIGIBLE

    # Within range: 21 passes
    assert DeterministicEligibilityEngine.evaluate({"age": 21}, base_opportunity, rules).status == EligibilityStatus.ELIGIBLE

    # Exactly max: 25 passes
    assert DeterministicEligibilityEngine.evaluate({"age": 25}, base_opportunity, rules).status == EligibilityStatus.ELIGIBLE

    # Over max: 26 fails
    assert DeterministicEligibilityEngine.evaluate({"age": 26}, base_opportunity, rules).status == EligibilityStatus.INELIGIBLE


def test_income_brackets_evaluation(base_opportunity):
    rules = [{"rule_type": "max_income", "rule_value": {"max_monthly_pkr": 60000}, "is_mandatory": True}]

    # 'below_40k' passes need criteria
    rep_below = DeterministicEligibilityEngine.evaluate({"income_bracket": "below_40k"}, base_opportunity, rules)
    assert rep_below.status == EligibilityStatus.ELIGIBLE

    # '40k_to_80k' qualifies for 60k ceiling
    rep_mid = DeterministicEligibilityEngine.evaluate({"income_bracket": "40k_to_80k"}, base_opportunity, rules)
    assert rep_mid.status == EligibilityStatus.ELIGIBLE

    # 'above_80k' exceeds need ceiling
    rep_above = DeterministicEligibilityEngine.evaluate({"income_bracket": "above_80k"}, base_opportunity, rules)
    assert rep_above.status == EligibilityStatus.INELIGIBLE

    # 'prefer_not_to_say' requires disclosure -> potentially eligible
    rep_pnts = DeterministicEligibilityEngine.evaluate({"income_bracket": "prefer_not_to_say"}, base_opportunity, rules)
    assert rep_pnts.status == EligibilityStatus.POTENTIALLY_ELIGIBLE
    assert "income_bracket" in rep_pnts.missing_information


def test_expired_deadline_renders_ineligible(base_opportunity):
    expired_opp = dict(base_opportunity)
    expired_opp["application_deadline"] = (date.today() - timedelta(days=2)).isoformat()

    profile = {
        "education_level": "Undergraduate",
        "province": "Punjab",
        "cgpa": 3.9
    }
    rules = [{"rule_type": "min_education", "rule_value": {"levels": ["Undergraduate"]}}]

    report = DeterministicEligibilityEngine.evaluate(profile, expired_opp, rules)
    assert report.status == EligibilityStatus.INELIGIBLE
    assert "deadline" in report.reasons[0].lower()
