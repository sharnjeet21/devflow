'use client'
import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { StatsCards } from '@/components/dashboard/StatsCards'
import { MetricsCharts } from '@/components/dashboard/MetricsCharts'
import { PipelineTable } from '@/components/dashboard/PipelineTable'
import { ContainerGrid } from '@/components/dashboard/ContainerGrid'
import { AlertsFeed } from '@/components/dashboard/AlertsFeed'
import { SystemActivityPanel } from '@/components/dashboard/SystemActivityPanel'
import { ReliabilityIntelligencePanel } from '@/components/dashboard/ReliabilityIntelligencePanel'
import { useAuthStore } from '@/store/authStore'
import { connectWebSocket, disconnectWebSocket } from '@/lib/websocket'
import { useWorkspaceStore } from '@/store/workspaceStore'
import { Sparkles } from 'lucide-react'

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.4 }
  })
}

export default function DashboardPage() {
  const { user } = useAuthStore()
  const { pipelines, containers, alerts } = useWorkspaceStore()
  const runningDeployments = pipelines.filter((pipeline) => pipeline.status === 'running').length
  const degradedServices = containers.filter((container) => container.state !== 'running').length
  const unresolvedAlerts = alerts.filter((alert) => !alert.resolved).length

  useEffect(() => {
    connectWebSocket()
    return () => disconnectWebSocket()
  }, [])

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      <motion.div custom={0} variants={fadeUp} initial="hidden" animate="visible">
        <div className="panel-dark overflow-hidden rounded-[32px] p-6 md:p-8">
          <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs text-cyan-200">
                <Sparkles className="h-3.5 w-3.5" />
                Live operating picture
              </div>
              <h1 className="text-3xl font-bold text-white md:text-4xl">
                Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0] ?? 'User'}</span>
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-300 md:text-base">
                Releases, runtime health, and incident signals are now coordinated in one control surface so the team can move faster with less guesswork.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Active deploys</p>
                <p className="mt-2 text-2xl font-bold text-white">{runningDeployments}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Degraded services</p>
                <p className="mt-2 text-2xl font-bold text-amber-300">{degradedServices}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Unresolved alerts</p>
                <p className="mt-2 text-2xl font-bold text-rose-300">{unresolvedAlerts}</p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div custom={1} variants={fadeUp} initial="hidden" animate="visible">
        <StatsCards />
      </motion.div>

      <motion.div custom={2} variants={fadeUp} initial="hidden" animate="visible">
        <ReliabilityIntelligencePanel />
      </motion.div>

      <motion.div custom={3} variants={fadeUp} initial="hidden" animate="visible">
        <MetricsCharts />
      </motion.div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <motion.div custom={4} variants={fadeUp} initial="hidden" animate="visible" className="xl:col-span-2">
          <PipelineTable />
        </motion.div>
        <motion.div custom={5} variants={fadeUp} initial="hidden" animate="visible">
          <AlertsFeed />
        </motion.div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.5fr_0.9fr]">
        <motion.div custom={6} variants={fadeUp} initial="hidden" animate="visible">
          <ContainerGrid />
        </motion.div>
        <motion.div custom={7} variants={fadeUp} initial="hidden" animate="visible">
          <SystemActivityPanel />
        </motion.div>
      </div>
    </div>
  )
}
