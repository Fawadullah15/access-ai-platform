import uuid
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.profile import Profile
from app.schemas.user import ProfileCreate, ProfileUpdate
from app.core.exceptions import (
    ProfileNotFoundException,
    ProfileAlreadyExistsException
)


class ProfileService:
    @staticmethod
    async def get_profile_by_user_id(session: AsyncSession, user_id: uuid.UUID) -> Optional[Profile]:
        result = await session.execute(select(Profile).where(Profile.user_id == user_id))
        return result.scalar_one_or_none()

    @classmethod
    async def create_profile(
        cls,
        session: AsyncSession,
        user_id: uuid.UUID,
        req: ProfileCreate
    ) -> Profile:
        existing = await cls.get_profile_by_user_id(session, user_id)
        if existing:
            raise ProfileAlreadyExistsException()

        profile_data = req.model_dump()
        new_profile = Profile(
            user_id=user_id,
            **profile_data
        )
        session.add(new_profile)
        await session.flush()
        await session.refresh(new_profile)
        return new_profile

    @classmethod
    async def update_profile(
        cls,
        session: AsyncSession,
        user_id: uuid.UUID,
        req: ProfileUpdate
    ) -> Profile:
        profile = await cls.get_profile_by_user_id(session, user_id)
        if not profile:
            raise ProfileNotFoundException()

        update_data = req.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(profile, key, value)

        await session.flush()
        await session.refresh(profile)
        return profile
