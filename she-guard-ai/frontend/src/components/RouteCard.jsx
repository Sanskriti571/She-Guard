import React from 'react'
import { Clock, MapPin, ShieldAlert, ChevronRight } from 'lucide-react'
import { routeTierMeta } from '../utils/risk.js'

export default function RouteCard({ route, selected, onSelect }) {
  const meta = routeTierMeta(route.risk_tier)

  return (
    <button
      onClick={() => onSelect(route)}
      className={`w-full text-left glass-card glass-card-hover p-5 transition-all ${
        selected ? 'border-brand-indigo/60 ring-2 ring-brand-indigo/30 bg-white/[0.08]' : ''
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="text-xs text-white/40 mb-1">{route.label}</p>
          <span className={meta.badge}>
            {meta.emoji} {meta.label}
          </span>
        </div>
        <div className="text-right">
          <p className={`text-2xl font-display font-semibold ${meta.color}`}>{route.risk_score}</p>
          <p className="text-[10px] text-white/40">Risk Score /100</p>
        </div>
      </div>

      <div className="flex items-center gap-4 text-sm text-white/60 mb-3">
        <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {route.duration_min} min</span>
        <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {route.distance_km} km</span>
      </div>

      <p className="text-xs text-white/50 leading-relaxed mb-2">{route.explanation}</p>

      <div className="flex items-center justify-between pt-2 border-t border-white/5">
        <div className="flex items-center gap-3 text-[11px] text-white/40">
          <span>🚔 {route.police_count}</span>
          <span>🏥 {route.hospital_count}</span>
          <span>💊 {route.medical_store_count}</span>
          {route.incident_count > 0 && (
            <span className="flex items-center gap-1 text-danger/80">
              <ShieldAlert className="w-3 h-3" /> {route.incident_count}
            </span>
          )}
        </div>
        <ChevronRight className={`w-4 h-4 transition-transform ${selected ? 'text-brand-indigo translate-x-0.5' : 'text-white/20'}`} />
      </div>
    </button>
  )
}
