import { NextFunction, Request, Response } from 'express';

interface TimingMetric {
  count: number;
  sum: number;
  max: number;
}

const SERVICE_NAME = process.env.SERVICE_NAME || 'auth-service';
const requestTotals = new Map<string, number>();
const requestTimings = new Map<string, TimingMetric>();

function escapeLabel(value: string) {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n');
}

function labelSet(labels: Record<string, string>) {
  return Object.entries(labels)
    .map(([key, value]) => `${key}="${escapeLabel(value)}"`)
    .join(',');
}

function routeLabel(req: Request) {
  const routePath = req.route?.path;
  const rawPath = typeof routePath === 'string' ? `${req.baseUrl}${routePath}` : req.path;
  return rawPath
    .replace(/\/[0-9a-f]{7,40}/gi, '/:id')
    .replace(/\/\d+/g, '/:id');
}

function requestKey(method: string, route: string, status: number) {
  return `${method}\t${route}\t${status}`;
}

export function observabilityMiddleware(req: Request, res: Response, next: NextFunction) {
  if (req.path === '/internal/metrics') {
    return next();
  }

  const startedAt = process.hrtime.bigint();

  res.on('finish', () => {
    const elapsedSeconds = Number(process.hrtime.bigint() - startedAt) / 1_000_000_000;
    const route = routeLabel(req);
    const key = requestKey(req.method, route, res.statusCode);

    requestTotals.set(key, (requestTotals.get(key) || 0) + 1);

    const current = requestTimings.get(key) || { count: 0, sum: 0, max: 0 };
    requestTimings.set(key, {
      count: current.count + 1,
      sum: current.sum + elapsedSeconds,
      max: Math.max(current.max, elapsedSeconds),
    });
  });

  return next();
}

export function renderPrometheusMetrics() {
  const memory = process.memoryUsage();
  const cpu = process.cpuUsage();
  const serviceLabels = labelSet({ service: SERVICE_NAME });
  const lines = [
    '# HELP devflow_process_uptime_seconds Node.js process uptime in seconds.',
    '# TYPE devflow_process_uptime_seconds gauge',
    `devflow_process_uptime_seconds{${serviceLabels}} ${process.uptime().toFixed(3)}`,
    '# HELP devflow_process_memory_bytes Node.js process memory usage by type.',
    '# TYPE devflow_process_memory_bytes gauge',
    `devflow_process_memory_bytes{${labelSet({ service: SERVICE_NAME, type: 'rss' })}} ${memory.rss}`,
    `devflow_process_memory_bytes{${labelSet({ service: SERVICE_NAME, type: 'heap_used' })}} ${memory.heapUsed}`,
    `devflow_process_memory_bytes{${labelSet({ service: SERVICE_NAME, type: 'heap_total' })}} ${memory.heapTotal}`,
    '# HELP devflow_process_cpu_seconds_total CPU time consumed by the Node.js process.',
    '# TYPE devflow_process_cpu_seconds_total counter',
    `devflow_process_cpu_seconds_total{${labelSet({ service: SERVICE_NAME, type: 'user' })}} ${(cpu.user / 1_000_000).toFixed(6)}`,
    `devflow_process_cpu_seconds_total{${labelSet({ service: SERVICE_NAME, type: 'system' })}} ${(cpu.system / 1_000_000).toFixed(6)}`,
    '# HELP devflow_http_requests_total HTTP requests handled by the service.',
    '# TYPE devflow_http_requests_total counter',
  ];

  requestTotals.forEach((count, key) => {
    const [method, route, status] = key.split('\t');
    lines.push(`devflow_http_requests_total{${labelSet({ service: SERVICE_NAME, method, route, status })}} ${count}`);
  });

  lines.push(
    '# HELP devflow_http_request_duration_seconds HTTP request duration summary.',
    '# TYPE devflow_http_request_duration_seconds summary',
  );

  requestTimings.forEach((timing, key) => {
    const [method, route, status] = key.split('\t');
    const labels = labelSet({ service: SERVICE_NAME, method, route, status });
    lines.push(`devflow_http_request_duration_seconds_sum{${labels}} ${timing.sum.toFixed(6)}`);
    lines.push(`devflow_http_request_duration_seconds_count{${labels}} ${timing.count}`);
    lines.push(`devflow_http_request_duration_seconds_max{${labels}} ${timing.max.toFixed(6)}`);
  });

  return `${lines.join('\n')}\n`;
}
