"""
=========================================================
JWT Authentication Module
=========================================================

Purpose
-------
This module is responsible for:

1. Creating JWT Access Tokens
2. Verifying JWT Tokens
3. Decoding JWT Payload
4. Handling Token Expiration

Author : Raxit Patel
Project : Stock Market Analysis
=========================================================
"""

# ==========================================================
# Import Libraries
# ==========================================================

from datetime import datetime, timedelta, timezone
from typing import Optional, Dict, Any

from jose import JWTError, jwt

from app.config import (
    SECRET_KEY,
    ALGORITHM,
    ACCESS_TOKEN_EXPIRE_MINUTES,
)

# ==========================================================
# Create Access Token
# ==========================================================

def create_access_token(
    data: Dict[str, Any],
    expires_delta: Optional[timedelta] = None
) -> str:
    """
    Create a JWT access token.

    Parameters
    ----------
    data : dict
        Data to encode inside token.

    expires_delta : timedelta, optional
        Custom expiration time.

    Returns
    -------
    str
        JWT Access Token
    """

    to_encode = data.copy()

    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(
            minutes=ACCESS_TOKEN_EXPIRE_MINUTES
        )

    to_encode.update(
        {
            "exp": expire
        }
    )

    encoded_jwt = jwt.encode(
        to_encode,
        SECRET_KEY,
        algorithm=ALGORITHM
    )

    return encoded_jwt


# ==========================================================
# Verify Token
# ==========================================================

def verify_token(
    token: str
) -> Dict[str, Any]:
    """
    Verify JWT Token.

    Parameters
    ----------
    token : str

    Returns
    -------
    dict
        Decoded Payload

    Raises
    ------
    JWTError
        If token is invalid.
    """

    payload = jwt.decode(
        token,
        SECRET_KEY,
        algorithms=[ALGORITHM]
    )

    return payload


# ==========================================================
# Decode Token Safely
# ==========================================================

def decode_token(
    token: str
) -> Optional[Dict[str, Any]]:
    """
    Safely decode JWT token.

    Returns
    -------
    dict | None
    """

    try:

        payload = verify_token(token)

        return payload

    except JWTError:

        return None