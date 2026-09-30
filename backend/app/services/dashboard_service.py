"""
=========================================================
Dashboard Service
=========================================================

Author : Raxit Patel
Project : Stock Market Analysis
=========================================================
"""

# ==========================================================
# Imports
# ==========================================================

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

# ==========================================================
# Dashboard Summary
# ==========================================================

def get_dashboard_summary(
    db: Session,
    user_id: int
):
    """
    Get dashboard summary.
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

            return {
                "total_holdings": 0,
                "total_investment": 0,
                "current_value": 0,
                "total_profit_loss": 0,
                "total_profit_loss_percentage": 0
            }

        total_investment = sum(
            p.invested_amount
            for p in portfolios
        )

        current_value = sum(
            p.current_value
            for p in portfolios
        )

        total_profit_loss = (
            current_value -
            total_investment
        )

        if total_investment > 0:

            percentage = (
                total_profit_loss /
                total_investment
            ) * 100

        else:

            percentage = 0

        return {

            "total_holdings": len(portfolios),

            "total_investment": round(
                total_investment,
                2
            ),

            "current_value": round(
                current_value,
                2
            ),

            "total_profit_loss": round(
                total_profit_loss,
                2
            ),

            "total_profit_loss_percentage": round(
                percentage,
                2
            )
        }

    except SQLAlchemyError as error:

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database Error : {str(error)}"
        )
    
# ==========================================================
# Portfolio Allocation
# ==========================================================

def get_portfolio_allocation(
    db: Session,
    user_id: int
):
    """
    Get portfolio allocation by company.
    """

    try:

        portfolios = (
            db.query(Portfolio)
            .join(
                Company,
                Portfolio.company_id == Company.id
            )
            .filter(
                Portfolio.user_id == user_id
            )
            .all()
        )

        if not portfolios:

            return []

        # --------------------------------------------------
        # Total Current Value
        # --------------------------------------------------

        total_current_value = sum(
            portfolio.current_value
            for portfolio in portfolios
        )

        allocation = []

        # --------------------------------------------------
        # Build Allocation
        # --------------------------------------------------

        for portfolio in portfolios:

            company = (
                db.query(Company)
                .filter(
                    Company.id == portfolio.company_id
                )
                .first()
            )

            if total_current_value > 0:

                allocation_percentage = (
                    portfolio.current_value /
                    total_current_value
                ) * 100

            else:

                allocation_percentage = 0

            allocation.append({

                "company_id": company.id,

                "company_name": company.company_name,

                "symbol": company.symbol,

                "quantity": portfolio.quantity,

                "average_price": round(
                    portfolio.average_price,
                    2
                ),

                "invested_amount": round(
                    portfolio.invested_amount,
                    2
                ),

                "current_value": round(
                    portfolio.current_value,
                    2
                ),

                "profit_loss": round(
                    portfolio.profit_loss,
                    2
                ),

                "allocation_percentage": round(
                    allocation_percentage,
                    2
                )
            })

        return allocation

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
# Recent Transactions
# ==========================================================

def get_recent_transactions(
    db: Session,
    user_id: int,
    limit: int = 10
):
    """
    Get recent transactions for dashboard.
    """

    try:

        transactions = (
            db.query(
                Transaction,
                Company.company_name,
                Company.symbol
            )
            .join(
                Portfolio,
                Transaction.portfolio_id == Portfolio.id
            )
            .join(
                Company,
                Portfolio.company_id == Company.id
            )
            .filter(
                Portfolio.user_id == user_id
            )
            .order_by(
                Transaction.transaction_date.desc()
            )
            .limit(limit)
            .all()
        )

        if not transactions:
            return []

        recent_transactions = []

        for transaction, company_name, symbol in transactions:

            recent_transactions.append({

                "transaction_id": transaction.id,

                "company_name": company_name,

                "symbol": symbol,

                "transaction_type": transaction.transaction_type,

                "quantity": transaction.quantity,

                "price": round(
                    transaction.price,
                    2
                ),

                "total_amount": round(
                    transaction.total_amount,
                    2
                ),

                "transaction_date": transaction.transaction_date

            })

        return recent_transactions

    except SQLAlchemyError as error:

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database Error: {str(error)}"
        )

    except Exception as error:

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Unexpected Error: {str(error)}"
        )

# ==========================================================
# Top Gainers
# ==========================================================

def get_top_gainers(
    db: Session,
    user_id: int,
    limit: int = 5
):
    """
    Get top performing stocks.
    """

    try:

        portfolios = (
            db.query(Portfolio)
            .join(
                Company,
                Portfolio.company_id == Company.id
            )
            .filter(
                Portfolio.user_id == user_id
            )
            .order_by(
                Portfolio.profit_loss.desc()
            )
            .limit(limit)
            .all()
        )

        if not portfolios:
            return []

        top_gainers = []

        for portfolio in portfolios:

            company = (
                db.query(Company)
                .filter(
                    Company.id == portfolio.company_id
                )
                .first()
            )

            if portfolio.invested_amount > 0:

                profit_percentage = (
                    portfolio.profit_loss /
                    portfolio.invested_amount
                ) * 100

            else:

                profit_percentage = 0

            top_gainers.append({

                "company_name": company.company_name,

                "symbol": company.symbol,

                "invested_amount": round(
                    portfolio.invested_amount,
                    2
                ),

                "current_value": round(
                    portfolio.current_value,
                    2
                ),

                "profit_loss": round(
                    portfolio.profit_loss,
                    2
                ),

                "profit_percentage": round(
                    profit_percentage,
                    2
                )
            })

        return top_gainers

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
# Portfolio Performance
# ==========================================================

def get_portfolio_performance(
    db: Session,
    user_id: int
):
    """
    Get overall portfolio performance statistics.
    """

    try:

        portfolios = (
            db.query(Portfolio)
            .filter(
                Portfolio.user_id == user_id
            )
            .all()
        )

        transactions = (
            db.query(Transaction)
            .join(
                Portfolio,
                Transaction.portfolio_id == Portfolio.id
            )
            .filter(
                Portfolio.user_id == user_id
            )
            .all()
        )

        if not portfolios:

            return {

                "total_companies": 0,

                "profitable_companies": 0,

                "loss_companies": 0,

                "neutral_companies": 0,

                "total_transactions": len(transactions)

            }

        profitable = 0
        loss = 0
        neutral = 0

        for portfolio in portfolios:

            if portfolio.profit_loss > 0:

                profitable += 1

            elif portfolio.profit_loss < 0:

                loss += 1

            else:

                neutral += 1

        return {

            "total_companies": len(portfolios),

            "profitable_companies": profitable,

            "loss_companies": loss,

            "neutral_companies": neutral,

            "total_transactions": len(transactions)

        }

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