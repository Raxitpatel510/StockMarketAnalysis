# =========================================================
# Market Service
# =========================================================
#
# Fetch live and historical stock data from Yahoo Finance.
# Optimized with high-performance in-memory TTL caching to prevent
# high network load, rate limits, and sqlite locking errors.
#
# Author : Raxit Patel
# Project : Stock Market Analysis Backend
# =========================================================

import time
import yfinance as yf
from fastapi import HTTPException, status
from app.schemas.market import LiveStockResponse, HistoricalStockData, HistoricalStockResponse

# In-memory caches to reduce Yahoo Finance rate-limiting and connection latency
_live_cache = {}  # { symbol: (LiveStockResponse, timestamp) }
_info_cache = {}  # { symbol: (info_dict, timestamp) }
CACHE_TTL = 120   # Cache live feeds for 2 minutes to optimize concurrent rendering

def get_live_stock(symbol: str) -> LiveStockResponse:
    """
    Fetch live stock data from Yahoo Finance with built-in TTL caching.
    """
    symbol_upper = symbol.upper().strip()
    now = time.time()

    # Check if cached
    if symbol_upper in _live_cache:
        cached_res, timestamp = _live_cache[symbol_upper]
        if now - timestamp < CACHE_TTL:
            return cached_res

    try:
        ticker_symbol = symbol_upper
        if not ticker_symbol.endswith(".NS") and not "." in ticker_symbol:
            ticker_symbol = f"{ticker_symbol}.NS"
            
        ticker = yf.Ticker(ticker_symbol)
        info = ticker.info

        if not info:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Stock not found."
            )

        res = LiveStockResponse(
            symbol=symbol_upper,
            company_name=info.get("longName") or info.get("shortName") or symbol_upper,
            current_price=info.get("currentPrice") or info.get("regularMarketPrice") or info.get("previousClose") or 0.0,
            open_price=info.get("open") or info.get("regularMarketOpen") or 0.0,
            high_price=info.get("dayHigh") or info.get("regularMarketDayHigh") or 0.0,
            low_price=info.get("dayLow") or info.get("regularMarketDayLow") or 0.0,
            previous_close=info.get("previousClose") or 0.0,
            volume=info.get("volume") or info.get("regularMarketVolume") or 0,
            currency=info.get("currency") or "₹",
            exchange=info.get("exchange") or "N/A",
            market_state=info.get("marketState") or "UNKNOWN"
        )

        # Store in caches
        _live_cache[symbol_upper] = (res, now)
        _info_cache[symbol_upper] = (info, now)
        return res

    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Unable to fetch stock data: {str(error)}"
        )

def get_historical_stock(symbol: str, period: str = "1mo") -> HistoricalStockResponse:
    """
    Fetch historical stock data.
    """
    symbol_upper = symbol.upper().strip()
    try:
        ticker_symbol = symbol_upper
        if not ticker_symbol.endswith(".NS") and not "." in ticker_symbol:
            ticker_symbol = f"{ticker_symbol}.NS"
            
        ticker = yf.Ticker(ticker_symbol)
        history = ticker.history(period=period)

        if history.empty:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No historical data found."
            )

        records = []
        for date, row in history.iterrows():
            records.append(
                HistoricalStockData(
                    date=date,
                    open=row["Open"],
                    high=row["High"],
                    low=row["Low"],
                    close=row["Close"],
                    volume=int(row["Volume"])
                )
            )

        # Retrieve longName from cache to avoid duplicate HTTP requests
        company_name = symbol_upper
        if symbol_upper in _info_cache:
            info, _ = _info_cache[symbol_upper]
            company_name = info.get("longName") or info.get("shortName") or symbol_upper
        else:
            # Fallback to fetching or placeholder to keep performance optimal
            company_name = f"{symbol_upper} Ltd."

        return HistoricalStockResponse(
            symbol=symbol_upper,
            company_name=company_name,
            period=period,
            records=records
        )

    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(error)
        )
