from fastapi import APIRouter
import psutil
import time
from datetime import datetime
from typing import List, Optional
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

class ForecastInsight(BaseModel):
    name: str
    current: float
    threshold: float
    trend_per_sample: float
    eta_seconds: Optional[int]
    status: str

class SystemInsights(BaseModel):
    generated_at: str
    risk_score: int
    health_status: str
    forecasts: List[ForecastInsight]
    anomalies: List[str]
    recommendations: List[str]

# In-memory history (last 30 points)
cpu_history: List[MetricPoint] = []
memory_history: List[MetricPoint] = []
disk_history: List[MetricPoint] = []
network_history: List[MetricPoint] = []

def append_history(history: List[MetricPoint], timestamp: str, value: float):
    history.append(MetricPoint(timestamp=timestamp, value=value))
    if len(history) > 30:
        history.pop(0)

def calculate_trend(history: List[MetricPoint]) -> float:
    if len(history) < 2:
        return 0.0
    return (history[-1].value - history[0].value) / max(1, len(history) - 1)

def build_forecast(name: str, current: float, threshold: float, history: List[MetricPoint]) -> ForecastInsight:
    trend = calculate_trend(history)
    eta_seconds = None
    if trend > 0.05 and current < threshold:
        eta_seconds = round(((threshold - current) / trend) * 5)

    if current >= threshold:
        status = "risk"
    elif trend > 0.75:
        status = "watch"
    else:
        status = "stable"

    return ForecastInsight(
        name=name,
        current=round(current, 2),
        threshold=threshold,
        trend_per_sample=round(trend, 2),
        eta_seconds=eta_seconds,
        status=status
    )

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

    ts = datetime.utcnow().isoformat()
    network_total = round((net.bytes_sent + net.bytes_recv) / (1024**2), 2)
    append_history(cpu_history, ts, cpu)
    append_history(memory_history, ts, mem.percent)
    append_history(disk_history, ts, disk.percent)
    append_history(network_history, ts, network_total)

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

@router.get("/disk/history", response_model=List[MetricPoint])
def get_disk_history():
    return disk_history

@router.get("/network/history", response_model=List[MetricPoint])
def get_network_history():
    return network_history

@router.get("/insights", response_model=SystemInsights)
def get_system_insights():
    current = get_system_metrics()
    network_current = current.network_recv_mb + current.network_sent_mb
    network_baseline = max(
        sum(point.value for point in network_history) / max(1, len(network_history)) * 1.6,
        50.0
    )

    forecasts = [
        build_forecast("CPU", current.cpu_percent, 85.0, cpu_history),
        build_forecast("Memory", current.memory_percent, 85.0, memory_history),
        build_forecast("Disk", current.disk_percent, 88.0, disk_history),
        build_forecast("Network", network_current, network_baseline, network_history),
    ]

    anomalies: List[str] = []
    if current.cpu_percent >= 85:
        anomalies.append("CPU saturation is above threshold")
    if current.memory_percent >= 85:
        anomalies.append("Memory pressure is above threshold")
    if current.disk_percent >= 88:
        anomalies.append("Disk utilization is above threshold")
    if current.load_avg and current.load_avg[0] > 0 and current.load_avg[0] > psutil.cpu_count():
        anomalies.append("Load average is above available CPU count")

    recommendations: List[str] = []
    if any(item.status == "risk" for item in forecasts):
        recommendations.append("Start capacity mitigation before the next deploy window")
    if current.memory_percent > 75:
        recommendations.append("Inspect memory-heavy services and cache growth")
    if current.disk_percent > 75:
        recommendations.append("Archive logs and verify volume growth")
    if not recommendations:
        recommendations.append("Keep current rollout cadence and monitor trend slope")

    pressure = (
        current.cpu_percent * 0.28
        + current.memory_percent * 0.32
        + current.disk_percent * 0.25
    )
    risk_score = round(max(0, min(100, 100 - pressure * 0.45 - len(anomalies) * 8)))
    health_status = "healthy" if risk_score >= 85 else "watch" if risk_score >= 70 else "at-risk"

    return SystemInsights(
        generated_at=datetime.utcnow().isoformat(),
        risk_score=risk_score,
        health_status=health_status,
        forecasts=forecasts,
        anomalies=anomalies,
        recommendations=recommendations
    )
