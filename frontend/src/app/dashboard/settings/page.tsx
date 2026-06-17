'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Bell, Palette, Save, Settings, Shield, User, Workflow } from 'lucide-react'
import clsx from 'clsx'
import { useAuthStore } from '@/store/authStore'
import { useTheme } from '@/components/providers/ThemeProvider'

const sections = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'automation', label: 'Automation', icon: Workflow },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'appearance', label: 'Appearance', icon: Palette },
]

export default function SettingsPage() {
  const { user } = useAuthStore()
  const { theme, toggle } = useTheme()
  const [active, setActive] = useState('profile')
  const [saved, setSaved] = useState(false)
  const [notifications, setNotifications] = useState({
    deploys: true,
    incidents: true,
    nightlyReports: false,
    onCallEscalations: true,
  })
  const [automation, setAutomation] = useState({
    smartRouting: true,
    rollbackGuardrails: true,
    releaseSummaries: true,
  })

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 1800)
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="panel-dark rounded-[32px] p-6">
        <h1 className="flex items-center gap-2 text-3xl font-bold text-white">
          <Settings className="h-7 w-7 text-cyan-300" />
          Workspace Settings
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-300">
          Tune personal preferences, operator guardrails, and automation defaults for the whole control center.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[260px_1fr]">
        <div className="rounded-[28px] border border-slate-800 bg-slate-950/90 p-3">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => setActive(section.id)}
              className={clsx(
                'mb-1 flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm transition last:mb-0',
                active === section.id ? 'bg-cyan-400/15 text-cyan-200' : 'text-slate-400 hover:bg-white/5 hover:text-white'
              )}
            >
              <section.icon className="h-4 w-4" />
              {section.label}
            </button>
          ))}
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="rounded-[28px] border border-slate-800 bg-slate-950/90 p-6">
          {active === 'profile' && (
            <div className="space-y-5">
              <h2 className="text-xl font-semibold text-white">Operator profile</h2>
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-[24px] bg-gradient-to-br from-cyan-400 to-amber-500 text-2xl font-bold text-white">
                  {user?.name?.charAt(0) ?? 'U'}
                </div>
                <div>
                  <p className="text-lg font-semibold text-white">{user?.name}</p>
                  <p className="text-sm capitalize text-slate-400">{user?.role}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <input defaultValue={user?.name} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-cyan-400/30 focus:outline-none" />
                <input defaultValue={user?.email} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-cyan-400/30 focus:outline-none" />
              </div>
            </div>
          )}

          {active === 'notifications' && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-white">Notification policy</h2>
              {Object.entries(notifications).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-white capitalize">{key}</p>
                    <p className="text-xs text-slate-400">Choose whether DevFlow should surface this signal immediately.</p>
                  </div>
                  <button
                    onClick={() => setNotifications((state) => ({ ...state, [key]: !value }))}
                    className={clsx('relative h-6 w-11 rounded-full transition', value ? 'bg-cyan-400' : 'bg-slate-700')}
                  >
                    <span className={clsx('absolute top-0.5 h-5 w-5 rounded-full bg-white transition', value ? 'translate-x-5' : 'translate-x-0.5')} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {active === 'automation' && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-white">Automation guardrails</h2>
              {Object.entries(automation).map(([key, value]) => (
                <div key={key} className="rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium capitalize text-white">{key.replace(/([A-Z])/g, ' $1')}</p>
                      <p className="text-xs text-slate-400">Advanced workflows stay on unless the team needs manual control.</p>
                    </div>
                    <button
                      onClick={() => setAutomation((state) => ({ ...state, [key]: !value }))}
                      className={clsx('rounded-full px-3 py-1 text-xs', value ? 'bg-emerald-500/10 text-emerald-300' : 'bg-slate-700 text-slate-300')}
                    >
                      {value ? 'Enabled' : 'Disabled'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {active === 'security' && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-white">Security posture</h2>
              <div className="rounded-2xl border border-emerald-400/15 bg-emerald-500/10 p-4 text-sm text-emerald-200">
                MFA enforced, release approvals protected, and session renewal working normally.
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <input placeholder="Current password" type="password" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-cyan-400/30 focus:outline-none" />
                <input placeholder="New password" type="password" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-cyan-400/30 focus:outline-none" />
                <input placeholder="Confirm password" type="password" className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-cyan-400/30 focus:outline-none" />
              </div>
            </div>
          )}

          {active === 'appearance' && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-white">Appearance</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {(['light', 'dark'] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => { if (theme !== mode) toggle() }}
                    className={clsx(
                      'rounded-[24px] border p-5 text-left transition',
                      theme === mode ? 'border-cyan-400/30 bg-cyan-400/10 text-cyan-200' : 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.05]'
                    )}
                  >
                    <p className="text-sm font-semibold capitalize">{mode}</p>
                    <p className="mt-1 text-xs text-slate-400">Switch the control center atmosphere to match your workspace.</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 border-t border-slate-800 pt-5">
            <button
              onClick={handleSave}
              className={clsx(
                'flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold transition',
                saved ? 'bg-emerald-500 text-slate-950' : 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
              )}
            >
              <Save className="h-4 w-4" />
              {saved ? 'Saved' : 'Save changes'}
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
