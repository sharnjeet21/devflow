'use client'

import { useEffect, useMemo, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Activity, Bell, Box, Command, GitBranch, Network, Search, Settings, Users } from 'lucide-react'
import clsx from 'clsx'
import { useWorkspaceStore } from '@/store/workspaceStore'

const staticItems = [
  { id: 'overview', label: 'Go to overview', hint: 'Dashboard home', href: '/dashboard', icon: Command },
  { id: 'topology', label: 'Open topology', hint: 'Service graph and SLOs', href: '/dashboard/topology', icon: Network },
  { id: 'pipelines', label: 'Open pipelines', hint: 'Releases and runs', href: '/dashboard/pipelines', icon: GitBranch },
  { id: 'containers', label: 'Open containers', hint: 'Runtime workloads', href: '/dashboard/containers', icon: Box },
  { id: 'metrics', label: 'Open metrics', hint: 'Real-time telemetry', href: '/dashboard/metrics', icon: Activity },
  { id: 'alerts', label: 'Open alerts', hint: 'Incident queue', href: '/dashboard/alerts', icon: Bell },
  { id: 'users', label: 'Open users', hint: 'Team workspace', href: '/dashboard/users', icon: Users },
  { id: 'settings', label: 'Open settings', hint: 'Preferences and controls', href: '/dashboard/settings', icon: Settings },
]

export function CommandPalette() {
  const router = useRouter()
  const pathname = usePathname()
  const [query, setQuery] = useState('')
  const { commandOpen, setCommandOpen, pipelines, containers, alerts } = useWorkspaceStore()

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setCommandOpen(!commandOpen)
      }
      if (event.key === 'Escape') {
        setCommandOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [commandOpen, setCommandOpen])

  useEffect(() => {
    if (!commandOpen) {
      setQuery('')
    }
  }, [commandOpen])

  const items = useMemo(() => {
    const dynamicItems = [
      ...pipelines.slice(0, 4).map((pipeline) => ({
        id: `pipeline-${pipeline.id}`,
        label: `Inspect ${pipeline.pipeline_name}`,
        hint: `${pipeline.branch} • ${pipeline.status}`,
        href: '/dashboard/pipelines',
        icon: GitBranch,
      })),
      ...containers.slice(0, 4).map((container) => ({
        id: `container-${container.id}`,
        label: `Inspect ${container.name.replace('devflow_', '')}`,
        hint: `${container.status} / ${container.state}`,
        href: '/dashboard/containers',
        icon: Box,
      })),
      ...alerts.slice(0, 3).map((alert) => ({
        id: `alert-${alert.id}`,
        label: alert.title,
        hint: `${alert.service} • ${alert.severity}`,
        href: '/dashboard/alerts',
        icon: Bell,
      })),
    ]

    const normalized = query.trim().toLowerCase()
    return [...staticItems, ...dynamicItems].filter((item) => {
      if (!normalized) return true
      return `${item.label} ${item.hint}`.toLowerCase().includes(normalized)
    })
  }, [alerts, containers, pipelines, query])

  if (!commandOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/45 px-4 pt-20 backdrop-blur-sm">
      <div className="w-full max-w-2xl overflow-hidden rounded-[28px] border border-white/10 bg-slate-950/95 shadow-2xl shadow-black/40">
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search pages, services, incidents, or actions..."
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
          />
          <button
            onClick={() => setCommandOpen(false)}
            className="rounded-full border border-white/10 px-2 py-1 text-[11px] text-slate-400 transition hover:border-white/20 hover:text-white"
          >
            ESC
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3">
          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 px-4 py-8 text-center text-sm text-slate-400">
              No matches for "{query}".
            </div>
          ) : (
            <div className="space-y-1">
              {items.map((item) => {
                const active = pathname === item.href
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      router.push(item.href)
                      setCommandOpen(false)
                    }}
                    className={clsx(
                      'flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition',
                      active ? 'bg-white/10' : 'hover:bg-white/5'
                    )}
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/5">
                      <item.icon className="h-4 w-4 text-cyan-300" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-white">{item.label}</p>
                      <p className="truncate text-xs text-slate-400">{item.hint}</p>
                    </div>
                    <span className="text-[11px] uppercase tracking-[0.18em] text-slate-500">
                      Open
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
