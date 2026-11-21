import uuid
from typing import Annotated, List, Optional
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc

from app.db.session import get_db
from app.models.user import User
from app.models.source import OpportunitySource
from app.models.audit_log import AdminAuditLog
from app.api.deps import get_current_admin
from app.schemas.opportunity import SourceResponse, SourceCreateRequest
from app.core.exceptions import AccessAIException

router = APIRouter(prefix="/admin/sources", tags=["Admin Opportunity Sources"])


@router.get(
    "",
    response_model=List[SourceResponse],
    summary="List all registered opportunity sources"
)
async def list_sources(
    current_admin: Annotated[User, Depends(get_current_admin)],
    session: Annotated[AsyncSession, Depends(get_db)]
):
    stmt = select(OpportunitySource).order_by(desc(OpportunitySource.created_at))
    res = await session.execute(stmt)
    sources = res.scalars().all()
    return [SourceResponse.model_validate(s) for s in sources]


@router.post(
    "",
    response_model=SourceResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new official source"
)
async def create_source(
    payload: SourceCreateRequest,
    current_admin: Annotated[User, Depends(get_current_admin)],
    session: Annotated[AsyncSession, Depends(get_db)]
):
    from urllib.parse import urlparse
    domain = payload.domain or urlparse(payload.official_website).netloc or payload.official_website

    # Check domain duplicate
    existing = (
        await session.execute(
            select(OpportunitySource).where(OpportunitySource.domain == domain)
        )
    ).scalar_one_or_none()

    if existing:
        raise AccessAIException(status_code=400, detail=f"Source with domain '{domain}' already exists.")

    source = OpportunitySource(
        organization_name=payload.organization_name.strip(),
        official_website=payload.official_website.strip(),
        domain=domain,
        source_type=payload.source_type,
        trust_status=payload.trust_status,
        verification_notes=payload.verification_notes,
        last_checked_at=datetime.now(timezone.utc),
        is_active=True
    )
    session.add(source)
    await session.flush()

    audit = AdminAuditLog(
        admin_user_id=current_admin.id,
        action="create_source",
        target_type="source",
        target_id=source.id,
        details={"org": source.organization_name, "domain": source.domain}
    )
    session.add(audit)
    await session.commit()
    return SourceResponse.model_validate(source)


@router.put(
    "/{id}",
    response_model=SourceResponse,
    summary="Update source trust status or verification notes"
)
async def update_source(
    id: uuid.UUID,
    current_admin: Annotated[User, Depends(get_current_admin)],
    session: Annotated[AsyncSession, Depends(get_db)],
    trust_status: Optional[str] = Query(None),
    verification_notes: Optional[str] = Query(None),
    is_active: Optional[bool] = Query(None)
):
    source = (
        await session.execute(
            select(OpportunitySource).where(OpportunitySource.id == id)
        )
    ).scalar_one_or_none()

    if not source:
        raise AccessAIException(status_code=404, detail="Source not found.")

    if trust_status is not None:
        source.trust_status = trust_status
    if verification_notes is not None:
        source.verification_notes = verification_notes
    if is_active is not None:
        source.is_active = is_active
    source.last_checked_at = datetime.now(timezone.utc)

    audit = AdminAuditLog(
        admin_user_id=current_admin.id,
        action="update_source",
        target_type="source",
        target_id=source.id,
        details={"trust_status": source.trust_status, "is_active": source.is_active}
    )
    session.add(audit)
    await session.commit()
    return SourceResponse.model_validate(source)
