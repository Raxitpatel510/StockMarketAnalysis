"""
=========================================================
Market Router
=========================================================

Author : Raxit Patel
Project : Stock Market Analysis Backend
=========================================================
"""

# ==========================================================
# Imports
# ==========================================================

from fastapi import (
    APIRouter,
    Query,
    status
)

from app.schemas.market import (
    LiveStockResponse,
    HistoricalStockResponse
)

from app.services.market_service import (
    get_live_stock,
    get_historical_stock
)

# ==========================================================
# Router
# ==========================================================

router = APIRouter(
    prefix="/market",
    tags=["Market"]
)
# ==========================================================
# Live Stock Price
# ==========================================================

@router.get(
    "/{symbol}",
    response_model=LiveStockResponse,
    status_code=status.HTTP_200_OK
)
def live_stock(
    symbol: str
):
    """
    Get live stock market data.
    """

    return get_live_stock(symbol)

# ==========================================================
# Historical Stock Data
# ==========================================================

@router.get(
    "/history/{symbol}",
    response_model=HistoricalStockResponse,
    status_code=status.HTTP_200_OK
)
def historical_stock(
    symbol: str,
    period: str = Query(
        default="1mo",
        description="Supported: 1d,5d,1mo,3mo,6mo,1y,2y,5y,max"
    )
):
    """
    Get historical stock data.
    """

    return get_historical_stock(
        symbol=symbol,
        period=period
    )


