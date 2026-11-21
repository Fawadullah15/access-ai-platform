from typing import Optional, List, Literal
from decimal import Decimal
from datetime import datetime
import uuid
from pydantic import BaseModel, Field, EmailStr, ConfigDict


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    email: EmailStr
    role: str
    is_active: bool
    created_at: datetime


class ProfileBase(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=255)
    age: Optional[int] = Field(None, ge=10, le=100)
    country: Optional[str] = "Pakistan"
    province: Optional[str] = None
    city: Optional[str] = None
    district: Optional[str] = None
    domicile: Optional[str] = None
    institution: Optional[str] = None
    education_level: Optional[str] = None
    field_of_study: Optional[str] = None
    graduation_year: Optional[int] = Field(None, ge=1970, le=2040)
    cgpa: Optional[Decimal] = Field(None, ge=Decimal("0.00"), le=Decimal("4.00"))
    skills: Optional[List[str]] = Field(default_factory=list)
    interests: Optional[List[str]] = Field(default_factory=list)
    preferred_language: Literal["en", "ur", "ps"] = "en"
    monthly_household_income: Optional[int] = Field(None, ge=0)
    income_bracket: Optional[str] = None


class ProfileCreate(ProfileBase):
    pass


class ProfileUpdate(BaseModel):
    full_name: Optional[str] = Field(None, min_length=2, max_length=255)
    age: Optional[int] = Field(None, ge=10, le=100)
    country: Optional[str] = None
    province: Optional[str] = None
    city: Optional[str] = None
    district: Optional[str] = None
    domicile: Optional[str] = None
    institution: Optional[str] = None
    education_level: Optional[str] = None
    field_of_study: Optional[str] = None
    graduation_year: Optional[int] = Field(None, ge=1970, le=2040)
    cgpa: Optional[Decimal] = Field(None, ge=Decimal("0.00"), le=Decimal("4.00"))
    skills: Optional[List[str]] = None
    interests: Optional[List[str]] = None
    preferred_language: Optional[Literal["en", "ur", "ps"]] = None
    monthly_household_income: Optional[int] = Field(None, ge=0)
    income_bracket: Optional[str] = None


class ProfileResponse(ProfileBase):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    email: Optional[EmailStr] = None
    created_at: datetime
    updated_at: datetime

