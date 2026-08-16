import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Shield, ArrowRight, AlertCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

const initialForm = {
  name: '', age: '', address: '', phone: '', username: '', email: '', password: '', confirmPassword: '',
}

export default function Signup() {
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setLoading(true)
    try {
      await register({
        name: form.name,
        age: form.age ? Number(form.age) : null,
        address: form.address || null,
        phone: form.phone || null,
        username: form.username,
        email: form.email,
        password: form.password,
      })
      navigate('/survey')
    } catch (err) {
      setError(err?.response?.data?.detail || 'Could not create account. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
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
            Join thousands staying <br /> protected on every journey.
          </h2>
          <p className="text-white/50 max-w-sm">
            Set up your profile once — AI-powered route analysis and emergency protection from your very first trip.
          </p>
        </div>
        <div className="relative" />
      </div>

      <div className="flex-1 flex items-center justify-center p-6 py-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-indigo to-brand-purple flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-semibold">SHE-GUARD AI</span>
          </div>

          <h1 className="text-2xl font-display font-semibold mb-1">Create Account</h1>
          <p className="text-sm text-white/40 mb-8">Set up your SHE-GUARD AI safety profile.</p>

          {error && (
            <div className="flex items-center gap-2 text-sm text-danger bg-danger/10 border border-danger/20 rounded-xl px-4 py-3 mb-5">
              <AlertCircle className="w-4 h-4 shrink-0" /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-xs text-white/50 mb-1.5 block">Full Name</label>
                <input className="input-field" required value={form.name} onChange={(e) => update('name', e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-white/50 mb-1.5 block">Age</label>
                <input type="number" min="13" max="120" className="input-field" value={form.age} onChange={(e) => update('age', e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-white/50 mb-1.5 block">Phone Number</label>
                <input className="input-field" value={form.phone} onChange={(e) => update('phone', e.target.value)} />
              </div>
              <div className="col-span-2">
                <label className="text-xs text-white/50 mb-1.5 block">Address</label>
                <input className="input-field" value={form.address} onChange={(e) => update('address', e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-white/50 mb-1.5 block">Username</label>
                <input className="input-field" required value={form.username} onChange={(e) => update('username', e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-white/50 mb-1.5 block">Email</label>
                <input type="email" className="input-field" required value={form.email} onChange={(e) => update('email', e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-white/50 mb-1.5 block">Password</label>
                <input type="password" className="input-field" required value={form.password} onChange={(e) => update('password', e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-white/50 mb-1.5 block">Confirm Password</label>
                <input type="password" className="input-field" required value={form.confirmPassword} onChange={(e) => update('confirmPassword', e.target.value)} />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
              {loading ? 'Creating account…' : 'Create Account'} <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-center text-sm text-white/40 mt-8">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-indigo hover:underline">Login</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
