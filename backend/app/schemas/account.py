"""
=========================================================
Account Statement Schemas
=========================================================

Author : Antigravity
Project : Stock Market Analysis
=========================================================
"""

from datetime import datetime
from pydantic import BaseModel, ConfigDict

class FundTransferRequest(BaseModel):
    amount: float

class AccountTransactionResponse(BaseModel):
    id: int
    user_id: int
    type: str  # "DEPOSIT", "WITHDRAWAL", "BUY", "SELL"
    amount: float
    description: str
    transaction_date: datetime

    model_config = ConfigDict(
        from_attributes=True
    )
