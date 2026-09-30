"""
=========================================================
Configuration File

Loads all environment variables from .env

Author : Raxit Patel
=========================================================
"""

# ==========================================================
# Import Libraries
# ==========================================================

import os
from dotenv import load_dotenv

# ==========================================================
# Load .env File
# ==========================================================

load_dotenv()

# ==========================================================
# Project Information
# ==========================================================

PROJECT_NAME = os.getenv(
    "PROJECT_NAME",
    "Stock Market Analysis"
)

VERSION = os.getenv(
    "VERSION",
    "1.0.0"
)

DEBUG = os.getenv(
    "DEBUG",
    "True"
).lower() == "true"

# ==========================================================
# Database
# ==========================================================

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "sqlite:///./stockmarket.db"
)

# ==========================================================
# JWT Authentication
# ==========================================================

SECRET_KEY = os.getenv(
    "SECRET_KEY",
    "your-secret-key"
)

ALGORITHM = os.getenv(
    "ALGORITHM",
    "HS256"
)

ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv(
        "ACCESS_TOKEN_EXPIRE_MINUTES",
        60
    )
)