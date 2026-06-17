'use client'

import { motion } from 'framer-motion'
import { CheckCircle2, Container, Cpu, MemoryStick, XCircle } from 'lucide-react'
import { ContainerGrid } from '@/components/dashboard/ContainerGrid'
import { useWorkspaceStore } from '@/store/workspaceStore'
import clsx from 'clsx'

export default function ContainersPage() {
  const { containers } = useWorkspaceStore()
  const stats = [
    { label: 'Total', value: String(containers.length), icon: Container, color: 'text-cyan-300', bg: 'bg-cyan-500/10', border: 'border-cyan-400/15' },
    { label: 'Running', value: String(containers.filter((container) => container.state === 'running').length), icon: CheckCircle2, color: 'text-emerald-300', bg: 'bg-emerald-500/10', border: 'border-emerald-400/15' },
    { label: 'Degraded', value: String(containers.filter((container) => container.state === 'degraded').length), icon: XCircle, color: 'text-amber-300', bg: 'bg-amber-500/10', border: 'border-amber-400/15' },
    { label: 'CPU total', value: `${containers.reduce((sum, container) => sum + container.cpu_percent, 0).toFixed(1)}%`, icon: Cpu, color: 'text-sky-300', bg: 'bg-sky-500/10', border: 'border-sky-400/15' },
    { label: 'RAM total', value: `${containers.reduce((sum, container) => sum + container.memory_mb, 0)} MB`, icon: MemoryStick, color: 'text-violet-300', bg: 'bg-violet-500/10', border: 'border-violet-400/15' },
  ]

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="panel-dark rounded-[32px] p-6">
        <h1 className="text-3xl font-bold text-white">Runtime Surface</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-300">Monitor fleet health, compare resource pressure, and intervene quickly when service quality slips.</p>
      </motion.div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-5">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.04 }}
            className={clsx('rounded-[24px] border p-4', stat.bg, stat.border)}
          >
            <stat.icon className={clsx('mb-3 h-4 w-4', stat.color)} />
            <p className={clsx('text-2xl font-bold', stat.color)}>{stat.value}</p>
            <p className="mt-1 text-xs text-slate-400">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <ContainerGrid />
    </div>
  )
}
