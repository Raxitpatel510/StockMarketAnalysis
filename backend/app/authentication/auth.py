"""
=========================================================
Authentication Service
=========================================================

Business Logic for Authentication

Author : Raxit Patel
Project : Stock Market Analysis
=========================================================
"""

# ==========================================================
# Import Libraries
# ==========================================================

import logging

from sqlalchemy.orm import Session

from fastapi import HTTPException
from fastapi import status

from app.models.user import User

from app.schemas.user import (
    UserRegister,
    UserLogin,
    UserUpdate,
    ChangePassword,
    SettingsUpdate
)

from app.authentication.password import (
    hash_password,
    verify_password
)

from app.authentication.jwt_handler import (
    create_access_token
)

# ==========================================================
# Logger Configuration
# ==========================================================

logger = logging.getLogger(__name__)

# ==========================================================
# Helper Functions
# ==========================================================

def get_user_by_email(
    db: Session,
    email: str
):
    """
    Find user using email.
    """

    return (
        db.query(User)
        .filter(User.email == email)
        .first()
    )


def get_user_by_username(
    db: Session,
    username: str
):
    """
    Find user using username.
    """

    return (
        db.query(User)
        .filter(User.username == username)
        .first()
    )


def get_user_by_phone(
    db: Session,
    phone_number: str
):
    """
    Find user using phone number.
    """

    return (
        db.query(User)
        .filter(User.phone_number == phone_number)
        .first()
    )


def get_user_by_id(
    db: Session,
    user_id: int
):
    """
    Find user using id.
    """

    return (
        db.query(User)
        .filter(User.id == user_id)
        .first()
    )


def save_changes(
    db: Session
):
    """
    Commit Database Changes
    """

    db.commit()


def refresh_object(
    db: Session,
    obj
):
    """
    Refresh SQLAlchemy Object
    """

    db.refresh(obj)


# ==========================================================
# Register User
# ==========================================================

def register_user(
    db: Session,
    user: UserRegister
) -> User:
    """
    Register a new user.
    """

    # Check Username
    existing_username = get_user_by_username(
        db,
        user.username
    )

    if existing_username:
        logger.warning(
            "Registration failed. Username already exists: %s",
            user.username
        )
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already exists."
        )

    # Check Email

    existing_email = get_user_by_email(
        db,
        user.email
    )

    if existing_email:
        logger.warning(
            "Registration failed. Email already exists: %s",
            user.email
        )
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered."
        )

    # Check Phone
    if user.phone_number:
        existing_phone = get_user_by_phone(
            db,
            user.phone_number
        )
        if existing_phone:
            logger.warning(
                "Registration failed. Phone number already exists: %s",
                user.phone_number
            )
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Phone number already registered."
            )

    # Hash Password
    hashed_password = hash_password(
        user.password
    )

    # Create User Object (with default pre-funded balance of 1 Lakh rupees)
    new_user = User(
        username=user.username,
        email=user.email,
        phone_number=user.phone_number,
        balance=100000.0,
        hashed_password=hashed_password,
        role="user",
        is_active=True
    )

    # Save User
    try:
        db.add(new_user)
        save_changes(db)
        refresh_object(
            db,
            new_user
        )
        logger.info(
            "New user registered successfully: %s",
            new_user.email
        )
        return new_user

    except Exception as error:
        db.rollback()
        logger.exception(
            "Database error while registering user."
        )
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to register user."
        ) from error


# ==========================================================
# Login User
# ==========================================================

