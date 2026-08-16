import React, { useEffect, useRef, useState, useCallback } from 'react'
import { Mic, MicOff } from 'lucide-react'

const KEYWORDS = ['help', 'help me', 'stop', 'bachao', 'bachao mujhe', 'madad']

/**
 * Audio distress monitor.
 * Uses the browser's Web Speech API when available and permitted.
 * Only listens after the user explicitly enables AI audio protection.
 * Falls back gracefully (status stays "Unavailable") if the browser
 * doesn't support speech recognition or the mic permission is denied.
 */
export default function AudioMonitor({ enabled, onKeywordDetected }) {
  const [status, setStatus] = useState('idle') // idle, listening, unavailable, denied
  const recognitionRef = useRef(null)
  const hitCountRef = useRef(0)

  const handleResult = useCallback(
    (transcript) => {
      const lowered = transcript.toLowerCase()
      const matched = KEYWORDS.find((kw) => lowered.includes(kw))
      if (matched) {
        hitCountRef.current += 1
        onKeywordDetected?.(matched, hitCountRef.current)
      }
    },
    [onKeywordDetected]
  )

  useEffect(() => {
    if (!enabled) {
      recognitionRef.current?.stop?.()
      setStatus('idle')
      hitCountRef.current = 0
      return
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      setStatus('unavailable')
      return
    }

    try {
      const recognition = new SpeechRecognition()
      recognition.continuous = true
      recognition.interimResults = true
      recognition.lang = 'en-IN'

      recognition.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map((r) => r[0].transcript)
          .join(' ')
        handleResult(transcript)
      }
      recognition.onerror = (e) => {
        if (e.error === 'not-allowed' || e.error === 'permission-denied') {
          setStatus('denied')
        }
      }
      recognition.onend = () => {
        if (enabled && status !== 'denied') {
          try { recognition.start() } catch { /* already running */ }
        }
      }

      recognition.start()
      recognitionRef.current = recognition
      setStatus('listening')
    } catch {
      setStatus('unavailable')
    }

    return () => {
      recognitionRef.current?.stop?.()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled])

  const statusMeta = {
    idle: { text: 'Standby', color: 'text-white/40', icon: MicOff },
    listening: { text: 'Listening for distress signals', color: 'text-brand-indigo', icon: Mic },
    unavailable: { text: 'Voice detection unavailable in this browser', color: 'text-white/40', icon: MicOff },
    denied: { text: 'Microphone permission denied', color: 'text-warn', icon: MicOff },
  }[status]

  const Icon = statusMeta.icon

  return (
    <div className="flex items-center gap-2 text-xs">
      <Icon className={`w-3.5 h-3.5 ${statusMeta.color} ${status === 'listening' ? 'animate-pulse' : ''}`} />
      <span className={statusMeta.color}>{statusMeta.text}</span>
    </div>
  )
}
