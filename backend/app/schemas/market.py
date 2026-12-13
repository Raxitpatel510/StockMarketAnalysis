"""
=========================================================
Market Schemas
=========================================================

Author : Raxit Patel
Project : Stock Market Analysis Backend

Description:
This file contains all Pydantic schemas related to
Live Market Data and Historical Stock Data.
=========================================================
"""

# ==========================================================
# Imports
# ==========================================================

from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


# ==========================================================
# Live Stock Response
# ==========================================================

class LiveStockResponse(BaseModel):
    """
    Live stock market response.
    """

    symbol: str = Field(
        ...,
        description="Stock Symbol"
    )

    company_name: str = Field(
        ...,
        description="Company Name"
    )

    current_price: float = Field(
        ...,
        description="Current Market Price"
    )

    open_price: float = Field(
        ...,
        description="Today's Opening Price"
    )

    high_price: float = Field(
        ...,
        description="Today's Highest Price"
    )

    low_price: float = Field(
        ...,
        description="Today's Lowest Price"
    )

    previous_close: float = Field(
        ...,
        description="Previous Closing Price"
    )

    volume: int = Field(
        ...,
        description="Today's Trading Volume"
    )

    currency: str = Field(
        ...,
        description="Currency"
    )

    exchange: str = Field(
        ...,
        description="Stock Exchange"
    )

    market_state: str | None = Field(
        default=None,
        description="Market State"
    )

    model_config = ConfigDict(
        from_attributes=True
    )


# ==========================================================
# Historical Stock Data
# ==========================================================

class HistoricalStockData(BaseModel):
    """
    Single historical stock record.
    """

    date: datetime

    open: float

    high: float

    low: float

    close: float

    volume: int

    model_config = ConfigDict(
        from_attributes=True
    )


# ==========================================================
# Historical Response
# ==========================================================

class HistoricalStockResponse(BaseModel):
    """
    Historical stock response.
    """

    symbol: str

    company_name: str

    period: str

    records: list[HistoricalStockData]

    model_config = ConfigDict(
        from_attributes=True
    )


# ==========================================================
# Market Status
# ==========================================================

class MarketStatusResponse(BaseModel):
    """
    Market Status.
    """

    exchange: str

    market_state: str

    timezone: str

    currency: str

    model_config = ConfigDict(
        from_attributes=True
    )


# ==========================================================
# Generic Message
# ==========================================================

class MarketMessage(BaseModel):
    """
    Generic API response.
    """

    success: bool

    message: str