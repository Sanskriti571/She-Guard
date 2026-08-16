import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext.jsx'

import Landing from './pages/Landing.jsx'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import SafetySurvey from './pages/SafetySurvey.jsx'
import DashboardLayout from './layouts/DashboardLayout.jsx'
import Dashboard from './pages/Dashboard.jsx'
import JourneyForm from './pages/JourneyForm.jsx'
import RouteAnalysis from './pages/RouteAnalysis.jsx'
import LiveJourney from './pages/LiveJourney.jsx'
import TrustedContacts from './pages/TrustedContacts.jsx'
import IncidentReport from './pages/IncidentReport.jsx'
import SafetyInsights from './pages/SafetyInsights.jsx'
import Settings from './pages/Settings.jsx'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-base-bg">
        <div className="w-10 h-10 rounded-full border-2 border-brand-indigo border-t-transparent animate-spin" />
      </div>
    )
  }
  if (!user) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route
        path="/survey"
        element={
          <ProtectedRoute>
            <SafetySurvey />
          </ProtectedRoute>
        }
      />

      <Route
        path="/journey/:journeyId/live"
        element={
          <ProtectedRoute>
            <LiveJourney />
          </ProtectedRoute>
        }
      />

      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/journey/new" element={<JourneyForm />} />
        <Route path="/journey/:journeyId/analysis" element={<RouteAnalysis />} />
        <Route path="/contacts" element={<TrustedContacts />} />
        <Route path="/incidents/report" element={<IncidentReport />} />
        <Route path="/insights" element={<SafetyInsights />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
