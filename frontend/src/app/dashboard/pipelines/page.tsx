'use client'

import { motion } from 'framer-motion'
import { CheckCircle2, Clock, GitBranch, Loader2, TrendingUp, XCircle } from 'lucide-react'
import { PipelineTable } from '@/components/dashboard/PipelineTable'
import { useWorkspaceStore } from '@/store/workspaceStore'
import clsx from 'clsx'

export default function PipelinesPage() {
  const { pipelines } = useWorkspaceStore()
  const completed = pipelines.filter((pipeline) => pipeline.status === 'success' || pipeline.status === 'failed')
  const successRate = completed.length ? Math.round((pipelines.filter((pipeline) => pipeline.status === 'success').length / completed.length) * 100) : 0
  const avgDuration = completed.length
    ? Math.round(completed.reduce((sum, pipeline) => sum + (pipeline.duration_seconds ?? 0), 0) / completed.length)
    : 0

  const stats = [
    { label: 'Success rate', value: `${successRate}%`, icon: TrendingUp, color: 'text-emerald-300', bg: 'bg-emerald-500/10', border: 'border-emerald-400/15' },
    { label: 'Successful', value: String(pipelines.filter((pipeline) => pipeline.status === 'success').length), icon: CheckCircle2, color: 'text-emerald-300', bg: 'bg-emerald-500/10', border: 'border-emerald-400/15' },
    { label: 'Failed', value: String(pipelines.filter((pipeline) => pipeline.status === 'failed').length), icon: XCircle, color: 'text-rose-300', bg: 'bg-rose-500/10', border: 'border-rose-400/15' },
    { label: 'Running', value: String(pipelines.filter((pipeline) => pipeline.status === 'running').length), icon: Loader2, color: 'text-cyan-300', bg: 'bg-cyan-500/10', border: 'border-cyan-400/15' },
    { label: 'Avg duration', value: `${Math.floor(avgDuration / 60)}m ${avgDuration % 60}s`, icon: Clock, color: 'text-amber-300', bg: 'bg-amber-500/10', border: 'border-amber-400/15' },
    { label: 'Active branches', value: String(new Set(pipelines.map((pipeline) => pipeline.branch)).size), icon: GitBranch, color: 'text-sky-300', bg: 'bg-sky-500/10', border: 'border-sky-400/15' },
  ]

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="panel-dark rounded-[32px] p-6">
        <h1 className="text-3xl font-bold text-white">Release Conveyor</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-300">Track flow efficiency, rollout risk, and execution state across every pipeline lane.</p>
      </motion.div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.04 }}
            className={clsx('rounded-[24px] border p-4', stat.bg, stat.border)}
          >
            <stat.icon className={clsx('mb-3 h-4 w-4', stat.color)} />
            <p className={clsx('text-2xl font-bold', stat.color)}>{stat.value}</p>
            <p className="mt-1 text-xs text-slate-400">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <PipelineTable />
    </div>
  )
}
