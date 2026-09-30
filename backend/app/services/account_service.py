"""
=========================================================
Account Statement Services
=========================================================

Author : Antigravity
Project : Stock Market Analysis System
=========================================================
"""

from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.models.user import User
from app.models.account import AccountTransaction
from app.services.notification_service import create_notification

def deposit_funds(db: Session, user_id: int, amount: float) -> User:
    if amount <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Deposit amount must be greater than zero."
        )

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found."
        )

    user.balance += amount

    # Record Statement Transaction
    tx = AccountTransaction(
        user_id=user_id,
        type="DEPOSIT",
        amount=amount,
        description=f"Deposited funds via instant checkout"
    )
    db.add(tx)
    db.commit()

    # Log notification
    create_notification(
        db=db,
        user_id=user_id,
        message=f"Wallet credited! Successfully added ₹{amount:,.2f} to your trading account."
    )

    db.refresh(user)
    return user

def withdraw_funds(db: Session, user_id: int, amount: float) -> User:
    if amount <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Withdrawal amount must be greater than zero."
        )

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found."
        )

    if user.balance < amount:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Insufficient balance. Current balance is ₹{user.balance:.2f}"
        )

    user.balance -= amount

    # Record Statement Transaction
    tx = AccountTransaction(
        user_id=user_id,
        type="WITHDRAWAL",
        amount=amount,
        description=f"Withdrawn funds to linked bank account"
    )
    db.add(tx)
    db.commit()

    # Log notification
    create_notification(
        db=db,
        user_id=user_id,
        message=f"Wallet debited! Successfully withdrawn ₹{amount:,.2f} to linked bank account."
    )

    db.refresh(user)
    return user

def get_statement(db: Session, user_id: int):
    return (
        db.query(AccountTransaction)
        .filter(AccountTransaction.user_id == user_id)
        .order_by(AccountTransaction.transaction_date.desc())
        .all()
    )
