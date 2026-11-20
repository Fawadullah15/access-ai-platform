from typing import Annotated
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.models.user import User
from app.schemas.user import ProfileCreate, ProfileUpdate, ProfileResponse
from app.services.profile_service import ProfileService
from app.core.exceptions import ProfileNotFoundException
from app.api.deps import get_current_user

router = APIRouter(prefix="/users", tags=["User Profiles"])


@router.get(
    "/me/profile",
    response_model=ProfileResponse,
    status_code=status.HTTP_200_OK,
    summary="Get current user's profile"
)
async def get_my_profile(
    current_user: Annotated[User, Depends(get_current_user)],
    session: Annotated[AsyncSession, Depends(get_db)]
):
    profile = await ProfileService.get_profile_by_user_id(session, current_user.id)
    if not profile:
        raise ProfileNotFoundException()
    
    # Enrich with authenticated user email
    resp = ProfileResponse.model_validate(profile)
    resp.email = current_user.email
    return resp


@router.post(
    "/me/profile",
    response_model=ProfileResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create profile for current user"
)
async def create_my_profile(
    req: ProfileCreate,
    current_user: Annotated[User, Depends(get_current_user)],
    session: Annotated[AsyncSession, Depends(get_db)]
):
    profile = await ProfileService.create_profile(session, current_user.id, req)
    resp = ProfileResponse.model_validate(profile)
    resp.email = current_user.email
    return resp


@router.put(
    "/me/profile",
    response_model=ProfileResponse,
    status_code=status.HTTP_200_OK,
    summary="Update profile for current user"
)
async def update_my_profile(
    req: ProfileUpdate,
    current_user: Annotated[User, Depends(get_current_user)],
    session: Annotated[AsyncSession, Depends(get_db)]
):
    profile = await ProfileService.update_profile(session, current_user.id, req)
    resp = ProfileResponse.model_validate(profile)
    resp.email = current_user.email
    return resp
