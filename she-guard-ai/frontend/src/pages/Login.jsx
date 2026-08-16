import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Shield, Mail, Lock, ArrowRight, AlertCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

export default function Login() {
  const [form, setForm] = useState({ usernameOrEmail: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await login(form.usernameOrEmail, form.password)
      navigate(user.survey_completed ? '/dashboard' : '/survey')
    } catch (err) {
      setError(err?.response?.data?.detail || 'Invalid credentials. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Branding side */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-12 bg-gradient-to-br from-base-surface to-base-bg border-r border-white/10 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-glow" />
        <Link to="/" className="relative flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-indigo to-brand-purple flex items-center justify-center shadow-glow">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <span className="font-display font-semibold text-lg">SHE-GUARD AI</span>
        </Link>

        <div className="relative">
          <h2 className="text-3xl font-display font-semibold mb-4 leading-tight">
            Welcome back to your <br /> silent safety companion.
          </h2>
          <p className="text-white/50 max-w-sm">
            Sign in to continue protecting your journeys with AI-powered situation understanding.
          </p>
        </div>

        <div className="relative glass-card p-5 animate-float max-w-xs">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-4 h-4 text-safe" />
            <span className="text-xs text-safe">AI Protection Active</span>
          </div>
          <p className="text-[11px] text-white/40">Multi-signal monitoring keeps watch even when you can't press a button.</p>
        </div>
      </div>

      {/* Form side */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-indigo to-brand-purple flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-semibold">SHE-GUARD AI</span>
          </div>

          <h1 className="text-2xl font-display font-semibold mb-1">Login</h1>
          <p className="text-sm text-white/40 mb-8">Enter your details to access your dashboard.</p>

          {error && (
            <div className="flex items-center gap-2 text-sm text-danger bg-danger/10 border border-danger/20 rounded-xl px-4 py-3 mb-5">
              <AlertCircle className="w-4 h-4 shrink-0" /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs text-white/50 mb-1.5 block">Email or Username</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input
                  className="input-field pl-11"
                  placeholder="you@example.com"
                  value={form.usernameOrEmail}
                  onChange={(e) => setForm({ ...form, usernameOrEmail: e.target.value })}
                  required
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-white/50 mb-1.5 block">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input
                  type="password"
                  className="input-field pl-11"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button type="button" className="text-xs text-white/40 hover:text-white/70">
                Forgot Password?
              </button>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Signing in…' : 'Login'} <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-xs text-white/30">or</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          <button
            type="button"
            onClick={() => setError('Google Sign-In requires configured OAuth credentials — coming soon in this demo.')}
            className="btn-secondary w-full"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24"><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.24 1.3-1.7 3.8-5.5 3.8-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.9 3.1 14.7 2 12 2 6.9 2 2.7 6.1 2.7 11.8S6.9 21.6 12 21.6c6.9 0 9.3-4.8 9.3-7.3 0-.5 0-.9-.1-1.3H12z"/></svg>
            Continue with Google
          </button>

          <p className="text-center text-sm text-white/40 mt-8">
            Don't have an account?{' '}
            <Link to="/signup" className="text-brand-indigo hover:underline">Create Account</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
