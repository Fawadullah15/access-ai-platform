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
        "monthly_household_income": 45000,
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
        "monthly_household_income": None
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
    assert "monthly_household_income" in report.missing_information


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


def test_income_ceiling_and_brackets(base_opportunity):
    rules = [{"rule_type": "max_income", "rule_value": {"max_monthly_pkr": 60000}, "is_mandatory": True}]

    # Income within ceiling
    rep_ok = DeterministicEligibilityEngine.evaluate({"monthly_household_income": 40000}, base_opportunity, rules)
    assert rep_ok.status == EligibilityStatus.ELIGIBLE

    # Income exceeding ceiling
    rep_fail = DeterministicEligibilityEngine.evaluate({"monthly_household_income": 85000}, base_opportunity, rules)
    assert rep_fail.status == EligibilityStatus.INELIGIBLE

    # Broad bracket 'below_40k' passes
    rep_bracket = DeterministicEligibilityEngine.evaluate({"income_bracket": "below_40k"}, base_opportunity, rules)
    assert rep_bracket.status == EligibilityStatus.ELIGIBLE

    # 'prefer_not_to_say' requires disclosure -> potentially eligible
    rep_pnts = DeterministicEligibilityEngine.evaluate({"income_bracket": "prefer_not_to_say"}, base_opportunity, rules)
    assert rep_pnts.status == EligibilityStatus.POTENTIALLY_ELIGIBLE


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
