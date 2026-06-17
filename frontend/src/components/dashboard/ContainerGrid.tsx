'use client'

import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Container, Cpu, LayoutGrid, List, MemoryStick, RefreshCw, Search } from 'lucide-react'
import clsx from 'clsx'
import { metricsApi } from '@/lib/api'
import { useWorkspaceStore } from '@/store/workspaceStore'

function UsageBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = Math.min((value / max) * 100, 100)
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
      <motion.div animate={{ width: `${pct}%` }} transition={{ duration: 0.5 }} className={clsx('h-full rounded-full', color)} />
    </div>
  )
}

export function ContainerGrid() {
  const { containers, hydrateContainers } = useWorkspaceStore()
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [error, setError] = useState<string | null>(null)

  const fetchContainers = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await metricsApi.getContainers()
      hydrateContainers(data)
    } catch {
      hydrateContainers([])
      setError('Docker socket is unavailable or the metrics service cannot read containers.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchContainers() }, [])

  const filtered = useMemo(() => containers.filter((container) =>
    !search || `${container.name} ${container.image} ${container.status}`.toLowerCase().includes(search.toLowerCase())
  ), [containers, search])

  const running = containers.filter((container) => container.state === 'running').length
  const totalCpu = containers.reduce((sum, container) => sum + (container.cpu_percent ?? 0), 0)
  const totalMem = containers.reduce((sum, container) => sum + (container.memory_mb ?? 0), 0)

  return (
    <div className="overflow-hidden rounded-[28px] border border-slate-800 bg-slate-950/90 shadow-xl shadow-slate-950/20">
      <div className="border-b border-slate-800 p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
              <Container className="h-5 w-5 text-cyan-300" /> Runtime Workloads
            </h2>
            <p className="mt-0.5 text-sm text-slate-400">
              {loading ? 'Loading live containers' : `${running}/${containers.length} running / ${totalCpu.toFixed(1)}% CPU / ${totalMem.toFixed(0)} MB RAM`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-xl bg-white/5 p-1">
              <button onClick={() => setView('grid')} className={clsx('rounded-lg p-1.5 transition', view === 'grid' ? 'bg-cyan-400/15 text-cyan-200' : 'text-slate-400')}>
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button onClick={() => setView('list')} className={clsx('rounded-lg p-1.5 transition', view === 'list' ? 'bg-cyan-400/15 text-cyan-200' : 'text-slate-400')}>
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
            <button onClick={fetchContainers} className="rounded-xl p-2 text-slate-400 transition hover:bg-white/5 hover:text-white">
              <RefreshCw className={clsx('h-4 w-4', loading && 'animate-spin')} />
            </button>
          </div>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Filter live containers..."
            className="w-full rounded-2xl border border-white/10 bg-white/5 py-2.5 pl-8 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/30 focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="border-b border-amber-400/15 bg-amber-500/10 px-5 py-3 text-sm text-amber-200">
          {error}
        </div>
      )}

      {view === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence>
            {filtered.map((container, index) => (
              <motion.div
                key={container.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: index * 0.03 }}
                className="rounded-2xl border border-white/8 bg-white/[0.03] p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={clsx('h-2 w-2 rounded-full', container.state === 'running' ? 'bg-emerald-400 status-dot-running' : 'bg-slate-500')} />
                    <span className="text-xs font-medium uppercase text-slate-400">{container.state}</span>
                  </div>
                  <span className="font-mono text-xs text-slate-500">{container.id}</span>
                </div>

                <p className="mb-0.5 truncate text-sm font-semibold text-white">{container.name.replace('devflow_', '')}</p>
                <p className="mb-3 truncate font-mono text-xs text-slate-500">{container.image}</p>

                <div className="space-y-2.5">
                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1 text-slate-400"><Cpu className="h-3 w-3" /> CPU</span>
                      <span className="font-medium text-slate-200 tabular-nums">{(container.cpu_percent ?? 0).toFixed(1)}%</span>
                    </div>
                    <UsageBar value={container.cpu_percent ?? 0} max={100} color="bg-cyan-400" />
                  </div>
                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1 text-slate-400"><MemoryStick className="h-3 w-3" /> RAM</span>
                      <span className="font-medium text-slate-200 tabular-nums">{(container.memory_mb ?? 0).toFixed(0)} MB</span>
                    </div>
                    <UsageBar value={container.memory_mb ?? 0} max={1024} color="bg-violet-400" />
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {filtered.length === 0 && (
            <div className="col-span-full py-10 text-center text-sm text-slate-500">
              No live containers found.
            </div>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800 bg-white/[0.02]">
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Container</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Image</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Status</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">CPU</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Memory</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filtered.map((container) => (
                <tr key={container.id} className="transition-colors hover:bg-white/[0.03]">
                  <td className="px-5 py-3.5 font-medium text-white">{container.name}</td>
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-500">{container.image}</td>
                  <td className="px-5 py-3.5 text-slate-300">{container.state}</td>
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-300">{(container.cpu_percent ?? 0).toFixed(1)}%</td>
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-300">{(container.memory_mb ?? 0).toFixed(0)} MB</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
