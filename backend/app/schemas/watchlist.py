"""
=========================================================
Watchlist Schemas
=========================================================

Author : Raxit Patel
Project : Stock Market Analysis
=========================================================
"""

# ==========================================================
# Imports
# ==========================================================

from datetime import datetime

from pydantic import (
    BaseModel,
    ConfigDict,
    Field
)

# ==========================================================
# Add Company to Watchlist
# ==========================================================

class WatchlistCreate(BaseModel):
    """
    Request schema for adding a company
    to the watchlist.
    """

    company_id: int = Field(
        ...,
        gt=0,
        description="Company ID"
    )


# ==========================================================
# Watchlist Response
# ==========================================================

class WatchlistResponse(BaseModel):
    """
    Response schema for watchlist.
    """

    id: int

    user_id: int

    company_id: int

    company_name: str

    symbol: str

    sector: str | None = None

    industry: str | None = None

    country: str | None = None

    created_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )


# ==========================================================
# Search Response
# ==========================================================

class WatchlistSearchResponse(BaseModel):
    """
    Response schema for searching watchlist.
    """

    company_id: int

    company_name: str

    symbol: str

    sector: str | None = None

    industry: str | None = None

    model_config = ConfigDict(
        from_attributes=True
    )


# ==========================================================
# Operation Response
# ==========================================================

class WatchlistMessage(BaseModel):
    """
    Generic success message.
    """

    success: bool

    message: str