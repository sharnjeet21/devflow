'use client'
import { useState } from 'react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, RadialBarChart, RadialBar, Cell
} from 'recharts'
import { useMetricsStore } from '@/store/metricsStore'
import { format } from 'date-fns'
import { Activity, BarChart2, Gauge } from 'lucide-react'
import clsx from 'clsx'
import { motion } from 'framer-motion'

type ChartMode = 'area' | 'bar' | 'gauge'

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-xl p-3 shadow-xl text-xs min-w-[140px]">
      <p className="text-gray-400 mb-2 font-mono">{label}</p>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5" style={{ color: p.color }}>
            <span className="w-2 h-2 rounded-full inline-block" style={{ background: p.color }} />
            {p.name}
          </span>
          <span className="font-bold text-white">{p.value?.toFixed(1)}%</span>
        </div>
      ))}
    </div>
  )
}

function GaugeChart({ value, label, color }: { value: number; label: string; color: string }) {
  const data = [{ value, fill: color }, { value: 100 - value, fill: 'transparent' }]
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-32 h-32">
        <RadialBarChart
          width={128} height={128}
          cx={64} cy={64}
          innerRadius={44} outerRadius={60}
          startAngle={180} endAngle={0}
          data={[{ value, fill: color }]}
        >
          <RadialBar dataKey="value" cornerRadius={6} background={{ fill: '#1f2937' }} />
        </RadialBarChart>
        <div className="absolute inset-0 flex flex-col items-center justify-center mt-4">
          <span className="text-2xl font-bold text-white tabular-nums">{value.toFixed(0)}</span>
          <span className="text-xs text-gray-400">%</span>
        </div>
      </div>
      <p className="text-sm text-gray-400 mt-1">{label}</p>
    </div>
  )
}

export function MetricsCharts() {
  const { cpuHistory, memoryHistory, metrics } = useMetricsStore()
  const [mode, setMode] = useState<ChartMode>('area')

  const chartData = cpuHistory.map((point, i) => ({
    time: format(new Date(point.timestamp), 'HH:mm:ss'),
    CPU: point.value,
    Memory: memoryHistory[i]?.value ?? 0,
  }))

  const modes = [
    { id: 'area' as ChartMode, icon: Activity, label: 'Area' },
    { id: 'bar' as ChartMode, icon: BarChart2, label: 'Bar' },
    { id: 'gauge' as ChartMode, icon: Gauge, label: 'Gauge' },
  ]

  const isEmpty = chartData.length === 0

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">System Metrics</h2>
          <p className="text-sm text-gray-400 mt-0.5">Real-time CPU & Memory — last {chartData.length} readings</p>
        </div>
        <div className="flex items-center gap-2">
          {/* Legend */}
          <div className="hidden sm:flex items-center gap-4 text-xs mr-4">
            <span className="flex items-center gap-1.5 text-gray-500">
              <span className="w-3 h-0.5 bg-indigo-500 rounded inline-block" /> CPU
            </span>
            <span className="flex items-center gap-1.5 text-gray-500">
              <span className="w-3 h-0.5 bg-purple-500 rounded inline-block" /> Memory
            </span>
          </div>
          {/* Mode switcher */}
          <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-xl p-1 gap-1">
            {modes.map(m => (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={clsx(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                  mode === m.id
                    ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                )}
              >
                <m.icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{m.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-6">
        {isEmpty ? (
          <div className="h-64 flex items-center justify-center text-gray-400 text-sm">
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p>Waiting for live metrics...</p>
              <p className="text-xs text-gray-500 mt-1">WebSocket streams data every 5s</p>
            </div>
          </div>
        ) : (
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {mode === 'area' && (
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="cpuGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="memGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#a855f7" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
                  <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} tickFormatter={v => `${v}%`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="CPU" stroke="#6366f1" strokeWidth={2.5} fill="url(#cpuGrad)" dot={false} activeDot={{ r: 4, fill: '#6366f1' }} />
                  <Area type="monotone" dataKey="Memory" stroke="#a855f7" strokeWidth={2.5} fill="url(#memGrad)" dot={false} activeDot={{ r: 4, fill: '#a855f7' }} />
                </AreaChart>
              </ResponsiveContainer>
            )}

            {mode === 'bar' && (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={chartData.slice(-15)} margin={{ top: 5, right: 10, left: -20, bottom: 0 }} barGap={2}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
                  <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} tickFormatter={v => `${v}%`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="CPU" fill="#6366f1" radius={[3, 3, 0, 0]} maxBarSize={16} />
                  <Bar dataKey="Memory" fill="#a855f7" radius={[3, 3, 0, 0]} maxBarSize={16} />
                </BarChart>
              </ResponsiveContainer>
            )}

            {mode === 'gauge' && metrics && (
              <div className="h-64 flex items-center justify-around">
                <GaugeChart value={metrics.cpu_percent} label="CPU" color="#6366f1" />
                <GaugeChart value={metrics.memory_percent} label="Memory" color="#a855f7" />
                <GaugeChart value={metrics.disk_percent} label="Disk" color="#f97316" />
                <div className="hidden sm:flex flex-col items-center gap-3 text-sm">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-white tabular-nums">{metrics.uptime_seconds ? Math.floor(metrics.uptime_seconds / 3600) : '—'}</p>
                    <p className="text-xs text-gray-400">Hours uptime</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-white tabular-nums">{metrics.load_avg?.[0]?.toFixed(2) ?? '—'}</p>
                    <p className="text-xs text-gray-400">Load avg (1m)</p>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  )
}
