'use client'
import { motion } from 'framer-motion'
import { AlertTriangle, XCircle, Info, CheckCircle2 } from 'lucide-react'
import clsx from 'clsx'

const alerts = [
  { id: 1, title: 'High CPU Usage',      message: 'CPU exceeded 85% threshold',       severity: 'warning',  service: 'metrics-service', time: '2m ago',  resolved: false },
  { id: 2, title: 'Deploy Successful',   message: 'v1.2.0 deployed to production',    severity: 'info',     service: 'api-gateway',     time: '15m ago', resolved: false },
  { id: 3, title: 'DB Connection Pool',  message: 'Pool at 90% capacity',             severity: 'critical', service: 'postgres',        time: '1h ago',  resolved: false },
  { id: 4, title: 'Build Passed',        message: 'All tests passed on main',         severity: 'success',  service: 'jenkins',         time: '2h ago',  resolved: true  },
  { id: 5, title: 'Redis Memory',        message: 'Memory usage at 70%',              severity: 'warning',  service: 'redis',           time: '3h ago',  resolved: true  },
  { id: 6, title: 'SSL Certificate',     message: 'Certificate expires in 14 days',   severity: 'warning',  service: 'nginx',           time: '5h ago',  resolved: false },
  { id: 7, title: 'Auth Service Restart',message: 'Service restarted unexpectedly',   severity: 'critical', service: 'auth-service',    time: '6h ago',  resolved: true  },
  { id: 8, title: 'Backup Completed',    message: 'Daily DB backup finished',         severity: 'success',  service: 'postgres',        time: '8h ago',  resolved: true  },
]

const severityConfig = {
  critical: { icon: XCircle,       color: 'text-red-500',    bg: 'bg-red-50 dark:bg-red-500/10',       border: 'border-red-200 dark:border-red-500/20',       badge: 'bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400' },
  warning:  { icon: AlertTriangle, color: 'text-yellow-500', bg: 'bg-yellow-50 dark:bg-yellow-500/10', border: 'border-yellow-200 dark:border-yellow-500/20', badge: 'bg-yellow-100 dark:bg-yellow-500/20 text-yellow-600 dark:text-yellow-400' },
  info:     { icon: Info,          color: 'text-blue-500',   bg: 'bg-blue-50 dark:bg-blue-500/10',     border: 'border-blue-200 dark:border-blue-500/20',     badge: 'bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400' },
  success:  { icon: CheckCircle2,  color: 'text-green-500',  bg: 'bg-green-50 dark:bg-green-500/10',   border: 'border-green-200 dark:border-green-500/20',   badge: 'bg-green-100 dark:bg-green-500/20 text-green-600 dark:text-green-400' },
}

const counts = {
  critical: alerts.filter(a => a.severity === 'critical' && !a.resolved).length,
  warning:  alerts.filter(a => a.severity === 'warning'  && !a.resolved).length,
  info:     alerts.filter(a => a.severity === 'info'     && !a.resolved).length,
  success:  alerts.filter(a => a.severity === 'success'  && !a.resolved).length,
}

export default function AlertsPage() {
  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Alerts</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">System notifications and incident tracking</p>
      </motion.div>

      {/* Summary cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="grid grid-cols-2 sm:grid-cols-4 gap-4"
      >
        {(['critical', 'warning', 'info', 'success'] as const).map((sev) => {
          const cfg = severityConfig[sev]
          return (
            <div key={sev} className={clsx('rounded-2xl p-4 border', cfg.bg, cfg.border)}>
              <div className="flex items-center gap-2 mb-2">
                <cfg.icon className={clsx('w-4 h-4', cfg.color)} />
                <span className="text-sm font-medium capitalize text-gray-700 dark:text-gray-300">{sev}</span>
              </div>
              <p className={clsx('text-2xl font-bold', cfg.color)}>{counts[sev]}</p>
              <p className="text-xs text-gray-400 mt-0.5">active</p>
            </div>
          )
        })}
      </motion.div>

      {/* Alerts list */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden"
      >
        <div className="p-6 border-b border-gray-200 dark:border-gray-800">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">All Alerts</h2>
          <p className="text-sm text-gray-400 mt-0.5">{alerts.length} total alerts</p>
        </div>

        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {alerts.map((alert, i) => {
            const cfg = severityConfig[alert.severity as keyof typeof severityConfig]
            return (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-start gap-4 p-5 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
              >
                <div className={clsx('mt-0.5 p-2 rounded-xl', cfg.bg)}>
                  <cfg.icon className={clsx('w-4 h-4', cfg.color)} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{alert.title}</p>
                    <span className={clsx('text-xs px-2 py-0.5 rounded-full font-medium capitalize', cfg.badge)}>
                      {alert.severity}
                    </span>
                    {alert.resolved && (
                      <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-gray-100 dark:bg-gray-800 text-gray-500">
                        Resolved
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{alert.message}</p>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-xs font-mono text-gray-400">{alert.service}</span>
                    <span className="text-xs text-gray-400">{alert.time}</span>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </motion.div>
    </div>
  )
}
