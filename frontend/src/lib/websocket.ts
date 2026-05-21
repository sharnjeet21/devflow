import { useMetricsStore } from '@/store/metricsStore'

let ws: WebSocket | null = null
let reconnectTimer: ReturnType<typeof setTimeout> | null = null

export function connectWebSocket() {
  const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost/ws'
  const { setConnected, setMetrics } = useMetricsStore.getState()

  if (ws?.readyState === WebSocket.OPEN) return

  ws = new WebSocket(WS_URL)

  ws.onopen = () => {
    setConnected(true)
    console.log('WebSocket connected')
    if (reconnectTimer) clearTimeout(reconnectTimer)
  }

  ws.onmessage = (event) => {
    try {
      const msg = JSON.parse(event.data)
      if (msg.type === 'metrics') {
        setMetrics(msg.data)
      }
    } catch {}
  }

  ws.onclose = () => {
    setConnected(false)
    console.log('WebSocket disconnected, reconnecting in 5s...')
    reconnectTimer = setTimeout(connectWebSocket, 5000)
  }

  ws.onerror = () => {
    ws?.close()
  }
}

export function disconnectWebSocket() {
  if (reconnectTimer) clearTimeout(reconnectTimer)
  ws?.close()
  ws = null
}
