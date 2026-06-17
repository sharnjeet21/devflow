import axios from 'axios'
import { useAuthStore } from '@/store/authStore'

const getApiUrl = () => {
  if (process.env.NEXT_PUBLIC_API_URL) return process.env.NEXT_PUBLIC_API_URL
  if (typeof window !== 'undefined') return `${window.location.origin}/api`
  return 'http://localhost:4000'
}

const api = axios.create({ baseURL: getApiUrl() })

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Auth API
export const authApi = {
  login: async (email: string, password: string) => {
    const { data } = await api.post('/auth/login', { email, password })
    return data
  },
  register: async (name: string, email: string, password: string) => {
    const { data } = await api.post('/auth/register', { name, email, password })
    return data
  },
  me: async () => {
    const { data } = await api.get('/users/me')
    return data
  },
  users: async () => {
    const { data } = await api.get('/users/')
    return data
  },
}

// Metrics API
export const metricsApi = {
  getSystem: async () => {
    const { data } = await api.get('/metrics/system')
    return data
  },
  getInsights: async () => {
    const { data } = await api.get('/metrics/insights')
    return data
  },
  getCpuHistory: async () => {
    const { data } = await api.get('/metrics/cpu/history')
    return data
  },
  getContainers: async () => {
    const { data } = await api.get('/containers/')
    return data
  },
  getPipelines: async () => {
    const { data } = await api.get('/pipelines/')
    return data
  },
  getPipelineStats: async () => {
    const { data } = await api.get('/pipelines/stats')
    return data
  },
  getAlerts: async () => {
    const { data } = await api.get('/alerts/')
    return data
  },
  resolveAlert: async (id: string) => {
    const { data } = await api.patch(`/alerts/${id}/resolve`)
    return data
  },
}

export default api
