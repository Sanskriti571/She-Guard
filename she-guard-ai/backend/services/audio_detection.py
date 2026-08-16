"""
Audio distress detection service.

In production this would connect to a real speech/audio pipeline
(e.g. a Whisper-compatible backend, or the browser's Web Speech API
transcript posted from the frontend). For the hackathon build, this
module performs keyword matching on a transcript, and also accepts
simulated events from the Demo Mode controls.
"""
from typing import Optional, Dict

DISTRESS_KEYWORDS_EN = ["help", "help me", "stop", "leave me alone"]
DISTRESS_KEYWORDS_HI = ["bachao", "bachao mujhe", "madad"]

ALL_KEYWORDS = DISTRESS_KEYWORDS_EN + DISTRESS_KEYWORDS_HI


def analyze_transcript(transcript: Optional[str]) -> Dict:
    if not transcript:
        return {"keyword_detected": False, "matched_keywords": [], "scream_detected": False}

    lowered = transcript.lower()
    matched = [kw for kw in ALL_KEYWORDS if kw in lowered]
    return {
        "keyword_detected": len(matched) > 0,
        "matched_keywords": matched,
        "scream_detected": False,
    }


def analyze_simulated_event(event: Optional[str]) -> Dict:
    """Handles Hackathon Demo Controls: simulate 'HELP', 'BACHAO', or 'Loud Scream'."""
    if not event:
        return {"keyword_detected": False, "matched_keywords": [], "scream_detected": False}

    event = event.lower()
    if event in ("help", "help_detected"):
        return {"keyword_detected": True, "matched_keywords": ["help"], "scream_detected": False}
    if event in ("bachao", "bachao_detected"):
        return {"keyword_detected": True, "matched_keywords": ["bachao"], "scream_detected": False}
    if event in ("scream", "loud_scream"):
        return {"keyword_detected": False, "matched_keywords": [], "scream_detected": True}

    return {"keyword_detected": False, "matched_keywords": [], "scream_detected": False}
