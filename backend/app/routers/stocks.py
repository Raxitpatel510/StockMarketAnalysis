"""
=========================================================
Stock Router
=========================================================

Author : Raxit Patel
Project : Stock Market Analysis
=========================================================
"""

# ==========================================================
# Imports
# ==========================================================
from app.dependencies import (
    get_current_active_user,
    get_current_admin
)

from app.models.user import User

from typing import List

from fastapi import (
    APIRouter,
    Depends,
    status
)

from sqlalchemy.orm import Session

from app.database.database import get_db

from app.schemas.company import (
    CompanyCreate,
    CompanyUpdate,
    CompanyResponse
)

from app.schemas.stock import (
    StockCreate,
    StockResponse
)

from app.services.stock_service import (
    create_company,
    get_all_companies,
    get_company_by_symbol,
    update_company,
    delete_company,
    add_stock_price,
    get_stock_history,
    get_latest_price,
    search_company
)

# ==========================================================
# Router
# ==========================================================

router = APIRouter(
    prefix="/stocks",
    tags=["Stock Market"]
)

# ==========================================================
# Create Company
# ==========================================================

@router.post(
    "/company",
    response_model=CompanyResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create Company"
)
def create_new_company(
    company: CompanyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    """
    Create a new company.
    """

    return create_company(
        db=db,
        company=company
    )

# ==========================================================
# Get All Companies
# ==========================================================

@router.get(
    "/company",
    response_model=List[CompanyResponse],
    summary="Get All Companies"
)
def get_companies(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Return all companies.
    """

    return get_all_companies(db)

# ==========================================================
# Get Company By Symbol
# ==========================================================

@router.get(
    "/company/{symbol}",
    response_model=CompanyResponse,
    summary="Get Company By Symbol"
)
def get_company(
    symbol: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Return company by stock symbol.
    """

    return get_company_by_symbol(
        db=db,
        symbol=symbol
    )

# ==========================================================
# Update Company
# ==========================================================

@router.put(
    "/company/{company_id}",
    response_model=CompanyResponse,
    status_code=status.HTTP_200_OK,
    summary="Update Company"
)
def update_company_details(
    company_id: int,
    company: CompanyUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    """
    Update company details.
    """

    return update_company(
        db=db,
        company_id=company_id,
        company=company
    )

# ==========================================================
# Delete Company
# ==========================================================

@router.delete(
    "/company/{company_id}",
    status_code=status.HTTP_200_OK,
    summary="Delete Company"
)
def delete_company_details(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    """
    Delete a company.
    """

    return delete_company(
        db=db,
        company_id=company_id
    )

# ==========================================================
# Add Daily Stock Price
# ==========================================================

@router.post(
    "/price",
    response_model=StockResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Add Daily Stock Price"
)
def create_stock_price(
    stock: StockCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    """
    Add daily stock price.
    """

    return add_stock_price(
        db=db,
        stock=stock
    )

# ==========================================================
# Get Stock History
# ==========================================================

@router.get(
    "/history/{company_id}",
    response_model=List[StockResponse],
    status_code=status.HTTP_200_OK,
    summary="Get Stock History"
)
def stock_history(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Return complete stock history of a company.
    """

    return get_stock_history(
        db=db,
        company_id=company_id
    )

# ==========================================================
# Get Latest Stock Price
# ==========================================================

@router.get(
    "/latest/{company_id}",
    response_model=StockResponse,
    status_code=status.HTTP_200_OK,
    summary="Get Latest Stock Price"
)
def latest_stock_price(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Return latest stock price.
    """

    return get_latest_price(
        db=db,
        company_id=company_id
    )

# ==========================================================
# Search Company
# ==========================================================

@router.get(
    "/search",
    response_model=List[CompanyResponse],
    status_code=status.HTTP_200_OK,
    summary="Search Company"
)
def search(
    keyword: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Search company by company name or symbol.
    """

    return search_company(
        db=db,
        keyword=keyword
    )

