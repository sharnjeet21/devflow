'use client'

import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { Network, ShieldCheck, Siren } from 'lucide-react'
import { ServiceTopologyPanel } from '@/components/dashboard/ServiceTopologyPanel'
import { connectWebSocket, disconnectWebSocket } from '@/lib/websocket'
import { useWorkspaceStore } from '@/store/workspaceStore'
import clsx from 'clsx'

export default function TopologyPage() {
  const { alerts, pipelines, containers } = useWorkspaceStore()

  useEffect(() => {
    connectWebSocket()
    return () => disconnectWebSocket()
  }, [])

  const activeIncidents = alerts.filter((alert) => !alert.resolved && (alert.severity === 'critical' || alert.severity === 'warning')).length
  const riskyRollouts = pipelines.filter((pipeline) => pipeline.status === 'running' || pipeline.status === 'failed').length
  const degradedServices = containers.filter((container) => container.state !== 'running').length

  const stats = [
    {
      label: 'Active incidents',
      value: String(activeIncidents),
      icon: Siren,
      tone: activeIncidents > 0 ? 'text-rose-300 bg-rose-500/10 border-rose-400/20' : 'text-emerald-300 bg-emerald-500/10 border-emerald-400/20',
    },
    {
      label: 'Risky rollouts',
      value: String(riskyRollouts),
      icon: Network,
      tone: riskyRollouts > 0 ? 'text-amber-300 bg-amber-500/10 border-amber-400/20' : 'text-cyan-300 bg-cyan-500/10 border-cyan-400/20',
    },
    {
      label: 'Degraded services',
      value: String(degradedServices),
      icon: ShieldCheck,
      tone: degradedServices > 0 ? 'text-amber-300 bg-amber-500/10 border-amber-400/20' : 'text-emerald-300 bg-emerald-500/10 border-emerald-400/20',
    },
  ]

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="panel-dark rounded-[32px] p-6"
      >
        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Service Topology</h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              Dependency health, SLO burn, and release gating across the DevFlow control plane.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {stats.map((stat) => (
              <div key={stat.label} className={clsx('rounded-2xl border px-4 py-3', stat.tone)}>
                <stat.icon className="h-4 w-4" />
                <p className="mt-2 text-2xl font-bold tabular-nums">{stat.value}</p>
                <p className="mt-0.5 text-xs text-slate-400">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
      >
        <ServiceTopologyPanel />
      </motion.div>
    </div>
  )
}
