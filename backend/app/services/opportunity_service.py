import uuid
import math
from datetime import date, datetime, timezone
from typing import Optional, List, Dict, Any, Tuple
from sqlalchemy import select, func, or_, and_, desc, asc
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.opportunity import Opportunity, EligibilityRule
from app.models.source import OpportunitySource
from app.models.audit_log import AdminAuditLog
from app.schemas.opportunity import (
    OpportunityCreateRequest, OpportunityUpdateRequest, OpportunityVerifyAction
)
from app.core.exceptions import AccessAIException


class OpportunityNotFoundException(AccessAIException):
    def __init__(self, opp_id: str):
        super().__init__(status_code=404, detail=f"Opportunity with ID '{opp_id}' not found.")


class OpportunityService:
    @classmethod
    async def search(
        cls,
        session: AsyncSession,
        query: Optional[str] = None,
        category: Optional[str] = None,
        opportunity_type: Optional[str] = None,
        province: Optional[str] = None,
        education_level: Optional[str] = None,
        verification_status: str = "verified",
        include_expired: bool = False,
        sort_by: str = "deadline_asc",
        page: int = 1,
        page_size: int = 10
    ) -> Tuple[List[Opportunity], int, int]:
        filters = [Opportunity.is_active.is_(True)]

        # Status filter
        if verification_status and verification_status != "all":
            filters.append(Opportunity.verification_status == verification_status)

        # Active deadline check by default
        if not include_expired:
            filters.append(Opportunity.application_deadline >= date.today())

        # Category filter
        if category and category.lower() != "all":
            filters.append(Opportunity.category == category.lower())

        # Opportunity type filter
        if opportunity_type and opportunity_type.lower() != "all":
            filters.append(Opportunity.opportunity_type == opportunity_type.lower())

        # Province filter
        if province and province.lower() not in ("all", "all pakistan"):
            filters.append(
                or_(
                    Opportunity.province == province,
                    Opportunity.province == "All Pakistan",
                    Opportunity.province.is_(None)
                )
            )

        # Text search
        if query and query.strip():
            clean_q = f"%{query.strip().lower()}%"
            filters.append(
                or_(
                    func.lower(Opportunity.title).like(clean_q),
                    func.lower(Opportunity.organization).like(clean_q),
                    func.lower(Opportunity.short_description).like(clean_q),
                    func.lower(Opportunity.full_description).like(clean_q),
                )
            )

        # Count total matches
        count_stmt = select(func.count(Opportunity.id)).where(and_(*filters))
        total_items = (await session.execute(count_stmt)).scalar() or 0

        # Sorting
        if sort_by == "deadline_desc":
            order_clause = desc(Opportunity.application_deadline)
        elif sort_by == "newest":
            order_clause = desc(Opportunity.created_at)
        else:  # default deadline_asc
            order_clause = asc(Opportunity.application_deadline)

        # Pagination calculations
        total_pages = max(1, math.ceil(total_items / page_size))
        current_page = max(1, min(page, total_pages)) if total_items > 0 else 1
        offset = (current_page - 1) * page_size

        stmt = (
            select(Opportunity)
            .where(and_(*filters))
            .order_by(order_clause)
            .offset(offset)
            .limit(page_size)
        )
        res = await session.execute(stmt)
        items = list(res.scalars().all())

        return items, total_items, total_pages

    @classmethod
    async def get_by_id(cls, session: AsyncSession, opp_id: uuid.UUID) -> Opportunity:
        stmt = (
            select(Opportunity)
            .options(
                selectinload(Opportunity.rules),
                selectinload(Opportunity.source)
            )
            .where(Opportunity.id == opp_id)
        )
        res = await session.execute(stmt)
        opp = res.scalar_one_or_none()
        if not opp:
            raise OpportunityNotFoundException(str(opp_id))
        return opp

    @classmethod
    async def create(
        cls,
        session: AsyncSession,
        req: OpportunityCreateRequest,
        creator_user_id: Optional[uuid.UUID] = None
    ) -> Opportunity:
        opp = Opportunity(
            title=req.title.strip(),
            organization=req.organization.strip(),
            category=req.category,
            opportunity_type=req.opportunity_type,
            short_description=req.short_description.strip(),
            full_description=req.full_description.strip(),
            source_id=req.source_id,
            province=req.province,
            district=req.district,
            domicile=req.domicile,
            education_levels=req.education_levels,
            fields_of_study=req.fields_of_study,
            min_cgpa=req.min_cgpa,
            max_cgpa=req.max_cgpa,
            min_age=req.min_age,
            max_age=req.max_age,
            max_income=req.max_income,
            income_bracket=req.income_bracket,
            required_skills=req.required_skills,
            required_documents=req.required_documents,
            funding_amount=req.funding_amount,
            application_open_date=req.application_open_date,
            application_deadline=req.application_deadline,
            official_application_url=str(req.official_application_url),
            official_source_url=str(req.official_source_url),
            verification_status=req.verification_status,
            verified_by_user_id=creator_user_id if req.verification_status == "verified" else None,
            last_verified_at=datetime.now(timezone.utc) if req.verification_status == "verified" else None,
            is_active=True
        )
        session.add(opp)
        await session.flush()

        for r in req.rules:
            rule = EligibilityRule(
                opportunity_id=opp.id,
                rule_type=r.rule_type,
                rule_value=r.rule_value,
                verbatim_quote=r.verbatim_quote,
                is_mandatory=r.is_mandatory
            )
            session.add(rule)

        # Audit log if created by admin
        if creator_user_id:
            audit = AdminAuditLog(
                admin_user_id=creator_user_id,
                action="create_opportunity",
                target_type="opportunity",
                target_id=opp.id,
                details={"title": opp.title, "verification_status": opp.verification_status}
            )
            session.add(audit)

        await session.commit()
        return await cls.get_by_id(session, opp.id)

    @classmethod
    async def update(
        cls,
        session: AsyncSession,
        opp_id: uuid.UUID,
        req: OpportunityUpdateRequest,
        editor_user_id: Optional[uuid.UUID] = None
    ) -> Opportunity:
        opp = await cls.get_by_id(session, opp_id)
        previous_status = opp.verification_status

        update_dict = req.model_dump(exclude_unset=True, exclude={"rules"})
        for k, v in update_dict.items():
            setattr(opp, k, v)

        # If rules are provided in update, replace them
        if req.rules is not None:
            # Increment rules version to invalidate cached evaluations
            opp.rules_version += 1
            for old_r in opp.rules:
                await session.delete(old_r)
            for r in req.rules:
                new_rule = EligibilityRule(
                    opportunity_id=opp.id,
                    rule_type=r.rule_type,
                    rule_value=r.rule_value,
                    verbatim_quote=r.verbatim_quote,
                    is_mandatory=r.is_mandatory
                )
                session.add(new_rule)

        opp.updated_at = datetime.now(timezone.utc)

        if editor_user_id:
            audit = AdminAuditLog(
                admin_user_id=editor_user_id,
                action="update_opportunity",
                target_type="opportunity",
                target_id=opp.id,
                details={
                    "updated_fields": list(update_dict.keys()),
                    "from_status": previous_status,
                    "to_status": opp.verification_status
                }
            )
            session.add(audit)

        await session.commit()
        return await cls.get_by_id(session, opp.id)

    @classmethod
    async def verify_or_reject(
        cls,
        session: AsyncSession,
        opp_id: uuid.UUID,
        action: OpportunityVerifyAction,
        admin_user_id: uuid.UUID
    ) -> Opportunity:
        opp = await cls.get_by_id(session, opp_id)
        previous_status = opp.verification_status

        # Enforcement: Cannot verify an opportunity without official source & application URLs
        if action.verification_status == "verified":
            if not opp.official_source_url or not opp.official_application_url:
                raise AccessAIException(
                    status_code=400,
                    detail="Cannot verify opportunity without official source URL and application URL."
                )
            opp.verification_status = "verified"
            opp.verified_by_user_id = admin_user_id
            opp.last_verified_at = datetime.now(timezone.utc)
            opp.rejection_reason = None
        elif action.verification_status == "rejected":
            if not action.rejection_reason or len(action.rejection_reason.strip()) < 5:
                raise AccessAIException(
                    status_code=400,
                    detail="A clear rejection reason of at least 5 characters is required."
                )
            opp.verification_status = "rejected"
            opp.rejection_reason = action.rejection_reason.strip()
            opp.verified_by_user_id = admin_user_id
            opp.last_verified_at = datetime.now(timezone.utc)
        else:
            opp.verification_status = action.verification_status

        audit = AdminAuditLog(
            admin_user_id=admin_user_id,
            action=f"{action.verification_status}_opportunity",
            target_type="opportunity",
            target_id=opp.id,
            details={
                "from_status": previous_status,
                "to_status": action.verification_status,
                "status": action.verification_status,
                "rejection_reason": action.rejection_reason,
                "evidence_notes": action.evidence_notes
            }
        )
        session.add(audit)
        await session.commit()
        return await cls.get_by_id(session, opp.id)

    @classmethod
    async def get_category_counts(cls, session: AsyncSession) -> Dict[str, int]:
        stmt = (
            select(Opportunity.category, func.count(Opportunity.id))
            .where(
                and_(
                    Opportunity.is_active.is_(True),
                    Opportunity.verification_status == "verified",
                    Opportunity.application_deadline >= date.today()
                )
            )
            .group_by(Opportunity.category)
        )
        res = await session.execute(stmt)
        return dict(res.all())
