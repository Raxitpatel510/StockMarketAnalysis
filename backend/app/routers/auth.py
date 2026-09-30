"""
=========================================================
Authentication Router
=========================================================

Author : Raxit Patel
Project : Stock Market Analysis
=========================================================
"""

# ==========================================================
# Import Libraries
# ==========================================================

from typing import List

from fastapi import (
    APIRouter,
    Depends,
    status
)
from app.dependencies import (
    get_db,
    get_current_user,
    get_current_active_user,
    get_current_admin,
)
from app.models.user import User

from sqlalchemy.orm import Session

# ==========================================================
# Database
# ==========================================================

from app.database.database import get_db

# ==========================================================
# Schemas
# ==========================================================

from app.schemas.user import (
    UserRegister,
    UserLogin,
    UserResponse,
    UserUpdate,
    ChangePassword,
    SettingsUpdate
)

# ==========================================================
# Authentication Service
# ==========================================================

from app.authentication.auth import (
    register_user,
    login_user,
    get_all_users,
    get_user_by_id_service,
    update_user,
    change_password,
    delete_user,
    activate_user,
    deactivate_user,
    logout_user,
    update_user_settings
)

# ==========================================================
# Router
# ==========================================================

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)

# ==========================================================
# Register User
# ==========================================================

@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register New User"
)
def register(
    user: UserRegister,
    db: Session = Depends(get_db)
):
    """
    Register a new user.
    """

    return register_user(
        db=db,
        user=user
    )

# ==========================================================
# Login User
# ==========================================================

@router.post(
    "/login",
    status_code=status.HTTP_200_OK,
    summary="Login User"
)
def login(
    credentials: UserLogin,
    db: Session = Depends(get_db)
):
    """
    Login existing user.
    """

    return login_user(
        db=db,
        credentials=credentials
    )

# ==========================================================
# Get All Users
# ==========================================================

@router.get(
    "/users",
    response_model=List[UserResponse],
    status_code=status.HTTP_200_OK,
    summary="Get All Users"
)
def get_users(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):

    """
    Return all registered users.
    """

    return get_all_users(db)

# ==========================================================
# Get User By ID
# ==========================================================

@router.get(
    "/users/{user_id}",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK,
    summary="Get User By ID"
)
def get_user(
    user_id: int,
    db: Session = Depends(get_db)
):
    """
    Get a single user using user ID.
    """

    return get_user_by_id_service(
        db=db,
        user_id=user_id
    )

# ==========================================================
# Update User
# ==========================================================

@router.put(
    "/users/{user_id}",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK,
    summary="Update User"
)
def update(
    user_id: int,
    user: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Update user details.
    """

    return update_user(
        db=db,
        user_id=user_id,
        updated_data=user
    )

# ==========================================================
# Change Password
# ==========================================================

@router.put(
    "/change-password/{user_id}",
    status_code=status.HTTP_200_OK,
    summary="Change Password"
)
def change_user_password(
    user_id: int,
    passwords: ChangePassword,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Change user password.
    """

    return change_password(
        db=db,
        user_id=user_id,
        password_data=passwords
    )

# ==========================================================
# Delete User
# ==========================================================

@router.delete(
    "/users/{user_id}",
    status_code=status.HTTP_200_OK,
    summary="Delete User"
)
def delete(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    """
    Delete a user by ID.
    """

    return delete_user(
        db=db,
        user_id=user_id
    )

# ==========================================================
# Activate User
# ==========================================================

@router.put(
    "/users/{user_id}/activate",
    status_code=status.HTTP_200_OK,
    summary="Activate User"
)
def activate(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    """
    Activate a user account.
    """

    return activate_user(
        db=db,
        user_id=user_id
    )

# ==========================================================
# Deactivate User
# ==========================================================

@router.put(
    "/users/{user_id}/deactivate",
    status_code=status.HTTP_200_OK,
    summary="Deactivate User"
)
def deactivate(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    """
    Deactivate a user account.
    """

    return deactivate_user(
        db=db,
        user_id=user_id
    )

# ==========================================================
# Logout
# ==========================================================

@router.post(
    "/logout",
    status_code=status.HTTP_200_OK,
    summary="Logout User"
)
def logout(
    current_user: User = Depends(get_current_active_user)
):
    """
    Logout current user.
    """

    return logout_user()


# ==========================================================
# Get User Settings
# ==========================================================

@router.get(
    "/settings",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK,
    summary="Get User Settings"
)
def get_settings(
    current_user: User = Depends(get_current_active_user)
):
    """
    Get current user settings.
    """
    return current_user


# ==========================================================
# Update User Settings
# ==========================================================

@router.put(
    "/settings",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK,
    summary="Update User Settings"
)
def update_settings(
    settings: SettingsUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Update user notification and display settings.
    """
    return update_user_settings(
        db=db,
        user_id=current_user.id,
        settings=settings
    )

