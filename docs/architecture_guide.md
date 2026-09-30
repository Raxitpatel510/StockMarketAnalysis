# System Architecture Manual

This document details the multi-tier structure of the **Stock Market Analysis System**.

---

## 📂 Project Structure

```
StockMarketAnalysis/
│
├── backend/                  # FastAPI Application
│   ├── app/
│   │   ├── authentication/   # JWT handlers, Passwords
│   │   ├── database/         # SQLite db config & session local
│   │   ├── models/           # SQLAlchemy schemas (Users, Portfolios, Stocks, Notifications)
│   │   ├── routers/          # API endpoint routes (Auth, Stocks, Portfolio, Chatbot, Notifications)
│   │   ├── schemas/          # Pydantic data schemas
│   │   └── services/         # Business logic (Random Forest predictions, order clearing, logs)
│   ├── seed_db.py            # SQLite database initial seeder
│   └── uvicorn_start.py      # Entrypoint script
│
├── frontend/                 # Vite + React Client
│   ├── src/
│   │   ├── components/       # UI Components (Razorpay checkouts, notifications dropdown)
│   │   ├── pages/            # View pages (Market, Portfolio, Prediction, Wallet)
│   │   ├── layouts/          # Theme layouts (Dashboard layouts)
│   │   ├── api/              # Axios global interceptors
│   │   └── routes/           # Public & Protected route guards
│   ├── index.html
│   └── package.json
│
├── ml_pipline/               # Machine Learning Engineering Pipeline
│   ├── data_ingestion.py     # Kaggle or yfinance historical data downloaders
│   ├── data_cleaning.py      # Feature engineering and cleaning null records
│   ├── train.py              # Scikit-learn Random Forest model training & saving
│   ├── predict.py            # Pickled model loading and prediction forecasting
│   └── run_pipeline.py       # Wrapper orchestrator
│
├── data/                     # Data stores
│   └── sample_stocks.csv     # Sample Kaggle stock price dataset
│
└── docs/                     # Documentation manuals
    └── architecture_guide.md # This guide
```

---

## 🧠 ML Pipeline (Random Forest Model)
1. **Ingestion:** Fetches closing prices for training.
2. **Cleaning & Features:** Checks for missing values, imputes prices, and engineers lag features (`Lag_1` through `Lag_5`) along with rolling moving averages (`SMA_5`, `SMA_10`).
3. **Training:** Fits a Random Forest Regressor to forecast tomorrow's target price. Calculates $R^2$ validation fit scores.
4. **Export:** Pickles the trained estimator (`stock_model.pkl`) for real-time predictions.
