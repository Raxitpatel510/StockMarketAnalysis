"""
=========================================================
User Schemas
=========================================================

Pydantic schemas for:

1. User Registration
2. User Login
3. User Response
4. User Update

Author : Raxit Patel
Project : Stock Market Analysis
=========================================================
"""

# ==========================================================
# Import Libraries
# ==========================================================

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr, Field, ConfigDict


# ==========================================================
# Base Schema
# ==========================================================

class UserBase(BaseModel):
    """
    Base User Schema
    """

    username: str = Field(
        ...,
        min_length=3,
        max_length=50,
        description="Username"
    )

    email: EmailStr

# ==========================================================
# Register Schema
# ==========================================================

class UserRegister(UserBase):
    """
    User Registration Schema
    """

    phone_number: str = Field(
        ...,
        min_length=10,
        max_length=20,
        description="Phone Number"
    )

    password: str = Field(
        ...,
        min_length=8,
        max_length=100,
        description="User Password"
    )


# ==========================================================
# Login Schema
# ==========================================================

class UserLogin(BaseModel):
    """
    Login Schema
    """

    username_or_email_or_phone: str = Field(
        ...,
        min_length=3,
        max_length=100,
        description="Username, Email, or Phone Number"
    )

    password: str = Field(
        ...,
        min_length=8,
        max_length=100
    )


# ==========================================================
# Update Schema
# ==========================================================

class UserUpdate(BaseModel):

    username: Optional[str] = Field(
        default=None,
        min_length=3,
        max_length=50
    )

    email: Optional[EmailStr] = None
    phone_number: Optional[str] = None


# ==========================================================
# Password Change Schema
# ==========================================================

class ChangePassword(BaseModel):
    """
    Change Password Schema
    """

    current_password: str

    new_password: str = Field(
        ...,
        min_length=8,
        max_length=100
    )


# ==========================================================
# Settings Update Schema
# ==========================================================

class SettingsUpdate(BaseModel):
    darkMode: bool
    emailNotifications: bool
    smsNotifications: bool
    twoFactor: bool


# ==========================================================
# User Response
# ==========================================================

class UserResponse(UserBase):
    """
    User Response Schema
    """

    id: int

    role: str

    is_active: bool

    phone_number: Optional[str] = None

    balance: float = 100000.0

    darkMode: bool = False

    emailNotifications: bool = True

    smsNotifications: bool = False

    twoFactor: bool = False

    created_at: datetime

    updated_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )