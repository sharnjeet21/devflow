'use client'
import { motion, AnimatePresence } from 'framer-motion'
import { Activity, HardDrive, Network, MemoryStick, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { useMetricsStore } from '@/store/metricsStore'
import { useEffect, useRef, useState } from 'react'
import clsx from 'clsx'

const cards = [
  {
    label: 'CPU Usage',
    key: 'cpu_percent',
    subKey: 'load_avg',
    icon: Activity,
    color: 'from-blue-500 to-cyan-500',
    bg: 'bg-blue-50 dark:bg-blue-500/10',
    text: 'text-blue-600 dark:text-blue-400',
    border: 'border-blue-200 dark:border-blue-500/20',
    suffix: '%',
    subLabel: 'Load avg',
  },
  {
    label: 'Memory',
    key: 'memory_percent',
    subKey: 'memory_used_gb',
    icon: MemoryStick,
    color: 'from-purple-500 to-pink-500',
    bg: 'bg-purple-50 dark:bg-purple-500/10',
    text: 'text-purple-600 dark:text-purple-400',
    border: 'border-purple-200 dark:border-purple-500/20',
    suffix: '%',
    subLabel: 'GB used',
  },
  {
    label: 'Disk Usage',
    key: 'disk_percent',
    subKey: 'disk_used_gb',
    icon: HardDrive,
    color: 'from-orange-500 to-amber-500',
    bg: 'bg-orange-50 dark:bg-orange-500/10',
    text: 'text-orange-600 dark:text-orange-400',
    border: 'border-orange-200 dark:border-orange-500/20',
    suffix: '%',
    subLabel: 'GB used',
  },
  {
    label: 'Network I/O',
    key: 'network_recv_mb',
    subKey: 'network_sent_mb',
    icon: Network,
    color: 'from-green-500 to-emerald-500',
    bg: 'bg-green-50 dark:bg-green-500/10',
    text: 'text-green-600 dark:text-green-400',
    border: 'border-green-200 dark:border-green-500/20',
    suffix: ' MB',
    subLabel: 'MB sent',
  },
]

function Sparkline({ values, color }: { values: number[]; color: string }) {
  if (values.length < 2) return null
  const max = Math.max(...values, 1)
  const min = Math.min(...values)
  const range = max - min || 1
  const w = 80, h = 28
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * w
    const y = h - ((v - min) / range) * h
    return `${x},${y}`
  }).join(' ')
  return (
    <svg width={w} height={h} className="opacity-70">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function StatsCards() {
  const { metrics, cpuHistory, memoryHistory } = useMetricsStore()
  const prevMetrics = useRef<Record<string, number>>({})
  const [trends, setTrends] = useState<Record<string, 'up' | 'down' | 'flat'>>({})

  useEffect(() => {
    if (!metrics) return
    const newTrends: Record<string, 'up' | 'down' | 'flat'> = {}
    cards.forEach(c => {
      const cur = (metrics as any)[c.key]
      const prev = prevMetrics.current[c.key]
      if (prev === undefined) { newTrends[c.key] = 'flat'; return }
      const diff = cur - prev
      newTrends[c.key] = Math.abs(diff) < 0.5 ? 'flat' : diff > 0 ? 'up' : 'down'
    })
    setTrends(newTrends)
    cards.forEach(c => { prevMetrics.current[c.key] = (metrics as any)[c.key] })
  }, [metrics])

  const sparkData: Record<string, number[]> = {
    cpu_percent: cpuHistory.map(p => p.value),
    memory_percent: memoryHistory.map(p => p.value),
    disk_percent: [],
    network_recv_mb: [],
  }

  const sparkColors: Record<string, string> = {
    cpu_percent: '#6366f1',
    memory_percent: '#a855f7',
    disk_percent: '#f97316',
    network_recv_mb: '#22c55e',
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card, i) => {
        const value = metrics ? (metrics as any)[card.key] : null
        const subValue = metrics ? (metrics as any)[card.subKey] : null
        const trend = trends[card.key] ?? 'flat'
        const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus
        const trendColor = card.key === 'network_recv_mb'
          ? 'text-gray-400'
          : trend === 'up' ? 'text-red-400' : trend === 'down' ? 'text-green-400' : 'text-gray-400'

        return (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07, duration: 0.4 }}
            className={clsx(
              'bg-white dark:bg-gray-900 rounded-2xl p-5 border shadow-sm hover:shadow-lg transition-all duration-300 group cursor-default',
              card.border
            )}
          >
            <div className="flex items-start justify-between mb-3">
              <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center', card.bg)}>
                <card.icon className={clsx('w-5 h-5', card.text)} />
              </div>
              <div className="flex items-center gap-1">
                <TrendIcon className={clsx('w-3.5 h-3.5', trendColor)} />
                <Sparkline values={sparkData[card.key]} color={sparkColors[card.key]} />
              </div>
            </div>

            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">{card.label}</p>
            <AnimatePresence mode="wait">
              <motion.p
                key={value?.toFixed(1)}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.2 }}
                className="text-3xl font-bold text-gray-900 dark:text-white mt-1 tabular-nums"
              >
                {value !== null && value !== undefined
                  ? `${typeof value === 'number' ? value.toFixed(1) : value}${card.suffix}`
                  : <span className="text-gray-300 dark:text-gray-700">—</span>}
              </motion.p>
            </AnimatePresence>

            {subValue !== null && subValue !== undefined && (
              <p className="text-xs text-gray-400 mt-0.5">
                {typeof subValue === 'number' ? subValue.toFixed(1) : subValue} {card.subLabel}
              </p>
            )}

            {card.suffix === '%' && value !== null && (
              <div className="mt-3 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <motion.div
                  animate={{ width: `${Math.min(value, 100)}%` }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                  className={clsx(
                    'h-full rounded-full bg-gradient-to-r',
                    card.color,
                    value > 85 && 'animate-pulse'
                  )}
                />
              </div>
            )}

            {card.suffix === '%' && value !== null && (
              <div className="flex justify-between mt-1">
                <span className="text-xs text-gray-400">0%</span>
                <span className={clsx('text-xs font-medium', value > 85 ? 'text-red-400' : value > 60 ? 'text-yellow-400' : 'text-green-400')}>
                  {value > 85 ? 'Critical' : value > 60 ? 'Warning' : 'Healthy'}
                </span>
              </div>
            )}
          </motion.div>
        )
      })}
    </div>
  )
}
