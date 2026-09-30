"""
=========================================================
User Model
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
    Boolean,
    Column,
    DateTime,
    Integer,
    String,
    Float
)

from sqlalchemy.orm import relationship

from app.database.database import Base

# ==========================================================
# User Model
# ==========================================================

class User(Base):
    """
    User Table
    """

    __tablename__ = "users"

    # ======================================================
    # Primary Key
    # ======================================================

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    # ======================================================
    # User Information
    # ======================================================

    username = Column(
        String(50),
        unique=True,
        nullable=False,
        index=True
    )

    email = Column(
        String(100),
        unique=True,
        nullable=False,
        index=True
    )

    phone_number = Column(
        String(20),
        unique=True,
        nullable=True,
        index=True
    )

    balance = Column(
        Float,
        default=100000.0
    )

    darkMode = Column(
        Boolean,
        default=False
    )

    emailNotifications = Column(
        Boolean,
        default=True
    )

    smsNotifications = Column(
        Boolean,
        default=False
    )

    twoFactor = Column(
        Boolean,
        default=False
    )

    hashed_password = Column(
        String(255),
        nullable=False
    )

    role = Column(
        String(20),
        default="user"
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
        back_populates="user",
        cascade="all, delete-orphan"
    )
    watchlists = relationship(
        "Watchlist",
        back_populates="user",
        cascade="all, delete-orphan"
    )
    account_transactions = relationship(
        "AccountTransaction",
        back_populates="user",
        cascade="all, delete-orphan"
    )
    notifications = relationship(
        "Notification",
        back_populates="user",
        cascade="all, delete-orphan"
    )
    # ======================================================
    # String Representation
    # ======================================================

    def __repr__(self):

        return (
            f"<User("
            f"id={self.id}, "
            f"username='{self.username}', "
            f"email='{self.email}'"
            f")>"
        )