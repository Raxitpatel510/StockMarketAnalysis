"""
=========================================================
Company Schemas
=========================================================

Author : Raxit Patel
Project : Stock Market Analysis
=========================================================
"""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


# ==========================================================
# Base Schema
# ==========================================================

class CompanyBase(BaseModel):

    company_name: str = Field(..., min_length=2, max_length=150)
    symbol: str = Field(..., min_length=1, max_length=20)
    sector: Optional[str] = None
    industry: Optional[str] = None
    country: Optional[str] = None
    website: Optional[str] = None
    description: Optional[str] = None


# ==========================================================
# Create
# ==========================================================

class CompanyCreate(CompanyBase):
    pass


# ==========================================================
# Update
# ==========================================================

class CompanyUpdate(BaseModel):

    company_name: Optional[str] = None
    sector: Optional[str] = None
    industry: Optional[str] = None
    country: Optional[str] = None
    website: Optional[str] = None
    description: Optional[str] = None
    is_active: Optional[bool] = None


# ==========================================================
# Response
# ==========================================================

class CompanyResponse(CompanyBase):

    id: int
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )