import uuid
from typing import Optional, List, Literal
from datetime import datetime, date
from pydantic import BaseModel, Field, ConfigDict
from app.schemas.opportunity import OpportunitySummary


class SavedOpportunityResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    opportunity_id: uuid.UUID
    saved_at: datetime
    notes: Optional[str] = None
    opportunity: Optional[OpportunitySummary] = None


class SaveOpportunityRequest(BaseModel):
    notes: Optional[str] = None


class ApplicationTrackingResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    opportunity_id: uuid.UUID
    status: str
    applied_at: Optional[date] = None
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    opportunity: Optional[OpportunitySummary] = None


class ApplicationCreateRequest(BaseModel):
    status: Literal[
        "interested", "planning_to_apply", "application_started",
        "preparing", "draft", "submitted", "under_review", "shortlisted",
        "accepted", "rejected", "withdrawn"
    ] = "interested"
    applied_at: Optional[date] = None
    notes: Optional[str] = None


class ApplicationUpdateRequest(BaseModel):
    status: Optional[Literal[
        "interested", "planning_to_apply", "application_started",
        "preparing", "draft", "submitted", "under_review", "shortlisted",
        "accepted", "rejected", "withdrawn"
    ]] = None
    applied_at: Optional[date] = None
    notes: Optional[str] = None
