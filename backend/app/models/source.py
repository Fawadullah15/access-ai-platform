import uuid
from datetime import datetime, timezone
from typing import Optional, List
from sqlalchemy import String, Boolean, DateTime, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base
from app.models.user import GUID


class OpportunitySource(Base):
    __tablename__ = "sources"

    id: Mapped[uuid.UUID] = mapped_column(
        GUID,
        primary_key=True,
        default=uuid.uuid4
    )
    organization_name: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
        index=True
    )
    official_website: Mapped[str] = mapped_column(
        String(1024),
        nullable=False
    )
    domain: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
        index=True
    )
    source_type: Mapped[str] = mapped_column(
        String(50),
        default="government",
        nullable=False
    )  # government, university, corporate, ngo, international
    trust_status: Mapped[str] = mapped_column(
        String(50),
        default="verified_official",
        nullable=False
    )  # verified_official, provisional, unverified, rejected
    verification_notes: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True
    )
    last_checked_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False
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

    # Relationships
    opportunities: Mapped[List["Opportunity"]] = relationship(
        "Opportunity",
        back_populates="source",
        cascade="all, delete-orphan"
    )
