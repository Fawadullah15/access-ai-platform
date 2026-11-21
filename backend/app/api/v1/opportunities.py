import uuid
from typing import Annotated, Optional, Dict, Any
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.models.user import User
from app.api.deps import get_current_user, get_optional_current_user
from app.services.opportunity_service import OpportunityService
from app.services.profile_service import ProfileService
from app.services.eligibility import DeterministicEligibilityEngine, EligibilityReport
from app.schemas.opportunity import (
    OpportunitySummary, OpportunityDetail, PaginatedOpportunities
)

router = APIRouter(prefix="/opportunities", tags=["Opportunities"])


@router.get(
    "",
    response_model=PaginatedOpportunities,
    summary="Search and filter verified opportunities"
)
async def search_opportunities(
    session: Annotated[AsyncSession, Depends(get_db)],
    q: Optional[str] = Query(None, description="Keyword search query"),
    category: Optional[str] = Query(None, description="Category filter (scholarship, internship, job, training, etc.)"),
    opportunity_type: Optional[str] = Query(None, description="Funding/employment type"),
    province: Optional[str] = Query(None, description="Province filter"),
    sort_by: str = Query("deadline_asc", description="Sort order: deadline_asc, deadline_desc, newest"),
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(10, ge=1, le=50, description="Items per page"),
):
    items, total_items, total_pages = await OpportunityService.search(
        session=session,
        query=q,
        category=category,
        opportunity_type=opportunity_type,
        province=province,
        verification_status="verified",
        include_expired=False,
        sort_by=sort_by,
        page=page,
        page_size=page_size
    )

    summaries = [OpportunitySummary.model_validate(it) for it in items]
    return PaginatedOpportunities(
        items=summaries,
        total_items=total_items,
        page=page,
        page_size=page_size,
        total_pages=total_pages
    )


@router.get(
    "/categories",
    response_model=Dict[str, int],
    summary="Get verified opportunity counts by category"
)
async def get_category_counts(
    session: Annotated[AsyncSession, Depends(get_db)]
):
    return await OpportunityService.get_category_counts(session)


@router.get(
    "/{id}",
    response_model=OpportunityDetail,
    summary="Get full opportunity details"
)
async def get_opportunity_detail(
    id: uuid.UUID,
    session: Annotated[AsyncSession, Depends(get_db)]
):
    opp = await OpportunityService.get_by_id(session, id)
    return OpportunityDetail.model_validate(opp)


@router.post(
    "/{id}/evaluate-eligibility",
    response_model=EligibilityReport,
    summary="Deterministic eligibility check against user profile"
)
async def evaluate_eligibility(
    id: uuid.UUID,
    session: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[Optional[User], Depends(get_optional_current_user)] = None,
    profile_override: Optional[Dict[str, Any]] = None
):
    opp = await OpportunityService.get_by_id(session, id)

    # Resolve user profile
    profile_dict: Dict[str, Any] = {}
    user_id_str: Optional[str] = None

    if current_user:
        user_id_str = str(current_user.id)
        prof = await ProfileService.get_profile_by_user_id(session, current_user.id)
        if prof:
            profile_dict = {
                "full_name": prof.full_name,
                "age": prof.age,
                "country": prof.country,
                "province": prof.province,
                "city": prof.city,
                "district": getattr(prof, "district", None),
                "domicile": getattr(prof, "domicile", None),
                "education_level": prof.education_level,
                "field_of_study": prof.field_of_study,
                "graduation_year": prof.graduation_year,
                "cgpa": float(prof.cgpa) if prof.cgpa is not None else None,
                "skills": prof.skills or [],
                "monthly_household_income": prof.monthly_household_income,
                "income_bracket": getattr(prof, "income_bracket", None),
            }

    # If caller passed explicit overrides or guest testing payload
    if profile_override:
        profile_dict.update(profile_override)

    # Opportunity rules dictionary representation
    rules_list = [
        {
            "rule_type": r.rule_type,
            "rule_value": r.rule_value,
            "verbatim_quote": r.verbatim_quote,
            "is_mandatory": r.is_mandatory
        }
        for r in opp.rules
    ]

    opp_dict = {
        "id": str(opp.id),
        "title": opp.title,
        "application_deadline": opp.application_deadline.isoformat(),
        "rules_version": opp.rules_version
    }

    report = DeterministicEligibilityEngine.evaluate(
        user_profile=profile_dict,
        opportunity_data=opp_dict,
        rules=rules_list,
        user_id=user_id_str
    )

    return report
