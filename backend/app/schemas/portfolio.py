"""
=========================================================
Portfolio Schemas
=========================================================

Author : Raxit Patel
Project : Stock Market Analysis
=========================================================
"""

# ==========================================================
# Imports
# ==========================================================

from datetime import datetime
from typing import Optional

from pydantic import (
    BaseModel,
    ConfigDict,
    Field
)

# ==========================================================
# Portfolio Base Schema
# ==========================================================

class PortfolioBase(BaseModel):

    company_id: int = Field(..., gt=0)

    quantity: int = Field(..., gt=0)

    average_price: float = Field(..., gt=0)

# ==========================================================
# Buy Stock Schema
# ==========================================================

class BuyStockRequest(BaseModel):

    company_id: int = Field(..., gt=0)

    quantity: int = Field(..., gt=0)

    price: float = Field(..., gt=0)

# ==========================================================
# Sell Stock Schema
# ==========================================================

class SellStockRequest(BaseModel):

    company_id: int = Field(..., gt=0)

    quantity: int = Field(..., gt=0)

    price: float = Field(..., gt=0)

# ==========================================================
# Portfolio Response
# ==========================================================

class PortfolioResponse(BaseModel):

    id: int

    user_id: int

    company_id: int

    quantity: int

    average_price: float

    invested_amount: float

    current_value: float

    profit_loss: float

    created_at: datetime

    updated_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )

# ==========================================================
# Transaction Base
# ==========================================================

class TransactionBase(BaseModel):

    transaction_type: str

    quantity: int

    price: float

# ==========================================================
# Transaction Response
# ==========================================================

class TransactionResponse(BaseModel):

    id: int

    portfolio_id: int

    transaction_type: str

    quantity: int

    price: float

    total_amount: float

    transaction_date: datetime

    created_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )