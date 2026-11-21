import uuid
from datetime import datetime, date, timezone
from typing import Optional, List, Dict, Any
from decimal import Decimal
from sqlalchemy import (
    String, Boolean, DateTime, Date, Numeric, Integer, Text, ForeignKey, JSON
)
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base
from app.models.user import GUID


class Opportunity(Base):
    __tablename__ = "opportunities"

    id: Mapped[uuid.UUID] = mapped_column(
        GUID,
        primary_key=True,
        default=uuid.uuid4
    )
    source_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        GUID,
        ForeignKey("sources.id", ondelete="SET NULL"),
        nullable=True,
        index=True
    )
    title: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
        index=True
    )
    organization: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
        index=True
    )  # Provider / Organization name
    category: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        index=True
    )  # scholarship, internship, job, training, fellowship, competition, other
    opportunity_type: Mapped[str] = mapped_column(
        String(50),
        default="fully_funded",
        nullable=False
    )  # fully_funded, partially_funded, paid, unpaid, stipend, other
    short_description: Mapped[str] = mapped_column(
        String(500),
        nullable=False
    )
    full_description: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )
    eligible_countries: Mapped[List[str]] = mapped_column(
        JSON,
        default=lambda: ["Pakistan"],
        nullable=False
    )
    province: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True,
        index=True
    )  # Punjab, Sindh, Khyber Pakhtunkhwa, Balochistan, Islamabad Capital Territory, Gilgit-Baltistan, AJK, All Pakistan
    district: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True
    )
    domicile: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True
    )
    education_levels: Mapped[List[str]] = mapped_column(
        JSON,
        default=list,
        nullable=False
    )  # Matric, Intermediate, Undergraduate, Graduate, Postgraduate, Vocational
    fields_of_study: Mapped[List[str]] = mapped_column(
        JSON,
        default=list,
        nullable=False
    )  # e.g., ["Computer Science", "Engineering", "Business", "All Fields"]
    min_cgpa: Mapped[Optional[Decimal]] = mapped_column(
        Numeric(3, 2),
        nullable=True
    )
    max_cgpa: Mapped[Optional[Decimal]] = mapped_column(
        Numeric(3, 2),
        nullable=True
    )
    min_age: Mapped[Optional[int]] = mapped_column(
        Integer,
        nullable=True
    )
    max_age: Mapped[Optional[int]] = mapped_column(
        Integer,
        nullable=True
    )
    graduation_year_min: Mapped[Optional[int]] = mapped_column(
        Integer,
        nullable=True
    )
    graduation_year_max: Mapped[Optional[int]] = mapped_column(
        Integer,
        nullable=True
    )
    max_income: Mapped[Optional[int]] = mapped_column(
        Integer,
        nullable=True
    )
    income_bracket: Mapped[Optional[str]] = mapped_column(
        String(50),
        nullable=True
    )  # below_40k, 40k_to_80k, above_80k
    required_skills: Mapped[List[str]] = mapped_column(
        JSON,
        default=list,
        nullable=False
    )
    required_documents: Mapped[List[str]] = mapped_column(
        JSON,
        default=list,
        nullable=False
    )  # e.g. ["Academic transcripts", "Income certificate", "Admission letter"]
    funding_amount: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True
    )
    application_open_date: Mapped[Optional[date]] = mapped_column(
        Date,
        nullable=True
    )
    application_deadline: Mapped[date] = mapped_column(
        Date,
        nullable=False,
        index=True
    )
    official_application_url: Mapped[str] = mapped_column(
        String(1024),
        nullable=False
    )
    official_source_url: Mapped[str] = mapped_column(
        String(1024),
        nullable=False
    )
    source_publication_date: Mapped[Optional[date]] = mapped_column(
        Date,
        nullable=True
    )
    verification_status: Mapped[str] = mapped_column(
        String(50),
        default="verified",
        nullable=False,
        index=True
    )  # draft, pending_review, verified, rejected, expired
    verified_by_user_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        GUID,
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True
    )
    rejection_reason: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True
    )
    last_verified_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True
    )
    rules_version: Mapped[int] = mapped_column(
        Integer,
        default=1,
        nullable=False
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False,
        index=True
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
    source: Mapped[Optional["OpportunitySource"]] = relationship(
        "OpportunitySource",
        back_populates="opportunities"
    )
    verifier: Mapped[Optional["User"]] = relationship(
        "User",
        foreign_keys=[verified_by_user_id]
    )
    rules: Mapped[List["EligibilityRule"]] = relationship(
        "EligibilityRule",
        back_populates="opportunity",
        cascade="all, delete-orphan"
    )
    saved_by: Mapped[List["SavedOpportunity"]] = relationship(
        "SavedOpportunity",
        back_populates="opportunity",
        cascade="all, delete-orphan"
    )
    applications: Mapped[List["ApplicationTracking"]] = relationship(
        "ApplicationTracking",
        back_populates="opportunity",
        cascade="all, delete-orphan"
    )


class EligibilityRule(Base):
    __tablename__ = "eligibility_rules"

    id: Mapped[uuid.UUID] = mapped_column(
        GUID,
        primary_key=True,
        default=uuid.uuid4
    )
    opportunity_id: Mapped[uuid.UUID] = mapped_column(
        GUID,
        ForeignKey("opportunities.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    rule_type: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        index=True
    )  # min_education, allowed_provinces, allowed_countries, min_cgpa, max_cgpa, age_range, max_income, required_skills, field_of_study, domicile, graduation_year
    rule_value: Mapped[Dict[str, Any]] = mapped_column(
        JSON,
        nullable=False
    )
    verbatim_quote: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True
    )  # Official evidence quote
    is_mandatory: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    # Relationships
    opportunity: Mapped["Opportunity"] = relationship(
        "Opportunity",
        back_populates="rules"
    )