def login_user(
    db: Session,
    credentials: UserLogin
) -> dict:
    """
    Authenticate user and generate JWT access token.
    """

    # Find User by Email, Username, or Phone
    query = credentials.username_or_email_or_phone
    user = db.query(User).filter(
        (User.email == query) | (User.username == query) | (User.phone_number == query)
    ).first()

    if user is None:
        logger.warning(
            "Login failed. User not found: %s",
            query
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username, email, phone, or password."
        )

    # Check Account Status
    if not user.is_active:
        logger.warning(
            "Inactive account login attempt: %s",
            user.email
        )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account has been deactivated."
        )

    # Verify Password
    password_valid = verify_password(
        credentials.password,
        user.hashed_password
    )

    if not password_valid:
        logger.warning(
            "Wrong password for user: %s",
            user.email
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username, email, phone, or password."
        )

    # Generate JWT Access Token
    token_data = {
        "sub": str(user.id),
        "username": user.username,
        "email": user.email,
        "role": user.role
    }

    access_token = create_access_token(
        data=token_data
    )

    logger.info(
        "User logged in successfully: %s",
        user.email
    )

    # Return Response
    return {
        "success": True,
        "message": "Login successful.",
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "role": user.role,
            "is_active": user.is_active
        }
    }

# ==========================================================
# Get User By ID Service
# ==========================================================

def get_user_by_id_service(
    db: Session,
    user_id: int
) -> User:
    """
    Retrieve a user using their ID.

    Parameters
    ----------
    db : Session
        Database session.

    user_id : int
        User ID.

    Returns
    -------
    User

    Raises
    ------
    HTTPException
        If user does not exist.
    """

    user = get_user_by_id(
        db,
        user_id
    )

    if user is None:

        logger.warning(
            "User not found. ID: %s",
            user_id
        )

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found."
        )

    return user


# ==========================================================
# Update User Profile
# ==========================================================

def update_user(
    db: Session,
    user_id: int,
    updated_data: UserUpdate
) -> User:
    """
    Update user profile.

    Parameters
    ----------
    db : Session

    user_id : int

    updated_data : UserUpdate

    Returns
    -------
    User
    """

    # ------------------------------------------------------
    # Find User
    # ------------------------------------------------------

    user = get_user_by_id(
        db,
        user_id
    )

    if user is None:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found."
        )

    # ------------------------------------------------------
    # Update Username
    # ------------------------------------------------------

    if updated_data.username:

        existing_username = get_user_by_username(
            db,
            updated_data.username
        )

        if (
            existing_username
            and
            existing_username.id != user.id
        ):

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Username already exists."
            )

        user.username = updated_data.username

    # ------------------------------------------------------
    # Update Email
    # ------------------------------------------------------

    if updated_data.email:

        existing_email = get_user_by_email(
            db,
            updated_data.email
        )

        if (
            existing_email
            and
            existing_email.id != user.id
        ):

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered."
            )

        user.email = updated_data.email

    # ------------------------------------------------------
    # Save Changes
    # ------------------------------------------------------

    try:

        save_changes(db)

        refresh_object(
            db,
            user
        )

        logger.info(
            "User profile updated successfully: %s",
            user.email
        )

        return user

    except Exception as error:

        db.rollback()

        logger.exception(
            "Failed to update user profile."
        )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to update profile."
        ) from error
    
# ==========================================================
# Change Password
# ==========================================================

def change_password(
    db: Session,
    user_id: int,
    password_data: ChangePassword
) -> dict:
    """
    Change user password.
    """

    # ------------------------------------------------------
    # Find User
    # ------------------------------------------------------

    user = get_user_by_id(
        db,
        user_id
    )

    if user is None:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found."
        )

    # ------------------------------------------------------
    # Verify Current Password
    # ------------------------------------------------------

    if not verify_password(
        password_data.current_password,
        user.hashed_password
    ):

        logger.warning(
            "Wrong current password for user: %s",
            user.email
        )

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect."
        )

    # ------------------------------------------------------
    # Prevent Same Password
    # ------------------------------------------------------

    if verify_password(
        password_data.new_password,
        user.hashed_password
    ):

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New password cannot be the same as the current password."
        )

    # ------------------------------------------------------
    # Update Password
    # ------------------------------------------------------

    user.hashed_password = hash_password(
        password_data.new_password
    )

    try:

        save_changes(db)

        refresh_object(
            db,
            user
        )

        logger.info(
            "Password changed successfully for user: %s",
            user.email
        )

        return {
            "success": True,
            "message": "Password changed successfully."
        }

    except Exception as error:

        db.rollback()

        logger.exception(
            "Failed to change password."
        )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to change password."
        ) from error


