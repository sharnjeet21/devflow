'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'

export default function Home() {
  const router = useRouter()
  const { token } = useAuthStore()

  useEffect(() => {
    if (token) {
      router.replace('/dashboard')
    } else {
      router.replace('/login')
    }
  }, [token, router])

  return (
    <div className="panel-grid flex min-h-screen items-center justify-center">
      <div className="panel-dark rounded-[28px] px-8 py-7 text-center">
        <div className="mx-auto mb-4 h-10 w-10 rounded-full border-4 border-cyan-400 border-t-transparent animate-spin" />
        <p className="text-sm font-medium text-white">Opening DevFlow Control Center</p>
        <p className="mt-1 text-xs text-slate-400">Restoring your workspace and live telemetry.</p>
      </div>
    </div>
  )
}
