'use client'

import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, Clock3, Gauge, Radio, RefreshCw, ShieldCheck, TrendingUp } from 'lucide-react'
import clsx from 'clsx'
import { metricsApi } from '@/lib/api'
import { MetricPoint, useMetricsStore } from '@/store/metricsStore'
import { useWorkspaceStore } from '@/store/workspaceStore'

type InsightStatus = 'stable' | 'watch' | 'risk'

interface ForecastInsight {
  name: string
  current: number
  threshold: number
  trend_per_sample: number
  eta_seconds: number | null
  status: InsightStatus
}

interface ServiceInsights {
  generated_at: string
  risk_score: number
  health_status: string
  forecasts: ForecastInsight[]
  anomalies: string[]
  recommendations: string[]
}

function clamp(value: number, min = 0, max = 100) {
  return Math.min(Math.max(value, min), max)
}

function trendPerSample(points: MetricPoint[]) {
  if (points.length < 2) return 0
  return (points[points.length - 1].value - points[0].value) / (points.length - 1)
}

function forecast(name: string, current: number, threshold: number, points: MetricPoint[]): ForecastInsight {
  const trend = trendPerSample(points)
  const eta = trend > 0.05 && current < threshold ? Math.round(((threshold - current) / trend) * 5) : null
  return {
    name,
    current,
    threshold,
    trend_per_sample: Number(trend.toFixed(2)),
    eta_seconds: eta,
    status: current >= threshold ? 'risk' : trend > 0.75 ? 'watch' : 'stable',
  }
}

function formatEta(seconds: number | null) {
  if (!seconds) return 'Stable'
  if (seconds < 60) return `${seconds}s`
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest ? `${hours}h ${rest}m` : `${hours}h`
}

function scoreTone(score: number) {
  if (score >= 85) return { label: 'Healthy', text: 'text-emerald-300', bg: 'bg-emerald-500/10', border: 'border-emerald-400/20' }
  if (score >= 70) return { label: 'Watch', text: 'text-amber-300', bg: 'bg-amber-500/10', border: 'border-amber-400/20' }
  return { label: 'At risk', text: 'text-rose-300', bg: 'bg-rose-500/10', border: 'border-rose-400/20' }
}

