'use client'
import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { StatsCards } from '@/components/dashboard/StatsCards'
import { MetricsCharts } from '@/components/dashboard/MetricsCharts'
import { PipelineTable } from '@/components/dashboard/PipelineTable'
import { ContainerGrid } from '@/components/dashboard/ContainerGrid'
import { AlertsFeed } from '@/components/dashboard/AlertsFeed'
import { useAuthStore } from '@/store/authStore'
import { connectWebSocket, disconnectWebSocket } from '@/lib/websocket'

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.4 }
  })
}

export default function DashboardPage() {
  const { user } = useAuthStore()

  useEffect(() => {
    connectWebSocket()
    return () => disconnectWebSocket()
  }, [])

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <motion.div custom={0} variants={fadeUp} initial="hidden" animate="visible">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0] ?? 'User'}</span> 👋
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Here's what's happening with your infrastructure today.
        </p>
      </motion.div>

      {/* Stats */}
      <motion.div custom={1} variants={fadeUp} initial="hidden" animate="visible">
        <StatsCards />
      </motion.div>

      {/* Charts */}
      <motion.div custom={2} variants={fadeUp} initial="hidden" animate="visible">
        <MetricsCharts />
      </motion.div>

      {/* Bottom grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <motion.div custom={3} variants={fadeUp} initial="hidden" animate="visible" className="xl:col-span-2">
          <PipelineTable />
        </motion.div>
        <motion.div custom={4} variants={fadeUp} initial="hidden" animate="visible">
          <AlertsFeed />
        </motion.div>
      </div>

      {/* Containers */}
      <motion.div custom={5} variants={fadeUp} initial="hidden" animate="visible">
        <ContainerGrid />
      </motion.div>
    </div>
  )
}
