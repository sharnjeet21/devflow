import { create } from 'zustand'

export interface MetricPoint {
  timestamp: string
  value: number
}

export interface SystemMetrics {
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

export type ConnectionStatus = 'idle' | 'connecting' | 'live' | 'degraded' | 'offline'

interface ConnectionQuality {
  status: ConnectionStatus
  retryCount: number
  lastMessageAt: string | null
  lastError: string | null
}

interface MetricsState {
  metrics: SystemMetrics | null
  cpuHistory: MetricPoint[]
  memoryHistory: MetricPoint[]
  diskHistory: MetricPoint[]
  networkHistory: MetricPoint[]
  connected: boolean
  connection: ConnectionQuality
  lastUpdatedAt: string | null
  setMetrics: (m: SystemMetrics) => void
  setConnected: (c: boolean) => void
  setConnectionStatus: (status: Partial<ConnectionQuality>) => void
  addHistoryPoint: (cpu: number, memory: number, disk: number, network: number) => void
}

export const useMetricsStore = create<MetricsState>((set, get) => ({
  metrics: null,
  cpuHistory: [],
  memoryHistory: [],
  diskHistory: [],
  networkHistory: [],
  connected: false,
  connection: {
    status: 'idle',
    retryCount: 0,
    lastMessageAt: null,
    lastError: null,
  },
  lastUpdatedAt: null,
  setMetrics: (metrics) => {
    const timestamp = new Date().toISOString()
    set((state) => ({
      metrics,
      lastUpdatedAt: timestamp,
      connection: {
        ...state.connection,
        status: 'live',
        lastMessageAt: timestamp,
        lastError: null,
      },
    }))
    get().addHistoryPoint(
      metrics.cpu_percent,
      metrics.memory_percent,
      metrics.disk_percent,
      metrics.network_recv_mb + metrics.network_sent_mb
    )
  },
  setConnected: (connected) => set({ connected }),
  setConnectionStatus: (status) => set((state) => ({
    connection: {
      ...state.connection,
      ...status,
    },
  })),
  addHistoryPoint: (cpu, memory, disk, network) => {
    const ts = new Date().toISOString()
    set((state) => ({
      cpuHistory: [...state.cpuHistory.slice(-29), { timestamp: ts, value: cpu }],
      memoryHistory: [...state.memoryHistory.slice(-29), { timestamp: ts, value: memory }],
      diskHistory: [...state.diskHistory.slice(-29), { timestamp: ts, value: disk }],
      networkHistory: [...state.networkHistory.slice(-29), { timestamp: ts, value: network }],
    }))
  },
}))
