import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, MapPinned, Route, ShieldCheck, Users, FileWarning, Settings as SettingsIcon,
  LogOut, Shield,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/journey/new', label: 'Plan Journey', icon: MapPinned },
  { to: '/insights', label: 'Safety Insights', icon: Route },
  { to: '/contacts', label: 'Trusted Contacts', icon: Users },
  { to: '/incidents/report', label: 'Incident Reports', icon: FileWarning },
  { to: '/settings', label: 'Settings', icon: SettingsIcon },
]

export default function Sidebar({ className = '' }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <aside className={`flex flex-col justify-between h-full glass-card !rounded-none md:!rounded-2xl p-4 ${className}`}>
      <div>
        <div className="flex items-center gap-2 px-2 mb-8">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-indigo to-brand-purple flex items-center justify-center">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <span className="font-display font-semibold text-sm">SHE-GUARD AI</span>
        </div>

        <nav className="flex flex-col gap-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-brand-indigo/25 to-brand-purple/15 text-white border border-brand-indigo/30'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="border-t border-white/10 pt-4 px-1">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-purple to-brand-indigo flex items-center justify-center text-sm font-semibold">
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{user?.name || 'User'}</p>
            <p className="text-xs text-white/40 truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={() => {
            logout()
            navigate('/')
          }}
          className="flex items-center gap-2 w-full text-sm text-white/60 hover:text-danger px-3 py-2 rounded-xl hover:bg-danger/10 transition-all"
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>
    </aside>
  )
}
