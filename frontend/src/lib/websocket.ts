import { useMetricsStore } from '@/store/metricsStore'

let ws: WebSocket | null = null
let reconnectTimer: ReturnType<typeof setTimeout> | null = null
let reconnectAttempt = 0
let manualClose = false

const BASE_RECONNECT_MS = 2000
const MAX_RECONNECT_MS = 30000

const getWebSocketUrl = () => {
  if (process.env.NEXT_PUBLIC_WS_URL) return process.env.NEXT_PUBLIC_WS_URL
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  return `${protocol}//${window.location.host}/ws`
}

export function connectWebSocket() {
  if (typeof window === 'undefined') return

  const WS_URL = getWebSocketUrl()
  const { setConnected, setMetrics, setConnectionStatus } = useMetricsStore.getState()

  if (ws?.readyState === WebSocket.OPEN || ws?.readyState === WebSocket.CONNECTING) return

  manualClose = false
  setConnectionStatus({ status: 'connecting', lastError: null })
  ws = new WebSocket(WS_URL)

  ws.onopen = () => {
    reconnectAttempt = 0
    setConnected(true)
    setConnectionStatus({
      status: 'live',
      retryCount: 0,
      lastMessageAt: new Date().toISOString(),
      lastError: null,
    })
    if (reconnectTimer) clearTimeout(reconnectTimer)
  }

  ws.onmessage = (event) => {
    setConnectionStatus({
      status: 'live',
      lastMessageAt: new Date().toISOString(),
      lastError: null,
    })
    try {
      const msg = JSON.parse(event.data)
      if (msg.type === 'metrics') {
        setMetrics(msg.data)
      }
    } catch {}
  }

  ws.onclose = () => {
    setConnected(false)
    ws = null

    if (manualClose) {
      setConnectionStatus({ status: 'idle' })
      return
    }

    reconnectAttempt += 1
    const retryDelay = Math.min(BASE_RECONNECT_MS * 2 ** Math.min(reconnectAttempt - 1, 4), MAX_RECONNECT_MS)
    setConnectionStatus({
      status: reconnectAttempt > 2 ? 'offline' : 'degraded',
      retryCount: reconnectAttempt,
      lastError: `Retrying in ${Math.round(retryDelay / 1000)}s`,
    })
    reconnectTimer = setTimeout(connectWebSocket, retryDelay)
  }

  ws.onerror = () => {
    setConnectionStatus({ status: 'degraded', lastError: 'WebSocket stream unavailable' })
    ws?.close()
  }
}

export function disconnectWebSocket() {
  manualClose = true
  if (reconnectTimer) clearTimeout(reconnectTimer)
  reconnectTimer = null
  ws?.close()
  ws = null
  reconnectAttempt = 0
  useMetricsStore.getState().setConnected(false)
  useMetricsStore.getState().setConnectionStatus({ status: 'idle', retryCount: 0 })
}
