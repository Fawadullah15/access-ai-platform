import uuid
from datetime import datetime, timezone
from typing import Optional
from sqlalchemy import DateTime, Text, ForeignKey, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base
from app.models.user import GUID


class SavedOpportunity(Base):
    __tablename__ = "saved_opportunities"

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
    saved_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )
    notes: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True
    )

    __table_args__ = (
        UniqueConstraint("user_id", "opportunity_id", name="uq_user_saved_opportunity"),
    )

    # Relationships
    user: Mapped["User"] = relationship("User")
    opportunity: Mapped["Opportunity"] = relationship(
        "Opportunity",
        back_populates="saved_by"
    )
