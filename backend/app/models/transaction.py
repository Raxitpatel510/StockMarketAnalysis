"""
=========================================================
Transaction Model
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
    Float,
    String,
    DateTime,
    ForeignKey
)

from sqlalchemy.orm import relationship

from app.database.database import Base

# ==========================================================
# Transaction Model
# ==========================================================

class Transaction(Base):
    """
    Stores every Buy and Sell transaction.
    """

    __tablename__ = "transactions"

    # ======================================================
    # Primary Key
    # ======================================================

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    # ======================================================
    # Foreign Key
    # ======================================================

    portfolio_id = Column(
        Integer,
        ForeignKey("portfolios.id"),
        nullable=False
    )

    # ======================================================
    # Transaction Details
    # ======================================================

    transaction_type = Column(
        String(10),
        nullable=False
    )   # BUY / SELL

    quantity = Column(
        Integer,
        nullable=False
    )

    price = Column(
        Float,
        nullable=False
    )

    total_amount = Column(
        Float,
        nullable=False
    )

    # ======================================================
    # Date & Time
    # ======================================================

    transaction_date = Column(
        DateTime,
        default=datetime.utcnow
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    # ======================================================
    # Relationships
    # ======================================================

    portfolio = relationship(
        "Portfolio",
        back_populates="transactions"
    )

    # ======================================================
    # String Representation
    # ======================================================

    def __repr__(self):

        return (
            f"<Transaction("
            f"id={self.id}, "
            f"type='{self.transaction_type}', "
            f"quantity={self.quantity}, "
            f"price={self.price}"
            f")>"
        )