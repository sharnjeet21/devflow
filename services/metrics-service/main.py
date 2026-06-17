from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import PlainTextResponse
from routers import metrics, containers, pipelines, alerts
from collections import defaultdict
from time import perf_counter
import uvicorn
import os
import psutil

request_totals = defaultdict(int)
request_timings = defaultdict(lambda: {"count": 0, "sum": 0.0, "max": 0.0})

app = FastAPI(
    title="DevFlow Metrics Service",
    description="System metrics and container monitoring API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

def escape_label(value: str) -> str:
    return value.replace("\\", "\\\\").replace('"', '\\"').replace("\n", "\\n")

def label_set(labels):
    return ",".join(f'{key}="{escape_label(str(value))}"' for key, value in labels.items())

def route_key(method: str, path: str, status_code: int) -> str:
    return f"{method}\t{path}\t{status_code}"

@app.middleware("http")
async def observability_middleware(request, call_next):
    if request.url.path == "/internal/metrics":
        return await call_next(request)

    started_at = perf_counter()
    response = await call_next(request)
    elapsed = perf_counter() - started_at
    key = route_key(request.method, request.url.path, response.status_code)
    request_totals[key] += 1
    current = request_timings[key]
    current["count"] += 1
    current["sum"] += elapsed
    current["max"] = max(current["max"], elapsed)
    return response

# Health check
@app.get("/health")
def health():
    return {"status": "ok", "service": "metrics-service"}

@app.get("/internal/metrics", response_class=PlainTextResponse)
def prometheus_metrics():
    service = os.getenv("SERVICE_NAME", "metrics-service")
    cpu = psutil.cpu_percent(interval=None)
    mem = psutil.virtual_memory()
    disk = psutil.disk_usage("/")
    net = psutil.net_io_counters()
    service_labels = label_set({"service": service})
    lines = [
        "# HELP devflow_host_cpu_percent Current host CPU utilization percentage.",
        "# TYPE devflow_host_cpu_percent gauge",
        f"devflow_host_cpu_percent{{{service_labels}}} {cpu:.2f}",
        "# HELP devflow_host_memory_percent Current host memory utilization percentage.",
        "# TYPE devflow_host_memory_percent gauge",
        f"devflow_host_memory_percent{{{service_labels}}} {mem.percent:.2f}",
        "# HELP devflow_host_disk_percent Current host disk utilization percentage.",
        "# TYPE devflow_host_disk_percent gauge",
        f"devflow_host_disk_percent{{{service_labels}}} {disk.percent:.2f}",
        "# HELP devflow_host_network_bytes_total Host network bytes by direction.",
        "# TYPE devflow_host_network_bytes_total counter",
        f'devflow_host_network_bytes_total{{{label_set({"service": service, "direction": "sent"})}}} {net.bytes_sent}',
        f'devflow_host_network_bytes_total{{{label_set({"service": service, "direction": "received"})}}} {net.bytes_recv}',
        "# HELP devflow_http_requests_total HTTP requests handled by the service.",
        "# TYPE devflow_http_requests_total counter",
    ]

    for key, count in request_totals.items():
        method, path, status = key.split("\t")
        labels = label_set({"service": service, "method": method, "route": path, "status": status})
        lines.append(f"devflow_http_requests_total{{{labels}}} {count}")

    lines.extend([
        "# HELP devflow_http_request_duration_seconds HTTP request duration summary.",
        "# TYPE devflow_http_request_duration_seconds summary",
    ])

    for key, timing in request_timings.items():
        method, path, status = key.split("\t")
        labels = label_set({"service": service, "method": method, "route": path, "status": status})
        lines.append(f'devflow_http_request_duration_seconds_sum{{{labels}}} {timing["sum"]:.6f}')
        lines.append(f'devflow_http_request_duration_seconds_count{{{labels}}} {timing["count"]}')
        lines.append(f'devflow_http_request_duration_seconds_max{{{labels}}} {timing["max"]:.6f}')

    return "\n".join(lines) + "\n"

# Routers
app.include_router(metrics.router, prefix="/metrics", tags=["Metrics"])
app.include_router(containers.router, prefix="/containers", tags=["Containers"])
app.include_router(pipelines.router, prefix="/pipelines", tags=["Pipelines"])
app.include_router(alerts.router, prefix="/alerts", tags=["Alerts"])

if __name__ == "__main__":
    port = int(os.getenv("PORT", 4002))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=False)