# ==========================================================
# Delete User
# ==========================================================

def delete_user(
    db: Session,
    user_id: int
) -> dict:
    """
    Delete user account.
    """

    user = get_user_by_id(
        db,
        user_id
    )

    if user is None:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found."
        )

    try:

        db.delete(user)

        save_changes(db)

        logger.info(
            "User deleted successfully: %s",
            user.email
        )

        return {
            "success": True,
            "message": "User deleted successfully."
        }

    except Exception as error:

        db.rollback()

        logger.exception(
            "Unable to delete user."
        )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to delete user."
        ) from error


# ==========================================================
# Activate User
# ==========================================================

def activate_user(
    db: Session,
    user_id: int
) -> User:
    """
    Activate user account.
    """

    user = get_user_by_id(
        db,
        user_id
    )

    if user is None:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found."
        )

    user.is_active = True

    save_changes(db)

    refresh_object(
        db,
        user
    )

    logger.info(
        "User activated: %s",
        user.email
    )

    return user


# ==========================================================
# Deactivate User
# ==========================================================

def deactivate_user(
    db: Session,
    user_id: int
) -> User:
    """
    Deactivate user account.
    """

    user = get_user_by_id(
        db,
        user_id
    )

    if user is None:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found."
        )

    user.is_active = False

    save_changes(db)

    refresh_object(
        db,
        user
    )

    logger.info(
        "User deactivated: %s",
        user.email
    )

    return user

# ==========================================================
# Logout User
# ==========================================================

def logout_user() -> dict:
    """
    Logout user.

    Note:
    -----
    JWT is stateless. Logout is handled by deleting
    the token on the client side.

    Returns
    -------
    dict
    """

    logger.info("User logged out successfully.")

    return {
        "success": True,
        "message": "Logout successful. Please remove the access token from the client."
    }


# ==========================================================
# Check User Exists
# ==========================================================

def user_exists(
    db: Session,
    email: str
) -> bool:
    """
    Check whether a user exists.

    Parameters
    ----------
    db : Session

    email : str

    Returns
    -------
    bool
    """

    return get_user_by_email(
        db,
        email
    ) is not None


# ==========================================================
# Get All Users
# ==========================================================

def get_all_users(
    db: Session
):
    """
    Return all users.

    Parameters
    ----------
    db : Session

    Returns
    -------
    list[User]
    """

    users = db.query(User).all()

    logger.info(
        "Fetched %s users.",
        len(users)
    )

    return users


# ==========================================================
# Count Users
# ==========================================================

def total_users(
    db: Session
) -> int:
    """
    Return total number of users.
    """

    return db.query(User).count()


# ==========================================================
# Get Active Users
# ==========================================================

def get_active_users(
    db: Session
):
    """
    Return all active users.
    """

    return (
        db.query(User)
        .filter(User.is_active == True)
        .all()
    )


# ==========================================================
# Get Inactive Users
# ==========================================================

def get_inactive_users(
    db: Session
):
    """
    Return all inactive users.
    """

    return (
        db.query(User)
        .filter(User.is_active == False)
        .all()
    )


def update_user_settings(
    db: Session,
    user_id: int,
    settings: SettingsUpdate
) -> User:
    """
    Update notification and appearance preference settings for a user.
    """
    user = get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found."
        )

    user.darkMode = settings.darkMode
    user.emailNotifications = settings.emailNotifications
    user.smsNotifications = settings.smsNotifications
    user.twoFactor = settings.twoFactor

    save_changes(db)
    refresh_object(db, user)
    return user