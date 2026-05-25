# OMEGA — Public Sentiment Monitoring

Real-time sentiment analysis across major stocks, rebuilt from a 2nd-year SWE project (CS261 Group 35).

![Home](frontend/src/assets/screenshot-home.png)
![Dashboard](frontend/src/assets/screenshot-dashboard.png)

## Stack

| Layer     | Tech |
|-----------|------|
| Backend   | Django 4.2 · Django REST Framework · VADER NLP · yfinance |
| Frontend  | React 18 · Vite · MUI v5 · Recharts |
| Sentiment | VADER (offline — no API key needed) |
| News      | Yahoo Finance RSS (per-ticker) · yfinance fallback |

## Quick start

```bash
# Backend
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env          # already done for local dev
python manage.py migrate
python manage.py runserver 8000

# Frontend (new terminal)
cd frontend
npm install
npm run dev                   # → http://localhost:5173
```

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

## Deployment

**Backend → Railway**: set `DJANGO_SECRET_KEY`, `DJANGO_DEBUG=False`, `DJANGO_ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`.

**Frontend → Vercel**: set `VITE_API_URL` to your Railway backend URL and update `src/api/client.js` baseURL.
