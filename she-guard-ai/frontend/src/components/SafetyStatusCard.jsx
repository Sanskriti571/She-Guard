import React from 'react'
import { ShieldCheck, MapPin, Radar } from 'lucide-react'
import { riskLevel } from '../utils/risk.js'

export default function SafetyStatusCard({ score = 8, nearbyCount = 6, monitoring = false }) {
  const level = riskLevel(score)

  return (
    <div className="glass-card p-6 md:p-8 relative overflow-hidden">
      <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-safe/10 blur-3xl pointer-events-none" />
      <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${level.tier === 'safe' ? 'bg-safe/15' : 'bg-danger/15'}`}>
            <ShieldCheck className={`w-7 h-7 ${level.color}`} />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-white/40 mb-1">Current Status</p>
            <h3 className={`text-xl md:text-2xl font-display font-semibold ${level.color}`}>
              You are currently {level.tier === 'safe' ? 'safe' : level.label.toLowerCase()}
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 md:gap-8">
          <div className="flex flex-col items-center md:items-start gap-1">
            <MapPin className="w-4 h-4 text-white/40" />
            <p className="text-xs text-white/40">Location</p>
            <p className="text-sm font-medium">Tracking active</p>
          </div>
          <div className="flex flex-col items-center md:items-start gap-1">
            <Radar className={`w-4 h-4 ${monitoring ? 'text-brand-indigo animate-pulse' : 'text-white/40'}`} />
            <p className="text-xs text-white/40">AI Monitoring</p>
            <p className="text-sm font-medium">{monitoring ? 'Active' : 'Standby'}</p>
          </div>
          <div className="flex flex-col items-center md:items-start gap-1">
            <ShieldCheck className="w-4 h-4 text-white/40" />
            <p className="text-xs text-white/40">Safe Places Nearby</p>
            <p className="text-sm font-medium">{nearbyCount} within 3 km</p>
          </div>
        </div>
      </div>
    </div>
  )
}
