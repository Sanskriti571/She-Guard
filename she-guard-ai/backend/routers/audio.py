from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from models.models import User, Journey, SafetyEvent
from schemas.schemas import AudioAnalyzeRequest
from services.auth_service import get_current_user
from services import audio_detection

router = APIRouter(prefix="/audio", tags=["audio"])


@router.post("/analyze")
def analyze_audio(payload: AudioAnalyzeRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if payload.simulated_event:
        result = audio_detection.analyze_simulated_event(payload.simulated_event)
    else:
        result = audio_detection.analyze_transcript(payload.transcript)

    journey = db.query(Journey).filter(Journey.id == payload.journey_id, Journey.user_id == current_user.id).first()
    if journey and (result["keyword_detected"] or result["scream_detected"]):
        event = SafetyEvent(
            journey_id=journey.id,
            event_type="audio",
            severity=40 if result["keyword_detected"] else 30,
            event_metadata=result,
        )
        db.add(event)
        db.commit()

    return result
