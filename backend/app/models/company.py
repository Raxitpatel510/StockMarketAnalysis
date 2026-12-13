"""
=========================================================
Company Model
=========================================================

Author : Raxit Patel
Project : Stock Market Analysis
=========================================================
"""

# ==========================================================
# Imports
# ==========================================================

from datetime import datetime

from sqlalchemy import (
    Column,
    Integer,
    BigInteger,
    String,
    Text,
    Boolean,
    DateTime
)

from sqlalchemy.orm import relationship

from app.database.database import Base

# ==========================================================
# Company Model
# ==========================================================

class Company(Base):
    """
    Company Information
    """

    __tablename__ = "companies"

    # ======================================================
    # Primary Key
    # ======================================================

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    # ======================================================
    # Company Information
    # ======================================================

    company_name = Column(
        String(150),
        nullable=False,
        unique=True
    )

    symbol = Column(
        String(20),
        nullable=False,
        unique=True,
        index=True
    )

    sector = Column(
        String(100),
        nullable=True
    )

    industry = Column(
        String(100),
        nullable=True
    )

    country = Column(
        String(100),
        nullable=True
    )

    website = Column(
        String(255),
        nullable=True
    )

    description = Column(
        Text,
        nullable=True
    )

    market_cap = Column(
        BigInteger,
        nullable=True
    )

    market_cap_category = Column(
        String(20),
        default="Large Cap",
        nullable=True
    )

    is_active = Column(
        Boolean,
        default=True
    )

    # ======================================================
    # Timestamps
    # ======================================================

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow
    )

    # ======================================================
    # Relationships
    # ======================================================

    portfolios = relationship(
        "Portfolio",
        back_populates="company",
        cascade="all, delete-orphan"
    )

    stocks = relationship(
        "Stock",
        back_populates="company",
        cascade="all, delete-orphan"
    )

    watchlists = relationship(
        "Watchlist",
        back_populates="company",
        cascade="all, delete-orphan"
    )

    # ======================================================
    # String Representation
    # ======================================================

    def __repr__(self):
        return (
            f"<Company("
            f"id={self.id}, "
            f"symbol='{self.symbol}', "
            f"name='{self.company_name}'"
            f")>"
        )