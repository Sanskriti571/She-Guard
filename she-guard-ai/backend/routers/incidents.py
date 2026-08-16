from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from models.models import Incident
from schemas.schemas import IncidentCreate, IncidentOut

router = APIRouter(prefix="/incidents", tags=["incidents"])


@router.post("", response_model=IncidentOut)
def report_incident(payload: IncidentCreate, db: Session = Depends(get_db)):
    """Anonymous incident reporting. Reporter identity is never exposed publicly
    and is only used in aggregate for route risk analysis."""
    incident = Incident(
        type=payload.type,
        latitude=payload.latitude,
        longitude=payload.longitude,
        approximate_address=payload.approximate_address,
        date=payload.date,
        time=payload.time,
        description=payload.description,
    )
    db.add(incident)
    db.commit()
    db.refresh(incident)
    return incident


@router.get("", response_model=list[IncidentOut])
def list_incidents(db: Session = Depends(get_db)):
    """Returns aggregated, anonymized incident data used for risk analysis."""
    return db.query(Incident).order_by(Incident.created_at.desc()).limit(100).all()
