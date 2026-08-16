"""
Multi-signal AI Situation Understanding engine.

This is the core of SHE-GUARD AI's philosophy: never trigger an emergency
from a single random signal. Instead, combine audio, route, motion, and
context signals into one deterministic risk score, then classify it.

The weights below are intentionally configurable so a real ML model can
later replace this deterministic scorer without changing the API contract.
"""

from typing import List, Tuple, Dict

# ---- Configurable signal weights (points added to risk score 0-100) ----
WEIGHTS = {
    "audio_keyword_repeated": 40,   # distress keyword ("help"/"bachao") 2+ times in window
    "audio_keyword_single": 15,     # a single distress keyword detection
    "scream_detected": 30,
    "major_route_deviation": 20,    # deviation above threshold
    "unexpected_stop": 12,
    "abnormal_motion": 25,          # e.g. simulated fall / strong impact
    "high_risk_area": 15,
}

# Route-level risk formula weights (used for pre-journey route scoring)
ROUTE_WEIGHTS = {
    "incident_risk": 0.45,
    "police_gap": 0.20,
    "hospital_gap": 0.15,
    "medical_gap": 0.10,
    "isolation": 0.10,
}

THRESHOLDS = [
    (0, 29, "safe"),
    (30, 59, "suspicious"),
    (60, 79, "high_risk"),
    (80, 100, "emergency"),
]


def classify(score: int) -> str:
    score = max(0, min(100, score))
    for lo, hi, label in THRESHOLDS:
        if lo <= score <= hi:
            return label
    return "emergency"


def evaluate_situation(
    audio_keyword_hits: int = 0,
    scream_detected: bool = False,
    route_deviation_pct: float = 0.0,
    unexpected_stop: bool = False,
    abnormal_motion: bool = False,
    high_risk_area: bool = False,
) -> Tuple[int, str, Dict[str, int], List[str]]:
    """
    Combine multiple safety signals into a single risk score.
    Returns (score, status_level, breakdown, human_readable_signals)
    """
    breakdown: Dict[str, int] = {}
    signals: List[str] = []

    if audio_keyword_hits >= 2:
        breakdown["audio_keyword_repeated"] = WEIGHTS["audio_keyword_repeated"]
        signals.append(f"Distress keyword detected {audio_keyword_hits} times")
    elif audio_keyword_hits == 1:
        breakdown["audio_keyword_single"] = WEIGHTS["audio_keyword_single"]
        signals.append("Distress keyword detected once")

    if scream_detected:
        breakdown["scream_detected"] = WEIGHTS["scream_detected"]
        signals.append("Loud scream detected")

    if route_deviation_pct >= 25:
        breakdown["major_route_deviation"] = WEIGHTS["major_route_deviation"]
        signals.append(f"Major route deviation ({route_deviation_pct:.0f}%)")

    if unexpected_stop:
        breakdown["unexpected_stop"] = WEIGHTS["unexpected_stop"]
        signals.append("Unexpected prolonged stop detected")

    if abnormal_motion:
        breakdown["abnormal_motion"] = WEIGHTS["abnormal_motion"]
        signals.append("Abnormal motion pattern detected")

    if high_risk_area:
        breakdown["high_risk_area"] = WEIGHTS["high_risk_area"]
        signals.append("Currently in a higher-risk area")

    score = sum(breakdown.values())
    score = max(0, min(100, score))
    status_level = classify(score)

    return score, status_level, breakdown, signals


def compute_route_risk(
    incident_count: int,
    police_count: int,
    hospital_count: int,
    medical_count: int,
    isolation_factor: float,
) -> int:
    """
    Deterministic 0-100 risk score for a single candidate route.
    Higher incident density = higher risk. More safety resources = lower risk.
    """
    # Normalize incident count (cap at 10 incidents = max risk contribution)
    incident_risk = min(incident_count / 10, 1.0)

    # Coverage gap: fewer nearby resources => higher gap => higher risk
    police_gap = max(0.0, 1.0 - min(police_count / 4, 1.0))
    hospital_gap = max(0.0, 1.0 - min(hospital_count / 4, 1.0))
    medical_gap = max(0.0, 1.0 - min(medical_count / 4, 1.0))

    isolation = max(0.0, min(isolation_factor, 1.0))

    raw = (
        ROUTE_WEIGHTS["incident_risk"] * incident_risk
        + ROUTE_WEIGHTS["police_gap"] * police_gap
        + ROUTE_WEIGHTS["hospital_gap"] * hospital_gap
        + ROUTE_WEIGHTS["medical_gap"] * medical_gap
        + ROUTE_WEIGHTS["isolation"] * isolation
    )
    return round(raw * 100)


def route_risk_tier(score: int) -> str:
    if score <= 35:
        return "safe"
    if score <= 60:
        return "balanced"
    return "high_risk"


def explain_route(
    label: str,
    score: int,
    incident_count: int,
    police_count: int,
    hospital_count: int,
) -> str:
    tier = route_risk_tier(score)
    if tier == "safe":
        base = f"{label} is a low-risk route"
    elif tier == "balanced":
        base = f"{label} has a moderate risk level"
    else:
        base = f"{label} carries a higher risk level"

    parts = [base]
    if incident_count > 0:
        parts.append(f"because {incident_count} safety incident(s) were reported nearby in the selected time window")
    else:
        parts.append("with no recent safety incidents reported nearby")

    if police_count >= 2 and hospital_count >= 2:
        parts.append("It has good access to hospitals and police stations")
    elif police_count == 0 and hospital_count == 0:
        parts.append("It has limited access to police stations and hospitals nearby")
    else:
        parts.append("It has partial access to nearby safety resources")

    return ". ".join(parts) + "."
