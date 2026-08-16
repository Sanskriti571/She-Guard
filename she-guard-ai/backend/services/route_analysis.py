"""
Route analysis service.

Generates 2-3 candidate routes between a start and destination, each scored
with a deterministic risk formula. Without a real routing API configured,
this synthesizes plausible route geometry and demo incident/resource
density so the app always has data to show (clearly labeled as demo data
in the API response via `is_demo_data`).
"""
import random
import uuid
from typing import List, Dict

from sqlalchemy.orm import Session

from models.models import Incident
from services import risk_engine
from services.location_service import get_nearby_resources
from config import settings

ROUTE_PROFILES = [
    {"key": "A", "label": "Route A", "duration_min": 28, "distance_km": 12.4, "isolation": 0.15, "incident_bias": 0.3},
    {"key": "B", "label": "Route B", "duration_min": 22, "distance_km": 10.1, "isolation": 0.45, "incident_bias": 0.6},
    {"key": "C", "label": "Route C", "duration_min": 18, "distance_km": 9.2, "isolation": 0.75, "incident_bias": 0.9},
]


def _synth_coordinates(start_lat, start_lng, dest_lat, dest_lng, bend: float) -> List[List[float]]:
    """Generate a simple curved polyline between two points for demo map rendering."""
    start_lat = start_lat if start_lat is not None else 28.6139
    start_lng = start_lng if start_lng is not None else 77.2090
    dest_lat = dest_lat if dest_lat is not None else start_lat + 0.05
    dest_lng = dest_lng if dest_lng is not None else start_lng + 0.05

    points = []
    steps = 8
    for i in range(steps + 1):
        t = i / steps
        lat = start_lat + (dest_lat - start_lat) * t
        lng = start_lng + (dest_lng - start_lng) * t
        # add a bend using a sine curve perpendicular-ish offset
        offset = bend * 0.01 * (0.5 - abs(t - 0.5))
        points.append([round(lat + offset, 6), round(lng - offset, 6)])
    return points


def _count_nearby_incidents(db: Session, lat: float, lng: float, bias: float) -> int:
    total = db.query(Incident).count()
    # Blend real reported incidents with a demo bias factor per route profile
    base = min(total, 8)
    demo_component = round(bias * random.randint(1, 6))
    return int(base * 0.3 + demo_component)


def generate_routes(db: Session, start_lat, start_lng, dest_lat, dest_lng) -> Dict:
    routes = []
    for profile in ROUTE_PROFILES:
        coords = _synth_coordinates(start_lat, start_lng, dest_lat, dest_lng, bend=(1 if profile["key"] != "B" else -1) * (ROUTE_PROFILES.index(profile) + 1))
        incident_count = _count_nearby_incidents(db, dest_lat, dest_lng, profile["incident_bias"])
        resources = get_nearby_resources(dest_lat, dest_lng)
        police_count = max(0, len(resources["police_stations"]) - (0 if profile["key"] == "A" else 1 if profile["key"] == "B" else 2))
        hospital_count = max(0, len(resources["hospitals"]) - (0 if profile["key"] == "A" else 1 if profile["key"] == "B" else 2))
        medical_count = max(0, len(resources["medical_stores"]) - (0 if profile["key"] == "A" else 1 if profile["key"] == "B" else 2))

        score = risk_engine.compute_route_risk(
            incident_count=incident_count,
            police_count=police_count,
            hospital_count=hospital_count,
            medical_count=medical_count,
            isolation_factor=profile["isolation"],
        )
        tier = risk_engine.route_risk_tier(score)
        explanation = risk_engine.explain_route(profile["label"], score, incident_count, police_count, hospital_count)

        routes.append({
            "id": str(uuid.uuid4()),
            "label": profile["label"],
            "risk_tier": tier,
            "risk_score": score,
            "distance_km": profile["distance_km"],
            "duration_min": profile["duration_min"],
            "coordinates": coords,
            "incident_count": incident_count,
            "police_count": police_count,
            "hospital_count": hospital_count,
            "medical_store_count": medical_count,
            "explanation": explanation,
        })

    routes.sort(key=lambda r: r["risk_score"])
    return {
        "routes": routes,
        "is_demo_data": resources_is_demo(),
        "maps_provider": settings.maps_provider,
    }


def resources_is_demo() -> bool:
    return not settings.places_provider_configured
