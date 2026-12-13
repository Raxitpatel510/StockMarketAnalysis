"""
=========================================================
Portfolio Router
=========================================================

Author : Raxit Patel
Project : Stock Market Analysis
=========================================================
"""

# ==========================================================
# Imports
# ==========================================================

from typing import Optional

from fastapi import (
    APIRouter,
    Depends,
    status
)

from sqlalchemy.orm import Session

from app.database.database import get_db

from app.dependencies import (
    get_current_active_user
)

from app.models.user import User

from app.schemas.portfolio import (
    BuyStockRequest,
    SellStockRequest,
    PortfolioResponse,
    TransactionResponse
)

from app.services.portfolio_service import (
    buy_stock,
    sell_stock,
    get_portfolio,
    get_portfolio_by_id,
    delete_portfolio,
    get_transactions,
    get_transaction_by_id,
)

# ==========================================================
# Router
# ==========================================================

router = APIRouter(
    prefix="/portfolio",
    tags=["Portfolio"]
)

# ==========================================================
# Buy Stock
# ==========================================================

@router.post(
    "/buy",
    response_model=PortfolioResponse,
    status_code=status.HTTP_201_CREATED
)
def buy_stock_route(
    stock_data: BuyStockRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):

    return buy_stock(
        db=db,
        user_id=current_user.id,
        stock_data=stock_data
    )


# ==========================================================
# Sell Stock
# ==========================================================

@router.post(
    "/sell",
    response_model=PortfolioResponse,
    status_code=status.HTTP_200_OK
)
def sell_stock_route(
    stock_data: SellStockRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):

    return sell_stock(
        db=db,
        user_id=current_user.id,
        stock_data=stock_data
    )

# ==========================================================
# Get Portfolio
# ==========================================================

@router.get(
    "/",
    response_model=list[PortfolioResponse]
)
def get_portfolio_route(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):

    return get_portfolio(
        db=db,
        user_id=current_user.id
    )

# ==========================================================
# Get Portfolio By ID
# ==========================================================

@router.get(
    "/{portfolio_id}",
    response_model=PortfolioResponse
)
def get_portfolio_by_id_route(
    portfolio_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):

    return get_portfolio_by_id(
        db=db,
        user_id=current_user.id,
        portfolio_id=portfolio_id
    )

# ==========================================================
# Delete Portfolio
# ==========================================================

@router.delete(
    "/{portfolio_id}"
)
def delete_portfolio_route(
    portfolio_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):

    return delete_portfolio(
        db=db,
        user_id=current_user.id,
        portfolio_id=portfolio_id
    )

# ==========================================================
# Get Transactions
# ==========================================================

@router.get(
    "/transactions",
    response_model=list[TransactionResponse]
)
def get_transactions_route(
    portfolio_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):

    return get_transactions(
        db=db,
        user_id=current_user.id,
        portfolio_id=portfolio_id
    )

# ==========================================================
# Get Transaction By ID
# ==========================================================

@router.get(
    "/transactions/{transaction_id}",
    response_model=TransactionResponse
)
def get_transaction_by_id_route(
    transaction_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):

    return get_transaction_by_id(
        db=db,
        user_id=current_user.id,
        transaction_id=transaction_id
    )