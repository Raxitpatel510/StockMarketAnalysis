from passlib.context import CryptContext

"""
CryptContext manages password hashing algorithms.

Current Algorithm:
    bcrypt

Deprecated:
    auto
"""

pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)


def hash_password(password: str) -> str:
    """
    Convert a plain password into a secure hash.

    Parameters
    ----------
    password : str
        User's plain password.

    Returns
    -------
    str
        Hashed password.
    """

    return pwd_context.hash(password)

def verify_password(
    plain_password: str,
    hashed_password: str
) -> bool:
    """
    Verify whether the entered password matches
    the stored hashed password.

    Parameters
    ----------
    plain_password : str
        Password entered by user.

    hashed_password : str
        Password stored in database.

    Returns
    -------
    bool
        True  -> Password Correct

        False -> Password Incorrect
    """

    return pwd_context.verify(
        plain_password,
        hashed_password
    )