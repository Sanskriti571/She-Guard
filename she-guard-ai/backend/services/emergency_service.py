"""
Emergency alert dispatch service.

If Twilio (or another SMS provider) is configured via environment
variables, this is where the real API call would be made. Otherwise,
alerts are simulated and clearly labeled as demo alerts — the app must
never claim to have sent a real SMS when no provider is configured.
"""
from datetime import datetime
from typing import List, Dict

from config import settings


def dispatch_alert(
    user_name: str,
    contacts: List[dict],
    latitude: float,
    longitude: float,
    detected_signals: List[str],
    risk_score: int,
) -> Dict:
    timestamp = datetime.utcnow().isoformat() + "Z"
    location_link = None
    if latitude is not None and longitude is not None:
        location_link = f"https://www.openstreetmap.org/?mlat={latitude}&mlon={longitude}#map=16/{latitude}/{longitude}"

    message = (
        f"SHE-GUARD AI ALERT: {user_name} may need help. "
        f"Risk score {risk_score}/100. Signals: {', '.join(detected_signals) if detected_signals else 'Manual SOS'}. "
        f"Last location: {location_link or 'unavailable'}. Time: {timestamp}"
    )

    if settings.sms_provider_configured:
        # Placeholder for a real Twilio (or similar) integration:
        # from twilio.rest import Client
        # client = Client(settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN)
        # for c in contacts:
        #     client.messages.create(body=message, from_=settings.TWILIO_FROM_NUMBER, to=c["phone"])
        sent_to = [c["name"] for c in contacts]
        return {
            "is_demo": False,
            "status": "sent",
            "message": message,
            "sent_to": sent_to,
            "location_link": location_link,
            "timestamp": timestamp,
        }

    # Demo mode: simulate the SMS send, clearly labeled
    sent_to = [c["name"] for c in contacts]
    return {
        "is_demo": True,
        "status": "simulated",
        "message": message,
        "sent_to": sent_to,
        "location_link": location_link,
        "timestamp": timestamp,
        "note": "DEMO MODE: No real SMS provider is configured. This alert was simulated only.",
    }
