# OMEGA — Public Sentiment Monitoring

Track real-time sentiment across major stocks. News is pulled from Yahoo Finance RSS per ticker, scored with VADER NLP, and displayed alongside live price data and interactive charts.

![Home](frontend/src/assets/screenshot-home.png)
![Dashboard](frontend/src/assets/screenshot-dashboard.png)

## Stack

| Layer     | Tech |
|-----------|------|
| Backend   | Django 4.2 · Django REST Framework · simplejwt · gunicorn |
| Frontend  | React 18 · Vite · MUI v5 · Recharts |
| Sentiment | VADER (fully offline — no API key needed) |
| Data      | Yahoo Finance RSS · yfinance |

## Prerequisites

- Python 3.10+
- Node.js 18+

## Quick start

```bash
# 1. Backend
cd backend
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # copy local config (edit SECRET_KEY if you like)
python manage.py migrate
python manage.py runserver 8000

# 2. Frontend (new terminal)
cd frontend
npm install
npm run dev                      # → http://localhost:5173
```

Open http://localhost:5173. The frontend proxies all `/api/*` requests to the Django server on port 8000.

## Features

- Live stock prices and 20-day sparklines for 12 major companies
- News feed with per-article VADER sentiment scores
- Interactive price history chart (1mo / 3mo / 6mo / 1y)
- Company search
- JWT authentication (register / login)

## Tracked companies

AAPL · GOOGL · MSFT · NVDA · TSLA · AMZN · META · NFLX · JPM · BRK-B · DIS · PYPL

## API endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/companies/` | All tracked companies with live prices |
| GET | `/api/companies/<symbol>/` | Detail + news + sentiment |
| GET | `/api/companies/<symbol>/news/` | News articles with VADER scores |
| GET | `/api/companies/<symbol>/history/?period=1mo` | OHLCV price history |
| GET | `/api/search/?q=tech` | Company search |
| POST | `/api/auth/register/` | Create account |
| POST | `/api/auth/login/` | JWT login |

## Environment variables

The backend reads config from `backend/.env`. Copy `.env.example` to get started — the defaults work for local development:

| Variable | Description |
|----------|-------------|
| `DJANGO_SECRET_KEY` | Django secret key |
| `DJANGO_DEBUG` | `True` for local dev, `False` in production |
| `DJANGO_ALLOWED_HOSTS` | Comma-separated allowed hosts |
| `CORS_ALLOWED_ORIGINS` | Comma-separated allowed CORS origins |

## Deployment

**Backend → Railway**: set the four env vars above and point Railway at the `backend/` directory. The `railway.toml` and `Procfile` are already configured.

**Frontend → Vercel**: set `VITE_API_URL` to your backend URL. The `vercel.json` SPA rewrites are already in place.
