"""
=========================================================
Portfolio Service
=========================================================

Author : Raxit Patel
Project : Stock Market Analysis
=========================================================
"""

# ==========================================================
# Imports
# ==========================================================

from datetime import datetime
from sqlalchemy.orm import Session

from sqlalchemy.exc import SQLAlchemyError

from fastapi import (
    HTTPException,
    status
)

from app.models.portfolio import Portfolio
from app.models.transaction import Transaction
from app.models.company import Company
from app.models.stock import Stock
from app.models.user import User
from app.models.account import AccountTransaction
from app.services.notification_service import create_notification

from app.schemas.portfolio import (
    BuyStockRequest,
    SellStockRequest,
    PortfolioResponse
)

# ==========================================================
# Helper Function
# ==========================================================

def get_company_or_404(
    db: Session,
    company_id: int
):

    company = (
        db.query(Company)
        .filter(
            Company.id == company_id
        )
        .first()
    )

    if company is None:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Company not found."
        )

    return company

def get_latest_stock_price(
    db: Session,
    company_id: int
):

    stock = (
        db.query(Stock)
        .filter(
            Stock.company_id == company_id
        )
        .order_by(
            Stock.trading_date.desc()
        )
        .first()
    )

    if stock:

        return stock.close_price

    return 0.0

# ==========================================================
# Buy Stock
# ==========================================================

def buy_stock(
    db: Session,
    user_id: int,
    stock_data: BuyStockRequest
):
    """
    Buy stock and update portfolio.
    """

    try:

        # --------------------------------------------------
        # Check Company
        # --------------------------------------------------

        company = get_company_or_404(
            db=db,
            company_id=stock_data.company_id
        )

        total_cost = (
            stock_data.quantity *
            stock_data.price
        )

        # --------------------------------------------------
        # Check and Update User Balance
        # --------------------------------------------------

        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found."
            )

        if user.balance < total_cost:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Insufficient balance. Required: ₹{total_cost:.2f}, Available: ₹{user.balance:.2f}"
            )

        user.balance -= total_cost

        # --------------------------------------------------
        # Existing Portfolio
        # --------------------------------------------------

        portfolio = (
            db.query(Portfolio)
            .filter(
                Portfolio.user_id == user_id,
                Portfolio.company_id == stock_data.company_id
            )
            .first()
        )

        # --------------------------------------------------
        # Existing Holding
        # --------------------------------------------------

        if portfolio:

            old_quantity = portfolio.quantity

            new_quantity = (
                old_quantity +
                stock_data.quantity
            )

            portfolio.average_price = (
                (
                    portfolio.average_price *
                    old_quantity
                ) +
                total_cost
            ) / new_quantity

            portfolio.quantity = new_quantity

            portfolio.invested_amount += total_cost

        # --------------------------------------------------
        # New Holding
        # --------------------------------------------------

        else:

            portfolio = Portfolio(

                user_id=user_id,

                company_id=stock_data.company_id,

                quantity=stock_data.quantity,

                average_price=stock_data.price,

                invested_amount=total_cost,

                current_value=total_cost,

                profit_loss=0
            )

            db.add(portfolio)

            db.flush()

        # --------------------------------------------------
        # Current Value
        # --------------------------------------------------

        latest_price = get_latest_stock_price(
            db=db,
            company_id=stock_data.company_id
        )

        if latest_price == 0:

            latest_price = stock_data.price

        portfolio.current_value = (
            portfolio.quantity *
            latest_price
        )

        portfolio.profit_loss = (
            portfolio.current_value -
            portfolio.invested_amount
        )

        # --------------------------------------------------
        # Save Transaction & Statement
        # --------------------------------------------------

        transaction = Transaction(

            portfolio_id=portfolio.id,

            transaction_type="BUY",

            quantity=stock_data.quantity,

            price=stock_data.price,

            total_amount=total_cost
        )

        statement_tx = AccountTransaction(
            user_id=user_id,
            type="BUY",
            amount=total_cost,
            description=f"Bought {stock_data.quantity} shares of {company.symbol} @ ₹{stock_data.price:.2f}"
        )

        db.add(transaction)
        db.add(statement_tx)

        db.commit()

        # Log notification
        create_notification(
            db=db,
            user_id=user_id,
            message=f"Success! Bought {stock_data.quantity} shares of {company.symbol} @ ₹{stock_data.price:.2f}."
        )

        db.refresh(portfolio)

        return portfolio

    except HTTPException:

        db.rollback()

        raise

    except SQLAlchemyError as error:

        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database Error : {str(error)}"
        )

    except Exception as error:

        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Unexpected Error : {str(error)}"
        )
    
