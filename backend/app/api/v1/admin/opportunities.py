import uuid
from typing import Annotated, Optional, List
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc

from app.db.session import get_db
from app.models.user import User
from app.models.audit_log import AdminAuditLog
from app.api.deps import get_current_admin
from app.services.opportunity_service import OpportunityService
from app.schemas.opportunity import (
    OpportunitySummary, OpportunityDetail, PaginatedOpportunities,
    OpportunityCreateRequest, OpportunityUpdateRequest, OpportunityVerifyAction
)

router = APIRouter(prefix="/admin/opportunities", tags=["Admin Opportunity Management"])


@router.get(
    "",
    response_model=PaginatedOpportunities,
    summary="List all opportunities (all statuses) for review"
)
async def list_admin_opportunities(
    current_admin: Annotated[User, Depends(get_current_admin)],
    session: Annotated[AsyncSession, Depends(get_db)],
    status: Optional[str] = Query(None, description="Filter by status: draft, pending_review, verified, rejected, expired, all"),
    q: Optional[str] = Query(None, description="Search query"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100)
):
    items, total_items, total_pages = await OpportunityService.search(
        session=session,
        query=q,
        verification_status=status or "all",
        include_expired=True,
        sort_by="newest",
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


@router.post(
    "",
    response_model=OpportunityDetail,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new opportunity"
)
async def create_opportunity(
    payload: OpportunityCreateRequest,
    current_admin: Annotated[User, Depends(get_current_admin)],
    session: Annotated[AsyncSession, Depends(get_db)]
):
    opp = await OpportunityService.create(
        session=session,
        req=payload,
        creator_user_id=current_admin.id
    )
    return OpportunityDetail.model_validate(opp)


@router.put(
    "/{id}",
    response_model=OpportunityDetail,
    summary="Update opportunity fields or rules"
)
async def update_opportunity(
    id: uuid.UUID,
    payload: OpportunityUpdateRequest,
    current_admin: Annotated[User, Depends(get_current_admin)],
    session: Annotated[AsyncSession, Depends(get_db)]
):
    opp = await OpportunityService.update(
        session=session,
        opp_id=id,
        req=payload,
        editor_user_id=current_admin.id
    )
    return OpportunityDetail.model_validate(opp)


@router.post(
    "/{id}/verify",
    response_model=OpportunityDetail,
    summary="Approve or reject opportunity verification"
)
async def verify_or_reject_opportunity(
    id: uuid.UUID,
    payload: OpportunityVerifyAction,
    current_admin: Annotated[User, Depends(get_current_admin)],
    session: Annotated[AsyncSession, Depends(get_db)]
):
    opp = await OpportunityService.verify_or_reject(
        session=session,
        opp_id=id,
        action=payload,
        admin_user_id=current_admin.id
    )
    return OpportunityDetail.model_validate(opp)


@router.get(
    "/audit-logs/recent",
    summary="Get recent administrative audit log entries"
)
async def get_recent_audit_logs(
    current_admin: Annotated[User, Depends(get_current_admin)],
    session: Annotated[AsyncSession, Depends(get_db)],
    limit: int = Query(20, ge=1, le=100)
):
    stmt = (
        select(AdminAuditLog)
        .order_by(desc(AdminAuditLog.created_at))
        .limit(limit)
    )
    res = await session.execute(stmt)
    logs = res.scalars().all()
    return [
        {
            "id": str(l.id),
            "admin_user_id": str(l.admin_user_id),
            "action": l.action,
            "target_type": l.target_type,
            "target_id": str(l.target_id),
            "details": l.details,
            "created_at": l.created_at.isoformat()
        }
        for l in logs
    ]
