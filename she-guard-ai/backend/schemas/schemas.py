from datetime import datetime
from typing import Optional, List, Any
from pydantic import BaseModel, EmailStr, Field


# ---------- Auth / User ----------

class UserCreate(BaseModel):
    name: str
    age: Optional[int] = None
    address: Optional[str] = None
    phone: Optional[str] = None
    username: str
    email: EmailStr
    password: str = Field(min_length=6)


class UserLogin(BaseModel):
    username_or_email: str
    password: str


class UserOut(BaseModel):
    id: str
    name: str
    age: Optional[int]
    address: Optional[str]
    phone: Optional[str]
    username: str
    email: str
    survey_completed: bool
    demo_mode: bool
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ---------- Survey ----------

class SurveyCreate(BaseModel):
    skipped: bool = False
    had_incident: Optional[bool] = None
    incident_type: Optional[str] = None
    incident_date: Optional[str] = None
    incident_time: Optional[str] = None
    description: Optional[str] = None


class SurveyOut(BaseModel):
    id: str
    had_incident: Optional[bool]
    incident_type: Optional[str]
    skipped: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ---------- Trusted Contacts ----------

class TrustedContactCreate(BaseModel):
    name: str
    phone: str
    relationship_label: Optional[str] = None
    is_primary: bool = False


class TrustedContactOut(BaseModel):
    id: str
    name: str
    phone: str
    relationship_label: Optional[str]
    is_primary: bool

    class Config:
        from_attributes = True


# ---------- Journeys ----------

class JourneyCreate(BaseModel):
    start_location: str
    start_lat: Optional[float] = None
    start_lng: Optional[float] = None
    destination: str
    dest_lat: Optional[float] = None
    dest_lng: Optional[float] = None
    vehicle_number: Optional[str] = None
    travel_mode: str = "private_vehicle"


class RouteOption(BaseModel):
    id: str
    label: str
    risk_tier: str  # safe, balanced, high_risk
    risk_score: int
    distance_km: float
    duration_min: int
    coordinates: List[List[float]]
    incident_count: int
    police_count: int
    hospital_count: int
    medical_store_count: int
    explanation: str


class JourneyOut(BaseModel):
    id: str
    start_location: str
    destination: str
    vehicle_number: Optional[str]
    travel_mode: str
    status: str
    selected_route: Optional[Any] = None
    routes: Optional[Any] = None
    current_risk_score: int
    route_deviation_pct: float
    created_at: datetime
    started_at: Optional[datetime]
    ended_at: Optional[datetime]

    class Config:
        from_attributes = True


class SelectRoute(BaseModel):
    route_id: str


class LocationUpdate(BaseModel):
    lat: float
    lng: float


# ---------- Incidents ----------

class IncidentCreate(BaseModel):
    type: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    approximate_address: Optional[str] = None
    date: Optional[str] = None
    time: Optional[str] = None
    description: Optional[str] = None


class IncidentOut(BaseModel):
    id: str
    type: str
    approximate_address: Optional[str]
    date: Optional[str]
    time: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


# ---------- AI / Safety evaluation ----------

class AudioAnalyzeRequest(BaseModel):
    journey_id: str
    transcript: Optional[str] = None
    simulated_event: Optional[str] = None  # help, bachao, scream


class SafetyEvaluateRequest(BaseModel):
    journey_id: str
    audio_keyword_hits: int = 0
    scream_detected: bool = False
    route_deviation_pct: float = 0.0
    unexpected_stop: bool = False
    abnormal_motion: bool = False
    high_risk_area: bool = False


class SafetyEvaluateResponse(BaseModel):
    risk_score: int
    status_level: str  # safe, suspicious, high_risk, emergency
    breakdown: dict
    signals_detected: List[str]


class EmergencyTrigger(BaseModel):
    journey_id: str
    risk_score: int
    detected_signals: List[str] = []
    manual: bool = False


class EmergencyAlertOut(BaseModel):
    id: str
    journey_id: str
    risk_score: int
    detected_signals: Optional[Any]
    status: str
    is_demo: bool
    created_at: datetime

    class Config:
        from_attributes = True
