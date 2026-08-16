# SHE-GUARD AI

**Your Silent AI Safety Companion.** Stay aware before your journey. Stay protected during it.

SHE-GUARD AI is a women's safety companion that doesn't rely on a single panic button. It combines
multiple safety signals — distress audio, route deviation, motion anomalies, and historical incident
data — into one AI-driven understanding of your situation before deciding whether to alert your
trusted contacts.

> **Core principle:** Don't react to a single signal. Understand the situation.

This is a complete, runnable full-stack project with a working **Demo Mode**, so it functions end-to-end
without any paid APIs, real hardware, or external credentials.

---

## Tech Stack

**Frontend:** React + Vite, Tailwind CSS, Framer Motion, Lucide Icons, Leaflet/OpenStreetMap, Recharts
**Backend:** FastAPI, SQLAlchemy, SQLite, JWT auth
**Real-time:** WebSockets, Browser Geolocation API, simulated location movement in demo mode

---

## Quick Start

### 1. Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn main:app --reload --port 8000
```

The API will be running at `http://localhost:8000`. Interactive docs at `http://localhost:8000/docs`.

The SQLite database (`sheguard.db`) is created automatically on first run.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The app will be running at `http://localhost:5173`.

### 3. Try it out

1. Sign up for an account, complete (or skip) the Safety Awareness Survey.
2. From the Dashboard, click **Plan a Journey** and fill in the 3-step form.
3. On the **Journey Safety Analysis** screen, compare the 3 AI-scored routes and start your journey.
4. On the **Live Journey** screen, open **Hackathon Demo Controls** (visible because Demo Mode is on
   by default — toggle it in Settings) and try:
   - Simulate "HELP" Detected — twice, to see the risk score jump
   - Simulate Loud Scream
   - Simulate Fall
   - Simulate Route Deviation
5. Combine two or more signals to trigger the full-screen **Potential Emergency Detected** flow, with
   a 10-second countdown, "I'm Safe" / "Send Alert Now" options, and a simulated emergency alert to
   your trusted contacts.
6. Or just tap the floating **SOS button** any time to bypass AI scoring entirely.

---

## Demo Mode — No Paid APIs Required

The app runs fully without any external API keys:

| Feature | Without API key | With API key |
|---|---|---|
| Maps | OpenStreetMap / Leaflet | Google Maps (set `GOOGLE_MAPS_API_KEY`) |
| Nearby police/hospitals/pharmacies | Seeded demo data, clearly labeled "Demo Safety Data" | Real Places API (set `PLACES_API_KEY`) |
| Emergency SMS | Simulated & labeled "DEMO MODE" | Real Twilio SMS (set `TWILIO_*` vars) |
| Google Sign-In | Disabled with a clear message | Enabled (set `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`) |

Demo Mode can be toggled from **Settings**. When on, the **Hackathon Demo Controls** panel appears
during a live journey so judges/testers can simulate distress audio, motion anomalies, and route
deviation without a microphone, accelerometer, or real movement.

---

## AI Situation Understanding — How Scoring Works

Implemented in `backend/services/risk_engine.py`. Configurable weights, deterministic and explainable
(a real ML model can later replace this scorer without changing the API):

| Signal | Risk points |
|---|---|
| Distress keyword ("help"/"bachao") detected 2+ times | +40 |
| Distress keyword detected once | +15 |
| Loud scream detected | +30 |
| Major route deviation (≥25%) | +20 |
| Unexpected prolonged stop | +12 |
| Abnormal motion (e.g. simulated fall) | +25 |
| Currently in a high-risk area | +15 |

**Classification:** 0–29 Safe · 30–59 Suspicious · 60–79 High Risk · 80–100 Potential Emergency

Route-level risk (for comparing candidate routes before a journey) uses a separate weighted formula in
the same file — incident density weighted highest, then police/hospital/medical-store coverage gaps,
then route isolation.

---

## Project Structure

```
she-guard-ai/
├── backend/
│   ├── main.py                  # FastAPI app entrypoint
│   ├── config.py                # Environment-driven settings
│   ├── database.py               # SQLAlchemy engine/session
│   ├── models/models.py          # User, Journey, TrustedContact, Incident, SafetyEvent, EmergencyAlert...
│   ├── schemas/schemas.py        # Pydantic request/response schemas
│   ├── routers/                  # auth, users, journeys, incidents, contacts, emergency, audio, resources
│   ├── services/
│   │   ├── risk_engine.py        # Multi-signal AI situation understanding + route risk formula
│   │   ├── route_analysis.py     # Generates & scores candidate routes
│   │   ├── audio_detection.py    # Keyword/scream detection (transcript or simulated events)
│   │   ├── emergency_service.py  # Simulated/real SMS dispatch
│   │   ├── location_service.py   # Nearby police/hospital/medical-store data (demo or real)
│   │   └── auth_service.py       # JWT + password hashing
│   ├── websocket/journey_monitor.py
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/           # Navbar, Sidebar, SafetyStatusCard, RiskScoreCard, RouteCard,
    │   │                          # MapView, EmergencyModal, SOSButton, AudioMonitor, DemoControls,
    │   │                          # JourneyTracker
    │   ├── pages/                # Landing, Login, Signup, SafetySurvey, Dashboard, JourneyForm,
    │   │                          # RouteAnalysis, LiveJourney, TrustedContacts, IncidentReport,
    │   │                          # SafetyInsights, Settings
    │   ├── layouts/DashboardLayout.jsx
    │   ├── context/               # AuthContext, DemoContext
    │   ├── services/api.js        # Axios client + all API calls
    │   └── utils/risk.js
    ├── package.json
    └── .env.example
```

---

## API Overview

Full interactive documentation is available at `/docs` once the backend is running. Highlights:

- `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`
- `POST /survey` — safety awareness survey
- `POST /journeys`, `POST /journeys/{id}/analyze`, `POST /journeys/{id}/select-route`,
  `POST /journeys/{id}/start`, `POST /journeys/{id}/location`, `POST /journeys/{id}/end`
- `GET /nearby-safety-resources` — police/hospitals/medical stores
- `POST /trusted-contacts`, `GET /trusted-contacts`
- `POST /incidents` — anonymous incident reporting
- `POST /audio/analyze` — keyword/scream detection
- `POST /safety/evaluate` — the multi-signal AI risk engine
- `POST /emergency/trigger` — dispatches (or simulates) the emergency alert
- `WS /ws/journey/{journey_id}` — live journey broadcast channel

---

## Important Safety & Privacy Notes

- Audio monitoring only activates after the user explicitly enables it during a journey.
- Location sharing is entirely user-controlled.
- SHE-GUARD AI provides safety **assistance and risk estimation** — it does not guarantee prevention
  of crime, and never falsely claims emergency services are engaged.
- All simulated/demo alerts, and demo safety-resource data, are clearly labeled as such in the UI and
  API responses (`is_demo`, `is_demo_data` fields).
- Incident reports are anonymous; the reporter's identity is never exposed publicly and is used only
  for aggregated route risk analysis.
