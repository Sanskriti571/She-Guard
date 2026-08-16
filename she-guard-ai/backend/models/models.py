import uuid
from datetime import datetime

from sqlalchemy import (
    Column, String, Integer, Float, Boolean, DateTime, ForeignKey, Text, JSON
)
from sqlalchemy.orm import relationship

from database import Base


def gen_id() -> str:
    return str(uuid.uuid4())


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=gen_id)
    name = Column(String, nullable=False)
    age = Column(Integer, nullable=True)
    address = Column(String, nullable=True)
    phone = Column(String, nullable=True)
    username = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    survey_completed = Column(Boolean, default=False)
    demo_mode = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    trusted_contacts = relationship("TrustedContact", back_populates="user", cascade="all, delete-orphan")
    journeys = relationship("Journey", back_populates="user", cascade="all, delete-orphan")
    emergency_alerts = relationship("EmergencyAlert", back_populates="user", cascade="all, delete-orphan")


class TrustedContact(Base):
    __tablename__ = "trusted_contacts"

    id = Column(String, primary_key=True, default=gen_id)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    name = Column(String, nullable=False)
    phone = Column(String, nullable=False)
    relationship_label = Column(String, nullable=True)
    is_primary = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="trusted_contacts")


class Journey(Base):
    __tablename__ = "journeys"

    id = Column(String, primary_key=True, default=gen_id)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    start_location = Column(String, nullable=False)
    start_lat = Column(Float, nullable=True)
    start_lng = Column(Float, nullable=True)
    destination = Column(String, nullable=False)
    dest_lat = Column(Float, nullable=True)
    dest_lng = Column(Float, nullable=True)
    vehicle_number = Column(String, nullable=True)
    travel_mode = Column(String, default="private_vehicle")
    selected_route = Column(JSON, nullable=True)
    routes = Column(JSON, nullable=True)
    status = Column(String, default="planned")  # planned, active, completed, emergency, cancelled
    current_lat = Column(Float, nullable=True)
    current_lng = Column(Float, nullable=True)
    current_risk_score = Column(Integer, default=0)
    route_deviation_pct = Column(Float, default=0.0)
    started_at = Column(DateTime, nullable=True)
    ended_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="journeys")
    safety_events = relationship("SafetyEvent", back_populates="journey", cascade="all, delete-orphan")
    emergency_alerts = relationship("EmergencyAlert", back_populates="journey", cascade="all, delete-orphan")


class Incident(Base):
    __tablename__ = "incidents"

    id = Column(String, primary_key=True, default=gen_id)
    reporter_id = Column(String, ForeignKey("users.id"), nullable=True)  # not exposed publicly
    type = Column(String, nullable=False)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    approximate_address = Column(String, nullable=True)
    date = Column(String, nullable=True)
    time = Column(String, nullable=True)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class SafetyEvent(Base):
    __tablename__ = "safety_events"

    id = Column(String, primary_key=True, default=gen_id)
    journey_id = Column(String, ForeignKey("journeys.id"), nullable=False)
    event_type = Column(String, nullable=False)  # audio, route, motion, context
    severity = Column(Integer, default=0)
    event_metadata = Column(JSON, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)

    journey = relationship("Journey", back_populates="safety_events")


class EmergencyAlert(Base):
    __tablename__ = "emergency_alerts"

    id = Column(String, primary_key=True, default=gen_id)
    journey_id = Column(String, ForeignKey("journeys.id"), nullable=False)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    risk_score = Column(Integer, default=0)
    detected_signals = Column(JSON, nullable=True)
    status = Column(String, default="pending")  # pending, sent, cancelled, resolved
    is_demo = Column(Boolean, default=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    journey = relationship("Journey", back_populates="emergency_alerts")
    user = relationship("User", back_populates="emergency_alerts")


class SafetySurvey(Base):
    __tablename__ = "safety_surveys"

    id = Column(String, primary_key=True, default=gen_id)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    had_incident = Column(Boolean, nullable=True)
    incident_type = Column(String, nullable=True)
    incident_date = Column(String, nullable=True)
    incident_time = Column(String, nullable=True)
    description = Column(Text, nullable=True)
    skipped = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
