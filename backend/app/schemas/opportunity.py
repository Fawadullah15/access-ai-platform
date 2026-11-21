import uuid
from typing import Optional, List, Dict, Any, Literal
from datetime import datetime, date
from decimal import Decimal
from pydantic import BaseModel, Field, HttpUrl, ConfigDict


class EligibilityRuleSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: Optional[uuid.UUID] = None
    rule_type: str
    rule_value: Dict[str, Any]
    verbatim_quote: Optional[str] = None
    is_mandatory: bool = True


class SourceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    organization_name: str
    official_website: str
    domain: str
    source_type: str
    trust_status: str
    verification_notes: Optional[str] = None
    last_checked_at: Optional[datetime] = None
    is_active: bool
    created_at: datetime


class SourceCreateRequest(BaseModel):
    organization_name: str = Field(..., min_length=2, max_length=255)
    official_website: str = Field(..., max_length=1024)
    domain: Optional[str] = None
    source_type: Literal["government", "university", "corporate", "ngo", "international"] = "government"
    trust_status: Literal["verified_official", "provisional", "unverified"] = "verified_official"
    verification_notes: Optional[str] = None


class OpportunitySummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    title: str
    organization: str
    category: str
    opportunity_type: str
    short_description: str
    province: Optional[str] = None
    district: Optional[str] = None
    funding_amount: Optional[str] = None
    application_deadline: date
    verification_status: str
    is_active: bool
    created_at: datetime


class OpportunityDetail(OpportunitySummary):
    model_config = ConfigDict(from_attributes=True)

    source_id: Optional[uuid.UUID] = None
    full_description: str
    eligible_countries: List[str] = Field(default_factory=list)
    domicile: Optional[str] = None
    education_levels: List[str] = Field(default_factory=list)
    fields_of_study: List[str] = Field(default_factory=list)
    min_cgpa: Optional[Decimal] = None
    max_cgpa: Optional[Decimal] = None
    min_age: Optional[int] = None
    max_age: Optional[int] = None
    max_income: Optional[int] = None
    income_bracket: Optional[str] = None
    required_skills: List[str] = Field(default_factory=list)
    required_documents: List[str] = Field(default_factory=list)
    application_open_date: Optional[date] = None
    official_application_url: str
    official_source_url: str
    source_publication_date: Optional[date] = None
    rejection_reason: Optional[str] = None
    last_verified_at: Optional[datetime] = None
    rules_version: int = 1
    rules: List[EligibilityRuleSchema] = Field(default_factory=list)
    source: Optional[SourceResponse] = None


class PaginatedOpportunities(BaseModel):
    items: List[OpportunitySummary]
    total_items: int
    page: int
    page_size: int
    total_pages: int


class OpportunityCreateRequest(BaseModel):
    title: str = Field(..., min_length=5, max_length=255)
    organization: str = Field(..., min_length=2, max_length=255)
    category: Literal["scholarship", "internship", "job", "training", "fellowship", "competition", "other"]
    opportunity_type: Literal["fully_funded", "partially_funded", "paid", "unpaid", "stipend", "other"] = "fully_funded"
    short_description: str = Field(..., min_length=20, max_length=500)
    full_description: str = Field(..., min_length=50)
    source_id: Optional[uuid.UUID] = None
    province: Optional[str] = None
    district: Optional[str] = None
    domicile: Optional[str] = None
    education_levels: List[str] = Field(default_factory=list)
    fields_of_study: List[str] = Field(default_factory=list)
    min_cgpa: Optional[Decimal] = None
    max_cgpa: Optional[Decimal] = None
    min_age: Optional[int] = None
    max_age: Optional[int] = None
    max_income: Optional[int] = None
    income_bracket: Optional[str] = None
    required_skills: List[str] = Field(default_factory=list)
    required_documents: List[str] = Field(default_factory=list)
    funding_amount: Optional[str] = None
    application_open_date: Optional[date] = None
    application_deadline: date
    official_application_url: str = Field(..., max_length=1024)
    official_source_url: str = Field(..., max_length=1024)
    verification_status: Literal["draft", "pending_review", "verified", "rejected", "expired"] = "pending_review"
    rules: List[EligibilityRuleSchema] = Field(default_factory=list)


class OpportunityUpdateRequest(BaseModel):
    title: Optional[str] = None
    organization: Optional[str] = None
    category: Optional[Literal["scholarship", "internship", "job", "training", "fellowship", "competition", "other"]] = None
    opportunity_type: Optional[Literal["fully_funded", "partially_funded", "paid", "unpaid", "stipend", "other"]] = None
    short_description: Optional[str] = None
    full_description: Optional[str] = None
    province: Optional[str] = None
    district: Optional[str] = None
    domicile: Optional[str] = None
    education_levels: Optional[List[str]] = None
    fields_of_study: Optional[List[str]] = None
    min_cgpa: Optional[Decimal] = None
    max_cgpa: Optional[Decimal] = None
    min_age: Optional[int] = None
    max_age: Optional[int] = None
    max_income: Optional[int] = None
    income_bracket: Optional[str] = None
    required_skills: Optional[List[str]] = None
    required_documents: Optional[List[str]] = None
    funding_amount: Optional[str] = None
    application_open_date: Optional[date] = None
    application_deadline: Optional[date] = None
    official_application_url: Optional[str] = None
    official_source_url: Optional[str] = None
    verification_status: Optional[Literal["draft", "pending_review", "verified", "rejected", "expired"]] = None
    is_active: Optional[bool] = None
    rules: Optional[List[EligibilityRuleSchema]] = None


class OpportunityVerifyAction(BaseModel):
    verification_status: Literal["verified", "rejected", "pending_review"]
    rejection_reason: Optional[str] = None
    evidence_notes: Optional[str] = None
