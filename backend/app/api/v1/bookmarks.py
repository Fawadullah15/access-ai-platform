import uuid
from typing import Annotated, List, Dict
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.models.user import User
from app.api.deps import get_current_user
from app.services.user_opportunity_service import UserOpportunityService
from app.schemas.user_opportunity import (
    SavedOpportunityResponse, SaveOpportunityRequest
)

router = APIRouter(prefix="/users/me/saved", tags=["Saved Opportunities"])


@router.get(
    "",
    response_model=List[SavedOpportunityResponse],
    summary="List current user's saved opportunities"
)
async def list_saved_opportunities(
    current_user: Annotated[User, Depends(get_current_user)],
    session: Annotated[AsyncSession, Depends(get_db)]
):
    saved = await UserOpportunityService.get_saved(session, current_user.id)
    return [SavedOpportunityResponse.model_validate(s) for s in saved]


@router.post(
    "/{opportunity_id}",
    response_model=SavedOpportunityResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Save / bookmark an opportunity"
)
async def save_opportunity(
    opportunity_id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    session: Annotated[AsyncSession, Depends(get_db)],
    payload: SaveOpportunityRequest = SaveOpportunityRequest()
):
    saved = await UserOpportunityService.save_opportunity(
        session=session,
        user_id=current_user.id,
        opp_id=opportunity_id,
        notes=payload.notes
    )
    return SavedOpportunityResponse.model_validate(saved)


@router.delete(
    "/{opportunity_id}",
    status_code=status.HTTP_200_OK,
    summary="Remove a saved opportunity"
)
async def remove_saved_opportunity(
    opportunity_id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    session: Annotated[AsyncSession, Depends(get_db)]
):
    removed = await UserOpportunityService.remove_saved(
        session=session,
        user_id=current_user.id,
        opp_id=opportunity_id
    )
    return {"success": removed, "opportunity_id": str(opportunity_id)}


@router.get(
    "/{opportunity_id}/status",
    summary="Check if an opportunity is saved by current user"
)
async def get_saved_status(
    opportunity_id: uuid.UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    session: Annotated[AsyncSession, Depends(get_db)]
):
    is_saved = await UserOpportunityService.is_saved(
        session=session,
        user_id=current_user.id,
        opp_id=opportunity_id
    )
    return {"saved": is_saved, "opportunity_id": str(opportunity_id)}
