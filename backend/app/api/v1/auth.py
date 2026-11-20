from typing import Annotated
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.models.user import User
from app.schemas.auth import UserRegisterRequest, UserLoginRequest, TokenResponse
from app.schemas.user import UserResponse
from app.services.auth_service import AuthService
from app.api.deps import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user account"
)
async def register(
    req: UserRegisterRequest,
    session: Annotated[AsyncSession, Depends(get_db)]
):
    user = await AuthService.register_user(session, req)
    return user


@router.post(
    "/login",
    response_model=TokenResponse,
    status_code=status.HTTP_200_OK,
    summary="Authenticate and receive a JWT access token"
)
async def login(
    req: UserLoginRequest,
    session: Annotated[AsyncSession, Depends(get_db)]
):
    user = await AuthService.authenticate_user(session, req)
    return AuthService.create_token_for_user(user)


@router.post(
    "/logout",
    status_code=status.HTTP_200_OK,
    summary="Logout user session"
)
async def logout(
    current_user: Annotated[User, Depends(get_current_user)]
):
    # In stateless JWT auth, logout is accomplished client-side by clearing stored tokens.
    # Protected endpoint ensures only valid token holders call this.
    return {"message": "Logged out successfully", "user_id": str(current_user.id)}


@router.get(
    "/me",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK,
    summary="Get current authenticated user info"
)
async def get_me(
    current_user: Annotated[User, Depends(get_current_user)]
):
    return current_user
