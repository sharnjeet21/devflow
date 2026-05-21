'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { StatsCards } from '@/components/dashboard/StatsCards'
import { MetricsCharts } from '@/components/dashboard/MetricsCharts'
import { connectWebSocket, disconnectWebSocket } from '@/lib/websocket'
import { useMetricsStore } from '@/store/metricsStore'
import { Activity, HardDrive, Network, MemoryStick, Clock, Cpu } from 'lucide-react'
import clsx from 'clsx'

function InfoRow({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-gray-100 dark:border-gray-800 last:border-0">
      <span className="text-sm text-gray-500 dark:text-gray-400">{label}</span>
      <span className={clsx('text-sm font-medium text-gray-900 dark:text-white', mono && 'font-mono')}>{value}</span>
    </div>
  )
}

function formatUptime(seconds: number) {
  const d = Math.floor(seconds / 86400)
  const h = Math.floor((seconds % 86400) / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  return `${d}d ${h}h ${m}m`
}

export default function MetricsPage() {
  const { metrics } = useMetricsStore()
  const [tick, setTick] = useState(0)

  useEffect(() => {
    connectWebSocket()
    const interval = setInterval(() => setTick(t => t + 1), 1000)
    return () => { disconnectWebSocket(); clearInterval(interval) }
  }, [])

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">System Metrics</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Real-time infrastructure monitoring — updates every 5s</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }}>
        <StatsCards />
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }}>
        <MetricsCharts />
      </motion.div>

      {/* Detail cards */}
      {metrics && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5"
        >
          {/* CPU Detail */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <Cpu className="w-4 h-4 text-blue-500" /> CPU Details
            </h3>
            <InfoRow label="Usage" value={`${metrics.cpu_percent.toFixed(1)}%`} />
            <InfoRow label="Load avg (1m)" value={metrics.load_avg?.[0]?.toFixed(2) ?? '—'} mono />
            <InfoRow label="Load avg (5m)" value={metrics.load_avg?.[1]?.toFixed(2) ?? '—'} mono />
            <InfoRow label="Load avg (15m)" value={metrics.load_avg?.[2]?.toFixed(2) ?? '—'} mono />
          </div>

          {/* Memory Detail */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <MemoryStick className="w-4 h-4 text-purple-500" /> Memory Details
            </h3>
            <InfoRow label="Usage" value={`${metrics.memory_percent.toFixed(1)}%`} />
            <InfoRow label="Used" value={`${metrics.memory_used_gb.toFixed(2)} GB`} mono />
            <InfoRow label="Total" value={`${metrics.memory_total_gb.toFixed(2)} GB`} mono />
            <InfoRow label="Free" value={`${(metrics.memory_total_gb - metrics.memory_used_gb).toFixed(2)} GB`} mono />
          </div>

          {/* Disk Detail */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <HardDrive className="w-4 h-4 text-orange-500" /> Disk Details
            </h3>
            <InfoRow label="Usage" value={`${metrics.disk_percent.toFixed(1)}%`} />
            <InfoRow label="Used" value={`${metrics.disk_used_gb.toFixed(1)} GB`} mono />
            <InfoRow label="Total" value={`${metrics.disk_total_gb.toFixed(1)} GB`} mono />
            <InfoRow label="Free" value={`${(metrics.disk_total_gb - metrics.disk_used_gb).toFixed(1)} GB`} mono />
          </div>

          {/* Network Detail */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <Network className="w-4 h-4 text-green-500" /> Network I/O
            </h3>
            <InfoRow label="Received" value={`${metrics.network_recv_mb.toFixed(2)} MB`} mono />
            <InfoRow label="Sent" value={`${metrics.network_sent_mb.toFixed(2)} MB`} mono />
            <InfoRow label="Total" value={`${(metrics.network_recv_mb + metrics.network_sent_mb).toFixed(2)} MB`} mono />
          </div>

          {/* Uptime */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <Clock className="w-4 h-4 text-indigo-500" /> System Uptime
            </h3>
            <div className="flex items-center justify-center py-4">
              <div className="text-center">
                <p className="text-4xl font-bold text-indigo-500 tabular-nums font-mono">
                  {metrics.uptime_seconds ? formatUptime(metrics.uptime_seconds) : '—'}
                </p>
                <p className="text-sm text-gray-400 mt-2">System running time</p>
              </div>
            </div>
          </div>

          {/* Health summary */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <Activity className="w-4 h-4 text-green-500" /> Health Summary
            </h3>
            {[
              { label: 'CPU', value: metrics.cpu_percent, color: 'bg-blue-500' },
              { label: 'Memory', value: metrics.memory_percent, color: 'bg-purple-500' },
              { label: 'Disk', value: metrics.disk_percent, color: 'bg-orange-500' },
            ].map(item => (
              <div key={item.label} className="mb-3 last:mb-0">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-500">{item.label}</span>
                  <span className={clsx('font-medium', item.value > 85 ? 'text-red-400' : item.value > 60 ? 'text-yellow-400' : 'text-green-400')}>
                    {item.value.toFixed(1)}%
                  </span>
                </div>
                <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                  <motion.div
                    animate={{ width: `${Math.min(item.value, 100)}%` }}
                    transition={{ duration: 0.6 }}
                    className={clsx('h-full rounded-full', item.color)}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  )
}
