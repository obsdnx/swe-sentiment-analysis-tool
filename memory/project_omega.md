---
name: project-omega
description: OMEGA sentiment analysis tool — rebuilt from user's 2nd-year SWE project (cs261_group35). Clean Vite+Django version. Deployment-ready.
metadata:
  type: project
---

Rebuilt twice. Final clean version is in the workspace.

**Original project**: `/Users/anaisshakhidi/Home/99-Archive/Warwick_Archive/Warwick Uni Files/cs261_group35-main/` (archive, do not modify)

**Rebuilt location**: `/Users/anaisshakhidi/conductor/workspaces/swe-sentiment-analysis-tool/cape-town/`

**Why:** User wanted significant improvements, deployment, images added, no security issues.

### Backend (`backend/`)
- Django 4.2 + DRF + CORS + simplejwt + whitenoise + gunicorn
- Settings use env vars via `.env` / `python-dotenv` — `SECRET_KEY` is never hardcoded
- Python venv at `backend/.venv`
- Run: `source backend/.venv/bin/activate && python manage.py runserver 8000`
- `companies/scraper.py`: Yahoo Finance RSS per ticker (primary, ~20 articles) + yfinance fallback
- `sentiment/analyzer.py`: VADER — fully offline, no API key
- Price cache: 60s TTL; news cache: 5min TTL
- `Procfile` + `runtime.txt` included for Railway/Render deployment

### Frontend (`frontend/`)
- Vite 5 + React 18 + MUI v5 + recharts + axios + date-fns
- Run: `npm run dev` → http://localhost:5173
- Proxy: Vite forwards `/api/*` to `localhost:8000` (configured in `vite.config.js`)
- Assets: `src/assets/omega-logo.png`, `screenshot-home.png`, `screenshot-dashboard.png`
- Logo used in Navbar; screenshots in README

### Security fixes vs original
- `SECRET_KEY` moved to env var (was hardcoded)
- `DEBUG` defaults to False (was True)
- `ALLOWED_HOSTS` from env var (was `[]`)
- `.env` in `.gitignore`
- No CORS wildcard (explicit origins only)

### Deployment plan
- Backend → Railway (set env vars: DJANGO_SECRET_KEY, DJANGO_DEBUG=False, DJANGO_ALLOWED_HOSTS, CORS_ALLOWED_ORIGINS)
- Frontend → Vercel (set VITE_API_URL env var, update `src/api/client.js` baseURL)
- User has not deployed yet as of 2026-05-25

### Known state (2026-05-25)
- Django running on :8000, Vite on :5173
- 12 companies tracked, 20 news articles per ticker, sentiment working
- Port 3000 occupied by another unrelated app on this machine
