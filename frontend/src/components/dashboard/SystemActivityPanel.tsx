'use client'

import { Activity, AlertTriangle, Rocket, ShieldCheck, Users } from 'lucide-react'
import clsx from 'clsx'
import { useWorkspaceStore } from '@/store/workspaceStore'

const icons = {
  deploy: Rocket,
  incident: AlertTriangle,
  capacity: Activity,
  access: Users,
}

const colors = {
  deploy: 'text-cyan-300 bg-cyan-500/10 border-cyan-400/20',
  incident: 'text-rose-300 bg-rose-500/10 border-rose-400/20',
  capacity: 'text-amber-300 bg-amber-500/10 border-amber-400/20',
  access: 'text-emerald-300 bg-emerald-500/10 border-emerald-400/20',
}

export function SystemActivityPanel() {
  const { activity } = useWorkspaceStore()

  return (
    <div className="rounded-[28px] border border-slate-800 bg-slate-950/90 p-5 shadow-xl shadow-slate-950/20">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Ops Activity</h2>
          <p className="mt-1 text-sm text-slate-400">Release room and incident timeline</p>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          Control plane healthy
        </div>
      </div>

      <div className="space-y-3">
        {activity.length === 0 && (
          <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-5 text-sm text-slate-400">
            No live activity stream configured.
          </div>
        )}
        {activity.map((item) => {
          const Icon = icons[item.category]
          return (
            <div
              key={item.id}
              className="flex gap-3 rounded-2xl border border-white/5 bg-white/[0.03] p-4"
            >
              <div className={clsx('flex h-11 w-11 items-center justify-center rounded-2xl border', colors[item.category])}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-white">{item.title}</p>
                  <span className="whitespace-nowrap text-xs text-slate-500">{item.at}</span>
                </div>
                <p className="mt-1 text-sm text-slate-400">{item.summary}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