# ==========================================================
# Sell Stock
# ==========================================================

def sell_stock(
    db: Session,
    user_id: int,
    stock_data: SellStockRequest
):
    """
    Sell stock and update portfolio.
    """

    try:

        # --------------------------------------------------
        # Check Company
        # --------------------------------------------------

        company = get_company_or_404(
            db=db,
            company_id=stock_data.company_id
        )

        # --------------------------------------------------
        # Check Portfolio Holdings
        # --------------------------------------------------

        portfolio = (
            db.query(Portfolio)
            .filter(
                Portfolio.user_id == user_id,
                Portfolio.company_id == stock_data.company_id
            )
            .first()
        )

        if not portfolio or portfolio.quantity < stock_data.quantity:

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Insufficient stock quantity to sell."
            )

        total_gain = (
            stock_data.quantity *
            stock_data.price
        )

        # --------------------------------------------------
        # Update User Balance & Add Statement Transaction
        # --------------------------------------------------

        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found."
            )

        user.balance += total_gain

        statement_tx = AccountTransaction(
            user_id=user_id,
            type="SELL",
            amount=total_gain,
            description=f"Sold {stock_data.quantity} shares of {company.symbol} @ ₹{stock_data.price:.2f}"
        )
        db.add(statement_tx)

        # --------------------------------------------------
        # Update Holdings
        # --------------------------------------------------

        old_quantity = portfolio.quantity
        new_quantity = old_quantity - stock_data.quantity

        if new_quantity == 0:
            
            # Save final Transaction before archiving
            transaction = Transaction(
                portfolio_id=portfolio.id,
                transaction_type="SELL",
                quantity=stock_data.quantity,
                price=stock_data.price,
                total_amount=total_gain
            )
            db.add(transaction)
            db.flush()

            realized_pnl = total_gain - portfolio.invested_amount

            portfolio.quantity = 0
            portfolio.invested_amount = 0.0
            portfolio.current_value = 0.0
            portfolio.profit_loss = realized_pnl
            portfolio.updated_at = datetime.utcnow()

            db.commit()

            # Log notification
            create_notification(
                db=db,
                user_id=user_id,
                message=f"Success! Sold {stock_data.quantity} shares of {company.symbol} @ ₹{stock_data.price:.2f} (Position Closed)."
            )

            db.refresh(portfolio)

            return portfolio

        else:

            portfolio.invested_amount = (
                portfolio.invested_amount *
                (new_quantity / old_quantity)
            )

            portfolio.quantity = new_quantity

            latest_price = get_latest_stock_price(
                db=db,
                company_id=stock_data.company_id
            )

            if latest_price == 0:

                latest_price = stock_data.price

            portfolio.current_value = (
                portfolio.quantity *
                latest_price
            )

            portfolio.profit_loss = (
                portfolio.current_value -
                portfolio.invested_amount
            )

            transaction = Transaction(
                portfolio_id=portfolio.id,
                transaction_type="SELL",
                quantity=stock_data.quantity,
                price=stock_data.price,
                total_amount=total_gain
            )
            
            db.add(transaction)
            db.commit()

            # Log notification
            create_notification(
                db=db,
                user_id=user_id,
                message=f"Success! Sold {stock_data.quantity} shares of {company.symbol} @ ₹{stock_data.price:.2f}."
            )

            db.refresh(portfolio)

            return portfolio

    except HTTPException:

        db.rollback()

        raise

    except SQLAlchemyError as error:

        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database Error : {str(error)}"
        )

    except Exception as error:

        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Unexpected Error : {str(error)}"
        )
    
# ==========================================================
# Get User Portfolio
# ==========================================================

