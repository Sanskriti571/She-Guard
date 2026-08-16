import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Siren, X } from 'lucide-react'

export default function SOSButton({ onSendSOS }) {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [sending, setSending] = useState(false)

  async function handleConfirm() {
    setSending(true)
    await onSendSOS()
    setSending(false)
    setConfirmOpen(false)
  }

  return (
    <>
      <motion.button
        onClick={() => setConfirmOpen(true)}
        whileTap={{ scale: 0.92 }}
        className="fixed bottom-6 right-6 z-40 w-16 h-16 rounded-full bg-gradient-to-br from-danger to-rose-600 border-2 border-danger/60 shadow-glow-danger flex items-center justify-center"
        aria-label="SOS Emergency Button"
      >
        <span className="absolute inset-0 rounded-full bg-danger/50 animate-ping" />
        <Siren className="relative w-7 h-7 text-white" />
      </motion.button>

      <AnimatePresence>
        {confirmOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[999] bg-base-bg/90 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="glass-card border-danger/30 p-7 max-w-sm w-full text-center relative"
            >
              <button
                onClick={() => setConfirmOpen(false)}
                className="absolute top-4 right-4 text-white/40 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="w-14 h-14 mx-auto rounded-full bg-danger/15 flex items-center justify-center mb-4">
                <Siren className="w-7 h-7 text-danger" />
              </div>
              <h3 className="font-display font-semibold text-lg mb-2">Send SOS?</h3>
              <p className="text-sm text-white/60 mb-6">
                Do you want to immediately alert your trusted contacts? This bypasses AI risk evaluation.
              </p>
              <div className="flex gap-3">
                <button onClick={() => setConfirmOpen(false)} className="btn-secondary flex-1">
                  Cancel
                </button>
                <button onClick={handleConfirm} disabled={sending} className="btn-danger flex-1">
                  {sending ? 'Sending…' : 'Send SOS'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
