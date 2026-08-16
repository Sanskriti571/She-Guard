from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from database import Base, engine
from models import models  # noqa: F401 (ensures models are registered before create_all)
from routers import auth, users, journeys, incidents, contacts, emergency, audio, routes_resources
from websocket.journey_monitor import journey_websocket_endpoint

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="SHE-GUARD AI API",
    description="AI-powered women's safety companion backend. "
                 "Multi-signal situation understanding, route risk analysis, and emergency workflow.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(journeys.router)
app.include_router(incidents.router)
app.include_router(contacts.router)
app.include_router(emergency.router)
app.include_router(audio.router)
app.include_router(routes_resources.router)


@app.get("/")
def root():
    return {
        "service": "SHE-GUARD AI API",
        "status": "running",
        "demo_mode_default": settings.DEMO_MODE_DEFAULT,
        "maps_provider": settings.maps_provider,
        "sms_provider_configured": settings.sms_provider_configured,
    }


@app.get("/health")
def health():
    return {"status": "ok"}


@app.websocket("/ws/journey/{journey_id}")
async def ws_journey(websocket: WebSocket, journey_id: str):
    await journey_websocket_endpoint(websocket, journey_id)
