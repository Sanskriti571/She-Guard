import React, { useEffect, useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, CheckCircle2, Send } from 'lucide-react'

export default function EmergencyModal({ open, signals = [], riskScore = 0, onSafe, onSendNow, onSent, countdownSeconds = 10 }) {
  const [secondsLeft, setSecondsLeft] = useState(countdownSeconds)
  const [dispatched, setDispatched] = useState(null)
  const timerRef = useRef(null)

  useEffect(() => {
    if (!open) {
      setSecondsLeft(countdownSeconds)
      setDispatched(null)
      return
    }
    timerRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(timerRef.current)
          handleSend()
          return 0
        }
        return s - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  async function handleSend() {
    clearInterval(timerRef.current)
    const result = await onSendNow()
    setDispatched(result)
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[999] bg-base-bg/95 backdrop-blur-md flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-lg glass-card border-danger/30 shadow-glow-danger p-8 text-center"
          >
            {!dispatched ? (
              <>
                <motion.div
                  animate={{ scale: [1, 1.08, 1] }}
                  transition={{ repeat: Infinity, duration: 1.6 }}
                  className="w-16 h-16 mx-auto rounded-full bg-danger/15 flex items-center justify-center mb-5"
                >
                  <AlertTriangle className="w-8 h-8 text-danger" />
                </motion.div>
                <h2 className="text-xl font-display font-semibold text-danger mb-2">
                  🔴 POTENTIAL EMERGENCY DETECTED
                </h2>
                <p className="text-white/60 text-sm mb-5">
                  We detected multiple unusual safety signals. Risk score: <span className="text-danger font-semibold">{riskScore}/100</span>
                </p>

                <div className="glass-card !bg-white/[0.04] p-4 text-left mb-6">
                  <p className="text-xs uppercase tracking-wide text-white/40 mb-2">Detected Signals</p>
                  <ul className="space-y-1.5">
                    {signals.length ? signals.map((s, i) => (
                      <li key={i} className="text-sm text-white/80 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-danger" /> {s}
                      </li>
                    )) : (
                      <li className="text-sm text-white/50">Manual SOS activated</li>
                    )}
                  </ul>
                </div>

                <p className="text-sm text-white/50 mb-6">
                  Alerting your trusted contacts in <span className="text-danger font-semibold text-lg">{secondsLeft}</span> seconds
                </p>

                <div className="flex gap-3">
                  <button onClick={onSafe} className="btn-secondary flex-1">
                    <CheckCircle2 className="w-4 h-4" /> I'm Safe
                  </button>
                  <button onClick={handleSend} className="btn-danger flex-1">
                    <Send className="w-4 h-4" /> Send Alert Now
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="w-16 h-16 mx-auto rounded-full bg-safe/15 flex items-center justify-center mb-5">
                  <CheckCircle2 className="w-8 h-8 text-safe" />
                </div>
                <h2 className="text-lg font-display font-semibold text-safe mb-2">Emergency alert sent</h2>
                {dispatched.is_demo && (
                  <p className="text-[11px] text-warn bg-warn/10 border border-warn/20 rounded-lg px-3 py-1.5 inline-block mb-4">
                    DEMO MODE: No real SMS provider configured — this alert was simulated only.
                  </p>
                )}
                <div className="glass-card !bg-white/[0.04] p-4 text-left mb-6 space-y-1">
                  {(dispatched.sent_to || []).map((name, i) => (
                    <p key={i} className="text-sm text-white/80">
                      Emergency alert sent to <span className="font-medium">{name}</span>
                    </p>
                  ))}
                  {dispatched.timestamp && (
                    <p className="text-xs text-white/40 mt-2">Timestamp: {new Date(dispatched.timestamp).toLocaleString()}</p>
                  )}
                </div>
                <button onClick={onSent} className="btn-primary w-full">
                  Continue
                </button>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
