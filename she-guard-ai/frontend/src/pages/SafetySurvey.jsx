import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ShieldCheck, CheckCircle2, ArrowRight } from 'lucide-react'
import { surveyApi } from '../services/api.js'
import { useAuth } from '../context/AuthContext.jsx'

const INCIDENT_TYPES = ['Assault', 'Harassment', 'Robbery', 'Sexual Violence', 'Other']

export default function SafetySurvey() {
  const [step, setStep] = useState('question') // question, details, success
  const [hadIncident, setHadIncident] = useState(null)
  const [form, setForm] = useState({ incident_type: '', incident_date: '', incident_time: '', description: '' })
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()
  const { updateUser } = useAuth()

  async function finish(payload) {
    setSubmitting(true)
    try {
      await surveyApi.submit(payload)
      updateUser({ survey_completed: true })
      setStep('success')
    } finally {
      setSubmitting(false)
    }
  }

  function handleNo() {
    setHadIncident(false)
    finish({ had_incident: false, skipped: false })
  }

  function handleYes() {
    setHadIncident(true)
    setStep('details')
  }

  function handleSkip() {
    finish({ skipped: true })
  }

  async function handleDetailsSubmit(e) {
    e.preventDefault()
    await finish({
      had_incident: true,
      skipped: false,
      incident_type: form.incident_type,
      incident_date: form.incident_date,
      incident_time: form.incident_time,
      description: form.description,
    })
  }

  const progress = step === 'question' ? 33 : step === 'details' ? 66 : 100

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-lg">
        <div className="flex items-center gap-2 mb-8 justify-center">
          <ShieldCheck className="w-5 h-5 text-brand-indigo" />
          <span className="font-display font-semibold">Safety Awareness Survey</span>
        </div>

        <div className="w-full h-1.5 rounded-full bg-white/10 mb-8 overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-brand-indigo to-brand-purple"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>

        <AnimatePresence mode="wait">
          {step === 'question' && (
            <motion.div key="q" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="glass-card p-8 text-center">
              <h2 className="text-lg font-semibold mb-2">
                Has any safety-related incident occurred in your locality within the last 3 months?
              </h2>
              <p className="text-xs text-white/40 mb-8">Your information is used only for anonymous safety risk analysis.</p>
              <div className="flex gap-3 justify-center">
                <button onClick={handleNo} className="btn-secondary px-10">No</button>
                <button onClick={handleYes} className="btn-primary px-10">Yes</button>
              </div>
              <button onClick={handleSkip} className="text-xs text-white/30 hover:text-white/60 mt-6">
                Skip Survey
              </button>
            </motion.div>
          )}

          {step === 'details' && (
            <motion.form
              key="d"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              onSubmit={handleDetailsSubmit}
              className="glass-card p-8 space-y-5"
            >
              <div>
                <label className="text-xs text-white/50 mb-2 block">Incident Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {INCIDENT_TYPES.map((t) => (
                    <button
                      type="button"
                      key={t}
                      onClick={() => setForm({ ...form, incident_type: t })}
                      className={`text-sm rounded-xl px-3 py-2.5 border transition-all ${
                        form.incident_type === t
                          ? 'bg-brand-indigo/20 border-brand-indigo/50 text-white'
                          : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-white/50 mb-1.5 block">Incident Date</label>
                  <input type="date" className="input-field" value={form.incident_date} onChange={(e) => setForm({ ...form, incident_date: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs text-white/50 mb-1.5 block">Approximate Time</label>
                  <input type="time" className="input-field" value={form.incident_time} onChange={(e) => setForm({ ...form, incident_time: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="text-xs text-white/50 mb-1.5 block">Optional Description</label>
                <textarea rows={3} className="input-field resize-none" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <p className="text-[11px] text-white/30">Your information is used only for anonymous safety risk analysis.</p>
              <button type="submit" disabled={submitting} className="btn-primary w-full">
                {submitting ? 'Submitting…' : 'Continue'} <ArrowRight className="w-4 h-4" />
              </button>
            </motion.form>
          )}

          {step === 'success' && (
            <motion.div key="s" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-10 text-center">
              <div className="w-14 h-14 mx-auto rounded-full bg-safe/15 flex items-center justify-center mb-5">
                <CheckCircle2 className="w-7 h-7 text-safe" />
              </div>
              <h2 className="text-lg font-semibold mb-2">Thank you for helping us understand your locality.</h2>
              <p className="text-sm text-white/40 mb-8">Taking you to your dashboard…</p>
              <button onClick={() => navigate('/dashboard')} className="btn-primary w-full">
                Go to Dashboard <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
