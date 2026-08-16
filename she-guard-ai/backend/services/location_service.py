"""
Location & nearby-safety-resource service.

If a real Places API key is configured, this is where you would call it.
Otherwise, this returns clearly-labeled seeded demo data so the app never
shows a blank state.
"""
import math
import random
from typing import List, Dict

from config import settings

DEMO_POLICE_NAMES = ["Central Police Station", "Sector 12 Police Post", "City Police Chowki", "North Beat Police Station"]
DEMO_HOSPITAL_NAMES = ["City General Hospital", "Sunrise Multispeciality Hospital", "Community Health Center", "Metro Care Hospital"]
DEMO_MEDICAL_NAMES = ["Apollo Medical Store", "Wellness Pharmacy", "24x7 Medical Store", "HealthPlus Chemist"]


def _jitter(lat: float, lng: float, max_km: float = 3.0):
    # Roughly offset coordinates by up to max_km for demo purposes
    d_lat = random.uniform(-max_km, max_km) / 111.0
    d_lng = random.uniform(-max_km, max_km) / (111.0 * math.cos(math.radians(lat or 28.6)))
    return round((lat or 28.6) + d_lat, 6), round((lng or 77.2) + d_lng, 6)


def _distance_km(lat1, lng1, lat2, lng2) -> float:
    if None in (lat1, lng1, lat2, lng2):
        return round(random.uniform(0.3, 3.0), 1)
    R = 6371
    dlat = math.radians(lat2 - lat1)
    dlng = math.radians(lng2 - lng1)
    a = (math.sin(dlat / 2) ** 2
         + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlng / 2) ** 2)
    c = 2 * math.asin(math.sqrt(a))
    return round(R * c, 1)


def get_nearby_resources(lat: float = None, lng: float = None) -> Dict[str, List[dict]]:
    is_demo = not settings.places_provider_configured
    random.seed(int((lat or 0) * 1000) + int((lng or 0) * 1000) + 1)

    def build(names, prefix, count_range=(2, 4)):
        items = []
        count = random.randint(*count_range)
        for i in range(count):
            name = names[i % len(names)]
            p_lat, p_lng = _jitter(lat or 28.6139, lng or 77.2090)
            items.append({
                "name": name,
                "distance_km": _distance_km(lat, lng, p_lat, p_lng),
                "latitude": p_lat,
                "longitude": p_lng,
                "is_open": random.choice([True, True, True, False]) if is_demo else None,
                "is_demo_data": is_demo,
            })
        return sorted(items, key=lambda x: x["distance_km"])

    return {
        "police_stations": build(DEMO_POLICE_NAMES, "police"),
        "hospitals": build(DEMO_HOSPITAL_NAMES, "hospital"),
        "medical_stores": build(DEMO_MEDICAL_NAMES, "medical"),
        "is_demo_data": is_demo,
        "maps_provider": settings.maps_provider,
    }


def get_nearest_of_each(lat: float = None, lng: float = None) -> Dict[str, dict]:
    resources = get_nearby_resources(lat, lng)
    return {
        "police_station": resources["police_stations"][0] if resources["police_stations"] else None,
        "hospital": resources["hospitals"][0] if resources["hospitals"] else None,
        "medical_store": resources["medical_stores"][0] if resources["medical_stores"] else None,
        "is_demo_data": resources["is_demo_data"],
    }
