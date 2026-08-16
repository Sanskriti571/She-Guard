from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models.models import User, Journey, TrustedContact, EmergencyAlert, SafetyEvent
from schemas.schemas import (
    SafetyEvaluateRequest, SafetyEvaluateResponse, EmergencyTrigger, EmergencyAlertOut,
)
from services.auth_service import get_current_user
from services import risk_engine
from services.emergency_service import dispatch_alert
from config import settings

router = APIRouter(tags=["emergency"])


@router.post("/safety/evaluate", response_model=SafetyEvaluateResponse)
def evaluate_safety(payload: SafetyEvaluateRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Core AI Situation Understanding endpoint.
    Combines multiple signals into a single deterministic risk score.
    Never trusts a single random signal in isolation."""
    score, status_level, breakdown, signals = risk_engine.evaluate_situation(
        audio_keyword_hits=payload.audio_keyword_hits,
        scream_detected=payload.scream_detected,
        route_deviation_pct=payload.route_deviation_pct,
        unexpected_stop=payload.unexpected_stop,
        abnormal_motion=payload.abnormal_motion,
        high_risk_area=payload.high_risk_area,
    )

    journey = db.query(Journey).filter(Journey.id == payload.journey_id, Journey.user_id == current_user.id).first()
    if journey:
        journey.current_risk_score = score
        db.add(SafetyEvent(
            journey_id=journey.id,
            event_type="context",
            severity=score,
            event_metadata={"breakdown": breakdown, "status_level": status_level, "signals": signals},
        ))
        db.commit()

    return SafetyEvaluateResponse(
        risk_score=score,
        status_level=status_level,
        breakdown=breakdown,
        signals_detected=signals,
    )


@router.post("/emergency/trigger", response_model=EmergencyAlertOut)
def trigger_emergency(payload: EmergencyTrigger, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    journey = db.query(Journey).filter(Journey.id == payload.journey_id, Journey.user_id == current_user.id).first()
    if not journey:
        raise HTTPException(status_code=404, detail="Journey not found")

    contacts = db.query(TrustedContact).filter(TrustedContact.user_id == current_user.id).all()
    if not contacts:
        raise HTTPException(status_code=400, detail="No trusted contacts configured")

    contact_dicts = [{"name": c.name, "phone": c.phone} for c in contacts]
    dispatch_result = dispatch_alert(
        user_name=current_user.name,
        contacts=contact_dicts,
        latitude=journey.current_lat,
        longitude=journey.current_lng,
        detected_signals=payload.detected_signals,
        risk_score=payload.risk_score,
    )

    alert = EmergencyAlert(
        journey_id=journey.id,
        user_id=current_user.id,
        risk_score=payload.risk_score,
        detected_signals=payload.detected_signals,
        status="sent" if dispatch_result["status"] in ("sent", "simulated") else "pending",
        is_demo=dispatch_result["is_demo"],
        latitude=journey.current_lat,
        longitude=journey.current_lng,
    )
    db.add(alert)
    journey.status = "emergency"
    db.commit()
    db.refresh(alert)
    return alert


@router.post("/emergency/{alert_id}/resolve")
def resolve_emergency(alert_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    alert = db.query(EmergencyAlert).filter(EmergencyAlert.id == alert_id, EmergencyAlert.user_id == current_user.id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert.status = "resolved"
    db.commit()
    return {"message": "Marked as resolved"}
