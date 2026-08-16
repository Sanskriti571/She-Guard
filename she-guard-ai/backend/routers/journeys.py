from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models.models import User, Journey, SafetyEvent
from schemas.schemas import (
    JourneyCreate, JourneyOut, SelectRoute, LocationUpdate,
)
from services.auth_service import get_current_user
from services.route_analysis import generate_routes
from services import risk_engine

router = APIRouter(prefix="/journeys", tags=["journeys"])


@router.post("", response_model=JourneyOut)
def create_journey(payload: JourneyCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    journey = Journey(
        user_id=current_user.id,
        start_location=payload.start_location,
        start_lat=payload.start_lat,
        start_lng=payload.start_lng,
        destination=payload.destination,
        dest_lat=payload.dest_lat,
        dest_lng=payload.dest_lng,
        vehicle_number=payload.vehicle_number,
        travel_mode=payload.travel_mode,
        status="planned",
    )
    db.add(journey)
    db.commit()
    db.refresh(journey)
    return journey


@router.get("", response_model=list[JourneyOut])
def list_journeys(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return (
        db.query(Journey)
        .filter(Journey.user_id == current_user.id)
        .order_by(Journey.created_at.desc())
        .all()
    )


@router.get("/{journey_id}", response_model=JourneyOut)
def get_journey(journey_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    journey = _get_owned_journey(journey_id, current_user, db)
    return journey


@router.post("/{journey_id}/analyze")
def analyze_journey(journey_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    journey = _get_owned_journey(journey_id, current_user, db)
    result = generate_routes(db, journey.start_lat, journey.start_lng, journey.dest_lat, journey.dest_lng)
    journey.routes = result["routes"]
    db.commit()
    db.refresh(journey)
    return result


@router.post("/{journey_id}/select-route", response_model=JourneyOut)
def select_route(journey_id: str, payload: SelectRoute, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    journey = _get_owned_journey(journey_id, current_user, db)
    if not journey.routes:
        raise HTTPException(status_code=400, detail="Analyze the journey before selecting a route")

    match = next((r for r in journey.routes if r["id"] == payload.route_id), None)
    if not match:
        raise HTTPException(status_code=404, detail="Route not found")

    journey.selected_route = match
    journey.current_risk_score = match["risk_score"]
    db.commit()
    db.refresh(journey)
    return journey


@router.post("/{journey_id}/start", response_model=JourneyOut)
def start_journey(journey_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    journey = _get_owned_journey(journey_id, current_user, db)
    if not journey.selected_route:
        raise HTTPException(status_code=400, detail="Select a route before starting the journey")

    journey.status = "active"
    journey.started_at = datetime.utcnow()
    if journey.start_lat and journey.start_lng:
        journey.current_lat = journey.start_lat
        journey.current_lng = journey.start_lng
    db.commit()
    db.refresh(journey)
    return journey


@router.post("/{journey_id}/end", response_model=JourneyOut)
def end_journey(journey_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    journey = _get_owned_journey(journey_id, current_user, db)
    journey.status = "completed"
    journey.ended_at = datetime.utcnow()
    db.commit()
    db.refresh(journey)
    return journey


@router.post("/{journey_id}/location", response_model=JourneyOut)
def update_location(journey_id: str, payload: LocationUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    journey = _get_owned_journey(journey_id, current_user, db)
    journey.current_lat = payload.lat
    journey.current_lng = payload.lng

    # Rough deviation estimate vs. selected route's straight path (demo-quality heuristic)
    if journey.selected_route and journey.dest_lat and journey.dest_lng:
        import math
        d_to_dest = math.hypot(payload.lat - journey.dest_lat, payload.lng - journey.dest_lng)
        d_start_to_dest = math.hypot(
            (journey.start_lat or payload.lat) - journey.dest_lat,
            (journey.start_lng or payload.lng) - journey.dest_lng,
        ) or 0.0001
        deviation = max(0.0, min(100.0, (d_to_dest / d_start_to_dest) * 15))
        journey.route_deviation_pct = round(deviation, 1)

    db.commit()
    db.refresh(journey)
    return journey


def _get_owned_journey(journey_id: str, current_user: User, db: Session) -> Journey:
    journey = db.query(Journey).filter(Journey.id == journey_id, Journey.user_id == current_user.id).first()
    if not journey:
        raise HTTPException(status_code=404, detail="Journey not found")
    return journey
