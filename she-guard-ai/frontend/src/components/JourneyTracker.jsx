import React from 'react'
import { Mic, Navigation, Smartphone, ShieldCheck } from 'lucide-react'
import { riskLevel } from '../utils/risk.js'
import AudioMonitor from './AudioMonitor.jsx'

export default function JourneyTracker({
  audioEnabled,
  onKeywordDetected,
  audioStatus = 'Normal',
  routeStatus = 'On Planned Route',
  deviationPct = 0,
  motionStatus = 'Motion Pattern Normal',
  riskScore = 0,
}) {
  const level = riskLevel(riskScore)

  return (
    <div className="glass-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs uppercase tracking-wide text-white/40">Live AI Monitoring</p>
        <span className={`flex items-center gap-1.5 text-xs font-medium ${level.color}`}>
          <span className={`w-2 h-2 rounded-full ${level.dot} ${level.tier !== 'safe' ? 'animate-pulse' : ''}`} />
          {level.tier === 'safe' ? '🟢 Safe' : level.tier === 'suspicious' ? '🟡 Suspicious Activity' : '🔴 Potential Emergency'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl bg-white/5 border border-white/10 p-3">
          <div className="flex items-center gap-2 mb-1.5">
            <Mic className="w-3.5 h-3.5 text-brand-indigo" />
            <span className="text-xs text-white/50">Audio</span>
          </div>
          <AudioMonitor enabled={audioEnabled} onKeywordDetected={onKeywordDetected} />
        </div>

        <div className="rounded-xl bg-white/5 border border-white/10 p-3">
          <div className="flex items-center gap-2 mb-1.5">
            <Navigation className="w-3.5 h-3.5 text-brand-indigo" />
            <span className="text-xs text-white/50">Route</span>
          </div>
          <p className="text-xs text-white/80">📍 {routeStatus}</p>
          {deviationPct > 0 && <p className="text-[10px] text-warn mt-1">{deviationPct.toFixed(0)}% deviation</p>}
        </div>

        <div className="rounded-xl bg-white/5 border border-white/10 p-3">
          <div className="flex items-center gap-2 mb-1.5">
            <Smartphone className="w-3.5 h-3.5 text-brand-indigo" />
            <span className="text-xs text-white/50">Motion</span>
          </div>
          <p className="text-xs text-white/80">📱 {motionStatus}</p>
        </div>
      </div>
    </div>
  )
}
