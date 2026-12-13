"""
=========================================================
Dashboard Router
=========================================================

Author : Raxit Patel
Project : Stock Market Analysis
=========================================================
"""

# ==========================================================
# Imports
# ==========================================================

from fastapi import (
    APIRouter,
    Depends,
    status
)

from sqlalchemy.orm import Session

from app.database.database import get_db

from app.dependencies import get_current_active_user

from app.models.user import User

from app.schemas.dashboard import (
    DashboardSummary,
    PortfolioAllocation,
    RecentTransaction,
    TopPerformer,
    PortfolioPerformance
)

from app.services.dashboard_service import (
    get_dashboard_summary,
    get_portfolio_allocation,
    get_recent_transactions,
    get_top_gainers,
    get_portfolio_performance
)

# ==========================================================
# Router
# ==========================================================

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)

# ==========================================================
# Dashboard Summary
# ==========================================================

@router.get(
    "/summary",
    response_model=DashboardSummary,
    status_code=status.HTTP_200_OK
)
def dashboard_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):

    return get_dashboard_summary(
        db=db,
        user_id=current_user.id
    )

# ==========================================================
# Portfolio Allocation
# ==========================================================

@router.get(
    "/allocation",
    response_model=list[PortfolioAllocation]
)
def allocation(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):

    return get_portfolio_allocation(
        db=db,
        user_id=current_user.id
    )

# ==========================================================
# Recent Transactions
# ==========================================================

@router.get(
    "/recent-transactions",
    response_model=list[RecentTransaction]
)
def recent_transactions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):

    return get_recent_transactions(
        db=db,
        user_id=current_user.id
    )

# ==========================================================
# Top Gainers
# ==========================================================

@router.get(
    "/top-gainers",
    response_model=list[TopPerformer]
)
def top_gainers(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):

    return get_top_gainers(
        db=db,
        user_id=current_user.id
    )

# ==========================================================
# Portfolio Performance
# ==========================================================

@router.get(
    "/performance",
    response_model=PortfolioPerformance
)
def portfolio_performance(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):

    return get_portfolio_performance(
        db=db,
        user_id=current_user.id
    )

