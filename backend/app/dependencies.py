"""
=========================================================
Dependencies
=========================================================

JWT Authentication Dependencies

Author : Raxit Patel
Project : Stock Market Analysis
=========================================================
"""

# ==========================================================
# Imports
# ==========================================================

from typing import Generator

from fastapi import (
    Depends,
    HTTPException,
    status
)

from fastapi.security import OAuth2PasswordBearer

from sqlalchemy.orm import Session

from app.database.database import get_db
from app.authentication.jwt_handler import decode_token
from app.models.user import User

# ==========================================================
# OAuth2 Scheme
# ==========================================================

oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="/auth/login"
)

# ==========================================================
# Database Dependency
# ==========================================================

def get_database() -> Generator[Session, None, None]:
    """
    Database dependency.

    Usage:
        db: Session = Depends(get_database)
    """

    yield from get_db()

# ==========================================================
# Get Current User
# ==========================================================

def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_database)
) -> User:
    """
    Get the currently authenticated user.
    """

    try:

        payload = decode_token(token)

    except Exception:

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired access token.",
            headers={"WWW-Authenticate": "Bearer"}
        )

    user_id_str = payload.get("sub")

    if not user_id_str:

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token payload.",
            headers={"WWW-Authenticate": "Bearer"}
        )

    try:
        user_id = int(user_id_str)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid user ID format in token.",
            headers={"WWW-Authenticate": "Bearer"}
        )

    user = (
        db.query(User)
        .filter(User.id == user_id)
        .first()
    )

    if user is None:

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found.",
            headers={"WWW-Authenticate": "Bearer"}
        )

    return user

# ==========================================================
# Active User
# ==========================================================

def get_current_active_user(
    current_user: User = Depends(get_current_user)
) -> User:
    """
    Allow only active users.
    """

    if not current_user.is_active:

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is inactive."
        )

    return current_user

# ==========================================================
# Admin User
# ==========================================================

def get_current_admin(
    current_user: User = Depends(get_current_active_user)
) -> User:
    """
    Allow only admin users.
    """

    if current_user.role.lower() != "admin":

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin privileges are required."
        )

    return current_user