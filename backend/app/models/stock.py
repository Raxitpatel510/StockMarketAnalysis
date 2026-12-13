"""
=========================================================
Stock Model
=========================================================

Stores daily stock market data.

Author : Raxit Patel
Project : Stock Market Analysis
=========================================================
"""

from datetime import datetime

from sqlalchemy import (
    Column,
    Integer,
    Float,
    BigInteger,
    Date,
    DateTime,
    ForeignKey,
    UniqueConstraint
)

from sqlalchemy.orm import relationship

from app.database.database import Base


class Stock(Base):
    """
    Stock Daily Price Model
    """

    __tablename__ = "stocks"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    company_id = Column(
        Integer,
        ForeignKey("companies.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    trading_date = Column(
        Date,
        nullable=False,
        index=True
    )

    open_price = Column(
        Float,
        nullable=False
    )

    high_price = Column(
        Float,
        nullable=False
    )

    low_price = Column(
        Float,
        nullable=False
    )

    close_price = Column(
        Float,
        nullable=False
    )

    volume = Column(
        BigInteger,
        nullable=False,
        default=0
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow
    )

    # ------------------------------------------------------
    # Relationship
    # ------------------------------------------------------

    company = relationship(
        "Company",
        back_populates="stocks"
    )

    # ------------------------------------------------------
    # Constraints
    # ------------------------------------------------------

    __table_args__ = (
        UniqueConstraint(
            "company_id",
            "trading_date",
            name="uq_company_trading_date"
        ),
    )

    # ------------------------------------------------------
    # String Representation
    # ------------------------------------------------------

    def __repr__(self):
        return (
            f"<Stock("
            f"id={self.id}, "
            f"company_id={self.company_id}, "
            f"date={self.trading_date}, "
            f"close={self.close_price})>"
        )