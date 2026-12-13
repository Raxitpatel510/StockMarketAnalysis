"""
=========================================================
Account Transaction Model
=========================================================

Author : Antigravity
Project : Stock Market Analysis
=========================================================
"""

from datetime import datetime
from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    DateTime,
    ForeignKey
)
from sqlalchemy.orm import relationship
from app.database.database import Base

class AccountTransaction(Base):
    """
    Unified Account Statement Ledgers
    """

    __tablename__ = "account_transactions"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    type = Column(
        String(20),  # "DEPOSIT", "WITHDRAWAL", "BUY", "SELL"
        nullable=False
    )

    amount = Column(
        Float,
        nullable=False
    )

    description = Column(
        String(255),
        nullable=True
    )

    transaction_date = Column(
        DateTime,
        default=datetime.utcnow
    )

    # Relationships
    user = relationship(
        "User",
        back_populates="account_transactions"
    )

    def __repr__(self):
        return f"<AccountTransaction(id={self.id}, user_id={self.user_id}, type='{self.type}', amount={self.amount})>"
