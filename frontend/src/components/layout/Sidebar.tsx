'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  LayoutDashboard, Container, GitBranch, Activity,
  Bell, Settings, Zap, Users, LogOut, Command, Network
} from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useRouter } from 'next/navigation'
import clsx from 'clsx'
import { useWorkspaceStore } from '@/store/workspaceStore'

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Overview' },
  { href: '/dashboard/topology', icon: Network, label: 'Topology' },
  { href: '/dashboard/containers', icon: Container, label: 'Containers' },
  { href: '/dashboard/pipelines', icon: GitBranch, label: 'Pipelines' },
  { href: '/dashboard/metrics', icon: Activity, label: 'Metrics' },
  { href: '/dashboard/alerts', icon: Bell, label: 'Alerts' },
  { href: '/dashboard/users', icon: Users, label: 'Users' },
  { href: '/dashboard/settings', icon: Settings, label: 'Settings' },
]

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuthStore()
  const { alerts, pipelines, containers, setCommandOpen } = useWorkspaceStore()

  const handleLogout = () => {
    logout()
    router.push('/login')
  }

  return (
    <aside className="flex h-full w-20 flex-col border-r border-white/10 bg-slate-950/85 lg:w-72">
      {/* Logo */}
      <div className="border-b border-white/10 p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-sky-600 shadow-lg shadow-cyan-500/20">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div className="hidden lg:block">
            <span className="text-lg font-bold text-white">DevFlow</span>
            <p className="text-xs text-slate-400">Control Center</p>
          </div>
        </div>
      </div>

      <div className="hidden p-4 lg:block">
        <button
          onClick={() => setCommandOpen(true)}
          className="flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left text-sm text-slate-300 transition hover:bg-white/10"
        >
          <Command className="h-4 w-4 text-cyan-300" />
          Search commands, pages, incidents
          <span className="ml-auto rounded-lg border border-white/10 px-2 py-1 text-[11px] text-slate-500">Ctrl K</span>
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-4 pb-4">
        {navItems.map((item) => {
          const active = pathname === item.href
          const badge =
            item.href === '/dashboard/alerts'
              ? alerts.filter((alert) => !alert.resolved).length
              : item.href === '/dashboard/topology'
                ? containers.filter((container) => container.state !== 'running').length
              : item.href === '/dashboard/pipelines'
                ? pipelines.filter((pipeline) => pipeline.status === 'running').length
                : 0
          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                whileHover={{ x: 2 }}
                className={clsx(
                  'flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium transition-all duration-150',
                  active
                    ? 'bg-cyan-400/10 text-cyan-300'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                )}
              >
                <item.icon className={clsx('h-4 w-4', active && 'text-cyan-300')} />
                <span className="hidden lg:inline">{item.label}</span>
                {badge > 0 && (
                  <span className="ml-auto hidden rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-slate-300 lg:inline-flex">
                    {badge}
                  </span>
                )}
                {active && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="ml-1 h-2 w-2 rounded-full bg-cyan-300"
                  />
                )}
              </motion.div>
            </Link>
          )
        })}
      </nav>

      <div className="mx-4 mb-4 hidden rounded-[24px] border border-white/10 bg-white/[0.03] p-4 lg:block">
        <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Mission</p>
        <p className="mt-2 text-sm text-slate-300">
          Keep releases predictable, reduce mean time to recovery, and surface infra drift before customers notice.
        </p>
      </div>

      <div className="border-t border-white/10 p-4">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-amber-500 text-xs font-bold text-white">
            {user?.name?.charAt(0) ?? 'U'}
          </div>
          <div className="hidden min-w-0 flex-1 lg:block">
            <p className="truncate text-sm font-medium text-white">{user?.name}</p>
            <p className="truncate text-xs capitalize text-slate-400">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-sm text-rose-300 transition hover:bg-rose-500/10 lg:justify-start"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden lg:inline">Sign out</span>
        </button>
      </div>
    </aside>
  )
}
