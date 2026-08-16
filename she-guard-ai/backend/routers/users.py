from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from models.models import User, SafetySurvey
from schemas.schemas import UserOut, SurveyCreate, SurveyOut
from services.auth_service import get_current_user

router = APIRouter(tags=["users"])


@router.get("/users/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user


@router.patch("/users/demo-mode")
def toggle_demo_mode(enabled: bool, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    current_user.demo_mode = enabled
    db.commit()
    return {"demo_mode": current_user.demo_mode}


@router.post("/survey", response_model=SurveyOut)
def submit_survey(payload: SurveyCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    survey = SafetySurvey(
        user_id=current_user.id,
        had_incident=payload.had_incident,
        incident_type=payload.incident_type,
        incident_date=payload.incident_date,
        incident_time=payload.incident_time,
        description=payload.description,
        skipped=payload.skipped,
    )
    db.add(survey)
    current_user.survey_completed = True
    db.commit()
    db.refresh(survey)
    return survey
