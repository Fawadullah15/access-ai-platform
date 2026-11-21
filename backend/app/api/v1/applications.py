import uuid
from typing import Annotated, List
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.models.user import User
from app.api.deps import get_current_user
from app.services.user_opportunity_service import UserOpportunityService
from app.schemas.user_opportunity import (
    ApplicationTrackingResponse, ApplicationCreateRequest, ApplicationUpdateRequest
)

router = APIRouter(prefix="/users/me/applications", tags=["Application Tracker"])


@router.get(
    "",
    response_model=List[ApplicationTrackingResponse],
    summary="List current user's tracked applications"
)
async def list_applications(
    current_user: Annotated[User, Depends(get_current_user)],
    session: Annotated[AsyncSession, Depends(get_db)]
):
    apps = await UserOpportunityService.get_applications(session, current_user.id)
    return [ApplicationTrackingResponse.model_validate(a) for a in apps]


@router.post(
    "/{opportunity_id}",
    response_model=ApplicationTrackingResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Track or start application for an opportunity"
)
async def track_application(
    opportunity_id: uuid.UUID,
    payload: ApplicationCreateRequest,
    current_user: Annotated[User, Depends(get_current_user)],
    session: Annotated[AsyncSession, Depends(get_db)]
):
    app = await UserOpportunityService.create_or_update_application(
        session=session,
        user_id=current_user.id,
        opp_id=opportunity_id,
        status=payload.status,
        applied_at=payload.applied_at,
        notes=payload.notes
    )
    return ApplicationTrackingResponse.model_validate(app)


@router.put(
    "/{application_id}",
    response_model=ApplicationTrackingResponse,
    summary="Update application status or notes"
)
async def update_application(
    application_id: uuid.UUID,
    payload: ApplicationUpdateRequest,
    current_user: Annotated[User, Depends(get_current_user)],
    session: Annotated[AsyncSession, Depends(get_db)]
):
    app = await UserOpportunityService.update_application_by_id(
        session=session,
        user_id=current_user.id,
        app_id=application_id,
        status=payload.status,
        applied_at=payload.applied_at,
        notes=payload.notes
    )
    return ApplicationTrackingResponse.model_validate(app)


@router.delete(
    "/{application_id}",
    summary="Delete an application tracking record"
)
async def delete_application(
    application_id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    session: Annotated[AsyncSession, Depends(get_db)]
):
    deleted = await UserOpportunityService.delete_application(
        session=session,
        user_id=current_user.id,
        app_id=application_id
    )
    return {"success": deleted, "application_id": str(application_id)}
