"""
=========================================================
Stock Schemas
=========================================================

Author : Raxit Patel
Project : Stock Market Analysis
=========================================================
"""

from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field


# ==========================================================
# Base Schema
# ==========================================================

class StockBase(BaseModel):

    company_id: int

    trading_date: date

    open_price: float = Field(..., gt=0)

    high_price: float = Field(..., gt=0)

    low_price: float = Field(..., gt=0)

    close_price: float = Field(..., gt=0)

    volume: int = Field(..., ge=0)


# ==========================================================
# Create
# ==========================================================

class StockCreate(StockBase):
    pass


# ==========================================================
# Update
# ==========================================================

class StockUpdate(BaseModel):

    open_price: float | None = None

    high_price: float | None = None

    low_price: float | None = None

    close_price: float | None = None

    volume: int | None = None


# ==========================================================
# Response
# ==========================================================

class StockResponse(StockBase):

    id: int

    created_at: datetime

    updated_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )