import uuid
from datetime import datetime, date, timezone
from typing import Optional
from sqlalchemy import String, DateTime, Date, Text, ForeignKey, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base
from app.models.user import GUID


class ApplicationTracking(Base):
    __tablename__ = "applications"

    id: Mapped[uuid.UUID] = mapped_column(
        GUID,
        primary_key=True,
        default=uuid.uuid4
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        GUID,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    opportunity_id: Mapped[uuid.UUID] = mapped_column(
        GUID,
        ForeignKey("opportunities.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    status: Mapped[str] = mapped_column(
        String(50),
        default="interested",
        nullable=False,
        index=True
    )  # interested, planning_to_apply, application_started, submitted, under_review, accepted, rejected, withdrawn
    applied_at: Mapped[Optional[date]] = mapped_column(
        Date,
        nullable=True
    )
    notes: Mapped[Optional[str]] = mapped_column(
        Text,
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

    __table_args__ = (
        UniqueConstraint("user_id", "opportunity_id", name="uq_user_opportunity_application"),
    )

    # Relationships
    user: Mapped["User"] = relationship("User")
    opportunity: Mapped["Opportunity"] = relationship(
        "Opportunity",
        back_populates="applications"
    )
