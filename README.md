# 🌍 Climate Intelligence Dashboard

A production-style, full-stack climate monitoring dashboard: a Flask REST API
fetching live data from [Open-Meteo](https://open-meteo.com), and a React 19 +
Vite frontend presenting it as an enterprise-grade observability console
(think Grafana/Datadog, but for weather).

> Built as a portfolio piece — the goal is code and architecture you'd be
> comfortable walking an interviewer through line by line, not just a UI
> that looks nice.

![tech](https://img.shields.io/badge/React-19-38bdf8) ![tech](https://img.shields.io/badge/Flask-3-black) ![tech](https://img.shields.io/badge/Vite-6-a78bfa)

---

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Features](#features)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Documentation](#api-documentation)
- [Deployment](#deployment)
- [Design System](#design-system)
- [Future Improvements](#future-improvements)

---

## Overview

The dashboard pulls live weather + air-quality data for five global cities
(New York, London, Tokyo, Sydney, Dubai), computes derived metrics (heat
index, apparent temperature, aggregate statistics), and surfaces a
rule-based **AI Insights** panel that flags anomalies (heat spikes, strong
wind, elevated CO₂) the way a real monitoring system would.

## Architecture

```
┌─────────────────┐        REST/JSON        ┌──────────────────┐        HTTPS        ┌──────────────┐
│   React (Vite)   │ ───────────────────────▶ │   Flask API       │ ──────────────────▶ │  Open-Meteo   │
│  Dashboard UI     │ ◀─────────────────────── │  (Blueprints)     │ ◀────────────────── │  Weather API  │
└─────────────────┘                          └──────────────────┘                     └──────────────┘
   components/                                  routes/  → HTTP layer only
   hooks/       (data fetching, theme)           services/ → business logic + upstream calls
   services/    (axios client)                   utils/   → response envelope, logging
```

**Layered backend**: routes never call `requests` directly — they call the
service layer, which is what makes the codebase unit-testable and keeps
HTTP parsing separate from business logic (heat index math, aggregation,
insight generation).

**Standardized response envelope**: every endpoint returns
`{ success, data, meta }` on success or `{ success, error, meta }` on
failure, so the frontend never has to special-case response shapes.

**Component composition on the frontend**: `Dashboard.jsx` is a thin
composition layer. All fetching/refresh/theme logic lives in hooks
(`useClimateData`, `useTheme`), and each visual section is an independent,
reusable component.

## Features

- **Live data**: temperature, humidity, wind, precipitation, CO₂, heat
  index, and "feels like" for 5 major cities, refreshed every 60s
- **Visualizations**: temperature/feels-like area chart, humidity bar
  chart, wind & precipitation radar chart, custom SVG CO₂ gauge, animated
  counters on all headline stats
- **AI Insights panel**: rule-based anomaly detection with severity,
  trend, and recommended action per finding
- **Search**: instant client-side city filtering
- **Manual + auto refresh** (every 60 seconds)
- **Dark / light mode** toggle
- **Export**: download the current snapshot as JSON or CSV
- **Responsive**: collapsible sidebar navigation on mobile
- **Resilient UX**: dedicated loading and error states, per-city error
  fallback if one city's upstream call fails without breaking the rest

## Project Structure

```
project/
├── backend/
│   ├── app.py                  # Flask application factory + entry point
│   ├── config.py                # Centralized env-driven configuration
│   ├── requirements.txt
│   ├── .env.example
│   ├── routes/
│   │   └── climate_routes.py    # HTTP layer (Blueprint)
│   ├── services/
│   │   ├── climate_service.py   # Open-Meteo integration, caching, calculations
│   │   └── ai_insights_service.py  # Rule-based insight generation
│   └── utils/
│       ├── response.py          # Standardized JSON envelope
│       └── logger.py            # Centralized logging config
│
└── frontend/
    ├── src/
    │   ├── components/          # Navbar, Sidebar, SummaryCards, Charts, CityCards,
    │   │                         # AIInsights, Loading, ErrorScreen, ThemeToggle, Footer
    │   ├── pages/Dashboard.jsx  # Page composition
    │   ├── hooks/                # useClimateData, useTheme
    │   ├── services/api.js      # Axios client
    │   ├── utils/export.js      # CSV/JSON export helpers
    │   └── styles/               # Design tokens (theme.css) + global styles
    ├── vite.config.js           # Dev proxy: /api -> Flask backend
    └── package.json
```

## Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+

### Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
python app.py
```
API runs at `http://localhost:5000`. No API key is required — Open-Meteo is free and keyless.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env      # optional: leave VITE_API_BASE_URL blank to use the dev proxy
npm run dev
```
App runs at `http://localhost:5173` and proxies `/api/*` to the Flask backend.

## API Documentation

All responses use the envelope described in [Architecture](#architecture).

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Liveness check |
| `GET` | `/api/live?lat=&lon=&label=` | Live snapshot for an arbitrary coordinate |
| `GET` | `/api/cities` | Live snapshot for all 5 tracked cities |
| `GET` | `/api/statistics` | Aggregated stats (avg/high/low temp, humidity, wind, CO₂) |
| `GET` | `/api/summary` | Dashboard-header-ready summary + timestamp |
| `GET` | `/api/insights` | AI-generated climate insights (rule engine) |

**Example — `GET /api/summary`**
```json
{
  "success": true,
  "data": {
    "average_temperature": 21.4,
    "highest_temperature": { "value": 34.2, "city": "Dubai" },
    "lowest_temperature": { "value": 12.1, "city": "London" },
    "average_humidity": 61.3,
    "average_wind_speed": 14.2,
    "average_co2": 421.5,
    "cities_tracked": 5,
    "last_updated": "2026-07-20T10:15:00+00:00"
  },
  "meta": { "timestamp": "2026-07-20T10:15:00+00:00", "cached": false }
}
```

## Deployment

**Frontend → Vercel**
1. Import the `frontend/` directory as the project root
2. Build command: `npm run build`, output directory: `dist`
3. Set env var `VITE_API_BASE_URL` to your deployed backend URL

**Backend → Railway (or any Python host)**
1. Deploy the `backend/` directory
2. Start command: `gunicorn app:app`
3. Set `CORS_ORIGINS` to your Vercel frontend URL

## Design System

The UI uses a custom **"Atmospheric Telemetry"** token system (see
`frontend/src/styles/theme.css`) rather than a generic dark template:
each climate metric has its own signature hue (temperature = amber,
humidity = sky blue, wind = teal, CO₂ = violet) so charts are
identifiable by color before you read a label. Numbers are set in
`JetBrains Mono` to read like live instrument telemetry; headings use
`Space Grotesk` for a technical, geometric feel.

## Future Improvements

- Server-side historical data (currently only "current" conditions are shown — Open-Meteo also supports forecast/historical endpoints)
- PDF export via a headless-render service (deliberately left out of the client bundle to keep it lean)
- WebSocket push instead of polling for auto-refresh
- Swap the rule-based AI Insights engine for a real LLM call (stubbed in `ai_insights_service.py`)
- Unit tests (`pytest` for services, `vitest` + React Testing Library for components)
- Redis-backed cache instead of in-process TTL cache for multi-worker deployments
