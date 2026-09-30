from datetime import datetime

from sqlalchemy import (
    Column,
    Integer,
    Float,
    ForeignKey,
    DateTime,
)

from sqlalchemy.orm import relationship

from app.database.database import Base


class Portfolio(Base):
    """
    Portfolio Model

    Stores all stock holdings for each user.
    """

    __tablename__ = "portfolios"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    company_id = Column(
        Integer,
        ForeignKey("companies.id"),
        nullable=False
    )

    quantity = Column(
        Integer,
        nullable=False,
        default=0
    )

    average_price = Column(
        Float,
        nullable=False,
        default=0.0
    )

    invested_amount = Column(
        Float,
        nullable=False,
        default=0.0
    )

    current_value = Column(
        Float,
        nullable=False,
        default=0.0
    )

    profit_loss = Column(
        Float,
        nullable=False,
        default=0.0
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

    # Relationships

    user = relationship(
        "User",
        back_populates="portfolios"
    )

    company = relationship(
        "Company",
        back_populates="portfolios"
    )

    transactions = relationship(
        "Transaction",
        back_populates="portfolio",
        cascade="all, delete-orphan"
    )

    def __repr__(self):
        return (
            f"<Portfolio(id={self.id}, "
            f"user_id={self.user_id}, "
            f"company_id={self.company_id}, "
            f"quantity={self.quantity})>"
        )