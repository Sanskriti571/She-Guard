import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  MapPinned, PlayCircle, UserPlus, FileWarning, Shield, Hospital, Pill, ShieldAlert, Route as RouteIcon,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import SafetyStatusCard from '../components/SafetyStatusCard.jsx'
import { journeysApi, resourcesApi } from '../services/api.js'
import { riskLevel, formatDate } from '../utils/risk.js'

const QUICK_ACTIONS = [
  { icon: MapPinned, label: 'Plan a Journey', to: '/journey/new', color: 'from-brand-indigo/20 to-brand-purple/20' },
  { icon: PlayCircle, label: 'Start Demo Journey', to: '/journey/new?demo=1', color: 'from-safe/15 to-brand-indigo/10' },
  { icon: UserPlus, label: 'Add Trusted Contact', to: '/contacts', color: 'from-brand-purple/20 to-brand-indigo/10' },
  { icon: FileWarning, label: 'Report Incident', to: '/incidents/report', color: 'from-warn/15 to-danger/10' },
]

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [journeys, setJourneys] = useState([])
  const [resources, setResources] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([journeysApi.list(), resourcesApi.nearby(28.6139, 77.209)])
      .then(([jRes, rRes]) => {
        setJourneys(jRes.data)
        setResources(rRes.data)
      })
      .finally(() => setLoading(false))
  }, [])

  const greeting = (() => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  })()

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-display font-semibold">
          {greeting}, {user?.name?.split(' ')[0] || 'there'} 👋
        </h1>
        <p className="text-white/40 mt-1">Let's make today's journey safer.</p>
      </div>

      <SafetyStatusCard score={5} nearbyCount={resources ? resources.police_stations.length + resources.hospitals.length : 6} />

      <div>
        <p className="text-sm font-medium text-white/60 mb-3">Quick Actions</p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {QUICK_ACTIONS.map((a) => (
            <motion.button
              key={a.label}
              whileHover={{ y: -3 }}
              onClick={() => navigate(a.to)}
              className="glass-card p-5 text-left"
            >
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${a.color} flex items-center justify-center mb-4`}>
                <a.icon className="w-5 h-5 text-white" />
              </div>
              <p className="text-sm font-medium">{a.label}</p>
            </motion.button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm font-medium text-white/60 mb-3">Safety Overview</p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <OverviewCard icon={Shield} label="Police Stations" value={resources?.police_stations?.length ?? '—'} demo={resources?.is_demo_data} />
          <OverviewCard icon={Hospital} label="Hospitals" value={resources?.hospitals?.length ?? '—'} demo={resources?.is_demo_data} />
          <OverviewCard icon={Pill} label="Medical Stores" value={resources?.medical_stores?.length ?? '—'} demo={resources?.is_demo_data} />
          <OverviewCard icon={ShieldAlert} label="Recent Local Incidents" value={0} demo={resources?.is_demo_data} />
        </div>
      </div>

      <div>
        <p className="text-sm font-medium text-white/60 mb-3">Recent Journeys</p>
        <div className="glass-card overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-white/30 text-sm">Loading…</div>
          ) : journeys.length === 0 ? (
            <div className="p-10 text-center">
              <RouteIcon className="w-8 h-8 text-white/20 mx-auto mb-3" />
              <p className="text-sm text-white/40 mb-4">No journeys yet. Plan your first protected journey.</p>
              <button onClick={() => navigate('/journey/new')} className="btn-primary !py-2 !px-5 text-sm">
                Plan a Journey
              </button>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-white/40 text-xs border-b border-white/10">
                  <th className="px-5 py-3 font-normal">Destination</th>
                  <th className="px-5 py-3 font-normal">Date</th>
                  <th className="px-5 py-3 font-normal">Risk Level</th>
                  <th className="px-5 py-3 font-normal">Status</th>
                </tr>
              </thead>
              <tbody>
                {journeys.map((j) => {
                  const level = riskLevel(j.current_risk_score || 0)
                  return (
                    <tr
                      key={j.id}
                      className="border-b border-white/5 last:border-0 hover:bg-white/[0.03] cursor-pointer"
                      onClick={() => navigate(j.status === 'active' ? `/journey/${j.id}/live` : `/journey/${j.id}/analysis`)}
                    >
                      <td className="px-5 py-3.5">{j.destination}</td>
                      <td className="px-5 py-3.5 text-white/50">{formatDate(j.created_at)}</td>
                      <td className={`px-5 py-3.5 ${level.color}`}>{level.label}</td>
                      <td className="px-5 py-3.5 capitalize text-white/60">{j.status}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}

function OverviewCard({ icon: Icon, label, value, demo }) {
  return (
    <div className="glass-card p-5">
      <Icon className="w-5 h-5 text-brand-indigo mb-3" />
      <p className="text-xl font-display font-semibold">{value}</p>
      <p className="text-xs text-white/40 mt-0.5">{label}</p>
      {demo && <p className="text-[10px] text-warn/70 mt-1">Demo Safety Data</p>}
    </div>
  )
}
