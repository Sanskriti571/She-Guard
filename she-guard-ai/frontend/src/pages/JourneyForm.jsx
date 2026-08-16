import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { MapPin, Navigation, Car, Bike, Bus, Footprints, Star, Plus, ArrowRight, ArrowLeft } from 'lucide-react'
import { journeysApi, contactsApi } from '../services/api.js'

const TRAVEL_MODES = [
  { key: 'private_vehicle', label: 'Private Vehicle', icon: Car },
  { key: 'cab', label: 'Cab', icon: Car },
  { key: 'auto', label: 'Auto', icon: Bike },
  { key: 'public_transport', label: 'Public Transport', icon: Bus },
  { key: 'walking', label: 'Walking', icon: Footprints },
]

export default function JourneyForm() {
  const [step, setStep] = useState(1)
  const [route, setRoute] = useState({ start_location: '', destination: '', start_lat: null, start_lng: null, dest_lat: null, dest_lng: null })
  const [travel, setTravel] = useState({ vehicle_number: '', travel_mode: 'private_vehicle' })
  const [existingContacts, setExistingContacts] = useState([])
  const [newContacts, setNewContacts] = useState([{ name: '', phone: '', relationship_label: '', is_primary: true }])
  const [locating, setLocating] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    contactsApi.list().then((res) => setExistingContacts(res.data)).catch(() => {})
  }, [])

  function useCurrentLocation() {
    setLocating(true)
    if (!navigator.geolocation) {
      setLocating(false)
      alert('Geolocation is not supported by your browser. Please enter your location manually.')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setRoute((r) => ({ ...r, start_location: 'Current Location', start_lat: pos.coords.latitude, start_lng: pos.coords.longitude }))
        setLocating(false)
      },
      () => {
        setLocating(false)
        alert('Location permission denied. Please enter your start location manually.')
      }
    )
  }

  function updateContact(i, field, value) {
    setNewContacts((cs) => cs.map((c, idx) => (idx === i ? { ...c, [field]: value } : c)))
  }

  function addContactRow() {
    setNewContacts((cs) => [...cs, { name: '', phone: '', relationship_label: '', is_primary: false }])
  }

  async function handleFinalSubmit() {
    setSubmitting(true)
    try {
      // Save any new trusted contacts entered in this flow
      for (const c of newContacts) {
        if (c.name && c.phone) {
          await contactsApi.add(c)
        }
      }

      const res = await journeysApi.create({
        start_location: route.start_location || 'Current Location',
        start_lat: route.start_lat,
        start_lng: route.start_lng,
        destination: route.destination,
        dest_lat: route.dest_lat,
        dest_lng: route.dest_lng,
        vehicle_number: travel.vehicle_number || null,
        travel_mode: travel.travel_mode,
      })
      navigate(`/journey/${res.data.id}/analysis`)
    } finally {
      setSubmitting(false)
    }
  }

  const steps = ['Route Details', 'Travel Information', 'Trusted Contact']

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-display font-semibold mb-2">Plan Your Journey</h1>
      <p className="text-white/40 mb-8">Step {step} of 3 — {steps[step - 1]}</p>

      <div className="flex gap-2 mb-8">
        {steps.map((s, i) => (
          <div key={s} className={`h-1.5 flex-1 rounded-full ${i < step ? 'bg-gradient-to-r from-brand-indigo to-brand-purple' : 'bg-white/10'}`} />
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div key="1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="glass-card p-7 space-y-5">
            <div>
              <label className="text-xs text-white/50 mb-1.5 block">Start Location</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input
                  className="input-field pl-11"
                  placeholder="Enter start location"
                  value={route.start_location}
                  onChange={(e) => setRoute({ ...route, start_location: e.target.value })}
                />
              </div>
              <button type="button" onClick={useCurrentLocation} className="text-xs text-brand-indigo mt-2 flex items-center gap-1.5">
                <Navigation className="w-3.5 h-3.5" /> {locating ? 'Locating…' : 'Use Current Location'}
              </button>
            </div>
            <div>
              <label className="text-xs text-white/50 mb-1.5 block">Destination</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input
                  className="input-field pl-11"
                  placeholder="Where are you headed?"
                  value={route.destination}
                  onChange={(e) => setRoute({ ...route, destination: e.target.value, dest_lat: (route.start_lat || 28.61) + 0.04, dest_lng: (route.start_lng || 77.2) + 0.03 })}
                  required
                />
              </div>
            </div>
            <button
              disabled={!route.destination}
              onClick={() => setStep(2)}
              className="btn-primary w-full"
            >
              Continue <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="glass-card p-7 space-y-5">
            <div>
              <label className="text-xs text-white/50 mb-1.5 block">Vehicle Number (optional)</label>
              <input className="input-field" placeholder="e.g. DL 01 AB 1234" value={travel.vehicle_number} onChange={(e) => setTravel({ ...travel, vehicle_number: e.target.value })} />
            </div>
            <div>
              <label className="text-xs text-white/50 mb-2 block">Travel Mode</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {TRAVEL_MODES.map((m) => (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setTravel({ ...travel, travel_mode: m.key })}
                    className={`flex flex-col items-center gap-2 rounded-xl px-3 py-4 border transition-all ${
                      travel.travel_mode === m.key ? 'bg-brand-indigo/20 border-brand-indigo/50' : 'bg-white/5 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <m.icon className="w-5 h-5" />
                    <span className="text-xs">{m.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="btn-secondary flex-1"><ArrowLeft className="w-4 h-4" /> Back</button>
              <button onClick={() => setStep(3)} className="btn-primary flex-1">Continue <ArrowRight className="w-4 h-4" /></button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div key="3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="glass-card p-7 space-y-5">
            {existingContacts.length > 0 && (
              <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                <p className="text-xs text-white/40 mb-2">Saved trusted contacts will be notified automatically</p>
                {existingContacts.map((c) => (
                  <div key={c.id} className="flex items-center gap-2 text-sm py-1">
                    {c.is_primary && <Star className="w-3.5 h-3.5 text-warn fill-warn" />}
                    <span>{c.name}</span>
                    <span className="text-white/30">— {c.phone}</span>
                  </div>
                ))}
              </div>
            )}

            <p className="text-xs text-white/50">Add a new trusted contact for this journey (optional)</p>
            {newContacts.map((c, i) => (
              <div key={i} className="rounded-xl bg-white/5 border border-white/10 p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs text-white/40">
                  {c.is_primary && <Star className="w-3.5 h-3.5 text-warn fill-warn" />}
                  Contact {i + 1} {c.is_primary && '(Primary)'}
                </div>
                <input className="input-field" placeholder="Contact Name" value={c.name} onChange={(e) => updateContact(i, 'name', e.target.value)} />
                <input className="input-field" placeholder="Phone Number (+91 XXXXX XXXXX)" value={c.phone} onChange={(e) => updateContact(i, 'phone', e.target.value)} />
                <input className="input-field" placeholder="Relationship (e.g. Mother)" value={c.relationship_label} onChange={(e) => updateContact(i, 'relationship_label', e.target.value)} />
              </div>
            ))}
            <button type="button" onClick={addContactRow} className="text-xs text-brand-indigo flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5" /> Add another contact
            </button>

            <div className="flex gap-3 pt-2">
              <button onClick={() => setStep(2)} className="btn-secondary flex-1"><ArrowLeft className="w-4 h-4" /> Back</button>
              <button onClick={handleFinalSubmit} disabled={submitting} className="btn-primary flex-1">
                {submitting ? 'Analyzing…' : 'Analyze My Journey'} <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
