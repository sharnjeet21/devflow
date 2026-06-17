'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Zap, Lock, Mail } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { authApi } from '@/lib/api'

export default function LoginPage() {
  const router = useRouter()
  const { setAuth } = useAuthStore()
  const [email, setEmail] = useState('admin@devflow.com')
  const [password, setPassword] = useState('Admin@123')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const { user, token } = await authApi.login(email, password)
      setAuth(user, token)
      router.push('/dashboard')
    } catch (err: any) {
      setError(err.response?.data?.error || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="panel-grid relative flex min-h-screen items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 right-[-120px] h-96 w-96 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="absolute -bottom-40 left-[-120px] h-96 w-96 rounded-full bg-amber-500/15 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 grid w-full max-w-5xl gap-6 xl:grid-cols-[1.1fr_0.9fr]"
      >
        <div className="panel-dark hidden rounded-[36px] p-8 xl:block">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
            className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-[24px] bg-gradient-to-br from-cyan-400 to-sky-600 shadow-lg shadow-cyan-500/20"
          >
            <Zap className="h-8 w-8 text-white" />
          </motion.div>
          <h1 className="text-4xl font-bold text-white">DevFlow Control Center</h1>
          <p className="mt-3 max-w-xl text-slate-300">
            A sharper operating layer for releases, runtime telemetry, incident response, and team coordination.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              ['Live Metrics', 'Stream system pressure and uptime in real time.'],
              ['Actionable Alerts', 'Resolve, route, and brief incidents faster.'],
              ['Ops Workspace', 'Keep pipelines, workloads, and access in sync.'],
            ].map(([title, copy]) => (
              <div key={title} className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
                <p className="text-sm font-semibold text-white">{title}</p>
                <p className="mt-2 text-sm text-slate-400">{copy}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="panel-dark rounded-[36px] p-8 shadow-2xl">
          <div className="mb-8 xl:hidden">
            <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-[20px] bg-gradient-to-br from-cyan-400 to-sky-600">
              <Zap className="h-7 w-7 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white">DevFlow</h1>
            <p className="mt-1 text-slate-400">Sign in to your control center</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 py-3 pl-10 pr-4 text-white placeholder:text-slate-500 focus:border-cyan-400/30 focus:outline-none"
                  placeholder="admin@devflow.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 py-3 pl-10 pr-12 text-white placeholder:text-slate-500 focus:border-cyan-400/30 focus:outline-none"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-white"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300"
              >
                {error}
              </motion.div>
            )}

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-cyan-400 py-3 font-semibold text-slate-950 transition-all duration-200 shadow-lg shadow-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-50 hover:bg-cyan-300"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                'Sign In'
              )}
            </motion.button>
          </form>

          <div className="mt-6 rounded-2xl border border-cyan-400/15 bg-cyan-400/10 p-4">
            <p className="mb-1 text-xs font-medium text-cyan-200">Default Admin Account</p>
            <p className="text-xs text-slate-300">Email: admin@devflow.com</p>
            <p className="text-xs text-slate-300">Password: Admin@123</p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
