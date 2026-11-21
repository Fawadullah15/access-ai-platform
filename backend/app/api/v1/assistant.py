import uuid
from typing import Annotated, Optional, List, Dict, Any, Literal
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.models.user import User
from app.api.deps import get_optional_current_user
from app.services.assistant_service import AssistantService

router = APIRouter(prefix="/assistant", tags=["AI Assistant"])


class ChatMessageRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=1000)
    language: Literal["en", "ur", "ps"] = "en"
    opportunity_id: Optional[uuid.UUID] = None


class ChatMessageResponse(BaseModel):
    reply: str
    grounded_records: List[Dict[str, Any]] = Field(default_factory=list)
    eligibility_report: Optional[Dict[str, Any]] = None
    provider: str


@router.post(
    "/chat",
    response_model=ChatMessageResponse,
    summary="Send a message to the grounded AI assistant"
)
async def chat_with_assistant(
    payload: ChatMessageRequest,
    session: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[Optional[User], Depends(get_optional_current_user)] = None
):
    user_id = current_user.id if current_user else None
    result = await AssistantService.process_chat(
        session=session,
        user_message=payload.message,
        user_id=user_id,
        language=payload.language,
        current_opportunity_id=payload.opportunity_id
    )
    return ChatMessageResponse(
        reply=result["reply"],
        grounded_records=result.get("grounded_records", []),
        eligibility_report=result.get("eligibility_report"),
        provider=result.get("provider", "mock")
    )
