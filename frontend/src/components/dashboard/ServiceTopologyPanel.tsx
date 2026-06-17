'use client'

import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Boxes,
  Database,
  Gauge,
  Globe2,
  LockKeyhole,
  Network,
  ShieldCheck,
  Zap,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import clsx from 'clsx'
import { useMetricsStore } from '@/store/metricsStore'
import { useWorkspaceStore, type WorkspaceAlert, type WorkspaceContainer } from '@/store/workspaceStore'

type ServiceStatus = 'healthy' | 'watch' | 'critical'
type ServiceId = 'edge' | 'frontend' | 'gateway' | 'auth' | 'metrics' | 'postgres' | 'redis'

interface ServiceNode {
  id: ServiceId
  label: string
  role: string
  aliases: string[]
  icon: LucideIcon
  tier: 'edge' | 'experience' | 'control' | 'service' | 'state'
  baseLatencyMs: number
  targetAvailability: number
}

interface ServiceRuntime extends ServiceNode {
  alerts: WorkspaceAlert[]
  burnRate: number
  container: WorkspaceContainer | null
  errorBudget: number
  latencyP95: number
  status: ServiceStatus
}

const services: ServiceNode[] = [
  {
    id: 'edge',
    label: 'Edge Proxy',
    role: 'Ingress and TLS termination',
    aliases: ['nginx', 'edge'],
    icon: Globe2,
    tier: 'edge',
    baseLatencyMs: 42,
    targetAvailability: 99.95,
  },
  {
    id: 'frontend',
    label: 'Dashboard UI',
    role: 'Next.js control surface',
    aliases: ['frontend'],
    icon: Boxes,
    tier: 'experience',
    baseLatencyMs: 86,
    targetAvailability: 99.9,
  },
  {
    id: 'gateway',
    label: 'API Gateway',
    role: 'Routing, auth boundary, WebSocket fanout',
    aliases: ['gateway', 'api-gateway'],
    icon: Network,
    tier: 'control',
    baseLatencyMs: 118,
    targetAvailability: 99.9,
  },
  {
    id: 'auth',
    label: 'Auth Service',
    role: 'JWT identity and user profile access',
    aliases: ['auth', 'auth-service'],
    icon: LockKeyhole,
    tier: 'service',
    baseLatencyMs: 135,
    targetAvailability: 99.85,
  },
  {
    id: 'metrics',
    label: 'Metrics Service',
    role: 'System telemetry and fleet inventory',
    aliases: ['metrics', 'metrics-service'],
    icon: Gauge,
    tier: 'service',
    baseLatencyMs: 96,
    targetAvailability: 99.8,
  },
  {
    id: 'postgres',
    label: 'PostgreSQL',
    role: 'Primary relational store',
    aliases: ['postgres', 'database'],
    icon: Database,
    tier: 'state',
    baseLatencyMs: 34,
    targetAvailability: 99.95,
  },
  {
    id: 'redis',
    label: 'Redis',
    role: 'Cache, session, and pub/sub layer',
    aliases: ['redis', 'cache'],
    icon: Zap,
    tier: 'state',
    baseLatencyMs: 18,
    targetAvailability: 99.9,
  },
]

const lanes: Array<{ label: string; ids: ServiceId[] }> = [
  { label: 'Entry', ids: ['edge'] },
  { label: 'Experience', ids: ['frontend'] },
  { label: 'Control', ids: ['gateway'] },
  { label: 'Services', ids: ['auth', 'metrics'] },
  { label: 'State', ids: ['postgres', 'redis'] },
]

const dependencyLinks: Array<{ from: ServiceId; to: ServiceId; label: string }> = [
  { from: 'edge', to: 'frontend', label: 'web traffic' },
  { from: 'frontend', to: 'gateway', label: 'api + ws' },
  { from: 'gateway', to: 'auth', label: 'identity' },
  { from: 'gateway', to: 'metrics', label: 'telemetry' },
  { from: 'auth', to: 'postgres', label: 'users' },
  { from: 'auth', to: 'redis', label: 'sessions' },
  { from: 'metrics', to: 'redis', label: 'stream state' },
]

