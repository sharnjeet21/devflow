import express from 'express';
import cors from 'cors';
import http from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { authMiddleware } from './middleware/auth';
import { observabilityMiddleware, renderPrometheusMetrics } from './observability';

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 4000;
const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || 'http://localhost:4001';
const METRICS_SERVICE_URL = process.env.METRICS_SERVICE_URL || 'http://localhost:4002';

app.use(cors({ origin: '*' }));
app.use(observabilityMiddleware);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'api-gateway', timestamp: new Date().toISOString() });
});

app.get('/internal/metrics', (_req, res) => {
  res.type('text/plain; version=0.0.4; charset=utf-8').send(renderPrometheusMetrics());
});

// Auth routes (no auth required)
app.use('/auth', createProxyMiddleware({
  target: AUTH_SERVICE_URL,
  changeOrigin: true,
  pathRewrite: { '^/auth': '/auth' },
}));

// Protected routes
app.use('/users', authMiddleware, createProxyMiddleware({
  target: AUTH_SERVICE_URL,
  changeOrigin: true,
}));

app.use('/metrics', authMiddleware, createProxyMiddleware({
  target: METRICS_SERVICE_URL,
  changeOrigin: true,
}));

app.use('/containers', authMiddleware, createProxyMiddleware({
  target: METRICS_SERVICE_URL,
  changeOrigin: true,
}));

app.use('/pipelines', authMiddleware, createProxyMiddleware({
  target: METRICS_SERVICE_URL,
  changeOrigin: true,
}));

app.use('/alerts', authMiddleware, createProxyMiddleware({
  target: METRICS_SERVICE_URL,
  changeOrigin: true,
}));

// WebSocket server for real-time updates
const wss = new WebSocketServer({ server, path: '/ws' });
const clients = new Set<WebSocket>();

wss.on('connection', (ws) => {
  clients.add(ws);
  console.log(`WebSocket client connected. Total: ${clients.size}`);

  ws.on('close', () => {
    clients.delete(ws);
    console.log(`WebSocket client disconnected. Total: ${clients.size}`);
  });

  ws.send(JSON.stringify({ type: 'connected', message: 'Connected to DevFlow' }));
});

// Broadcast metrics every 5 seconds
setInterval(async () => {
  if (clients.size === 0) return;
  try {
    const axios = (await import('axios')).default;
    const { data } = await axios.get(`${METRICS_SERVICE_URL}/metrics/system`, { timeout: 3000 });
    const payload = JSON.stringify({ type: 'metrics', data });
    clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    });
  } catch (err) {
    // Metrics service not ready yet
  }
}, 5000);

server.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
});
