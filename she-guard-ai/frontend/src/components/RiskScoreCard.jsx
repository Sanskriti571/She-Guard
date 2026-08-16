import React from 'react'
import { riskLevel } from '../utils/risk.js'

export default function RiskScoreCard({ score = 0, title = 'AI Safety Score', subtitle }) {
  const level = riskLevel(score)
  const circumference = 2 * Math.PI * 42
  const offset = circumference - (score / 100) * circumference

  const strokeColor =
    level.tier === 'safe' ? '#34D399' : level.tier === 'suspicious' ? '#F5B454' : level.tier === 'high_risk' ? '#fb923c' : '#F5455C'

  return (
    <div className="glass-card p-6 flex items-center gap-6">
      <div className="relative w-24 h-24 shrink-0">
        <svg viewBox="0 0 100 100" className="w-24 h-24 -rotate-90">
          <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
          <circle
            cx="50" cy="50" r="42" fill="none"
            stroke={strokeColor}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.6s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center flex-col">
          <span className="text-xl font-display font-semibold">{score}</span>
          <span className="text-[10px] text-white/40">/ 100</span>
        </div>
      </div>
      <div>
        <p className="text-xs uppercase tracking-wide text-white/40 mb-1">{title}</p>
        <p className={`text-lg font-semibold ${level.color}`}>{level.label}</p>
        {subtitle && <p className="text-xs text-white/40 mt-1">{subtitle}</p>}
      </div>
    </div>
  )
}
