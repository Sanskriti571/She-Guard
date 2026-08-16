from fastapi import APIRouter, Query
from services.location_service import get_nearby_resources, get_nearest_of_each
from config import settings

router = APIRouter(tags=["resources"])


@router.get("/nearby-safety-resources")
def nearby_safety_resources(lat: float = Query(None), lng: float = Query(None)):
    return get_nearby_resources(lat, lng)


@router.get("/nearby-safety-resources/nearest")
def nearest_safety_resources(lat: float = Query(None), lng: float = Query(None)):
    return get_nearest_of_each(lat, lng)


@router.get("/config/map-provider")
def map_provider():
    return {
        "provider": settings.maps_provider,
        "google_maps_configured": bool(settings.GOOGLE_MAPS_API_KEY),
    }
