import React from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Shield, Route, Ear, Activity, Users, ArrowRight, MapPin,
  UserPlus, ClipboardList, Compass, PlayCircle, Radar, Siren,
} from 'lucide-react'
import Navbar from '../components/Navbar.jsx'

const FEATURES = [
  {
    icon: Radar,
    title: 'AI Situation Understanding',
    desc: 'AI analyzes multiple signals — audio, motion, route, and context — instead of reacting to a single random action.',
  },
  {
    icon: Route,
    title: 'Smart Route Risk Analysis',
    desc: 'Compare routes based on safety, past incidents, hospitals, police stations, and medical stores nearby.',
  },
  {
    icon: Ear,
    title: 'Silent Emergency Detection',
    desc: 'Detects distress keywords like "Help" or "Bachao" without requiring you to touch your phone.',
  },
  {
    icon: Activity,
    title: 'Live Safety Monitoring',
    desc: 'Continuously monitors route deviation, location, motion patterns, and nearby safe places.',
  },
  {
    icon: Users,
    title: 'Trusted Contact Protection',
    desc: 'Automatically alerts your trusted contacts the moment the AI detects a potential emergency.',
  },
]

const STEPS = [
  { icon: UserPlus, title: 'Create Account', desc: 'Sign up in under a minute and set up your safety profile.' },
  { icon: ClipboardList, title: 'Share Journey Details', desc: 'Tell us your route, travel mode, and trusted contacts.' },
  { icon: Compass, title: 'Analyze Safe Routes', desc: 'AI compares route options using real safety signals.' },
  { icon: PlayCircle, title: 'Start Journey', desc: 'Begin your protected journey with one tap.' },
  { icon: Radar, title: 'AI Monitors Your Safety', desc: 'Audio, motion, and route signals are watched continuously.' },
  { icon: Siren, title: 'Emergency Protection Activates', desc: 'If risk is confirmed, trusted contacts are alerted instantly.' },
]

export default function Landing() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section id="home" className="relative pt-36 pb-24 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="badge-safe mb-6">🛡️ AI-Powered Safety Companion</span>
            <h1 className="text-4xl md:text-6xl font-display font-semibold leading-[1.1] mb-6">
              Your Silent AI <br />
              <span className="bg-gradient-to-r from-brand-indigo to-brand-purple bg-clip-text text-transparent">
                Safety Companion.
              </span>
            </h1>
            <p className="text-lg text-white/60 mb-10 max-w-md">
              Stay aware before your journey. Stay protected during it.
            </p>
            <div className="flex flex-wrap gap-4">
              <button onClick={() => navigate('/signup')} className="btn-primary">
                Get Protected <ArrowRight className="w-4 h-4" />
              </button>
              <a href="#how-it-works" className="btn-secondary">
                Explore How It Works
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="relative"
          >
            <div className="glass-card p-6 shadow-glow animate-float">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs text-white/40 flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> Live Journey Map</span>
                <span className="badge-safe">🟢 Safe</span>
              </div>
              <div className="relative h-56 rounded-xl bg-gradient-to-br from-base-surface to-[#161f3a] border border-white/10 overflow-hidden mb-4">
                <svg viewBox="0 0 300 180" className="absolute inset-0 w-full h-full">
                  <path d="M20,150 C80,100 120,140 160,80 S260,40 280,20" fill="none" stroke="#6C63FF" strokeWidth="3" strokeDasharray="6 4" opacity="0.8" />
                  <circle cx="20" cy="150" r="6" fill="#34D399" />
                  <circle cx="280" cy="20" r="6" fill="#9D4EDD" />
                  <circle cx="150" cy="95" r="9" fill="none" stroke="#6C63FF" strokeWidth="2" opacity="0.6">
                    <animate attributeName="r" values="9;18;9" dur="2.4s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.6;0;0.6" dur="2.4s" repeatCount="indefinite" />
                  </circle>
                  <circle cx="150" cy="95" r="5" fill="#6C63FF" />
                </svg>
                <div className="absolute top-3 right-3 text-[10px] px-2 py-1 rounded-full bg-black/40 border border-white/10 text-white/60">
                  AI Risk Shield Active
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <p className="text-lg font-display font-semibold text-safe">78</p>
                  <p className="text-[10px] text-white/40">Safety Score</p>
                </div>
                <div>
                  <p className="text-lg font-display font-semibold">12.4km</p>
                  <p className="text-[10px] text-white/40">Distance</p>
                </div>
                <div>
                  <p className="text-lg font-display font-semibold">28min</p>
                  <p className="text-[10px] text-white/40">ETA</p>
                </div>
              </div>
            </div>
            <div className="absolute -z-10 -bottom-8 -right-8 w-72 h-72 rounded-full bg-brand-purple/20 blur-3xl" />
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-display font-semibold mb-3">Built to understand, not just react</h2>
            <p className="text-white/50 max-w-xl mx-auto">Every feature works together to build a complete picture of your safety.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="glass-card glass-card-hover p-6"
              >
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-brand-indigo/20 to-brand-purple/20 flex items-center justify-center mb-4">
                  <f.icon className="w-5 h-5 text-brand-indigo" />
                </div>
                <h3 className="font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-white/50 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-24 px-6 bg-white/[0.02]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-semibold mb-3">How It Works</h2>
            <p className="text-white/50">Six steps from sign-up to protected journey.</p>
          </div>
          <div className="relative">
            <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-brand-indigo/50 via-brand-purple/30 to-transparent -translate-x-1/2" />
            <div className="space-y-10 md:space-y-16">
              {STEPS.map((s, i) => (
                <motion.div
                  key={s.title}
                  initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  className={`flex items-center gap-6 ${i % 2 === 1 ? 'md:flex-row-reverse md:text-right' : ''}`}
                >
                  <div className="flex-1 hidden md:block" />
                  <div className="relative z-10 w-12 h-12 rounded-full bg-gradient-to-br from-brand-indigo to-brand-purple flex items-center justify-center shrink-0 shadow-glow">
                    <s.icon className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1 glass-card p-5">
                    <h4 className="font-semibold mb-1">{s.title}</h4>
                    <p className="text-sm text-white/50">{s.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <Shield className="w-10 h-10 text-brand-indigo mx-auto mb-6" />
          <h2 className="text-2xl md:text-3xl font-display font-semibold mb-4">Why SHE-GUARD AI exists</h2>
          <p className="text-white/50 leading-relaxed">
            Traditional safety apps rely on manually pressing an SOS button — but in a real emergency,
            that may not always be possible. SHE-GUARD AI combines distress audio, route deviation,
            motion anomalies, and historical incident data into one intelligent understanding of your
            situation, so protection doesn't depend on a single action.
          </p>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto glass-card p-12 text-center relative overflow-hidden">
          <div className="absolute -top-20 -left-20 w-64 h-64 rounded-full bg-brand-indigo/20 blur-3xl" />
          <div className="absolute -bottom-20 -right-20 w-64 h-64 rounded-full bg-brand-purple/20 blur-3xl" />
          <h2 className="relative text-2xl md:text-3xl font-display font-semibold mb-4">
            Safety shouldn't depend on pressing a button.
          </h2>
          <button onClick={() => navigate('/signup')} className="relative btn-primary mt-4">
            Start Your Safe Journey <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      <footer className="py-8 px-6 text-center text-xs text-white/30 border-t border-white/5">
        SHE-GUARD AI provides safety assistance and risk estimation — it does not guarantee prevention of crime.
      </footer>
    </div>
  )
}
