import React, { useEffect, useState } from 'react'
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
  BarChart, Bar, PieChart, Pie, Cell,
} from 'recharts'
import { journeysApi } from '../services/api.js'

const RISK_TREND = [
  { day: 'Mon', score: 22 }, { day: 'Tue', score: 18 }, { day: 'Wed', score: 35 },
  { day: 'Thu', score: 28 }, { day: 'Fri', score: 42 }, { day: 'Sat', score: 30 }, { day: 'Sun', score: 15 },
]

const HOURLY_SAFETY = [
  { hour: '6am', risk: 12 }, { hour: '9am', risk: 18 }, { hour: '12pm', risk: 15 },
  { hour: '3pm', risk: 20 }, { hour: '6pm', risk: 38 }, { hour: '9pm', risk: 55 }, { hour: '12am', risk: 68 },
]

const INCIDENT_BREAKDOWN = [
  { name: 'Harassment', value: 8, color: '#F5B454' },
  { name: 'Robbery', value: 4, color: '#F5455C' },
  { name: 'Assault', value: 2, color: '#fb923c' },
  { name: 'Other', value: 3, color: '#6C63FF' },
]

export default function SafetyInsights() {
  const [journeys, setJourneys] = useState([])

  useEffect(() => {
    journeysApi.list().then((res) => setJourneys(res.data)).catch(() => {})
  }, [])

  const safestHour = HOURLY_SAFETY.reduce((min, h) => (h.risk < min.risk ? h : min), HOURLY_SAFETY[0])

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-display font-semibold">Safety Insights</h1>
        <p className="text-white/40 mt-1">Trends from your journeys and locality safety signals.</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <StatCard label="Journeys Completed" value={journeys.filter((j) => j.status === 'completed').length} />
        <StatCard label="Safest Time to Travel" value={safestHour.hour} />
        <StatCard label="Avg Risk Score" value={Math.round(RISK_TREND.reduce((a, b) => a + b.score, 0) / RISK_TREND.length)} />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="glass-card p-6">
          <p className="text-sm font-medium mb-4">Risk Trend — Past 7 Days</p>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={RISK_TREND}>
              <defs>
                <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.5} />
                  <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="day" stroke="rgba(255,255,255,0.3)" fontSize={12} />
              <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} />
              <Tooltip contentStyle={{ background: '#10182E', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} />
              <Area type="monotone" dataKey="score" stroke="#7C3AED" fill="url(#riskGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card p-6">
          <p className="text-sm font-medium mb-4">Safest Time to Travel</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={HOURLY_SAFETY}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="hour" stroke="rgba(255,255,255,0.3)" fontSize={12} />
              <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} />
              <Tooltip contentStyle={{ background: '#10182E', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} />
              <Bar dataKey="risk" radius={[6, 6, 0, 0]}>
                {HOURLY_SAFETY.map((entry, i) => (
                  <Cell key={i} fill={entry.risk > 50 ? '#F5455C' : entry.risk > 25 ? '#F5B454' : '#34D399'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card p-6 lg:col-span-2">
          <p className="text-sm font-medium mb-4">Incidents Around Frequently Used Locations</p>
          <div className="flex flex-col sm:flex-row items-center gap-8">
            <ResponsiveContainer width={180} height={180}>
              <PieChart>
                <Pie data={INCIDENT_BREAKDOWN} dataKey="value" innerRadius={50} outerRadius={80} paddingAngle={3}>
                  {INCIDENT_BREAKDOWN.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#10182E', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2">
              {INCIDENT_BREAKDOWN.map((it) => (
                <div key={it.name} className="flex items-center gap-2 text-sm">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: it.color }} />
                  <span className="text-white/70">{it.name}</span>
                  <span className="text-white/30">({it.value})</span>
                </div>
              ))}
            </div>
          </div>
          <p className="text-[11px] text-warn/70 mt-4">Demo Safety Data — based on seeded incident reports.</p>
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value }) {
  return (
    <div className="glass-card p-5">
      <p className="text-2xl font-display font-semibold">{value}</p>
      <p className="text-xs text-white/40 mt-1">{label}</p>
    </div>
  )
}
