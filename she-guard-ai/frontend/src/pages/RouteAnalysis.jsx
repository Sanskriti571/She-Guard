import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Shield, Hospital, Pill, Navigation2, ArrowRight, MapPin } from 'lucide-react'
import { journeysApi, resourcesApi } from '../services/api.js'
import MapView from '../components/MapView.jsx'
import RouteCard from '../components/RouteCard.jsx'
import { routeTierMeta } from '../utils/risk.js'

export default function RouteAnalysis() {
  const { journeyId } = useParams()
  const navigate = useNavigate()
  const [journey, setJourney] = useState(null)
  const [routes, setRoutes] = useState([])
  const [selected, setSelected] = useState(null)
  const [resources, setResources] = useState(null)
  const [loading, setLoading] = useState(true)
  const [starting, setStarting] = useState(false)

  useEffect(() => {
    async function load() {
      const jRes = await journeysApi.get(journeyId)
      setJourney(jRes.data)

      const aRes = await journeysApi.analyze(journeyId)
      setRoutes(aRes.data.routes)
      setSelected(aRes.data.routes[0])

      const rRes = await resourcesApi.nearby(jRes.data.dest_lat, jRes.data.dest_lng)
      setResources(rRes.data)
      setLoading(false)
    }
    load()
  }, [journeyId])

  async function handleStartJourney() {
    setStarting(true)
    try {
      await journeysApi.selectRoute(journeyId, selected.id)
      await journeysApi.start(journeyId)
      navigate(`/journey/${journeyId}/live`)
    } finally {
      setStarting(false)
    }
  }

  if (loading || !journey) {
    return (
      <div className="max-w-6xl mx-auto py-24 text-center">
        <div className="w-10 h-10 rounded-full border-2 border-brand-indigo border-t-transparent animate-spin mx-auto mb-4" />
        <p className="text-white/40 text-sm">Analyzing routes for safety signals…</p>
      </div>
    )
  }

  const meta = routeTierMeta(selected?.risk_tier)

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-display font-semibold">Journey Safety Analysis</h1>
        <p className="text-white/40 mt-1 flex items-center gap-2 flex-wrap">
          <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {journey.start_location}</span>
          <ArrowRight className="w-3.5 h-3.5" />
          <span>{journey.destination}</span>
        </p>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-4">
          <MapView
            center={[journey.dest_lat || 28.6139, journey.dest_lng || 77.209]}
            routes={routes}
            selectedRouteId={selected?.id}
            height="440px"
          />
          {resources?.is_demo_data && (
            <p className="text-[11px] text-warn/70 text-center">
              Showing Demo Safety Data — connect a Places API key to show live nearby resources.
            </p>
          )}
        </div>

        <div className="lg:col-span-2 space-y-3">
          {routes.map((r) => (
            <RouteCard key={r.id} route={r} selected={selected?.id === r.id} onSelect={setSelected} />
          ))}
        </div>
      </div>

      {/* Nearby resources */}
      <div className="grid sm:grid-cols-3 gap-4">
        <ResourceGroup icon={Shield} title="Police Stations" emoji="🚔" items={resources?.police_stations} />
        <ResourceGroup icon={Hospital} title="Hospitals" emoji="🏥" items={resources?.hospitals} />
        <ResourceGroup icon={Pill} title="Medical Stores" emoji="💊" items={resources?.medical_stores} />
      </div>

      {/* Floating selection summary */}
      {selected && (
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="sticky bottom-4 glass-card p-5 flex flex-col sm:flex-row items-center justify-between gap-4 border-brand-indigo/30"
        >
          <div className="flex items-center gap-6">
            <div>
              <p className="text-[11px] text-white/40">Selected Route</p>
              <span className={meta.badge}>{meta.emoji} {meta.label.replace('Route', '').trim() || 'Route'}</span>
            </div>
            <div className="hidden sm:block text-sm text-white/60">
              <p>{selected.distance_km} km · {selected.duration_min} min</p>
            </div>
            <div>
              <p className="text-[11px] text-white/40">AI Safety Score</p>
              <p className={`font-display font-semibold ${meta.color}`}>{100 - selected.risk_score}/100</p>
            </div>
          </div>
          <button onClick={handleStartJourney} disabled={starting} className="btn-primary w-full sm:w-auto">
            <Navigation2 className="w-4 h-4" /> {starting ? 'Starting…' : 'Start Protected Journey'}
          </button>
        </motion.div>
      )}
    </div>
  )
}

function ResourceGroup({ icon: Icon, title, emoji, items = [] }) {
  return (
    <div className="glass-card p-5">
      <p className="text-sm font-medium mb-3 flex items-center gap-2">{emoji} {title}</p>
      <div className="space-y-2">
        {(items || []).slice(0, 3).map((it, i) => (
          <div key={i} className="flex items-center justify-between text-xs">
            <span className="text-white/70">{it.name}</span>
            <span className="text-white/40">{it.distance_km} km</span>
          </div>
        ))}
        {(!items || items.length === 0) && <p className="text-xs text-white/30">No data available</p>}
      </div>
    </div>
  )
}