function clamp(value: number, min = 0, max = 100) {
  return Math.min(Math.max(value, min), max)
}

function serviceMatches(aliases: string[], value: string) {
  const normalized = value.toLowerCase().replace('devflow_', '')
  return aliases.some((alias) => normalized.includes(alias))
}

function statusTone(status: ServiceStatus) {
  return {
    healthy: {
      label: 'Healthy',
      text: 'text-emerald-300',
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-400/20',
      dot: 'bg-emerald-400',
    },
    watch: {
      label: 'Watch',
      text: 'text-amber-300',
      bg: 'bg-amber-500/10',
      border: 'border-amber-400/20',
      dot: 'bg-amber-400',
    },
    critical: {
      label: 'Critical',
      text: 'text-rose-300',
      bg: 'bg-rose-500/10',
      border: 'border-rose-400/20',
      dot: 'bg-rose-400',
    },
  }[status]
}

function formatLatency(ms: number) {
  return `${Math.round(ms)}ms`
}

export function ServiceTopologyPanel() {
  const { metrics, connection } = useMetricsStore()
  const {
    alerts,
    containers,
    pipelines,
  } = useWorkspaceStore()
  const [selectedId, setSelectedId] = useState<ServiceId>('gateway')

  const activeAlerts = alerts.filter((alert) => !alert.resolved)
  const runningDeployments = pipelines.filter((pipeline) => pipeline.status === 'running')
  const activePipelineIssues = pipelines.filter((pipeline) => pipeline.status === 'failed' || pipeline.status === 'running')

  const runtimes = useMemo<ServiceRuntime[]>(() => {
    return services.map((service) => {
      const container = containers.find((item) => serviceMatches(service.aliases, item.name)) ?? null
      const serviceAlerts = activeAlerts.filter((alert) => serviceMatches(service.aliases, alert.service ?? ''))
      const criticalAlerts = serviceAlerts.filter((alert) => alert.severity === 'critical').length
      const warningAlerts = serviceAlerts.filter((alert) => alert.severity === 'warning').length
      const stoppedPenalty = container?.state === 'stopped' ? 42 : 0
      const degradedPenalty = container?.state === 'degraded' ? 18 : 0
      const restartPenalty = 0
      const hostPenalty = metrics ? Math.max(metrics.cpu_percent - 70, 0) * 0.15 + Math.max(metrics.memory_percent - 70, 0) * 0.18 : 0
      const alertPenalty = criticalAlerts * 28 + warningAlerts * 12
      const pressure = stoppedPenalty + degradedPenalty + restartPenalty + hostPenalty + alertPenalty
      const errorBudget = clamp(100 - pressure)
      const burnRate = Number(clamp(1 + pressure / 18 + activePipelineIssues.length * 0.4, 1, 12).toFixed(1))
      const latencyP95 = service.baseLatencyMs + pressure * 2.5 + (metrics?.cpu_percent ?? 0) * 0.35
      const status: ServiceStatus = pressure >= 45 ? 'critical' : pressure >= 18 ? 'watch' : 'healthy'

      return {
        ...service,
        alerts: serviceAlerts,
        burnRate,
        container,
        errorBudget: Math.round(errorBudget),
        latencyP95,
        status,
      }
    })
  }, [activeAlerts, activePipelineIssues.length, containers, metrics])

  const selected = runtimes.find((service) => service.id === selectedId) ?? runtimes[0]!
  const selectedTone = statusTone(selected.status)
  const affectedDownstream = dependencyLinks
    .filter((link) => link.from === selected.id)
    .map((link) => runtimes.find((service) => service.id === link.to))
    .filter(Boolean) as ServiceRuntime[]

  const criticalServices = runtimes.filter((service) => service.status === 'critical')
  const watchServices = runtimes.filter((service) => service.status === 'watch')
  const minBudget = runtimes.reduce((lowest, service) => Math.min(lowest, service.errorBudget), 100)
  const blastRadius = clamp(criticalServices.length * 28 + watchServices.length * 11 + activePipelineIssues.length * 9, 0, 100)
  const releaseGate = blastRadius >= 45 || minBudget < 65 ? 'Hold' : blastRadius >= 24 || connection.status !== 'live' ? 'Guarded' : 'Clear'
  const releaseGateTone = releaseGate === 'Hold'
    ? 'border-rose-400/20 bg-rose-500/10 text-rose-300'
    : releaseGate === 'Guarded'
      ? 'border-amber-400/20 bg-amber-500/10 text-amber-300'
      : 'border-emerald-400/20 bg-emerald-500/10 text-emerald-300'

  return (
    <div className="overflow-hidden rounded-[28px] border border-slate-800 bg-slate-950/90 shadow-xl shadow-slate-950/20">
      <div className="flex flex-col gap-4 border-b border-slate-800 p-5 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            <Network className="h-5 w-5 text-cyan-300" />
            Service Topology
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            {criticalServices.length} critical, {watchServices.length} watch, {runningDeployments.length} active rollout
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className={clsx('inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs', releaseGateTone)}>
            <ShieldCheck className="h-3.5 w-3.5" />
            Gate {releaseGate}
          </div>
          <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300">
            Blast radius {Math.round(blastRadius)}%
          </div>
          <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300">
            Min budget {minBudget}%
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 p-5 xl:grid-cols-[1.35fr_0.85fr]">
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-5">
            {lanes.map((lane, laneIndex) => (
              <div key={lane.label} className="min-h-[178px] rounded-2xl border border-white/8 bg-white/[0.03] p-3">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{lane.label}</p>
                  {laneIndex < lanes.length - 1 && <ArrowRight className="hidden h-3.5 w-3.5 text-slate-600 lg:block" />}
                </div>
                <div className="space-y-3">
                  {lane.ids.map((id) => {
                    const service = runtimes.find((item) => item.id === id)!
                    const Icon = service.icon
                    const tone = statusTone(service.status)
                    return (
                      <button
                        key={service.id}
                        onClick={() => setSelectedId(service.id)}
                        className={clsx(
                          'w-full rounded-2xl border p-3 text-left transition',
                          selected.id === service.id ? 'border-cyan-400/40 bg-cyan-400/10' : 'border-white/8 bg-slate-950/60 hover:border-white/16 hover:bg-white/[0.04]'
                        )}
                      >
                        <div className="flex items-start gap-3">
                          <div className={clsx('flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border', tone.bg, tone.border)}>
                            <Icon className={clsx('h-4 w-4', tone.text)} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className={clsx('h-1.5 w-1.5 rounded-full', tone.dot)} />
                              <p className="truncate text-sm font-semibold text-white">{service.label}</p>
                            </div>
                            <p className="mt-1 truncate text-xs text-slate-500">{service.role}</p>
                          </div>
                        </div>
                        <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                          <div className="rounded-xl bg-white/5 px-2 py-1.5">
                            <p className="text-slate-500">Budget</p>
                            <p className={clsx('font-semibold tabular-nums', service.errorBudget < 65 ? 'text-rose-300' : service.errorBudget < 80 ? 'text-amber-300' : 'text-emerald-300')}>
                              {service.errorBudget}%
                            </p>
                          </div>
                          <div className="rounded-xl bg-white/5 px-2 py-1.5">
                            <p className="text-slate-500">P95</p>
                            <p className="font-semibold tabular-nums text-slate-200">{formatLatency(service.latencyP95)}</p>
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {dependencyLinks.map((link) => {
              const from = runtimes.find((item) => item.id === link.from)!
              const to = runtimes.find((item) => item.id === link.to)!
              const risky = from.status !== 'healthy' || to.status !== 'healthy'
              return (
                <div key={`${link.from}-${link.to}`} className="flex items-center gap-3 rounded-2xl border border-white/8 bg-white/[0.03] p-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-white">{from.label}</p>
                    <p className="text-xs text-slate-500">{link.label}</p>
                  </div>
                  <ArrowRight className={clsx('h-4 w-4 flex-shrink-0', risky ? 'text-amber-300' : 'text-slate-600')} />
                  <div className="min-w-0 flex-1 text-right">
                    <p className="truncate text-sm text-white">{to.label}</p>
                    <p className={clsx('text-xs capitalize', statusTone(to.status).text)}>{to.status}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="space-y-4">
          <motion.div
            key={selected.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={clsx('rounded-2xl border p-4', selectedTone.bg, selectedTone.border)}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Selected service</p>
                <h3 className="mt-2 text-xl font-semibold text-white">{selected.label}</h3>
                <p className="mt-1 text-sm text-slate-300">{selected.role}</p>
              </div>
              <span className={clsx('rounded-full border px-2.5 py-1 text-xs', selectedTone.bg, selectedTone.border, selectedTone.text)}>
                {selectedTone.label}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              {[
                { label: 'SLO target', value: `${selected.targetAvailability}%`, color: 'text-cyan-300' },
                { label: 'Error budget', value: `${selected.errorBudget}%`, color: selected.errorBudget < 65 ? 'text-rose-300' : 'text-emerald-300' },
                { label: 'Burn rate', value: `${selected.burnRate}x`, color: selected.burnRate > 4 ? 'text-rose-300' : selected.burnRate > 2 ? 'text-amber-300' : 'text-emerald-300' },
                { label: 'P95 latency', value: formatLatency(selected.latencyP95), color: selected.latencyP95 > 280 ? 'text-rose-300' : 'text-slate-200' },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-white/8 bg-slate-950/50 px-3 py-2">
                  <p className="text-xs text-slate-500">{item.label}</p>
                  <p className={clsx('mt-1 text-lg font-semibold tabular-nums', item.color)}>{item.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-xl border border-white/8 bg-slate-950/50 p-3">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Runtime</p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-300">
                <span>{selected.container?.image ?? 'not observed'}</span>
                {typeof selected.container?.cpu_percent === 'number' && <span>{selected.container.cpu_percent.toFixed(1)}% CPU</span>}
                {typeof selected.container?.memory_mb === 'number' && <span>{selected.container.memory_mb.toFixed(0)} MB RAM</span>}
                <span className={clsx('capitalize', selectedTone.text)}>{selected.container?.state ?? selected.status}</span>
              </div>
            </div>

            {affectedDownstream.length > 0 && (
              <div className="mt-4 rounded-xl border border-white/8 bg-slate-950/50 p-3">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Downstream impact</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {affectedDownstream.map((service) => (
                    <span key={service.id} className={clsx('rounded-full px-2.5 py-1 text-xs', statusTone(service.status).bg, statusTone(service.status).text)}>
                      {service.label}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
            <h3 className="text-sm font-semibold text-white">Live signals</h3>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {[
                { label: 'Alerts', value: activeAlerts.length },
                { label: 'Pipelines', value: activePipelineIssues.length },
                { label: 'Containers', value: containers.filter((container) => container.state !== 'running').length },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-white/8 bg-slate-950/50 p-3">
                  <p className="text-lg font-semibold text-white tabular-nums">{item.value}</p>
                  <p className="mt-1 text-xs text-slate-500">{item.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
            <h3 className="text-sm font-semibold text-white">SLO Watch</h3>
            <div className="mt-3 space-y-2">
              {runtimes
                .slice()
                .sort((a, b) => a.errorBudget - b.errorBudget)
                .slice(0, 4)
                .map((service) => {
                  const tone = statusTone(service.status)
                  return (
                    <div key={service.id} className="rounded-xl border border-white/8 bg-slate-950/50 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <p className="truncate text-sm text-white">{service.label}</p>
                        <span className={clsx('text-xs font-semibold tabular-nums', tone.text)}>{service.errorBudget}%</span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className={clsx('h-full rounded-full', service.errorBudget < 65 ? 'bg-rose-400' : service.errorBudget < 80 ? 'bg-amber-400' : 'bg-emerald-400')}
                          style={{ width: `${service.errorBudget}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
