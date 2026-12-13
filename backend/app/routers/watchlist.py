"""
=========================================================
Watchlist Router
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
    Query,
    status
)

from sqlalchemy.orm import Session

from app.database.database import get_db

from app.dependencies import get_current_active_user

from app.models.user import User

from app.schemas.watchlist import (
    WatchlistCreate,
    WatchlistResponse,
    WatchlistSearchResponse,
    WatchlistMessage
)

from app.services.watchlist_service import (
    add_to_watchlist,
    get_watchlist,
    remove_from_watchlist,
    search_watchlist
)

# ==========================================================
# Router
# ==========================================================

router = APIRouter(
    prefix="/watchlist",
    tags=["Watchlist"]
)

# ==========================================================
# Add Company
# ==========================================================

@router.post(
    "/add",
    response_model=WatchlistResponse,
    status_code=status.HTTP_201_CREATED
)
def add_company(
    watchlist: WatchlistCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):

    return add_to_watchlist(
        db=db,
        user_id=current_user.id,
        watchlist_data=watchlist
    )

# ==========================================================
# Get Watchlist
# ==========================================================

@router.get(
    "/",
    response_model=list[WatchlistResponse]
)
def user_watchlist(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):

    return get_watchlist(
        db=db,
        user_id=current_user.id
    )

# ==========================================================
# Remove Company
# ==========================================================

@router.delete(
    "/{company_id}",
    response_model=WatchlistMessage
)
def remove_company(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):

    return remove_from_watchlist(
        db=db,
        user_id=current_user.id,
        company_id=company_id
    )

# ==========================================================
# Search Watchlist
# ==========================================================

@router.get(
    "/search",
    response_model=list[WatchlistSearchResponse]
)
def search(
    keyword: str = Query(
        ...,
        min_length=1,
        description="Search by company name or stock symbol"
    ),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):

    return search_watchlist(
        db=db,
        user_id=current_user.id,
        keyword=keyword
    )

