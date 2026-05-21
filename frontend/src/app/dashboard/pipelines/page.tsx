'use client'
import { motion } from 'framer-motion'
import { PipelineTable } from '@/components/dashboard/PipelineTable'
import { CheckCircle2, XCircle, Loader2, Clock, GitBranch, TrendingUp } from 'lucide-react'
import clsx from 'clsx'

const stats = [
  { label: 'Success Rate',    value: '78%',  icon: TrendingUp,   color: 'text-green-500',  bg: 'bg-green-50 dark:bg-green-500/10',   border: 'border-green-200 dark:border-green-500/20' },
  { label: 'Successful',      value: '142',  icon: CheckCircle2, color: 'text-green-500',  bg: 'bg-green-50 dark:bg-green-500/10',   border: 'border-green-200 dark:border-green-500/20' },
  { label: 'Failed',          value: '18',   icon: XCircle,      color: 'text-red-500',    bg: 'bg-red-50 dark:bg-red-500/10',       border: 'border-red-200 dark:border-red-500/20'     },
  { label: 'Running',         value: '2',    icon: Loader2,      color: 'text-blue-500',   bg: 'bg-blue-50 dark:bg-blue-500/10',     border: 'border-blue-200 dark:border-blue-500/20'   },
  { label: 'Avg Duration',    value: '2m 4s',icon: Clock,        color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-500/10', border: 'border-purple-200 dark:border-purple-500/20'},
  { label: 'Active Branches', value: '7',    icon: GitBranch,    color: 'text-indigo-500', bg: 'bg-indigo-50 dark:bg-indigo-500/10', border: 'border-indigo-200 dark:border-indigo-500/20'},
]

export default function PipelinesPage() {
  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">CI/CD Pipelines</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Track all pipeline runs, deployments, and build history</p>
      </motion.div>

      {/* Stats row */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4"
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
        <PipelineTable />
      </motion.div>
    </div>
  )
}
