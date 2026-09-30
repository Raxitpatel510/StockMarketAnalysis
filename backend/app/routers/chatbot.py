"""
=========================================================
AI Stock Chatbot Router
=========================================================

Exposes endpoints for the interactive AI Stock Chatbot.

Author : Antigravity
Project : Stock Market Analysis System
=========================================================
"""

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from app.dependencies import get_current_active_user
from app.models.user import User
from app.services.chatbot_service import query_chatbot

router = APIRouter(
    prefix="/chatbot",
    tags=["Chatbot"]
)

class ChatbotQueryRequest(BaseModel):
    symbol: str
    message: str

@router.post(
    "/query",
    status_code=status.HTTP_200_OK,
    summary="Query stock-specific AI Chatbot"
)
def ask_chatbot(
    request_data: ChatbotQueryRequest,
    current_user: User = Depends(get_current_active_user)
):
    """
    Query the expert AI stock analyst regarding a company's business model or financials.
    """
    try:
        response_text = query_chatbot(
            symbol=request_data.symbol,
            message=request_data.message
        )
        return {"response": response_text}
    except Exception as error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Chatbot failed to respond: {str(error)}"
        )