export function ReliabilityIntelligencePanel() {
  const { metrics, cpuHistory, memoryHistory, diskHistory, networkHistory, connection, lastUpdatedAt } = useMetricsStore()
  const { alerts, pipelines, containers } = useWorkspaceStore()
  const [insights, setInsights] = useState<ServiceInsights | null>(null)
  const [loadingInsights, setLoadingInsights] = useState(false)

  const loadInsights = async () => {
    setLoadingInsights(true)
    try {
      const data = await metricsApi.getInsights()
      setInsights(data)
    } catch {
      setInsights(null)
    } finally {
      setLoadingInsights(false)
    }
  }

  useEffect(() => { loadInsights() }, [])

  const unresolved = alerts.filter((alert) => !alert.resolved)
  const criticalAlerts = unresolved.filter((alert) => alert.severity === 'critical')
  const warningAlerts = unresolved.filter((alert) => alert.severity === 'warning')
  const degradedContainers = containers.filter((container) => container.state !== 'running')
  const failedPipelines = pipelines.filter((pipeline) => pipeline.status === 'failed')
  const runningPipelines = pipelines.filter((pipeline) => pipeline.status === 'running')

  const localForecasts = useMemo(() => {
    if (!metrics) return []
    return [
      forecast('CPU', metrics.cpu_percent, 85, cpuHistory),
      forecast('Memory', metrics.memory_percent, 85, memoryHistory),
      forecast('Disk', metrics.disk_percent, 88, diskHistory),
      forecast('Network', metrics.network_recv_mb + metrics.network_sent_mb, 50, networkHistory),
    ]
  }, [cpuHistory, diskHistory, memoryHistory, metrics, networkHistory])

  const forecasts = insights?.forecasts?.length ? insights.forecasts : localForecasts
  const resourcePressure = metrics
    ? metrics.cpu_percent * 0.28 + metrics.memory_percent * 0.32 + metrics.disk_percent * 0.25
    : 0
  const streamPenalty = connection.status === 'live' ? 0 : connection.status === 'degraded' ? 5 : connection.status === 'offline' ? 12 : 2
  const localScore = clamp(
    100
    - resourcePressure * 0.45
    - criticalAlerts.length * 9
    - warningAlerts.length * 4
    - degradedContainers.length * 7
    - failedPipelines.length * 6
    - streamPenalty
  )
  const operatingScore = Math.round(insights?.risk_score ?? localScore)
  const score = scoreTone(operatingScore)
  const releaseConfidence = clamp(100 - failedPipelines.length * 16 - runningPipelines.length * 3 - criticalAlerts.length * 8)
  const errorBudget = clamp(100 - unresolved.length * 9 - degradedContainers.length * 8)
  const nextRisk = forecasts.find((item) => item.status === 'risk') ?? forecasts.find((item) => item.status === 'watch')

  const connectionTone = {
    idle: 'bg-slate-500/10 text-slate-300 border-slate-400/15',
    connecting: 'bg-sky-500/10 text-sky-300 border-sky-400/15',
    live: 'bg-emerald-500/10 text-emerald-300 border-emerald-400/15',
    degraded: 'bg-amber-500/10 text-amber-300 border-amber-400/15',
    offline: 'bg-rose-500/10 text-rose-300 border-rose-400/15',
  }[connection.status]

  return (
    <div className="overflow-hidden rounded-[28px] border border-slate-800 bg-slate-950/90 shadow-xl shadow-slate-950/20">
      <div className="flex flex-col gap-4 border-b border-slate-800 p-5 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            <Gauge className="h-5 w-5 text-cyan-300" />
            Reliability Intelligence
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            {lastUpdatedAt ? `Updated ${new Date(lastUpdatedAt).toLocaleTimeString()}` : 'Awaiting first telemetry sample'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className={clsx('inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs capitalize', connectionTone)}>
            <Radio className="h-3.5 w-3.5" />
            {connection.status}
          </div>
          <button onClick={loadInsights} className="rounded-2xl p-2.5 text-slate-400 transition hover:bg-white/5 hover:text-white" title="Refresh insights">
            <RefreshCw className={clsx('h-4 w-4', loadingInsights && 'animate-spin')} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 p-5 lg:grid-cols-4">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={clsx('rounded-2xl border p-4', score.bg, score.border)}>
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-medium text-white">Operating score</p>
            <span className={clsx('rounded-full px-2 py-0.5 text-xs', score.bg, score.text)}>{score.label}</span>
          </div>
          <div className="flex items-end gap-2">
            <span className={clsx('text-4xl font-bold tabular-nums', score.text)}>{operatingScore}</span>
            <span className="pb-1 text-sm text-slate-500">/100</span>
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800">
            <motion.div animate={{ width: `${operatingScore}%` }} transition={{ duration: 0.6 }} className={clsx('h-full rounded-full', operatingScore >= 85 ? 'bg-emerald-400' : operatingScore >= 70 ? 'bg-amber-400' : 'bg-rose-400')} />
          </div>
        </motion.div>

        {[
          { label: 'Release confidence', value: `${Math.round(releaseConfidence)}%`, icon: TrendingUp, text: 'text-cyan-300' },
          { label: 'Error budget', value: `${Math.round(errorBudget)}%`, icon: ShieldCheck, text: 'text-emerald-300' },
          { label: 'Capacity horizon', value: nextRisk ? formatEta(nextRisk.eta_seconds) : 'Stable', icon: Clock3, text: nextRisk?.status === 'risk' ? 'text-rose-300' : nextRisk?.status === 'watch' ? 'text-amber-300' : 'text-sky-300' },
        ].map((item, index) => (
          <motion.div key={item.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: (index + 1) * 0.05 }} className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
            <item.icon className={clsx('mb-4 h-5 w-5', item.text)} />
            <p className={clsx('text-3xl font-bold tabular-nums', item.text)}>{item.value}</p>
            <p className="mt-1 text-sm text-slate-400">{item.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 border-t border-slate-800 p-5 xl:grid-cols-[1.2fr_0.8fr]">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Capacity forecast</h3>
            <span className="text-xs text-slate-500">{insights ? insights.health_status : 'Live local model'}</span>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {forecasts.map((item) => {
              const itemTone = item.status === 'risk'
                ? 'text-rose-300 bg-rose-500/10 border-rose-400/15'
                : item.status === 'watch'
                  ? 'text-amber-300 bg-amber-500/10 border-amber-400/15'
                  : 'text-emerald-300 bg-emerald-500/10 border-emerald-400/15'
              return (
                <div key={item.name} className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-white">{item.name}</p>
                    <span className={clsx('rounded-full border px-2 py-0.5 text-[11px] capitalize', itemTone)}>{item.status}</span>
                  </div>
                  <div className="mt-3 flex items-end justify-between gap-4">
                    <div>
                      <p className="text-2xl font-bold text-white tabular-nums">{item.current.toFixed(1)}</p>
                      <p className="text-xs text-slate-500">Threshold {item.threshold.toFixed(0)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-slate-200">{formatEta(item.eta_seconds)}</p>
                      <p className="text-xs text-slate-500">{item.trend_per_sample >= 0 ? '+' : ''}{item.trend_per_sample.toFixed(2)} per sample</p>
                    </div>
                  </div>
                </div>
              )
            })}
            {forecasts.length === 0 && (
              <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-4 text-sm text-slate-400">
                Waiting for live metrics.
              </div>
            )}
          </div>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">Live signal summary</h3>
          <div className="space-y-3">
            {[
              { label: 'Unresolved alerts', value: unresolved.length, icon: AlertTriangle, tone: unresolved.length ? 'text-amber-300' : 'text-emerald-300' },
              { label: 'Failed pipelines', value: failedPipelines.length, icon: GitSignal, tone: failedPipelines.length ? 'text-rose-300' : 'text-emerald-300' },
              { label: 'Non-running containers', value: degradedContainers.length, icon: ShieldCheck, tone: degradedContainers.length ? 'text-amber-300' : 'text-emerald-300' },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between rounded-2xl border border-white/8 bg-white/[0.03] p-4">
                <div className="flex items-center gap-3">
                  <item.icon className={clsx('h-4 w-4', item.tone)} />
                  <span className="text-sm text-slate-300">{item.label}</span>
                </div>
                <span className={clsx('text-lg font-semibold tabular-nums', item.tone)}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function GitSignal({ className }: { className?: string }) {
  return <TrendingUp className={className} />
}
