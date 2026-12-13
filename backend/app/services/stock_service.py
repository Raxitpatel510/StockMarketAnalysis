"""
=========================================================
Stock Service
=========================================================

Business Logic for Company and Stock Management

Author : Raxit Patel
Project : Stock Market Analysis
=========================================================
"""

# ==========================================================
# Imports
# ==========================================================
from app.schemas.stock import StockCreate
import logging

from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from fastapi import HTTPException, status

from app.models.company import Company
from app.models.stock import Stock

from app.schemas.company import (
    CompanyCreate,
    CompanyUpdate
)


# ==========================================================
# Logger
# ==========================================================

logger = logging.getLogger(__name__)

# ==========================================================
# Add Company
# ==========================================================

def create_company(
    db: Session,
    company: CompanyCreate
):
    """
    Create a new company.
    """

    existing_company = (
        db.query(Company)
        .filter(
            Company.symbol == company.symbol
        )
        .first()
    )

    if existing_company:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Company symbol already exists."
        )

    new_company = Company(
        company_name=company.company_name,
        symbol=company.symbol.upper(),
        sector=company.sector,
        industry=company.industry,
        country=company.country,
        website=company.website,
        description=company.description
    )

    try:

        db.add(new_company)

        db.commit()

        db.refresh(new_company)

        logger.info(
            f"Company Created : {new_company.symbol}"
        )

        return new_company

    except SQLAlchemyError as e:

        db.rollback()

        logger.error(str(e))

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to create company."
        )

# ==========================================================
# Get All Companies
# ==========================================================

def get_all_companies(
    db: Session
):
    """
    Return all companies.
    """

    return (
        db.query(Company)
        .order_by(
            Company.company_name
        )
        .all()
    )

# ==========================================================
# Get Company By Symbol
# ==========================================================

def get_company_by_symbol(
    db: Session,
    symbol: str
):
    """
    Find company using stock symbol.
    """

    company = (
        db.query(Company)
        .filter(
            Company.symbol == symbol.upper()
        )
        .first()
    )

    if not company:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Company not found."
        )

    return company

# ==========================================================
# Update Company
# ==========================================================

def update_company(
    db: Session,
    company_id: int,
    company: CompanyUpdate
):
    """
    Update company information.
    """

    existing_company = (
        db.query(Company)
        .filter(Company.id == company_id)
        .first()
    )

    if not existing_company:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Company not found."
        )

    update_data = company.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(existing_company, key, value)

    try:

        db.commit()

        db.refresh(existing_company)

        logger.info(
            f"Company Updated : {existing_company.symbol}"
        )

        return existing_company

    except SQLAlchemyError as e:

        db.rollback()

        logger.error(str(e))

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to update company."
        )
    

# ==========================================================
# Delete Company
# ==========================================================

def delete_company(
    db: Session,
    company_id: int
):
    """
    Delete company.
    """

    company = (
        db.query(Company)
        .filter(Company.id == company_id)
        .first()
    )

    if not company:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Company not found."
        )

    try:

        db.delete(company)

        db.commit()

        logger.info(
            f"Company Deleted : {company.symbol}"
        )

        return {
            "success": True,
            "message": "Company deleted successfully."
        }

    except SQLAlchemyError as e:

        db.rollback()

        logger.error(str(e))

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to delete company."
        )
    
# ==========================================================
# Add Stock Price
# ==========================================================

def add_stock_price(
    db: Session,
    stock: StockCreate
):
    """
    Add daily stock price.
    """

    company = (
        db.query(Company)
        .filter(Company.id == stock.company_id)
        .first()
    )

    if not company:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Company not found."
        )

    existing_record = (
        db.query(Stock)
        .filter(
            Stock.company_id == stock.company_id,
            Stock.trading_date == stock.trading_date
        )
        .first()
    )

    if existing_record:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Stock data already exists for this date."
        )

    new_stock = Stock(
        company_id=stock.company_id,
        trading_date=stock.trading_date,
        open_price=stock.open_price,
        high_price=stock.high_price,
        low_price=stock.low_price,
        close_price=stock.close_price,
        volume=stock.volume
    )

    try:

        db.add(new_stock)

        db.commit()

        db.refresh(new_stock)

        logger.info(
            f"Stock Added : Company={company.symbol}, Date={stock.trading_date}"
        )

        return new_stock

    except SQLAlchemyError as e:

        db.rollback()

        logger.error(str(e))

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to add stock price."
        )

# ==========================================================
# Get Stock History
# ==========================================================

def get_stock_history(
    db: Session,
    company_id: int
):
    """
    Get complete stock history for a company.
    """

    company = (
        db.query(Company)
        .filter(Company.id == company_id)
        .first()
    )

    if not company:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Company not found."
        )

    return (
        db.query(Stock)
        .filter(
            Stock.company_id == company_id
        )
        .order_by(
            Stock.trading_date.desc()
        )
        .all()
    )

# ==========================================================
# Get Latest Stock Price
# ==========================================================

def get_latest_price(
    db: Session,
    company_id: int
):
    """
    Return latest stock price.
    """

    latest_stock = (
        db.query(Stock)
        .filter(
            Stock.company_id == company_id
        )
        .order_by(
            Stock.trading_date.desc()
        )
        .first()
    )

    if not latest_stock:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No stock data found."
        )

    return latest_stock

# ==========================================================
# Search Company
# ==========================================================

def search_company(
    db: Session,
    keyword: str
):
    """
    Search companies by name or symbol.
    """

    companies = (
        db.query(Company)
        .filter(
            (Company.company_name.ilike(f"%{keyword}%")) |
            (Company.symbol.ilike(f"%{keyword}%"))
        )
        .order_by(
            Company.company_name
        )
        .all()
    )

    return companies

