'use client'
import { motion } from 'framer-motion'
import { ContainerGrid } from '@/components/dashboard/ContainerGrid'
import { Container, CheckCircle2, XCircle, Cpu, MemoryStick } from 'lucide-react'
import clsx from 'clsx'

const stats = [
  { label: 'Total',    value: '7',       icon: Container,    color: 'text-indigo-500', bg: 'bg-indigo-50 dark:bg-indigo-500/10', border: 'border-indigo-200 dark:border-indigo-500/20' },
  { label: 'Running',  value: '7',       icon: CheckCircle2, color: 'text-green-500',  bg: 'bg-green-50 dark:bg-green-500/10',   border: 'border-green-200 dark:border-green-500/20'   },
  { label: 'Stopped',  value: '0',       icon: XCircle,      color: 'text-red-500',    bg: 'bg-red-50 dark:bg-red-500/10',       border: 'border-red-200 dark:border-red-500/20'       },
  { label: 'CPU Total','value': '7.6%',  icon: Cpu,          color: 'text-blue-500',   bg: 'bg-blue-50 dark:bg-blue-500/10',     border: 'border-blue-200 dark:border-blue-500/20'     },
  { label: 'RAM Total', value: '672 MB', icon: MemoryStick,  color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-500/10', border: 'border-purple-200 dark:border-purple-500/20' },
]

export default function ContainersPage() {
  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Docker Containers</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Monitor and manage all running containers in real-time</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-4"
      >
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className={clsx('rounded-2xl p-4 border', s.bg, s.border)}
          >
            <s.icon className={clsx('w-4 h-4 mb-2', s.color)} />
            <p className={clsx('text-2xl font-bold', s.color)}>{s.value}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{s.label}</p>
          </motion.div>
        ))}
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }}>
        <ContainerGrid />
      </motion.div>
    </div>
  )
}
