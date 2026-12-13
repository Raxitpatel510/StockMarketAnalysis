"""
=========================================================
Watchlist Model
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
    DateTime,
    ForeignKey,
    UniqueConstraint
)

from sqlalchemy.orm import relationship

from app.database.database import Base

# ==========================================================
# Watchlist Model
# ==========================================================

class Watchlist(Base):
    """
    Stores companies added to a user's watchlist.
    """

    __tablename__ = "watchlists"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    company_id = Column(
        Integer,
        ForeignKey("companies.id"),
        nullable=False,
        index=True
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    user = relationship(
        "User",
        back_populates="watchlists"
    )

    company = relationship(
        "Company",
        back_populates="watchlists"
    )

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "company_id",
            name="uq_user_company_watchlist"
        ),
    )

    def __repr__(self):

        return (
            f"<Watchlist("
            f"user_id={self.user_id}, "
            f"company_id={self.company_id}"
            f")>"
        )