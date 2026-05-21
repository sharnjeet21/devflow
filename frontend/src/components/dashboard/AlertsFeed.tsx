'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, Info, XCircle, CheckCircle2, Bell, BellOff, X } from 'lucide-react'
import clsx from 'clsx'

interface Alert {
  id: number
  title: string
  message: string
  severity: 'critical' | 'warning' | 'info' | 'success'
  service: string
  time: string
  resolved: boolean
}

const INITIAL_ALERTS: Alert[] = [
  { id: 1, title: 'High CPU Usage',       message: 'CPU exceeded 85% threshold',       severity: 'warning',  service: 'metrics-service', time: '2m ago',  resolved: false },
  { id: 2, title: 'Deploy Successful',    message: 'v1.2.0 deployed to production',    severity: 'info',     service: 'api-gateway',     time: '15m ago', resolved: false },
  { id: 3, title: 'DB Connection Pool',   message: 'Pool at 90% capacity',             severity: 'critical', service: 'postgres',        time: '1h ago',  resolved: false },
  { id: 4, title: 'Build Passed',         message: 'All tests passed on main',         severity: 'success',  service: 'jenkins',         time: '2h ago',  resolved: true  },
  { id: 5, title: 'Redis Memory',         message: 'Memory usage at 70%',              severity: 'warning',  service: 'redis',           time: '3h ago',  resolved: true  },
]

const cfg = {
  critical: { icon: XCircle,       color: 'text-red-500',    bg: 'bg-red-50 dark:bg-red-500/10',       border: 'border-red-200 dark:border-red-500/20',       dot: 'bg-red-500'    },
  warning:  { icon: AlertTriangle, color: 'text-yellow-500', bg: 'bg-yellow-50 dark:bg-yellow-500/10', border: 'border-yellow-200 dark:border-yellow-500/20', dot: 'bg-yellow-500' },
  info:     { icon: Info,          color: 'text-blue-500',   bg: 'bg-blue-50 dark:bg-blue-500/10',     border: 'border-blue-200 dark:border-blue-500/20',     dot: 'bg-blue-500'   },
  success:  { icon: CheckCircle2,  color: 'text-green-500',  bg: 'bg-green-50 dark:bg-green-500/10',   border: 'border-green-200 dark:border-green-500/20',   dot: 'bg-green-500'  },
}

export function AlertsFeed() {
  const [alerts, setAlerts] = useState<Alert[]>(INITIAL_ALERTS)
  const [showResolved, setShowResolved] = useState(false)

  const dismiss = (id: number) => setAlerts(a => a.filter(x => x.id !== id))
  const resolve = (id: number) => setAlerts(a => a.map(x => x.id === id ? { ...x, resolved: true } : x))

  const visible = alerts.filter(a => showResolved || !a.resolved)
  const unresolved = alerts.filter(a => !a.resolved).length

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm h-full flex flex-col">
      {/* Header */}
      <div className="p-5 border-b border-gray-200 dark:border-gray-800 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Bell className="w-5 h-5 text-yellow-500" />
              Alerts
              {unresolved > 0 && (
                <span className="ml-1 px-1.5 py-0.5 text-xs font-bold bg-red-500 text-white rounded-full">
                  {unresolved}
                </span>
              )}
            </h2>
            <p className="text-sm text-gray-400 mt-0.5">{unresolved} active · {alerts.length - unresolved} resolved</p>
          </div>
          <button
            onClick={() => setShowResolved(v => !v)}
            className={clsx(
              'flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium transition',
              showResolved
                ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
            )}
          >
            {showResolved ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
            {showResolved ? 'All' : 'Active'}
          </button>
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
        <AnimatePresence>
          {visible.map((alert) => {
            const c = cfg[alert.severity]
            return (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, x: 10, height: 0 }}
                animate={{ opacity: 1, x: 0, height: 'auto' }}
                exit={{ opacity: 0, x: 20, height: 0 }}
                transition={{ duration: 0.2 }}
                className={clsx(
                  'p-3 rounded-xl border group relative',
                  c.bg, c.border,
                  alert.resolved && 'opacity-50'
                )}
              >
                <div className="flex items-start gap-2.5">
                  <c.icon className={clsx('w-4 h-4 mt-0.5 flex-shrink-0', c.color)} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{alert.title}</p>
                      <span className="text-xs text-gray-400 flex-shrink-0">{alert.time}</span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{alert.message}</p>
                    <div className="flex items-center justify-between mt-1.5">
                      <span className="text-xs font-mono text-gray-400">{alert.service}</span>
                      {!alert.resolved && (
                        <button
                          onClick={() => resolve(alert.id)}
                          className="text-xs text-indigo-500 hover:text-indigo-700 dark:hover:text-indigo-300 transition opacity-0 group-hover:opacity-100"
                        >
                          Resolve
                        </button>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => dismiss(alert.id)}
                    className="opacity-0 group-hover:opacity-100 p-0.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition flex-shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>

        {visible.length === 0 && (
          <div className="flex flex-col items-center justify-center py-8 text-gray-400">
            <CheckCircle2 className="w-8 h-8 mb-2 text-green-400" />
            <p className="text-sm">All clear!</p>
          </div>
        )}
      </div>
    </div>
  )
}
