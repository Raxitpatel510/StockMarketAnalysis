"""
=========================================================
Watchlist Service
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

from app.models.watchlist import Watchlist
from app.models.company import Company

from app.schemas.watchlist import (
    WatchlistCreate
)

# ==========================================================
# Get Company
# ==========================================================

def get_company_or_404(
    db: Session,
    company_id: int
):
    """
    Get company or raise 404.
    """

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

# ==========================================================
# Check Existing Watchlist
# ==========================================================

def is_company_in_watchlist(
    db: Session,
    user_id: int,
    company_id: int
):
    """
    Check whether the company already exists
    in user's watchlist.
    """

    return (
        db.query(Watchlist)
        .filter(
            Watchlist.user_id == user_id,
            Watchlist.company_id == company_id
        )
        .first()
    )

# ==========================================================
# Add To Watchlist
# ==========================================================

def add_to_watchlist(
    db: Session,
    user_id: int,
    watchlist_data: WatchlistCreate
):
    """
    Add company to watchlist.
    """

    try:

        company = get_company_or_404(
            db,
            watchlist_data.company_id
        )

        existing = is_company_in_watchlist(
            db,
            user_id,
            watchlist_data.company_id
        )

        if existing:

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Company already exists in watchlist."
            )

        watchlist = Watchlist(

            user_id=user_id,

            company_id=watchlist_data.company_id
        )

        db.add(watchlist)

        db.commit()

        db.refresh(watchlist)

        return {

            "id": watchlist.id,

            "user_id": watchlist.user_id,

            "company_id": company.id,

            "company_name": company.company_name,

            "symbol": company.symbol,

            "sector": company.sector,

            "industry": company.industry,

            "country": company.country,

            "created_at": watchlist.created_at

        }

    except HTTPException:

        db.rollback()

        raise

    except SQLAlchemyError as error:

        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database Error: {str(error)}"
        )

    except Exception as error:

        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Unexpected Error: {str(error)}"
        )
    
# ==========================================================
# Get Watchlist
# ==========================================================

def get_watchlist(
    db: Session,
    user_id: int
):
    """
    Get all companies from the user's watchlist.
    """

    try:

        watchlists = (
            db.query(Watchlist)
            .join(Company)
            .filter(
                Watchlist.user_id == user_id
            )
            .order_by(
                Watchlist.created_at.desc()
            )
            .all()
        )

        response = []

        for item in watchlists:

            response.append({

                "id": item.id,

                "user_id": item.user_id,

                "company_id": item.company.id,

                "company_name": item.company.company_name,

                "symbol": item.company.symbol,

                "sector": item.company.sector,

                "industry": item.company.industry,

                "country": item.company.country,

                "created_at": item.created_at

            })

        return response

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
# Remove From Watchlist
# ==========================================================

def remove_from_watchlist(
    db: Session,
    user_id: int,
    company_id: int
):
    """
    Remove a company from the user's watchlist.
    """

    try:

        watchlist = (
            db.query(Watchlist)
            .filter(
                Watchlist.user_id == user_id,
                Watchlist.company_id == company_id
            )
            .first()
        )

        if watchlist is None:

            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Company not found in watchlist."
            )

        db.delete(watchlist)

        db.commit()

        return {
            "success": True,
            "message": "Company removed from watchlist successfully."
        }

    except HTTPException:

        db.rollback()
        raise

    except SQLAlchemyError as error:

        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database Error: {str(error)}"
        )

    except Exception as error:

        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Unexpected Error: {str(error)}"
        )
    
# ==========================================================
# Search Watchlist
# ==========================================================

def search_watchlist(
    db: Session,
    user_id: int,
    keyword: str
):
    """
    Search companies in the user's watchlist
    by company name or stock symbol.
    """

    try:

        keyword = keyword.strip()

        if not keyword:

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Search keyword cannot be empty."
            )

        watchlists = (
            db.query(Watchlist)
            .join(Company)
            .filter(
                Watchlist.user_id == user_id,
                (
                    Company.company_name.ilike(f"%{keyword}%")
                ) |
                (
                    Company.symbol.ilike(f"%{keyword}%")
                )
            )
            .order_by(
                Company.company_name.asc()
            )
            .all()
        )

        response = []

        for item in watchlists:

            response.append({

                "company_id": item.company.id,

                "company_name": item.company.company_name,

                "symbol": item.company.symbol,

                "sector": item.company.sector,

                "industry": item.company.industry

            })

        return response

    except HTTPException:
        raise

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