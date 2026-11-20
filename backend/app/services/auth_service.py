import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.user import User
from app.models.profile import Profile
from app.schemas.auth import UserRegisterRequest, UserLoginRequest, TokenResponse
from app.core.security import get_password_hash, verify_password, create_access_token
from app.core.exceptions import (
    DuplicateEmailException,
    InvalidCredentialsException,
    InactiveUserException
)
from app.core.config import settings


class AuthService:
    @staticmethod
    async def get_user_by_email(session: AsyncSession, email: str) -> User | None:
        result = await session.execute(select(User).where(User.email == email.lower().strip()))
        return result.scalar_one_or_none()

    @staticmethod
    async def get_user_by_id(session: AsyncSession, user_id: uuid.UUID) -> User | None:
        result = await session.execute(select(User).where(User.id == user_id))
        return result.scalar_one_or_none()

    @classmethod
    async def register_user(cls, session: AsyncSession, req: UserRegisterRequest) -> User:
        normalized_email = req.email.lower().strip()
        existing = await cls.get_user_by_email(session, normalized_email)
        if existing:
            raise DuplicateEmailException(normalized_email)

        password_hash = get_password_hash(req.password)
        new_user = User(
            email=normalized_email,
            password_hash=password_hash,
            role="user",
            is_active=True
        )
        session.add(new_user)
        await session.flush()

        # If full_name is provided, seed initial profile
        if req.full_name:
            initial_profile = Profile(
                user_id=new_user.id,
                full_name=req.full_name.strip(),
                preferred_language=req.preferred_language
            )
            session.add(initial_profile)
            await session.flush()

        await session.refresh(new_user)
        return new_user

    @classmethod
    async def authenticate_user(cls, session: AsyncSession, req: UserLoginRequest) -> User:
        normalized_email = req.email.lower().strip()
        user = await cls.get_user_by_email(session, normalized_email)
        if not user or not verify_password(req.password, user.password_hash):
            raise InvalidCredentialsException()

        if not user.is_active:
            raise InactiveUserException()

        return user

    @staticmethod
    def create_token_for_user(user: User) -> TokenResponse:
        payload = {
            "sub": str(user.id),
            "email": user.email,
            "role": user.role
        }
        token = create_access_token(data=payload)
        return TokenResponse(
            access_token=token,
            token_type="bearer",
            expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60
        )
