import uuid
from datetime import datetime, timezone
from typing import Optional, List
from decimal import Decimal
from sqlalchemy import String, Integer, Numeric, DateTime, ForeignKey, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base
from app.models.user import GUID


class Profile(Base):
    __tablename__ = "profiles"

    id: Mapped[uuid.UUID] = mapped_column(
        GUID,
        primary_key=True,
        default=uuid.uuid4
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        GUID,
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        index=True,
        nullable=False
    )
    full_name: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )
    age: Mapped[Optional[int]] = mapped_column(
        Integer,
        nullable=True
    )
    country: Mapped[str] = mapped_column(
        String(100),
        default="Pakistan",
        nullable=True
    )
    province: Mapped[Optional[str]] = mapped_column(
        String(100),
        index=True,
        nullable=True
    )
    city: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True
    )
    district: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True
    )
    domicile: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True
    )
    institution: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True
    )
    education_level: Mapped[Optional[str]] = mapped_column(
        String(100),
        index=True,
        nullable=True
    )
    field_of_study: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True
    )
    graduation_year: Mapped[Optional[int]] = mapped_column(
        Integer,
        nullable=True
    )
    cgpa: Mapped[Optional[Decimal]] = mapped_column(
        Numeric(3, 2),
        nullable=True
    )
    skills: Mapped[Optional[List[str]]] = mapped_column(
        JSON,
        default=list,
        nullable=True
    )
    interests: Mapped[Optional[List[str]]] = mapped_column(
        JSON,
        default=list,
        nullable=True
    )
    preferred_language: Mapped[str] = mapped_column(
        String(20),
        default="en",
        nullable=False
    )
    monthly_household_income: Mapped[Optional[int]] = mapped_column(
        Integer,
        nullable=True
    )
    income_bracket: Mapped[Optional[str]] = mapped_column(
        String(50),
        nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    # Relationship back to User
    user = relationship(
        "User",
        back_populates="profile"
    )
