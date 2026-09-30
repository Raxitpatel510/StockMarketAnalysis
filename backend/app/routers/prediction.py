"""
=========================================================
Prediction Router
=========================================================

Author : Raxit Patel
=========================================================
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.dependencies import get_current_active_user
from app.models.user import User
from app.services.prediction_service import get_stock_prediction

router = APIRouter(
    prefix="/prediction",
    tags=["Prediction"]
)

@router.get(
    "/{symbol}",
    status_code=status.HTTP_200_OK,
    summary="Get ML Prediction for Stock"
)
def predict_stock(
    symbol: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Retrieve historical and predicted stock data trained recursively via Random Forest.
    """
    try:
        prediction = get_stock_prediction(db, symbol)
        return prediction
    except Exception as error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Prediction failed: {str(error)}"
        )
