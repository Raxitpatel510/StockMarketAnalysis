# System Architecture — Simplified (Data-Analysis Focus)

This guide explains a trimmed, production-ready structure for the project with a Data Analyst (DA) focus: minimal dependencies, clear separation between backend, frontend, and ML pipeline, and the core product goals:

- Primary user flows: create user account (JWT auth), view stock list, interact with AI chatbot, visualize data on dashboard.
- Keep tooling minimal so the project is easy to run locally and deploy.

---

## Project layout (recommended)

```
StockMarketAnalysis/
├── backend/                  # FastAPI API (auth, stocks, dashboard, chatbot)
│   ├── app/
│   │   ├── authentication/   # JWT, password utils
│   │   ├── database/         # SQLAlchemy engine & session
│   │   ├── models/           # User, Stock, Portfolio, Notification
│   │   ├── routers/          # /auth, /stocks, /dashboard, /chatbot
│   │   ├── services/         # Business logic + ML inference wrapper
│   │   └── schemas/          # Pydantic request/response
│   ├── run.py                # Uvicorn entrypoint
│   └── requirements.txt      # Minimal Python deps
│
├── frontend/                 # Vite + React client (visualizations and auth)
│   ├── src/
│   │   ├── pages/            # Login/Register, Stocks, Dashboard, Chat
│   │   ├── components/       # Small reusable components and charts
│   │   ├── api/              # Axios instance and auth interceptor
│   │   └── store.js          # minimal Redux (if needed)
│   └── package.json
│
├── ml_pipline/               # Independent ML scripts
│   ├── data_ingestion.py
│   ├── data_cleaning.py
│   ├── train.py
│   └── predict.py            # load pickled model used by backend

├── data/                     # CSVs and small sample datasets for DA work
└── docs/

```

---

## Minimal technology choices

- Backend: `FastAPI`, `Uvicorn`, `SQLAlchemy`, `python-jose`, `passlib`, `python-dotenv`.
- Database: `Postgres` for production, allow `SQLite` locally for quick testing.
- ML & Data: `pandas`, `numpy`, `scikit-learn`, `yfinance` (data source), `joblib`/`pickle`.
- Frontend: `React` + `Express` + `MongoDB-ready` Node stack for the UI layer, with `axios` and `recharts` for data visualization.
- The Python backend remains the main business layer for authentication, stock data, dashboard APIs, and AI/chat features.

---

## Core features (prioritized)

1. Authentication: register/login with JWT. Minimal endpoints: `/auth/register`, `/auth/login`, `/auth/me`.
2. Stocks: `/stocks` to list latest prices and metadata; support CSV ingestion endpoint for DA uploads.
3. Dashboard: aggregated metrics and visualizations (price trends, portfolio value, top movers).
4. Chatbot: small routed endpoint `/chatbot/query` that proxies to an AI agent (server-side simple prompt handler) for financial Q&A and suggestions.
5. ML: offline training scripts in `ml_pipline/`. Backend exposes a prediction endpoint `/prediction` that loads pickled model.

---

## How this trims the project (what I removed or limited)

- Remove payment-specific UI (Razorpay) and other non-essential payment flows.
- Keep only core frontend libs: React, axios, router, charts, and optional MUI.
- Limit backend packages to those needed for auth, DB, API, and ML inference.
- Keep ML pipeline separate from API process; backend only loads serialized model for inference.

---

## Quick local run notes

1. Backend (create `.env` with DB settings; for local SQLite omit DB URL):

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
python run.py
```

2. Frontend:

```bash
cd frontend
npm install
npm run dev
```

3. ML (train locally):

```bash
cd ml_pipline
python train.py
```

---

If you want, I can now:

- Update `requirements.txt` and `frontend/package.json` (I already trimmed them).
- Remove or move payment and unused components to an `archive/` folder.
- Create a short `README.md` and a minimal `docker-compose.yml` for local DA-focused deployment.

Which of these should I do next?
