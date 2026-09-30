"""
=========================================================
Custom Exceptions
=========================================================

Author : Raxit Patel
Project : Stock Market Analysis
=========================================================
"""


class StockMarketException(Exception):
    """
    Base Exception Class
    """

    def __init__(
        self,
        message: str,
        status_code: int = 400
    ):
        self.message = message
        self.status_code = status_code

        super().__init__(message)


class ResourceNotFoundException(StockMarketException):
    """
    Resource Not Found
    """
    pass


class DuplicateResourceException(StockMarketException):
    """
    Duplicate Resource
    """
    pass


class AuthenticationException(StockMarketException):
    """
    Authentication Failed
    """
    pass


class AuthorizationException(StockMarketException):
    """
    Authorization Failed
    """
    pass


class ValidationException(StockMarketException):
    """
    Validation Failed
    """
    pass


class DatabaseException(StockMarketException):
    """
    Database Error
    """
    pass