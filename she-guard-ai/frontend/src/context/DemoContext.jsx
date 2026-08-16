import React, { createContext, useContext, useState, useCallback } from 'react'

const DemoContext = createContext(null)

export function DemoProvider({ children }) {
  const [demoMode, setDemoMode] = useState(() => {
    const stored = localStorage.getItem('sheguard_demo_mode')
    return stored === null ? true : stored === 'true'
  })

  const toggleDemoMode = useCallback((value) => {
    setDemoMode((prev) => {
      const next = value !== undefined ? value : !prev
      localStorage.setItem('sheguard_demo_mode', String(next))
      return next
    })
  }, [])

  return (
    <DemoContext.Provider value={{ demoMode, toggleDemoMode }}>
      {children}
    </DemoContext.Provider>
  )
}

export function useDemo() {
  const ctx = useContext(DemoContext)
  if (!ctx) throw new Error('useDemo must be used within DemoProvider')
  return ctx
}
