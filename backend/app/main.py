"""
=========================================================
Stock Market Analysis API
=========================================================

Main Application

Author : Raxit Patel
Project : Stock Market Analysis
=========================================================
"""

# ==========================================================
# Imports
# ==========================================================

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database.database import create_tables

# ==========================================================
# Routers
# ==========================================================

from app.routers.auth import router as auth_router
from app.routers.stocks import router as stock_router
from app.routers.portfolio import router as portfolio_router
from app.routers.dashboard import router as dashboard_router
from app.routers.watchlist import router as watchlist_router
from app.routers.market import router as market_router
from app.routers.prediction import router as prediction_router
from app.routers.account import router as account_router
from app.routers.notification import router as notification_router
from app.routers.chatbot import router as chatbot_router

# ==========================================================
# Startup / Shutdown
# ==========================================================

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application Startup and Shutdown Events
    """

    print("=" * 70)
    print("🚀 Starting Stock Market Analysis API")
    print("=" * 70)

    print("📦 Creating Database Tables...")

    create_tables()

    print("✅ Database Tables Ready")
    print("✅ API Started Successfully")
    print("=" * 70)

    yield

    print("=" * 70)
    print("🛑 Server Shutdown Successfully")
    print("=" * 70)


# ==========================================================
# FastAPI Application
# ==========================================================

app = FastAPI(
    title="Stock Market Analysis API",
    description="""
Production Level Stock Market Analysis Backend

Features

• JWT Authentication

• Company Management

• Stock Management

• Portfolio Management

• Dashboard Analytics

• Watchlist

• Live Market Data

• Historical Stock Data
""",
    version="1.0.0",
    lifespan=lifespan,
)

# ==========================================================
# CORS Configuration
# ==========================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==========================================================
# Register Routers
# ==========================================================

app.include_router(auth_router)

app.include_router(stock_router)

app.include_router(portfolio_router)

app.include_router(dashboard_router)

app.include_router(watchlist_router)

app.include_router(market_router)

app.include_router(prediction_router)

app.include_router(account_router)
app.include_router(notification_router)
app.include_router(chatbot_router)

# ==========================================================
# Home Endpoint
# ==========================================================

@app.get("/", tags=["Home"])
def home():
    """
    Home Endpoint
    """

    return {

        "success": True,

        "message": "Welcome to Stock Market Analysis API",

        "version": "1.0.0",

        "developer": "Raxit Patel",

        "modules": [

            "Authentication",

            "Stocks",

            "Portfolio",

            "Dashboard",

            "Watchlist",

            "Market"

        ]
    }


# ==========================================================
# Health Check
# ==========================================================

@app.get("/health", tags=["Health"])
def health():
    """
    Health Check Endpoint
    """

    return {

        "success": True,

        "status": "Healthy",

        "message": "Server is running successfully.",

        "version": "1.0.0"

    }