from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.orm import DeclarativeBase
from app.config import DATABASE_URL

class Base(DeclarativeBase):
    """
    Base Class

    Every database model will inherit
    from this class.

    Example

    class User(Base):
        ...

    class Stock(Base):
        ...
    """

    pass


connect_args = {}

if DATABASE_URL.startswith("sqlite"):
    connect_args = {
        "check_same_thread": False
    }

engine = create_engine(
    DATABASE_URL,
    connect_args=connect_args,
    echo=False
)

SessionLocal = sessionmaker(

    autocommit=False,

    autoflush=False,

    bind=engine

)

def get_db():
    """
    Returns database session.

    Example

    db = Depends(get_db)
    """

    db = SessionLocal()

    try:

        yield db

    finally:

        db.close()

def create_tables():
    """
    Create all tables.

    Called once during
    application startup.
    """

    Base.metadata.create_all(bind=engine)


def drop_tables():
    """
    Drop all tables.

    Only for Development.
    """

    Base.metadata.drop_all(bind=engine)