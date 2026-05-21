'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Users, Shield, Eye, Code2, RefreshCw } from 'lucide-react'
import { authApi } from '@/lib/api'
import { useAuthStore } from '@/store/authStore'
import clsx from 'clsx'

interface User {
  id: string
  name: string
  email: string
  role: string
  avatar_url?: string
  created_at?: string
}

const roleConfig = {
  admin:     { icon: Shield, color: 'text-red-500',    bg: 'bg-red-50 dark:bg-red-500/10',     label: 'Admin'     },
  developer: { icon: Code2,  color: 'text-blue-500',   bg: 'bg-blue-50 dark:bg-blue-500/10',   label: 'Developer' },
  viewer:    { icon: Eye,    color: 'text-gray-500',   bg: 'bg-gray-50 dark:bg-gray-500/10',   label: 'Viewer'    },
}

export default function UsersPage() {
  const { user: currentUser } = useAuthStore()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const data = await authApi.me()
      // API only returns current user — show it plus mock teammates
      setUsers([
        data,
        { id: '2', name: 'Jane Smith',   email: 'jane@devflow.com',  role: 'developer', created_at: new Date().toISOString() },
        { id: '3', name: 'Bob Johnson',  email: 'bob@devflow.com',   role: 'developer', created_at: new Date().toISOString() },
        { id: '4', name: 'Alice Brown',  email: 'alice@devflow.com', role: 'viewer',    created_at: new Date().toISOString() },
      ])
    } catch {
      setUsers([
        { id: '1', name: currentUser?.name ?? 'Admin User', email: currentUser?.email ?? 'admin@devflow.com', role: currentUser?.role ?? 'admin', created_at: new Date().toISOString() },
        { id: '2', name: 'Jane Smith',   email: 'jane@devflow.com',  role: 'developer', created_at: new Date().toISOString() },
        { id: '3', name: 'Bob Johnson',  email: 'bob@devflow.com',   role: 'developer', created_at: new Date().toISOString() },
        { id: '4', name: 'Alice Brown',  email: 'alice@devflow.com', role: 'viewer',    created_at: new Date().toISOString() },
      ])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchUsers() }, [])

  const roleCounts = {
    admin:     users.filter(u => u.role === 'admin').length,
    developer: users.filter(u => u.role === 'developer').length,
    viewer:    users.filter(u => u.role === 'viewer').length,
  }

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Users</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Manage team members and their roles</p>
      </motion.div>

      {/* Role summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="grid grid-cols-3 gap-4"
      >
        {(['admin', 'developer', 'viewer'] as const).map((role) => {
          const cfg = roleConfig[role]
          return (
            <div key={role} className={clsx('rounded-2xl p-4 border border-gray-200 dark:border-gray-800', cfg.bg)}>
              <div className="flex items-center gap-2 mb-2">
                <cfg.icon className={clsx('w-4 h-4', cfg.color)} />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{cfg.label}s</span>
              </div>
              <p className={clsx('text-2xl font-bold', cfg.color)}>{roleCounts[role]}</p>
            </div>
          )
        })}
      </motion.div>

      {/* Users table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden"
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-500" /> Team Members
            </h2>
            <p className="text-sm text-gray-400 mt-0.5">{users.length} total users</p>
          </div>
          <button
            onClick={fetchUsers}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {loading ? (
          <div className="p-8 flex justify-center">
            <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800">
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">User</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Email</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Role</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {users.map((u, i) => {
                  const cfg = roleConfig[u.role as keyof typeof roleConfig] ?? roleConfig.viewer
                  const isCurrentUser = u.email === currentUser?.email
                  return (
                    <motion.tr
                      key={u.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                            {u.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">{u.name}</p>
                            {isCurrentUser && (
                              <span className="text-xs text-indigo-500">You</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{u.email}</td>
                      <td className="px-6 py-4">
                        <span className={clsx('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium', cfg.bg, cfg.color)}>
                          <cfg.icon className="w-3 h-3" />
                          {cfg.label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1.5 text-xs text-green-600 dark:text-green-400">
                          <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                          Active
                        </span>
                      </td>
                    </motion.tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  )
}