def get_portfolio(
    db: Session,
    user_id: int
):
    """
    Get all portfolio holdings for a user.
    """

    try:

        portfolios = (
            db.query(Portfolio)
            .filter(
                Portfolio.user_id == user_id
            )
            .all()
        )

        if not portfolios:

            return []

        # --------------------------------------------------
        # Update Current Value & Profit/Loss
        # --------------------------------------------------

        for portfolio in portfolios:

            latest_price = get_latest_stock_price(
                db=db,
                company_id=portfolio.company_id
            )

            if latest_price > 0:

                portfolio.current_value = (
                    portfolio.quantity *
                    latest_price
                )

                portfolio.profit_loss = (
                    portfolio.current_value -
                    portfolio.invested_amount
                )

        db.commit()

        for portfolio in portfolios:
            db.refresh(portfolio)

        return portfolios

    except HTTPException:
        raise

    except SQLAlchemyError as error:

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database Error : {str(error)}"
        )

    except Exception as error:

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Unexpected Error : {str(error)}"
        )
    
# ==========================================================
# Get Portfolio By ID
# ==========================================================

def get_portfolio_by_id(
    db: Session,
    user_id: int,
    portfolio_id: int
):
    """
    Get a single portfolio holding by ID.
    """

    try:

        portfolio = (
            db.query(Portfolio)
            .filter(
                Portfolio.id == portfolio_id,
                Portfolio.user_id == user_id
            )
            .first()
        )

        if portfolio is None:

            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Portfolio not found."
            )

        # --------------------------------------------------
        # Update Current Value
        # --------------------------------------------------

        latest_price = get_latest_stock_price(
            db=db,
            company_id=portfolio.company_id
        )

        if latest_price > 0:

            portfolio.current_value = (
                portfolio.quantity *
                latest_price
            )

            portfolio.profit_loss = (
                portfolio.current_value -
                portfolio.invested_amount
            )

            db.commit()

            db.refresh(portfolio)

        return portfolio

    except HTTPException:
        raise

    except SQLAlchemyError as error:

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database Error : {str(error)}"
        )

    except Exception as error:

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Unexpected Error : {str(error)}"
        )
    
# ==========================================================
# Delete Portfolio
# ==========================================================

def delete_portfolio(
    db: Session,
    user_id: int,
    portfolio_id: int
):
    """
    Delete a portfolio by ID.
    """

    try:

        portfolio = (
            db.query(Portfolio)
            .filter(
                Portfolio.id == portfolio_id,
                Portfolio.user_id == user_id
            )
            .first()
        )

        if portfolio is None:

            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Portfolio not found."
            )

        db.delete(portfolio)

        db.commit()

        return {
            "success": True,
            "message": "Portfolio deleted successfully."
        }

    except HTTPException:

        db.rollback()

        raise

    except SQLAlchemyError as error:

        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database Error : {str(error)}"
        )

    except Exception as error:

        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Unexpected Error : {str(error)}"
        )
    
# ==========================================================
# Get Transactions
# ==========================================================

def get_transactions(
    db: Session,
    user_id: int,
    portfolio_id: int | None = None
):
    """
    Get all transactions for a user.
    If portfolio_id is provided, return transactions only
    for that portfolio.
    """

    try:

        query = (
            db.query(Transaction)
            .join(
                Portfolio,
                Transaction.portfolio_id == Portfolio.id
            )
            .filter(
                Portfolio.user_id == user_id
            )
        )

        # --------------------------------------------------
        # Optional Portfolio Filter
        # --------------------------------------------------

        if portfolio_id is not None:

            query = query.filter(
                Portfolio.id == portfolio_id
            )

        # --------------------------------------------------
        # Latest Transactions First
        # --------------------------------------------------

        transactions = (
            query.order_by(
                Transaction.transaction_date.desc()
            )
            .all()
        )

        if not transactions:

            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No transactions found."
            )

        return transactions

    except HTTPException:
        raise

    except SQLAlchemyError as error:

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database Error : {str(error)}"
        )

    except Exception as error:

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Unexpected Error : {str(error)}"
        )
    
# ==========================================================
# Get Transaction By ID
# ==========================================================

def get_transaction_by_id(
    db: Session,
    user_id: int,
    transaction_id: int
):
    """
    Get a single transaction by ID.
    """

    try:

        transaction = (
            db.query(Transaction)
            .join(
                Portfolio,
                Transaction.portfolio_id == Portfolio.id
            )
            .filter(
                Transaction.id == transaction_id,
                Portfolio.user_id == user_id
            )
            .first()
        )

        if transaction is None:

            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Transaction not found."
            )

        return transaction

    except HTTPException:
        raise

    except SQLAlchemyError as error:

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database Error : {str(error)}"
        )

    except Exception as error:

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Unexpected Error : {str(error)}"
        )