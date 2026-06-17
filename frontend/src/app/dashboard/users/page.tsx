'use client'

import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Code2, Eye, RefreshCw, Shield, Users } from 'lucide-react'
import clsx from 'clsx'
import { authApi } from '@/lib/api'
import { useAuthStore } from '@/store/authStore'
import { useWorkspaceStore } from '@/store/workspaceStore'

const roleConfig = {
  admin: { icon: Shield, color: 'text-rose-300', bg: 'bg-rose-500/10', label: 'Admin' },
  developer: { icon: Code2, color: 'text-cyan-300', bg: 'bg-cyan-500/10', label: 'Developer' },
  viewer: { icon: Eye, color: 'text-slate-300', bg: 'bg-slate-500/10', label: 'Viewer' },
}

export default function UsersPage() {
  const { user: currentUser } = useAuthStore()
  const { users, hydrateUsers } = useWorkspaceStore()
  const [loading, setLoading] = useState(false)
  const [query, setQuery] = useState('')

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const data = await authApi.users()
      hydrateUsers(data)
    } catch {
      try {
        const data = await authApi.me()
        hydrateUsers([data])
      } catch {
        hydrateUsers([])
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchUsers() }, [])

  const filteredUsers = useMemo(() => users.filter((member) =>
    `${member.name} ${member.email} ${member.role}`.toLowerCase().includes(query.toLowerCase())
  ), [query, users])

  const roleCounts = {
    admin: users.filter((member) => member.role === 'admin').length,
    developer: users.filter((member) => member.role === 'developer').length,
    viewer: users.filter((member) => member.role === 'viewer').length,
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="panel-dark rounded-[32px] p-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Team Workspace</h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              Live users from the authentication database.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {(['admin', 'developer', 'viewer'] as const).map((role) => {
              const cfg = roleConfig[role]
              return (
                <div key={role} className={clsx('rounded-2xl border border-white/8 px-4 py-3', cfg.bg)}>
                  <cfg.icon className={clsx('mb-2 h-4 w-4', cfg.color)} />
                  <p className={clsx('text-2xl font-bold', cfg.color)}>{roleCounts[role]}</p>
                  <p className="text-xs text-slate-400">{cfg.label}s</p>
                </div>
              )
            })}
          </div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="overflow-hidden rounded-[28px] border border-slate-800 bg-slate-950/90">
        <div className="flex flex-col gap-3 border-b border-slate-800 p-5 md:flex-row md:items-center">
          <div className="flex-1">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
              <Users className="h-5 w-5 text-cyan-300" />
              Active roster
            </h2>
            <p className="mt-1 text-sm text-slate-400">{loading ? 'Loading users' : `${users.length} database users`}</p>
          </div>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search users..."
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/30 focus:outline-none md:max-w-xs"
          />
          <button onClick={fetchUsers} className="rounded-2xl p-2.5 text-slate-400 transition hover:bg-white/5 hover:text-white">
            <RefreshCw className={clsx('h-4 w-4', loading && 'animate-spin')} />
          </button>
        </div>

        <div className="divide-y divide-slate-800">
          {filteredUsers.map((member, index) => {
            const cfg = roleConfig[member.role]
            const isCurrentUser = member.email === currentUser?.email
            return (
              <motion.div
                key={member.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.04 }}
                className="flex flex-col gap-4 p-5 md:flex-row md:items-center"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-amber-500 text-sm font-bold text-white">
                    {member.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold text-white">{member.name}</p>
                      {isCurrentUser && <span className="rounded-full bg-cyan-400/15 px-2 py-0.5 text-[11px] text-cyan-200">You</span>}
                    </div>
                    <p className="truncate text-sm text-slate-400">{member.email}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className={clsx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium', cfg.bg, cfg.color)}>
                    <cfg.icon className="h-3 w-3" />
                    {cfg.label}
                  </span>
                  {member.created_at && <span className="text-xs text-slate-500">Created {new Date(member.created_at).toLocaleDateString()}</span>}
                </div>
              </motion.div>
            )
          })}
          {filteredUsers.length === 0 && (
            <div className="p-10 text-center text-sm text-slate-500">No database users found.</div>
          )}
        </div>
      </motion.div>
    </div>
  )
}
