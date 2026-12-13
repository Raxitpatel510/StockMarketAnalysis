"""
=========================================================
Account Statement Router
=========================================================

Author : Antigravity
Project : Stock Market Analysis
=========================================================
"""

from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.dependencies import get_db, get_current_active_user
from app.models.user import User
from app.schemas.user import UserResponse
from app.schemas.account import FundTransferRequest, AccountTransactionResponse
from app.services.account_service import (
    deposit_funds,
    withdraw_funds,
    get_statement
)

router = APIRouter(
    prefix="/account",
    tags=["Account Management"]
)

@router.get(
    "/balance",
    status_code=status.HTTP_200_OK,
    summary="Get Current User Balance"
)
def get_balance(
    current_user: User = Depends(get_current_active_user)
):
    """
    Returns current user's wallet balance.
    """
    return {
        "balance": current_user.balance,
        "username": current_user.username
    }

@router.post(
    "/deposit",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK,
    summary="Deposit Funds to Wallet"
)
def deposit(
    req: FundTransferRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Add funds to the user's trading wallet.
    """
    return deposit_funds(db=db, user_id=current_user.id, amount=req.amount)

@router.post(
    "/withdraw",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK,
    summary="Withdraw Funds from Wallet"
)
def withdraw(
    req: FundTransferRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Withdraw funds from the trading wallet to the bank.
    """
    return withdraw_funds(db=db, user_id=current_user.id, amount=req.amount)

@router.get(
    "/statement",
    response_model=List[AccountTransactionResponse],
    status_code=status.HTTP_200_OK,
    summary="Get Account Statement Ledger"
)
def get_account_statement(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Get a complete statement list of cash transfers and stock trades.
    """
    return get_statement(db=db, user_id=current_user.id)
