import { create } from 'zustand'

interface MetricPoint {
  timestamp: string
  value: number
}

interface SystemMetrics {
  cpu_percent: number
  memory_percent: number
  memory_used_gb: number
  memory_total_gb: number
  disk_percent: number
  disk_used_gb: number
  disk_total_gb: number
  network_sent_mb: number
  network_recv_mb: number
  uptime_seconds: number
  load_avg: number[]
}

interface MetricsState {
  metrics: SystemMetrics | null
  cpuHistory: MetricPoint[]
  memoryHistory: MetricPoint[]
  connected: boolean
  setMetrics: (m: SystemMetrics) => void
  setConnected: (c: boolean) => void
  addHistoryPoint: (cpu: number, memory: number) => void
}

export const useMetricsStore = create<MetricsState>((set, get) => ({
  metrics: null,
  cpuHistory: [],
  memoryHistory: [],
  connected: false,
  setMetrics: (metrics) => {
    set({ metrics })
    get().addHistoryPoint(metrics.cpu_percent, metrics.memory_percent)
  },
  setConnected: (connected) => set({ connected }),
  addHistoryPoint: (cpu, memory) => {
    const ts = new Date().toISOString()
    set((state) => ({
      cpuHistory: [...state.cpuHistory.slice(-29), { timestamp: ts, value: cpu }],
      memoryHistory: [...state.memoryHistory.slice(-29), { timestamp: ts, value: memory }],
    }))
  },
}))
