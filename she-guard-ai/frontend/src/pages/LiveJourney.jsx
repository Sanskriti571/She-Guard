import React, { useEffect, useState, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Shield, X, Hospital, Pill } from 'lucide-react'
import { journeysApi, resourcesApi, safetyApi, audioApi } from '../services/api.js'
import MapView from '../components/MapView.jsx'
import JourneyTracker from '../components/JourneyTracker.jsx'
import DemoControls from '../components/DemoControls.jsx'
import SOSButton from '../components/SOSButton.jsx'
import EmergencyModal from '../components/EmergencyModal.jsx'
import { useDemo } from '../context/DemoContext.jsx'
import { riskLevel } from '../utils/risk.js'

export default function LiveJourney() {
  const { journeyId } = useParams()
  const navigate = useNavigate()
  const { demoMode } = useDemo()

  const [journey, setJourney] = useState(null)
  const [nearest, setNearest] = useState(null)
  const [audioEnabled, setAudioEnabled] = useState(false)
  const [signals, setSignals] = useState({
    audioHits: 0, scream: false, deviationPct: 0, unexpectedStop: false, abnormalMotion: false, highRiskArea: false,
  })
  const [riskScore, setRiskScore] = useState(0)
  const [emergencyOpen, setEmergencyOpen] = useState(false)
  const [detectedSignalsList, setDetectedSignalsList] = useState([])
  const [elapsedSec, setElapsedSec] = useState(0)
  const simInterval = useRef(null)

  useEffect(() => {
    journeysApi.get(journeyId).then((res) => setJourney(res.data))
  }, [journeyId])

  useEffect(() => {
    if (!journey) return
    resourcesApi.nearest(journey.current_lat || journey.dest_lat, journey.current_lng || journey.dest_lng).then((res) => setNearest(res.data))
  }, [journey?.id])

  // Simulated location movement along the selected route (demo mode)
  useEffect(() => {
    if (!journey?.selected_route || !demoMode) return
    const coords = journey.selected_route.coordinates
    let idx = 0
    simInterval.current = setInterval(() => {
      idx = Math.min(idx + 1, coords.length - 1)
      const [lat, lng] = coords[idx]
      setJourney((j) => ({ ...j, current_lat: lat, current_lng: lng }))
      journeysApi.updateLocation(journeyId, lat, lng).catch(() => {})
      setElapsedSec((s) => s + 3)
    }, 3000)
    return () => clearInterval(simInterval.current)
  }, [journey?.selected_route, demoMode])

  const evaluateSignals = useCallback(async (next) => {
    const merged = { ...signals, ...next }
    setSignals(merged)
    const res = await safetyApi.evaluate({
      journey_id: journeyId,
      audio_keyword_hits: merged.audioHits,
      scream_detected: merged.scream,
      route_deviation_pct: merged.deviationPct,
      unexpected_stop: merged.unexpectedStop,
      abnormal_motion: merged.abnormalMotion,
      high_risk_area: merged.highRiskArea,
    })
    setRiskScore(res.data.risk_score)
    setDetectedSignalsList(res.data.signals_detected)
    if (res.data.status_level === 'emergency') {
      setEmergencyOpen(true)
    }
  }, [signals, journeyId])

  function handleKeywordDetected() {
    evaluateSignals({ audioHits: signals.audioHits + 1 })
  }

  function handleDemoTrigger(key) {
    if (key === 'help' || key === 'bachao') {
      audioApi.analyze({ journey_id: journeyId, simulated_event: key }).catch(() => {})
      evaluateSignals({ audioHits: signals.audioHits + 1 })
    } else if (key === 'scream') {
      audioApi.analyze({ journey_id: journeyId, simulated_event: 'scream' }).catch(() => {})
      evaluateSignals({ scream: true })
    } else if (key === 'fall') {
      evaluateSignals({ abnormalMotion: true })
    } else if (key === 'deviation') {
      evaluateSignals({ deviationPct: 35 })
    }
  }

  async function handleSOS() {
    const res = await safetyApi.triggerEmergency({ journey_id: journeyId, risk_score: 100, detected_signals: [], manual: true })
    return res.data
  }

  async function handleSendAlertNow() {
    const res = await safetyApi.triggerEmergency({
      journey_id: journeyId, risk_score: riskScore, detected_signals: detectedSignalsList,
    })
    return res.data
  }

  function handleImSafe() {
    setEmergencyOpen(false)
    setSignals({ audioHits: 0, scream: false, deviationPct: 0, unexpectedStop: false, abnormalMotion: false, highRiskArea: false })
    setRiskScore(0)
    setDetectedSignalsList([])
  }

  async function handleEndJourney() {
    clearInterval(simInterval.current)
    await journeysApi.end(journeyId)
    navigate('/dashboard')
  }

  if (!journey) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-base-bg">
        <div className="w-10 h-10 rounded-full border-2 border-brand-indigo border-t-transparent animate-spin" />
      </div>
    )
  }

  const level = riskLevel(riskScore)
  const mins = Math.floor(elapsedSec / 60)
  const secs = elapsedSec % 60

  return (
    <div className="min-h-screen relative bg-base-bg">
      {/* Full screen map */}
      <div className="absolute inset-0">
        <MapView
          center={[journey.current_lat || journey.start_lat || 28.6139, journey.current_lng || journey.start_lng || 77.209]}
          routes={journey.selected_route ? [journey.selected_route] : []}
          selectedRouteId={journey.selected_route?.id}
          userPosition={journey.current_lat ? [journey.current_lat, journey.current_lng] : null}
          height="100vh"
          className="!rounded-none !border-0"
        />
      </div>

      {/* Top header */}
      <div className="absolute top-0 left-0 right-0 p-4 flex items-start justify-between gap-3 z-20">
        <div className="glass-card px-4 py-3 flex items-center gap-3">
          <Shield className="w-5 h-5 text-safe animate-pulse-slow" />
          <div>
            <p className="text-sm font-medium">🛡️ AI Protection Active</p>
            <p className="text-[11px] text-white/40">
              {mins}:{secs.toString().padStart(2, '0')} elapsed · Current Safety Score: <span className={level.color}>{100 - riskScore}</span>
            </p>
          </div>
        </div>
        <button onClick={handleEndJourney} className="glass-card px-3 py-3 text-white/60 hover:text-white">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Floating nearest safety cards */}
      <div className="absolute top-24 left-4 flex flex-col gap-2 z-10 max-w-[220px]">
        {nearest?.police_station && (
          <FloatingCard emoji="🚔" label="Nearest Police" value={`${nearest.police_station.distance_km} km away`} />
        )}
        {nearest?.hospital && (
          <FloatingCard emoji="🏥" label="Nearest Hospital" value={`${nearest.hospital.distance_km} km away`} />
        )}
        {nearest?.medical_store && (
          <FloatingCard emoji="💊" label="Nearest Medical Store" value={`${nearest.medical_store.distance_km} km away`} />
        )}
      </div>

      {/* Bottom panel */}
      <div className="absolute bottom-0 left-0 right-0 p-4 space-y-3 z-20 max-w-xl">
        <JourneyTracker
          audioEnabled={audioEnabled}
          onKeywordDetected={handleKeywordDetected}
          deviationPct={signals.deviationPct}
          riskScore={riskScore}
        />
        <div className="flex items-center gap-2">
          <button
            onClick={() => setAudioEnabled((v) => !v)}
            className={`text-xs px-4 py-2 rounded-full border transition-all ${
              audioEnabled ? 'bg-brand-indigo/20 border-brand-indigo/50 text-white' : 'bg-white/5 border-white/10 text-white/50'
            }`}
          >
            {audioEnabled ? 'Audio Protection: On' : 'Enable Audio Protection'}
          </button>
        </div>
        <DemoControls onTrigger={handleDemoTrigger} visible={demoMode} />
      </div>

      <SOSButton onSendSOS={handleSOS} />

      <EmergencyModal
        open={emergencyOpen}
        signals={detectedSignalsList}
        riskScore={riskScore}
        onSafe={handleImSafe}
        onSendNow={handleSendAlertNow}
        onSent={() => setEmergencyOpen(false)}
      />
    </div>
  )
}

function FloatingCard({ emoji, label, value }) {
  return (
    <div className="glass-card px-3.5 py-2.5 text-xs">
      <p className="text-white/40 mb-0.5">{emoji} {label}</p>
      <p className="font-medium">{value}</p>
    </div>
  )
}
