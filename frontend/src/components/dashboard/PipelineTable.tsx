'use client'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { GitBranch, CheckCircle2, XCircle, Clock, Loader2, RefreshCw, Filter, Search, Play, RotateCcw } from 'lucide-react'
import { metricsApi } from '@/lib/api'
import clsx from 'clsx'
import { formatDistanceToNow } from 'date-fns'

interface Pipeline {
  id: string
  pipeline_name: string
  branch: string
  commit_hash: string
  commit_message: string
  status: string
  duration_seconds: number | null
  started_at: string
}

const MOCK: Pipeline[] = [
  { id: '1', pipeline_name: 'Build & Test',        branch: 'main',            commit_hash: 'a1b2c3d', commit_message: 'feat: add user dashboard',      status: 'success', duration_seconds: 142, started_at: new Date(Date.now() - 5 * 60000).toISOString() },
  { id: '2', pipeline_name: 'Deploy to Staging',   branch: 'main',            commit_hash: 'a1b2c3d', commit_message: 'feat: add user dashboard',      status: 'running', duration_seconds: null, started_at: new Date(Date.now() - 2 * 60000).toISOString() },
  { id: '3', pipeline_name: 'Build & Test',        branch: 'feature/metrics', commit_hash: 'i7j8k9l', commit_message: 'feat: add metrics charts',      status: 'failed',  duration_seconds: 67,  started_at: new Date(Date.now() - 30 * 60000).toISOString() },
  { id: '4', pipeline_name: 'Deploy to Production',branch: 'main',            commit_hash: 'z9y8x7w', commit_message: 'release: v1.2.0',               status: 'success', duration_seconds: 210, started_at: new Date(Date.now() - 2 * 3600000).toISOString() },
  { id: '5', pipeline_name: 'Lint & Type Check',   branch: 'dev',             commit_hash: 'b3c4d5e', commit_message: 'chore: update dependencies',    status: 'success', duration_seconds: 38,  started_at: new Date(Date.now() - 4 * 3600000).toISOString() },
  { id: '6', pipeline_name: 'Security Scan',       branch: 'main',            commit_hash: 'f6g7h8i', commit_message: 'fix: patch auth vulnerability', status: 'pending', duration_seconds: null, started_at: new Date(Date.now() - 1 * 60000).toISOString() },
]

const statusMap: Record<string, { icon: any; color: string; label: string; dot: string }> = {
  success: { icon: CheckCircle2, color: 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-500/10', label: 'Success', dot: 'bg-green-500' },
  failed:  { icon: XCircle,      color: 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10',         label: 'Failed',  dot: 'bg-red-500'   },
  running: { icon: Loader2,      color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10',     label: 'Running', dot: 'bg-blue-500'  },
  pending: { icon: Clock,        color: 'text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-500/10', label: 'Pending', dot: 'bg-yellow-500' },
  cancelled: { icon: XCircle,   color: 'text-gray-500 bg-gray-100 dark:bg-gray-800',                           label: 'Cancelled', dot: 'bg-gray-400' },
}

const StatusBadge = ({ status }: { status: string }) => {
  const s = statusMap[status] ?? statusMap.pending
  return (
    <span className={clsx('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium', s.color)}>
      <s.icon className={clsx('w-3 h-3', status === 'running' && 'animate-spin')} />
      {s.label}
    </span>
  )
}

function formatDuration(s: number | null) {
  if (!s) return '—'
  if (s < 60) return `${s}s`
  return `${Math.floor(s / 60)}m ${s % 60}s`
}

export function PipelineTable() {
  const [pipelines, setPipelines] = useState<Pipeline[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [refreshing, setRefreshing] = useState(false)

  const fetchPipelines = async () => {
    setRefreshing(true)
    try {
      const data = await metricsApi.getPipelines()
      setPipelines(data)
    } catch {
      setPipelines(MOCK)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => { fetchPipelines() }, [])

  const statuses = ['all', 'running', 'success', 'failed', 'pending']
  const counts = statuses.reduce((acc, s) => {
    acc[s] = s === 'all' ? pipelines.length : pipelines.filter(p => p.status === s).length
    return acc
  }, {} as Record<string, number>)

  const filtered = pipelines.filter(p => {
    const matchStatus = filter === 'all' || p.status === filter
    const matchSearch = !search || p.pipeline_name.toLowerCase().includes(search.toLowerCase()) ||
      p.branch.toLowerCase().includes(search.toLowerCase()) ||
      p.commit_message.toLowerCase().includes(search.toLowerCase())
    return matchStatus && matchSearch
  })

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="p-5 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <GitBranch className="w-5 h-5 text-indigo-500" /> Pipeline Runs
            </h2>
            <p className="text-sm text-gray-400 mt-0.5">{pipelines.filter(p => p.status === 'running').length} running · {pipelines.filter(p => p.status === 'failed').length} failed</p>
          </div>
          <button
            onClick={fetchPipelines}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition"
          >
            <RefreshCw className={clsx('w-4 h-4', refreshing && 'animate-spin')} />
          </button>
        </div>

        {/* Search + Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search pipelines, branches..."
              className="w-full pl-8 pr-3 py-2 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-indigo-500 transition"
            />
          </div>
          <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
            {statuses.map(s => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={clsx(
                  'px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all',
                  filter === s
                    ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                )}
              >
                {s} {counts[s] > 0 && <span className="ml-1 opacity-60">{counts[s]}</span>}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="p-8 flex justify-center">
          <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30">
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Pipeline</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Branch</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider hidden md:table-cell">Commit</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider hidden sm:table-cell">Duration</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider hidden lg:table-cell">Started</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              <AnimatePresence>
                {filtered.map((p, i) => (
                  <motion.tr
                    key={p.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ delay: i * 0.04 }}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className={clsx('w-1.5 h-1.5 rounded-full flex-shrink-0', statusMap[p.status]?.dot ?? 'bg-gray-400', p.status === 'running' && 'status-dot-running')} />
                        <span className="font-medium text-gray-900 dark:text-white">{p.pipeline_name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1 text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 px-2 py-1 rounded-md font-mono">
                        <GitBranch className="w-3 h-3" /> {p.branch}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 hidden md:table-cell">
                      <span className="font-mono text-xs text-indigo-500 bg-indigo-50 dark:bg-indigo-500/10 px-1.5 py-0.5 rounded">{p.commit_hash}</span>
                      <p className="text-xs text-gray-400 mt-0.5 truncate max-w-[160px]">{p.commit_message}</p>
                    </td>
                    <td className="px-5 py-3.5"><StatusBadge status={p.status} /></td>
                    <td className="px-5 py-3.5 text-gray-500 dark:text-gray-400 font-mono text-xs hidden sm:table-cell">
                      {formatDuration(p.duration_seconds)}
                    </td>
                    <td className="px-5 py-3.5 text-gray-400 text-xs hidden lg:table-cell">
                      {formatDistanceToNow(new Date(p.started_at), { addSuffix: true })}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-1.5 text-gray-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 rounded-lg transition" title="Re-run">
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                        <button className="p-1.5 text-gray-400 hover:text-green-500 hover:bg-green-50 dark:hover:bg-green-500/10 rounded-lg transition" title="View logs">
                          <Play className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-gray-400 text-sm">
                    No pipelines match your filter
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
