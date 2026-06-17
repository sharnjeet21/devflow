'use client'

import { create } from 'zustand'

export type Severity = 'critical' | 'warning' | 'info' | 'success'
export type PipelineStatus = 'success' | 'failed' | 'running' | 'pending' | 'cancelled'
export type ContainerState = 'running' | 'degraded' | 'stopped' | string

export interface ActivityItem {
  id: string
  title: string
  summary: string
  category: 'deploy' | 'incident' | 'capacity' | 'access'
  at: string
}

export interface WorkspacePipeline {
  id: string
  pipeline_name: string
  branch: string
  commit_hash?: string | null
  commit_message?: string | null
  status: PipelineStatus
  duration_seconds: number | null
  started_at: string
}

export interface WorkspaceContainer {
  id: string
  name: string
  image: string
  status: string
  state: ContainerState
  ports?: Record<string, unknown>
  created?: string
  cpu_percent: number
  memory_mb: number
}

export interface WorkspaceAlert {
  id: string
  title: string
  message: string
  severity: Severity
  service?: string | null
  resolved: boolean
  created_at?: string
  resolved_at?: string | null
}

export interface WorkspaceUser {
  id: string
  name: string
  email: string
  role: 'admin' | 'developer' | 'viewer'
  avatar_url?: string
  created_at?: string
}

interface WorkspaceState {
  pipelines: WorkspacePipeline[]
  containers: WorkspaceContainer[]
  alerts: WorkspaceAlert[]
  users: WorkspaceUser[]
  activity: ActivityItem[]
  commandOpen: boolean
  notificationsOpen: boolean
  setCommandOpen: (open: boolean) => void
  setNotificationsOpen: (open: boolean) => void
  hydrateUsers: (users: WorkspaceUser[]) => void
  hydratePipelines: (pipelines: WorkspacePipeline[]) => void
  hydrateContainers: (containers: WorkspaceContainer[]) => void
  hydrateAlerts: (alerts: WorkspaceAlert[]) => void
  resolveAlert: (id: string) => void
}

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
  pipelines: [],
  containers: [],
  alerts: [],
  users: [],
  activity: [],
  commandOpen: false,
  notificationsOpen: false,
  setCommandOpen: (open) => set({ commandOpen: open }),
  setNotificationsOpen: (open) => set({ notificationsOpen: open }),
  hydrateUsers: (users) => set({ users }),
  hydratePipelines: (pipelines) => set({ pipelines }),
  hydrateContainers: (containers) => set({ containers }),
  hydrateAlerts: (alerts) => set({ alerts }),
  resolveAlert: (id) => set((state) => ({
    alerts: state.alerts.map((alert) =>
      alert.id === id ? { ...alert, resolved: true, resolved_at: new Date().toISOString() } : alert
    ),
  })),
}))
