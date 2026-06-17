'use client'
import { Sun, Moon, Bell, Search, Wifi, WifiOff, Sparkles, AlertTriangle } from 'lucide-react'
import { useTheme } from '@/components/providers/ThemeProvider'
import { useMetricsStore } from '@/store/metricsStore'
import { motion } from 'framer-motion'
import { useWorkspaceStore } from '@/store/workspaceStore'
import clsx from 'clsx'

export function Topbar() {
  const { theme, toggle } = useTheme()
  const { connected } = useMetricsStore()
  const { alerts, setCommandOpen, notificationsOpen, setNotificationsOpen } = useWorkspaceStore()
  const activeAlerts = alerts.filter((alert) => !alert.resolved).slice(0, 3)

  return (
    <header className="relative z-10 flex h-20 items-center gap-4 border-b border-white/10 bg-slate-950/60 px-4 backdrop-blur-xl md:px-6">
      <div className="hidden flex-1 items-center gap-3 lg:flex">
        <button
          onClick={() => setCommandOpen(true)}
          className="flex w-full max-w-xl items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left text-sm text-slate-400 transition hover:bg-white/10"
        >
          <Search className="h-4 w-4 text-cyan-300" />
          Search services, pipelines, incidents, teammates...
          <span className="ml-auto rounded-lg border border-white/10 px-2 py-1 text-[11px] text-slate-500">Ctrl K</span>
        </button>
        <div className="hidden items-center gap-2 rounded-full border border-amber-400/20 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-200 xl:flex">
          <Sparkles className="h-3.5 w-3.5" />
          Smart ops suggestions enabled
        </div>
      </div>

      <div className="ml-auto flex items-center gap-3">
        <div className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs ${
          connected
            ? 'bg-emerald-500/10 text-emerald-300'
            : 'bg-white/5 text-slate-400'
        }`}>
          {connected ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
          {connected ? 'Live' : 'Offline'}
        </div>

        <div className="relative">
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="relative rounded-2xl p-2.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <Bell className="h-5 w-5" />
            {activeAlerts.length > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500" />}
          </button>
          {notificationsOpen && (
            <div className="absolute right-0 mt-3 w-80 overflow-hidden rounded-[24px] border border-white/10 bg-slate-950/95 shadow-2xl shadow-black/30">
              <div className="border-b border-white/10 px-4 py-3">
                <p className="text-sm font-semibold text-white">Priority queue</p>
                <p className="mt-1 text-xs text-slate-400">Top alerts that need attention right now.</p>
              </div>
              <div className="p-3">
                {activeAlerts.map((alert) => (
                  <div key={alert.id} className="mb-2 rounded-2xl border border-white/8 bg-white/[0.03] p-3 last:mb-0">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className={clsx('mt-0.5 h-4 w-4', alert.severity === 'critical' ? 'text-rose-300' : 'text-amber-300')} />
                      <div>
                        <p className="text-sm font-medium text-white">{alert.title}</p>
                        <p className="mt-1 text-xs text-slate-400">{alert.message}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={toggle}
          className="rounded-2xl p-2.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
        >
          {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </motion.button>
      </div>
    </header>
  )
}
