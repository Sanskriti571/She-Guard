import React, { useState } from 'react'
import { FlaskConical, ChevronDown, ChevronUp } from 'lucide-react'

const CONTROLS = [
  { key: 'help', label: 'Simulate "HELP" Detected', kind: 'audio' },
  { key: 'bachao', label: 'Simulate "BACHAO" Detected', kind: 'audio' },
  { key: 'scream', label: 'Simulate Loud Scream', kind: 'audio' },
  { key: 'fall', label: 'Simulate Fall', kind: 'motion' },
  { key: 'deviation', label: 'Simulate Route Deviation', kind: 'route' },
]

/**
 * Hackathon Demo Controls.
 * These simulated-event buttons are only rendered when Demo Mode is on —
 * never shown in normal user mode.
 */
export default function DemoControls({ onTrigger, visible = true }) {
  const [open, setOpen] = useState(true)
  if (!visible) return null

  return (
    <div className="glass-card border-brand-purple/30 p-4">
      <button onClick={() => setOpen((v) => !v)} className="flex items-center justify-between w-full">
        <span className="flex items-center gap-2 text-sm font-medium text-brand-purple">
          <FlaskConical className="w-4 h-4" /> Hackathon Demo Controls
        </span>
        {open ? <ChevronUp className="w-4 h-4 text-white/40" /> : <ChevronDown className="w-4 h-4 text-white/40" />}
      </button>

      {open && (
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
          {CONTROLS.map((c) => (
            <button
              key={c.key}
              onClick={() => onTrigger(c.key, c.kind)}
              className="text-xs text-left px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-brand-purple/15 hover:border-brand-purple/30 transition-all"
            >
              {c.label}
            </button>
          ))}
        </div>
      )}
      <p className="text-[10px] text-white/30 mt-3">
        These controls simulate AI signals for demo purposes and are hidden outside Demo Mode.
      </p>
    </div>
  )
}
