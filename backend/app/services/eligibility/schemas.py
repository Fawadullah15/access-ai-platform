from enum import Enum
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone
from pydantic import BaseModel, Field


class EligibilityStatus(str, Enum):
    ELIGIBLE = "eligible"
    POTENTIALLY_ELIGIBLE = "potentially_eligible"
    INELIGIBLE = "ineligible"


class RuleEvaluationResult(BaseModel):
    rule_type: str
    is_mandatory: bool = True
    passed: bool
    is_missing_data: bool = False
    reason: str
    missing_field: Optional[str] = None
    verbatim_quote: Optional[str] = None
    evidence: Optional[Dict[str, Any]] = None


class EligibilityReport(BaseModel):
    opportunity_id: str
    user_id: Optional[str] = None
    status: EligibilityStatus
    summary: str
    requirements_checked: int
    requirements_passed: int
    requirements_failed: int
    requirements_missing: int
    missing_information: List[str] = Field(default_factory=list)
    reasons: List[str] = Field(default_factory=list)
    rule_results: List[RuleEvaluationResult] = Field(default_factory=list)
    evaluation_timestamp: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    rules_version: int = 1
