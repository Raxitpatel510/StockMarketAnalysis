"""
=========================================================
Database Seeder Script
=========================================================

Populates database with initial administrative accounts,
extended user profiles, large/mid/small cap stocks,
and historical pricing profiles.

Author : Antigravity
Project : Stock Market Analysis System
=========================================================
"""

import os
import sys
from datetime import datetime

# Add the backend root directory to sys.path to enable app module imports
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database.database import SessionLocal, create_tables
from app.models.user import User
from app.models.company import Company
from app.models.stock import Stock
from app.models.portfolio import Portfolio
from app.models.watchlist import Watchlist
from app.models.transaction import Transaction
from app.models.account import AccountTransaction
from app.models.notification import Notification
from app.authentication.password import hash_password
import yfinance as yf

def seed():
    print("[SYSTEM] Initializing Database Tables...")
    create_tables()

    db = SessionLocal()
    try:
        # 1. Seed Users
        print("[USER] Seeding Users...")
        admin = db.query(User).filter(User.username == 'admin').first()
        if not admin:
            admin = User(
                username='admin',
                email='admin@stockmarket.com',
                phone_number='9876543210',
                balance=100000.0,
                hashed_password=hash_password('admin12345'),
                role='admin',
                is_active=True
            )
            db.add(admin)
            print("  Created Admin: admin@stockmarket.com / admin12345 (9876543210)")

        user = db.query(User).filter(User.username == 'user').first()
        if not user:
            user = User(
                username='user',
                email='user@stockmarket.com',
                phone_number='9876543211',
                balance=100000.0,
                hashed_password=hash_password('user12345'),
                role='user',
                is_active=True
            )
            db.add(user)
            print("  Created Regular User: user@stockmarket.com / user12345 (9876543211)")

        # 2. Seed Companies and Stock History (Categorized by Large, Mid, Small Cap)
        print("[COMPANY] Seeding Companies and Stock History...")
        companies_data = [
            # Large Cap Companies
            {
                "symbol": "RELIANCE",
                "name": "Reliance Industries Ltd.",
                "sector": "Energy",
                "industry": "Oil & Gas",
                "website": "https://www.reliance.com",
                "description": "Reliance Industries Limited is an Indian multinational conglomerate company, headquartered in Mumbai. It includes businesses across energy, petrochemicals, natural gas, retail, telecommunications, mass media, and textiles.",
                "market_cap": 20000000000000,
                "market_cap_category": "Large Cap"
            },
            {
                "symbol": "TCS",
                "name": "Tata Consultancy Services Ltd.",
                "sector": "Technology",
                "industry": "IT Services",
                "website": "https://www.tcs.com",
                "description": "Tata Consultancy Services Limited (TCS) is an Indian multinational information technology services and consulting company headquartered in Mumbai. It is a part of the Tata Group and operates in 150 locations across 46 countries.",
                "market_cap": 13000000000000,
                "market_cap_category": "Large Cap"
            },
            {
                "symbol": "HDFCBANK",
                "name": "HDFC Bank Ltd.",
                "sector": "Financial Services",
                "industry": "Banking",
                "website": "https://www.hdfcbank.com",
                "description": "HDFC Bank Limited is an Indian banking and financial services company headquartered in Mumbai. It is India's largest private sector bank by assets and the world's tenth largest bank by market capitalization.",
                "market_cap": 11000000000000,
                "market_cap_category": "Large Cap"
            },
            {
                "symbol": "ICICIBANK",
                "name": "ICICI Bank Ltd.",
                "sector": "Financial Services",
                "industry": "Banking",
                "website": "https://www.icicibank.com",
                "description": "ICICI Bank Limited is an Indian multinational banking and financial services company headquartered in Mumbai. It offers a wide range of banking products and financial services.",
                "market_cap": 8000000000000,
                "market_cap_category": "Large Cap"
            },
            # Mid Cap Companies
            {
                "symbol": "WIPRO",
                "name": "Wipro Ltd.",
                "sector": "Technology",
                "industry": "IT Consulting",
                "website": "https://www.wipro.com",
                "description": "Wipro Limited is an Indian multinational corporation that provides information technology, consultant and business process services. It is headquartered in Bangalore.",
                "market_cap": 2800000000000,
                "market_cap_category": "Mid Cap"
            },
            {
                "symbol": "TATASTEEL",
                "name": "Tata Steel Ltd.",
                "sector": "Basic Materials",
                "industry": "Steel Production",
                "website": "https://www.tatasteel.com",
                "description": "Tata Steel Limited is an Indian multinational steel-making company, based in Jamshedpur, Jharkhand and headquartered in Mumbai, Maharashtra. It is a part of the Tata Group.",
                "market_cap": 2100000000000,
                "market_cap_category": "Mid Cap"
            },
            {
                "symbol": "ZOMATO",
                "name": "Zomato Ltd.",
                "sector": "Consumer Services",
                "industry": "Food Delivery & Logistics",
                "website": "https://www.zomato.com",
                "description": "Zomato Limited is an Indian multinational restaurant aggregator and food delivery company. Zomato provides information, menus and user-reviews of restaurants.",
                "market_cap": 1800000000000,
                "market_cap_category": "Mid Cap"
            },
            # Small Cap Companies
            {
                "symbol": "SUZLON",
                "name": "Suzlon Energy Ltd.",
                "sector": "Energy",
                "industry": "Renewable Energy Equipment",
                "website": "https://www.suzlon.com",
                "description": "Suzlon Energy Limited is an Indian multinational wind turbine manufacturer based in Pune. It is one of the leading wind energy developers globally.",
                "market_cap": 700000000000,
                "market_cap_category": "Small Cap"
            },
            {
                "symbol": "YESBANK",
                "name": "Yes Bank Ltd.",
                "sector": "Financial Services",
                "industry": "Banking",
                "website": "https://www.yesbank.in",
                "description": "Yes Bank Limited is an Indian private sector bank headquartered in Mumbai. It offers a wide range of corporate and retail banking services.",
                "market_cap": 600000000000,
                "market_cap_category": "Small Cap"
            },
            {
                "symbol": "UCOBANK",
                "name": "UCO Bank",
                "sector": "Financial Services",
                "industry": "Public Sector Banking",
                "website": "https://www.ucobank.com",
                "description": "UCO Bank, formerly United Commercial Bank, is an Indian public sector bank, established in 1943 in Kolkata.",
                "market_cap": 500000000000,
                "market_cap_category": "Small Cap"
            }
        ]

        for c_data in companies_data:
            company = db.query(Company).filter(Company.symbol == c_data["symbol"]).first()
            if not company:
                company = Company(
                    company_name=c_data["name"],
                    symbol=c_data["symbol"],
                    sector=c_data["sector"],
                    industry=c_data["industry"],
                    country="India",
                    website=c_data["website"],
                    description=c_data["description"],
                    market_cap=c_data["market_cap"],
                    market_cap_category=c_data["market_cap_category"]
                )
                db.add(company)
                db.flush()  # to assign company.id
                print(f"  Created Company: {c_data['symbol']} ({c_data['market_cap_category']})")

            # Fetch Stock history for the company
            stock_count = db.query(Stock).filter(Stock.company_id == company.id).count()
            if stock_count == 0:
                print(f"  Fetching 30 days stock history for {company.symbol}...")
                ticker_symbol = f"{company.symbol}.NS"
                try:
                    ticker = yf.Ticker(ticker_symbol)
                    history = ticker.history(period="1mo")
                    if not history.empty:
                        for date, row in history.iterrows():
                            stock_price = Stock(
                                company_id=company.id,
                                trading_date=date.date(),
                                open_price=round(float(row['Open']), 2),
                                high_price=round(float(row['High']), 2),
                                low_price=round(float(row['Low']), 2),
                                close_price=round(float(row['Close']), 2),
                                volume=int(row['Volume'])
                            )
                            db.add(stock_price)
                        print(f"    Seeded {len(history)} price records for {company.symbol}")
                except Exception as e:
                    print(f"    [WARNING] Failed to fetch history for {company.symbol}: {e}")

        db.commit()
        print("[SUCCESS] Database Seeding Completed Successfully!")
    except Exception as e:
        db.rollback()
        print(f"[ERROR] Error seeding database: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed()
