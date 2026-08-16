import React, { useState } from 'react'
import { CheckCircle2, ShieldQuestion } from 'lucide-react'
import { incidentsApi } from '../services/api.js'

const TYPES = ['Assault', 'Harassment', 'Robbery', 'Sexual Violence', 'Other']

export default function IncidentReport() {
  const [form, setForm] = useState({ type: '', approximate_address: '', date: '', time: '', description: '' })
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    try {
      await incidentsApi.report(form)
      setDone(true)
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <div className="max-w-lg mx-auto py-16 text-center glass-card p-10">
        <CheckCircle2 className="w-10 h-10 text-safe mx-auto mb-4" />
        <h2 className="text-lg font-semibold mb-2">Report submitted anonymously</h2>
        <p className="text-sm text-white/40 mb-6">Thank you — this helps improve route safety analysis for everyone nearby.</p>
        <button onClick={() => { setDone(false); setForm({ type: '', approximate_address: '', date: '', time: '', description: '' }) }} className="btn-secondary">
          Report Another Incident
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-display font-semibold">Report an Incident</h1>
        <p className="text-white/40 mt-1">Reports are anonymous and used only for aggregated route risk analysis.</p>
      </div>

      <form onSubmit={handleSubmit} className="glass-card p-7 space-y-5">
        <div>
          <label className="text-xs text-white/50 mb-2 block">Incident Type</label>
          <div className="grid grid-cols-2 gap-2">
            {TYPES.map((t) => (
              <button
                type="button"
                key={t}
                onClick={() => setForm({ ...form, type: t })}
                className={`text-sm rounded-xl px-3 py-2.5 border transition-all ${
                  form.type === t ? 'bg-brand-indigo/20 border-brand-indigo/50 text-white' : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-xs text-white/50 mb-1.5 block">Approximate Location</label>
          <input className="input-field" value={form.approximate_address} onChange={(e) => setForm({ ...form, approximate_address: e.target.value })} placeholder="e.g. Near Sector 12 Metro Station" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-white/50 mb-1.5 block">Date</label>
            <input type="date" className="input-field" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </div>
          <div>
            <label className="text-xs text-white/50 mb-1.5 block">Approximate Time</label>
            <input type="time" className="input-field" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
          </div>
        </div>
        <div>
          <label className="text-xs text-white/50 mb-1.5 block">Optional Description</label>
          <textarea rows={3} className="input-field resize-none" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>

        <div className="flex items-start gap-2 text-xs text-white/40 bg-white/5 border border-white/10 rounded-xl p-3">
          <ShieldQuestion className="w-4 h-4 shrink-0 mt-0.5" />
          Your identity is never exposed publicly. This information is used only for anonymous safety risk analysis.
        </div>

        <button type="submit" disabled={submitting || !form.type} className="btn-primary w-full">
          {submitting ? 'Submitting…' : 'Submit Report'}
        </button>
      </form>
    </div>
  )
}
