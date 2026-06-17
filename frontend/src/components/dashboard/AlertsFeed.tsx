'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, Bell, BellOff, CheckCircle2, Info, XCircle } from 'lucide-react'
import clsx from 'clsx'
import { metricsApi } from '@/lib/api'
import { useWorkspaceStore } from '@/store/workspaceStore'

const cfg = {
  critical: { icon: XCircle, color: 'text-rose-300', bg: 'bg-rose-500/10', border: 'border-rose-400/20' },
  warning: { icon: AlertTriangle, color: 'text-amber-300', bg: 'bg-amber-500/10', border: 'border-amber-400/20' },
  info: { icon: Info, color: 'text-cyan-300', bg: 'bg-cyan-500/10', border: 'border-cyan-400/20' },
  success: { icon: CheckCircle2, color: 'text-emerald-300', bg: 'bg-emerald-500/10', border: 'border-emerald-400/20' },
}

export function AlertsFeed() {
  const { alerts, hydrateAlerts, resolveAlert } = useWorkspaceStore()
  const [showResolved, setShowResolved] = useState(false)
  const [loading, setLoading] = useState(false)

  const fetchAlerts = async () => {
    setLoading(true)
    try {
      const data = await metricsApi.getAlerts()
      hydrateAlerts(data)
    } catch {
      hydrateAlerts([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchAlerts() }, [])

  const markResolved = async (id: string) => {
    try {
      await metricsApi.resolveAlert(id)
      resolveAlert(id)
    } catch {}
  }

  const visible = alerts.filter((alert) => showResolved || !alert.resolved)
  const unresolved = alerts.filter((alert) => !alert.resolved).length

  return (
    <div className="flex h-full flex-col rounded-[28px] border border-slate-800 bg-slate-950/90 shadow-xl shadow-slate-950/20">
      <div className="flex-shrink-0 border-b border-slate-800 p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
              <Bell className="h-5 w-5 text-amber-300" />
              Alerts
              {unresolved > 0 && (
                <span className="ml-1 rounded-full bg-rose-500 px-1.5 py-0.5 text-xs font-bold text-white">
                  {unresolved}
                </span>
              )}
            </h2>
            <p className="mt-0.5 text-sm text-slate-400">
              {loading ? 'Loading live alerts' : `${unresolved} active / ${alerts.length - unresolved} resolved`}
            </p>
          </div>
          <button
            onClick={() => setShowResolved((value) => !value)}
            className={clsx(
              'flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium transition',
              showResolved ? 'bg-cyan-400/15 text-cyan-200' : 'text-slate-400 hover:bg-white/5'
            )}
          >
            {showResolved ? <Bell className="h-3.5 w-3.5" /> : <BellOff className="h-3.5 w-3.5" />}
            {showResolved ? 'All' : 'Active'}
          </button>
        </div>
      </div>

      <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
        <AnimatePresence>
          {visible.map((alert) => {
            const item = cfg[alert.severity]
            return (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, x: 10, height: 0 }}
                animate={{ opacity: 1, x: 0, height: 'auto' }}
                exit={{ opacity: 0, x: 20, height: 0 }}
                transition={{ duration: 0.2 }}
                className={clsx('rounded-xl border p-3', item.bg, item.border, alert.resolved && 'opacity-60')}
              >
                <div className="flex items-start gap-2.5">
                  <item.icon className={clsx('mt-0.5 h-4 w-4 flex-shrink-0', item.color)} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-medium text-white">{alert.title}</p>
                      <span className="flex-shrink-0 text-xs text-slate-500">
                        {alert.created_at ? new Date(alert.created_at).toLocaleTimeString() : ''}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-400">{alert.message}</p>
                    <div className="mt-1.5 flex items-center justify-between">
                      <span className="text-xs font-mono text-slate-500">{alert.service ?? 'system'}</span>
                      {!alert.resolved && (
                        <button
                          onClick={() => markResolved(alert.id)}
                          className="text-xs text-cyan-300 transition hover:text-cyan-200"
                        >
                          Resolve
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>

        {visible.length === 0 && (
          <div className="flex flex-col items-center justify-center py-8 text-slate-400">
            <CheckCircle2 className="mb-2 h-8 w-8 text-emerald-400" />
            <p className="text-sm">No live alerts</p>
          </div>
        )}
      </div>
    </div>
  )
}
