'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle2, Clock, GitBranch, Loader2, RefreshCw, Search, XCircle } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import clsx from 'clsx'
import { metricsApi } from '@/lib/api'
import { useWorkspaceStore } from '@/store/workspaceStore'

const statusMap = {
  success: { icon: CheckCircle2, color: 'bg-emerald-500/10 text-emerald-300', label: 'Success', dot: 'bg-emerald-400' },
  failed: { icon: XCircle, color: 'bg-rose-500/10 text-rose-300', label: 'Failed', dot: 'bg-rose-400' },
  running: { icon: Loader2, color: 'bg-cyan-500/10 text-cyan-300', label: 'Running', dot: 'bg-cyan-400' },
  pending: { icon: Clock, color: 'bg-amber-500/10 text-amber-300', label: 'Pending', dot: 'bg-amber-400' },
  cancelled: { icon: XCircle, color: 'bg-slate-500/10 text-slate-300', label: 'Cancelled', dot: 'bg-slate-400' },
}

function StatusBadge({ status }: { status: string }) {
  const item = statusMap[status as keyof typeof statusMap] ?? statusMap.pending
  return (
    <span className={clsx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium', item.color)}>
      <item.icon className={clsx('h-3 w-3', status === 'running' && 'animate-spin')} />
      {item.label}
    </span>
  )
}

function formatDuration(seconds: number | null) {
  if (!seconds) return 'n/a'
  if (seconds < 60) return `${seconds}s`
  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`
}

export function PipelineTable() {
  const { pipelines, hydratePipelines } = useWorkspaceStore()
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')

  const fetchPipelines = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true)
    try {
      const data = await metricsApi.getPipelines()
      hydratePipelines(data)
    } catch {
      hydratePipelines([])
    } finally {
      if (showLoading) setLoading(false)
    }
  }, [hydratePipelines])

  useEffect(() => {
    fetchPipelines()
    const interval = window.setInterval(() => fetchPipelines(false), 5000)
    return () => window.clearInterval(interval)
  }, [fetchPipelines])

  const statuses = ['all', 'running', 'success', 'failed', 'pending']
  const counts = statuses.reduce((acc, status) => {
    acc[status] = status === 'all' ? pipelines.length : pipelines.filter((pipeline) => pipeline.status === status).length
    return acc
  }, {} as Record<string, number>)

  const filtered = useMemo(() => pipelines.filter((pipeline) => {
    const normalized = search.toLowerCase()
    const matchesStatus = filter === 'all' || pipeline.status === filter
    const matchesSearch = !normalized || [
      pipeline.pipeline_name,
      pipeline.branch,
      pipeline.commit_hash ?? '',
      pipeline.commit_message ?? '',
    ].join(' ').toLowerCase().includes(normalized)
    return matchesStatus && matchesSearch
  }), [filter, pipelines, search])

  return (
    <div className="overflow-hidden rounded-[28px] border border-slate-800 bg-slate-950/90 shadow-xl shadow-slate-950/20">
      <div className="border-b border-slate-800 p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
              <GitBranch className="h-5 w-5 text-cyan-300" /> Pipeline Runs
            </h2>
            <p className="mt-0.5 text-sm text-slate-400">
              {loading ? 'Loading live pipeline records' : `${pipelines.length} records from PostgreSQL`}
            </p>
          </div>
          <button onClick={() => fetchPipelines()} className="rounded-2xl p-2 text-slate-400 transition hover:bg-white/5 hover:text-white">
            <RefreshCw className={clsx('h-4 w-4', loading && 'animate-spin')} />
          </button>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search live pipeline records..."
              className="w-full rounded-2xl border border-white/10 bg-white/5 py-2.5 pl-8 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/30 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-1 rounded-2xl bg-white/5 p-1">
            {statuses.map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={clsx(
                  'rounded-xl px-3 py-1.5 text-xs font-medium capitalize transition-all',
                  filter === status ? 'bg-cyan-400/15 text-cyan-200' : 'text-slate-400 hover:text-white'
                )}
              >
                {status} {counts[status] > 0 && <span className="ml-1 opacity-60">{counts[status]}</span>}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-800 bg-white/[0.02]">
              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Pipeline</th>
              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Branch</th>
              <th className="hidden px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 md:table-cell">Commit</th>
              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Status</th>
              <th className="hidden px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 sm:table-cell">Duration</th>
              <th className="hidden px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 lg:table-cell">Started</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {filtered.map((pipeline, index) => {
              const status = statusMap[pipeline.status as keyof typeof statusMap] ?? statusMap.pending
              return (
                <motion.tr
                  key={pipeline.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className="transition-colors hover:bg-white/[0.03]"
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className={clsx('h-1.5 w-1.5 rounded-full', status.dot)} />
                      <div>
                        <span className="font-medium text-white">{pipeline.pipeline_name}</span>
                        {pipeline.commit_message && <p className="max-w-[220px] truncate text-xs text-slate-500">{pipeline.commit_message}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-1 rounded-md bg-white/5 px-2 py-1 font-mono text-xs text-slate-300">
                      <GitBranch className="h-3 w-3" /> {pipeline.branch}
                    </span>
                  </td>
                  <td className="hidden px-5 py-3.5 md:table-cell">
                    <span className="rounded bg-cyan-400/10 px-1.5 py-0.5 font-mono text-xs text-cyan-300">{pipeline.commit_hash ?? 'n/a'}</span>
                  </td>
                  <td className="px-5 py-3.5"><StatusBadge status={pipeline.status} /></td>
                  <td className="hidden px-5 py-3.5 font-mono text-xs text-slate-400 sm:table-cell">{formatDuration(pipeline.duration_seconds)}</td>
                  <td className="hidden px-5 py-3.5 text-xs text-slate-500 lg:table-cell">
                    {formatDistanceToNow(new Date(pipeline.started_at), { addSuffix: true })}
                  </td>
                </motion.tr>
              )
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-500">
                  No live pipeline records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
