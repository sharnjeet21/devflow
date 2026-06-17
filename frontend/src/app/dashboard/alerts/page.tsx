'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, CheckCircle2, Info, RefreshCw, XCircle } from 'lucide-react'
import clsx from 'clsx'
import { metricsApi } from '@/lib/api'
import { useWorkspaceStore } from '@/store/workspaceStore'

const severityConfig = {
  critical: { icon: XCircle, color: 'text-rose-300', bg: 'bg-rose-500/10', border: 'border-rose-400/15' },
  warning: { icon: AlertTriangle, color: 'text-amber-300', bg: 'bg-amber-500/10', border: 'border-amber-400/15' },
  info: { icon: Info, color: 'text-cyan-300', bg: 'bg-cyan-500/10', border: 'border-cyan-400/15' },
  success: { icon: CheckCircle2, color: 'text-emerald-300', bg: 'bg-emerald-500/10', border: 'border-emerald-400/15' },
}

export default function AlertsPage() {
  const { alerts, hydrateAlerts, resolveAlert } = useWorkspaceStore()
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

  const counts = {
    critical: alerts.filter((alert) => alert.severity === 'critical' && !alert.resolved).length,
    warning: alerts.filter((alert) => alert.severity === 'warning' && !alert.resolved).length,
    info: alerts.filter((alert) => alert.severity === 'info' && !alert.resolved).length,
    success: alerts.filter((alert) => alert.severity === 'success' && !alert.resolved).length,
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="panel-dark rounded-[32px] p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Incident Queue</h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              Live alerts from the PostgreSQL alert register.
            </p>
          </div>
          <button onClick={fetchAlerts} className="inline-flex items-center gap-2 rounded-2xl border border-white/10 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-white/5">
            <RefreshCw className={clsx('h-4 w-4', loading && 'animate-spin')} />
            Refresh
          </button>
        </div>
      </motion.div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {(['critical', 'warning', 'info', 'success'] as const).map((severity) => {
          const cfg = severityConfig[severity]
          return (
            <div key={severity} className={clsx('rounded-[24px] border p-4', cfg.bg, cfg.border)}>
              <cfg.icon className={clsx('mb-3 h-5 w-5', cfg.color)} />
              <p className={clsx('text-3xl font-bold', cfg.color)}>{counts[severity]}</p>
              <p className="mt-1 text-sm capitalize text-slate-300">{severity}</p>
            </div>
          )
        })}
      </div>

      <div className="overflow-hidden rounded-[28px] border border-slate-800 bg-slate-950/90">
        <div className="border-b border-slate-800 p-5">
          <h2 className="text-lg font-semibold text-white">Alert register</h2>
          <p className="mt-1 text-sm text-slate-400">{alerts.length} live records</p>
        </div>
        <div className="divide-y divide-slate-800">
          {alerts.map((alert, index) => {
            const cfg = severityConfig[alert.severity]
            return (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.04 }}
                className="flex flex-col gap-4 p-5 lg:flex-row lg:items-start"
              >
                <div className={clsx('flex h-11 w-11 items-center justify-center rounded-2xl border', cfg.bg, cfg.border)}>
                  <cfg.icon className={clsx('h-4 w-4', cfg.color)} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-white">{alert.title}</p>
                    <span className={clsx('rounded-full px-2 py-0.5 text-[11px] capitalize', cfg.bg, cfg.color)}>{alert.severity}</span>
                    {alert.resolved && <span className="rounded-full bg-white/5 px-2 py-0.5 text-[11px] text-slate-400">Resolved</span>}
                  </div>
                  <p className="mt-1 text-sm text-slate-300">{alert.message}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="font-mono">{alert.service ?? 'system'}</span>
                    {alert.created_at && <span>{new Date(alert.created_at).toLocaleString()}</span>}
                  </div>
                </div>
                {!alert.resolved && (
                  <button
                    onClick={() => markResolved(alert.id)}
                    className="rounded-2xl border border-cyan-400/20 bg-cyan-500/10 px-4 py-2 text-sm text-cyan-200 transition hover:bg-cyan-500/15"
                  >
                    Resolve
                  </button>
                )}
              </motion.div>
            )
          })}
          {alerts.length === 0 && (
            <div className="p-10 text-center text-sm text-slate-400">
              No live alert records found.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
