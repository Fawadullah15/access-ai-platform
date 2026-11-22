import uuid
from typing import List, Optional, Dict, Set
from datetime import datetime, date, timezone
from sqlalchemy import select, and_
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.bookmark import SavedOpportunity
from app.models.application import ApplicationTracking
from app.models.opportunity import Opportunity
from app.core.exceptions import AccessAIException

VALID_APPLICATION_TRANSITIONS: Dict[str, Set[str]] = {
    "draft": {"preparing", "withdrawn"},
    "preparing": {"submitted", "draft", "withdrawn"},
    "submitted": {"under_review", "withdrawn"},
    "under_review": {"shortlisted", "accepted", "rejected", "withdrawn"},
    "shortlisted": {"accepted", "rejected", "withdrawn"},
    "accepted": {"withdrawn"},
    "rejected": set(),  # Terminal state: rejected applications cannot be resurrected
    "withdrawn": set(),  # Terminal state: withdrawn applications cannot be reopened
    # Compatibility with initial Phase 1 statuses:
    "interested": {"planning_to_apply", "preparing", "draft", "submitted", "withdrawn"},
    "planning_to_apply": {"preparing", "draft", "submitted", "withdrawn"},
    "application_started": {"preparing", "submitted", "withdrawn"},
}


class UserOpportunityService:
    # ─── BOOKMARKS ─────────────────────────────────────────────────────────

    @classmethod
    async def get_saved(cls, session: AsyncSession, user_id: uuid.UUID) -> List[SavedOpportunity]:
        stmt = (
            select(SavedOpportunity)
            .options(selectinload(SavedOpportunity.opportunity))
            .where(SavedOpportunity.user_id == user_id)
            .order_by(SavedOpportunity.saved_at.desc())
        )
        res = await session.execute(stmt)
        return list(res.scalars().all())

    @classmethod
    async def save_opportunity(
        cls,
        session: AsyncSession,
        user_id: uuid.UUID,
        opp_id: uuid.UUID,
        notes: Optional[str] = None
    ) -> SavedOpportunity:
        # Check opportunity exists
        opp = (await session.execute(select(Opportunity).where(Opportunity.id == opp_id))).scalar_one_or_none()
        if not opp:
            raise AccessAIException(status_code=404, detail="Opportunity not found.")

        # Check existing bookmark
        existing = (
            await session.execute(
                select(SavedOpportunity).where(
                    and_(
                        SavedOpportunity.user_id == user_id,
                        SavedOpportunity.opportunity_id == opp_id
                    )
                )
            )
        ).scalar_one_or_none()

        if existing:
            return existing

        saved = SavedOpportunity(
            user_id=user_id,
            opportunity_id=opp_id,
            notes=notes
        )
        session.add(saved)
        await session.commit()
        await session.refresh(saved, ["opportunity"])
        return saved

    @classmethod
    async def remove_saved(
        cls,
        session: AsyncSession,
        user_id: uuid.UUID,
        opp_id: uuid.UUID
    ) -> bool:
        stmt = select(SavedOpportunity).where(
            and_(
                SavedOpportunity.user_id == user_id,
                SavedOpportunity.opportunity_id == opp_id
            )
        )
        saved = (await session.execute(stmt)).scalar_one_or_none()
        if saved:
            await session.delete(saved)
            await session.commit()
            return True
        return False

    @classmethod
    async def is_saved(
        cls,
        session: AsyncSession,
        user_id: uuid.UUID,
        opp_id: uuid.UUID
    ) -> bool:
        stmt = select(SavedOpportunity.id).where(
            and_(
                SavedOpportunity.user_id == user_id,
                SavedOpportunity.opportunity_id == opp_id
            )
        )
        res = (await session.execute(stmt)).scalar_one_or_none()
        return res is not None

    # ─── APPLICATION TRACKING ──────────────────────────────────────────────

    @classmethod
    async def get_applications(cls, session: AsyncSession, user_id: uuid.UUID) -> List[ApplicationTracking]:
        stmt = (
            select(ApplicationTracking)
            .options(selectinload(ApplicationTracking.opportunity))
            .where(ApplicationTracking.user_id == user_id)
            .order_by(ApplicationTracking.created_at.desc())
        )
        res = await session.execute(stmt)
        return list(res.scalars().all())

    @classmethod
    async def create_or_update_application(
        cls,
        session: AsyncSession,
        user_id: uuid.UUID,
        opp_id: uuid.UUID,
        status: str = "interested",
        applied_at: Optional[date] = None,
        notes: Optional[str] = None
    ) -> ApplicationTracking:
        opp = (await session.execute(select(Opportunity).where(Opportunity.id == opp_id))).scalar_one_or_none()
        if not opp:
            raise AccessAIException(status_code=404, detail="Opportunity not found.")

        stmt = select(ApplicationTracking).where(
            and_(
                ApplicationTracking.user_id == user_id,
                ApplicationTracking.opportunity_id == opp_id
            )
        )
        existing = (await session.execute(stmt)).scalar_one_or_none()

        if existing:
            if status != existing.status:
                allowed = VALID_APPLICATION_TRANSITIONS.get(existing.status, set())
                if status not in allowed:
                    raise AccessAIException(
                        status_code=400,
                        detail=f"Invalid application status transition from '{existing.status}' to '{status}'."
                    )
            existing.status = status
            if applied_at is not None:
                existing.applied_at = applied_at
            if notes is not None:
                existing.notes = notes
            existing.updated_at = datetime.now(timezone.utc)
            await session.commit()
            await session.refresh(existing, ["opportunity"])
            return existing

        app = ApplicationTracking(
            user_id=user_id,
            opportunity_id=opp_id,
            status=status,
            applied_at=applied_at,
            notes=notes
        )
        session.add(app)
        await session.commit()
        await session.refresh(app, ["opportunity"])
        return app

    @classmethod
    async def update_application_by_id(
        cls,
        session: AsyncSession,
        user_id: uuid.UUID,
        app_id: uuid.UUID,
        status: Optional[str] = None,
        applied_at: Optional[date] = None,
        notes: Optional[str] = None
    ) -> ApplicationTracking:
        # Strict user isolation check
        stmt = (
            select(ApplicationTracking)
            .options(selectinload(ApplicationTracking.opportunity))
            .where(
                and_(
                    ApplicationTracking.id == app_id,
                    ApplicationTracking.user_id == user_id
                )
            )
        )
        app = (await session.execute(stmt)).scalar_one_or_none()
        if not app:
            raise AccessAIException(status_code=404, detail="Application record not found.")

        if status is not None and status != app.status:
            allowed = VALID_APPLICATION_TRANSITIONS.get(app.status, set())
            if status not in allowed:
                raise AccessAIException(
                    status_code=400,
                    detail=f"Invalid application status transition from '{app.status}' to '{status}'."
                )
            app.status = status
        if applied_at is not None:
            app.applied_at = applied_at
        if notes is not None:
            app.notes = notes
        app.updated_at = datetime.now(timezone.utc)

        await session.commit()
        return app

    @classmethod
    async def delete_application(
        cls,
        session: AsyncSession,
        user_id: uuid.UUID,
        app_id: uuid.UUID
    ) -> bool:
        stmt = select(ApplicationTracking).where(
            and_(
                ApplicationTracking.id == app_id,
                ApplicationTracking.user_id == user_id
            )
        )
        app = (await session.execute(stmt)).scalar_one_or_none()
        if app:
            await session.delete(app)
            await session.commit()
            return True
        return False
