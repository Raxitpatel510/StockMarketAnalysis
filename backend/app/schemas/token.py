"""
=========================================================
Token Schemas
=========================================================

Author : Raxit Patel
Project : Stock Market Analysis
=========================================================
"""

from typing import Optional

from pydantic import BaseModel


# ==========================================================
# JWT Token Response
# ==========================================================

class Token(BaseModel):
    """
    JWT Token Response
    """

    access_token: str

    token_type: str


# ==========================================================
# Token Payload
# ==========================================================

class TokenData(BaseModel):
    """
    Token Payload
    """

    user_id: Optional[int] = None

    username: Optional[str] = None

    email: Optional[str] = None