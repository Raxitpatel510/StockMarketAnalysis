"""
=========================================================
Dashboard Schemas
=========================================================

Author : Raxit Patel
Project : Stock Market Analysis
=========================================================
"""

# ==========================================================
# Imports
# ==========================================================

from datetime import datetime

from pydantic import (
    BaseModel,
    ConfigDict
)

# ==========================================================
# Dashboard Summary
# ==========================================================

class DashboardSummary(BaseModel):
    """
    Overall portfolio summary.
    """

    total_holdings: int

    total_investment: float

    current_value: float

    total_profit_loss: float

    total_profit_loss_percentage: float

    model_config = ConfigDict(
        from_attributes=True
    )


# ==========================================================
# Portfolio Allocation
# ==========================================================

class PortfolioAllocation(BaseModel):
    """
    Portfolio allocation by company.
    """

    company_id: int

    company_name: str

    symbol: str

    quantity: int

    average_price: float

    invested_amount: float

    current_value: float

    profit_loss: float

    allocation_percentage: float

    model_config = ConfigDict(
        from_attributes=True
    )


# ==========================================================
# Recent Transactions
# ==========================================================

class RecentTransaction(BaseModel):
    """
    Recent Buy/Sell Transactions.
    """

    transaction_id: int

    company_name: str

    symbol: str

    transaction_type: str

    quantity: int

    price: float

    total_amount: float

    transaction_date: datetime

    model_config = ConfigDict(
        from_attributes=True
    )


# ==========================================================
# Top Performer
# ==========================================================

class TopPerformer(BaseModel):
    """
    Top Gainer / Top Loser.
    """

    company_name: str

    symbol: str

    invested_amount: float

    current_value: float

    profit_loss: float

    profit_percentage: float

    model_config = ConfigDict(
        from_attributes=True
    )


# ==========================================================
# Portfolio Performance
# ==========================================================

class PortfolioPerformance(BaseModel):
    """
    Portfolio Performance Statistics.
    """

    total_companies: int

    profitable_companies: int

    loss_companies: int

    total_transactions: int

    model_config = ConfigDict(
        from_attributes=True
    )