from fastapi import APIRouter
import psutil
import time
from datetime import datetime
from typing import List
from pydantic import BaseModel

router = APIRouter()

class MetricPoint(BaseModel):
    timestamp: str
    value: float

class SystemMetrics(BaseModel):
    cpu_percent: float
    memory_percent: float
    memory_used_gb: float
    memory_total_gb: float
    disk_percent: float
    disk_used_gb: float
    disk_total_gb: float
    network_sent_mb: float
    network_recv_mb: float
    uptime_seconds: float
    load_avg: List[float]

# In-memory history (last 30 points)
cpu_history: List[MetricPoint] = []
memory_history: List[MetricPoint] = []

@router.get("/system", response_model=SystemMetrics)
def get_system_metrics():
    cpu = psutil.cpu_percent(interval=0.5)
    mem = psutil.virtual_memory()
    disk = psutil.disk_usage('/')
    net = psutil.net_io_counters()
    boot_time = psutil.boot_time()
    uptime = time.time() - boot_time

    try:
        load = list(psutil.getloadavg())
    except AttributeError:
        load = [0.0, 0.0, 0.0]

    # Store history
    ts = datetime.utcnow().isoformat()
    cpu_history.append(MetricPoint(timestamp=ts, value=cpu))
    memory_history.append(MetricPoint(timestamp=ts, value=mem.percent))

    # Keep only last 30 points
    if len(cpu_history) > 30:
        cpu_history.pop(0)
    if len(memory_history) > 30:
        memory_history.pop(0)

    return SystemMetrics(
        cpu_percent=cpu,
        memory_percent=mem.percent,
        memory_used_gb=round(mem.used / (1024**3), 2),
        memory_total_gb=round(mem.total / (1024**3), 2),
        disk_percent=disk.percent,
        disk_used_gb=round(disk.used / (1024**3), 2),
        disk_total_gb=round(disk.total / (1024**3), 2),
        network_sent_mb=round(net.bytes_sent / (1024**2), 2),
        network_recv_mb=round(net.bytes_recv / (1024**2), 2),
        uptime_seconds=uptime,
        load_avg=load
    )

@router.get("/cpu/history", response_model=List[MetricPoint])
def get_cpu_history():
    return cpu_history

@router.get("/memory/history", response_model=List[MetricPoint])
def get_memory_history():
    return memory_history
