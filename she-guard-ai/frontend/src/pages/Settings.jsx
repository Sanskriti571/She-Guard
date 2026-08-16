import React from 'react'
import { FlaskConical, User, Shield, Info } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useDemo } from '../context/DemoContext.jsx'

export default function Settings() {
  const { user } = useAuth()
  const { demoMode, toggleDemoMode } = useDemo()

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-display font-semibold">Settings</h1>
        <p className="text-white/40 mt-1">Manage your profile and app preferences.</p>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center gap-2 mb-4">
          <User className="w-4 h-4 text-brand-indigo" />
          <p className="text-sm font-medium">Profile</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <InfoRow label="Name" value={user?.name} />
          <InfoRow label="Username" value={user?.username} />
          <InfoRow label="Email" value={user?.email} />
          <InfoRow label="Phone" value={user?.phone || '—'} />
        </div>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-brand-purple" />
            <p className="text-sm font-medium">Demo Mode</p>
          </div>
          <button
            onClick={() => toggleDemoMode()}
            className={`w-12 h-6 rounded-full transition-all relative ${demoMode ? 'bg-brand-indigo' : 'bg-white/10'}`}
          >
            <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all ${demoMode ? 'left-6' : 'left-0.5'}`} />
          </button>
        </div>
        <p className="text-xs text-white/40">
          When enabled, Hackathon Demo Controls appear during live journeys to simulate distress signals,
          motion anomalies, and route deviation — without needing real hardware or API access.
        </p>
        {demoMode && (
          <p className="text-[11px] text-warn bg-warn/10 border border-warn/20 rounded-lg px-3 py-1.5 inline-block mt-3">
            DEMO MODE ACTIVE
          </p>
        )}
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center gap-2 mb-3">
          <Shield className="w-4 h-4 text-safe" />
          <p className="text-sm font-medium">Privacy & Safety</p>
        </div>
        <ul className="space-y-2 text-xs text-white/50">
          <li className="flex gap-2"><Info className="w-3.5 h-3.5 shrink-0 mt-0.5" /> Audio monitoring only works after explicit permission and while a journey is active.</li>
          <li className="flex gap-2"><Info className="w-3.5 h-3.5 shrink-0 mt-0.5" /> Location sharing is fully user-controlled.</li>
          <li className="flex gap-2"><Info className="w-3.5 h-3.5 shrink-0 mt-0.5" /> SHE-GUARD AI provides safety assistance and risk estimation — it does not guarantee prevention of crime.</li>
          <li className="flex gap-2"><Info className="w-3.5 h-3.5 shrink-0 mt-0.5" /> Simulated or demo alerts are always clearly labeled and never represented as real emergency dispatch.</li>
        </ul>
      </div>
    </div>
  )
}

function InfoRow({ label, value }) {
  return (
    <div>
      <p className="text-white/30 text-xs mb-0.5">{label}</p>
      <p className="text-white/80">{value}</p>
    </div>
  )
}
