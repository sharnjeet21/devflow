'use client'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Container, Cpu, MemoryStick, RefreshCw, RotateCcw, Search, LayoutGrid, List, StopCircle, Play } from 'lucide-react'
import { metricsApi } from '@/lib/api'
import clsx from 'clsx'

interface ContainerInfo {
  id: string
  name: string
  image: string
  status: string
  state: string
  cpu_percent: number
  memory_mb: number
}

const MOCK: ContainerInfo[] = [
  { id: 'abc123', name: 'devflow_frontend', image: 'devflow-frontend:latest', status: 'running', state: 'running', cpu_percent: 2.5,  memory_mb: 128 },
  { id: 'def456', name: 'devflow_gateway',  image: 'devflow-gateway:latest',  status: 'running', state: 'running', cpu_percent: 1.2,  memory_mb: 64  },
  { id: 'ghi789', name: 'devflow_auth',     image: 'devflow-auth:latest',     status: 'running', state: 'running', cpu_percent: 0.9,  memory_mb: 80  },
  { id: 'jkl012', name: 'devflow_metrics',  image: 'devflow-metrics:latest',  status: 'running', state: 'running', cpu_percent: 1.8,  memory_mb: 96  },
  { id: 'mno345', name: 'devflow_postgres', image: 'postgres:16-alpine',      status: 'running', state: 'running', cpu_percent: 0.8,  memory_mb: 256 },
  { id: 'pqr678', name: 'devflow_redis',    image: 'redis:7-alpine',          status: 'running', state: 'running', cpu_percent: 0.3,  memory_mb: 32  },
  { id: 'stu901', name: 'devflow_nginx',    image: 'nginx:alpine',            status: 'running', state: 'running', cpu_percent: 0.1,  memory_mb: 16  },
]

function CpuBar({ value, max = 20 }: { value: number; max?: number }) {
  const pct = Math.min((value / max) * 100, 100)
  return (
    <div className="h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
      <motion.div
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.5 }}
        className={clsx('h-full rounded-full', pct > 80 ? 'bg-red-500' : pct > 50 ? 'bg-yellow-500' : 'bg-indigo-500')}
      />
    </div>
  )
}

function MemBar({ value, max = 512 }: { value: number; max?: number }) {
  const pct = Math.min((value / max) * 100, 100)
  return (
    <div className="h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
      <motion.div
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.5 }}
        className={clsx('h-full rounded-full', pct > 80 ? 'bg-red-500' : pct > 50 ? 'bg-yellow-500' : 'bg-purple-500')}
      />
    </div>
  )
}

export function ContainerGrid() {
  const [containers, setContainers] = useState<ContainerInfo[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [refreshing, setRefreshing] = useState(false)

  const fetchContainers = async () => {
    setRefreshing(true)
    try {
      const data = await metricsApi.getContainers()
      setContainers(data)
    } catch {
      setContainers(MOCK)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => { fetchContainers() }, [])

  const filtered = containers.filter(c =>
    !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.image.toLowerCase().includes(search.toLowerCase())
  )

  const running = containers.filter(c => c.state === 'running').length
  const totalCpu = containers.reduce((s, c) => s + c.cpu_percent, 0)
  const totalMem = containers.reduce((s, c) => s + c.memory_mb, 0)

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="p-5 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Container className="w-5 h-5 text-indigo-500" /> Docker Containers
            </h2>
            <p className="text-sm text-gray-400 mt-0.5">
              {running}/{containers.length} running · {totalCpu.toFixed(1)}% CPU · {totalMem} MB RAM
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
              <button onClick={() => setView('grid')} className={clsx('p-1.5 rounded-lg transition', view === 'grid' ? 'bg-white dark:bg-gray-700 shadow-sm text-gray-900 dark:text-white' : 'text-gray-400')}>
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => setView('list')} className={clsx('p-1.5 rounded-lg transition', view === 'list' ? 'bg-white dark:bg-gray-700 shadow-sm text-gray-900 dark:text-white' : 'text-gray-400')}>
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
            <button onClick={fetchContainers} className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition">
              <RefreshCw className={clsx('w-4 h-4', refreshing && 'animate-spin')} />
            </button>
          </div>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Filter containers..."
            className="w-full pl-8 pr-3 py-2 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-indigo-500 transition"
          />
        </div>
      </div>

      {loading ? (
        <div className="p-8 flex justify-center">
          <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-5">
          <AnimatePresence>
            {filtered.map((c, i) => (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: i * 0.04 }}
                className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className={clsx('w-2 h-2 rounded-full', c.state === 'running' ? 'bg-green-500 status-dot-running' : 'bg-gray-400')} />
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{c.state}</span>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-1 text-gray-400 hover:text-yellow-500 transition" title="Restart">
                      <RotateCcw className="w-3 h-3" />
                    </button>
                    <button className="p-1 text-gray-400 hover:text-red-500 transition" title="Stop">
                      <StopCircle className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <p className="font-semibold text-gray-900 dark:text-white text-sm truncate mb-0.5">
                  {c.name.replace('devflow_', '')}
                </p>
                <p className="text-xs text-gray-400 font-mono truncate mb-3">{c.image}</p>

                <div className="space-y-2.5">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="flex items-center gap-1 text-gray-400"><Cpu className="w-3 h-3" /> CPU</span>
                      <span className="font-medium text-gray-700 dark:text-gray-300 tabular-nums">{c.cpu_percent.toFixed(1)}%</span>
                    </div>
                    <CpuBar value={c.cpu_percent} />
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="flex items-center gap-1 text-gray-400"><MemoryStick className="w-3 h-3" /> RAM</span>
                      <span className="font-medium text-gray-700 dark:text-gray-300 tabular-nums">{c.memory_mb} MB</span>
                    </div>
                    <MemBar value={c.memory_mb} />
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30">
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Container</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Image</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">CPU</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Memory</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {filtered.map((c, i) => (
                <motion.tr
                  key={c.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.04 }}
                  className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group"
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className={clsx('w-2 h-2 rounded-full flex-shrink-0', c.state === 'running' ? 'bg-green-500 status-dot-running' : 'bg-gray-400')} />
                      <span className="font-medium text-gray-900 dark:text-white">{c.name.replace('devflow_', '')}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-gray-400">{c.image}</td>
                  <td className="px-5 py-3.5">
                    <span className={clsx('inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium', c.state === 'running' ? 'bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400' : 'bg-gray-100 dark:bg-gray-800 text-gray-500')}>
                      {c.state}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-gray-700 dark:text-gray-300 w-10 tabular-nums">{c.cpu_percent.toFixed(1)}%</span>
                      <div className="w-20"><CpuBar value={c.cpu_percent} /></div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-gray-700 dark:text-gray-300 w-16 tabular-nums">{c.memory_mb} MB</span>
                      <div className="w-20"><MemBar value={c.memory_mb} /></div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-1.5 text-gray-400 hover:text-yellow-500 hover:bg-yellow-50 dark:hover:bg-yellow-500/10 rounded-lg transition" title="Restart">
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                      <button className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition" title="Stop">
                        <StopCircle className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
