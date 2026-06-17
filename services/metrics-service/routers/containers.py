from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import docker
from docker.errors import DockerException

router = APIRouter()

class ContainerInfo(BaseModel):
    id: str
    name: str
    image: str
    status: str
    state: str
    ports: dict
    created: str
    cpu_percent: Optional[float] = None
    memory_mb: Optional[float] = None

def get_docker_client():
    try:
        client = docker.from_env(timeout=3)
        client.ping()
        return client
    except DockerException:
        return None

def get_container_stats(client, container_id: str) -> tuple[float, float]:
    stats = client.api.stats(container_id, stream=False, one_shot=True)
    cpu_stats = stats.get('cpu_stats', {})
    precpu_stats = stats.get('precpu_stats', {})
    cpu_usage = cpu_stats.get('cpu_usage', {})
    precpu_usage = precpu_stats.get('cpu_usage', {})

    cpu_delta = cpu_usage.get('total_usage', 0) - precpu_usage.get('total_usage', 0)
    system_delta = cpu_stats.get('system_cpu_usage', 0) - precpu_stats.get('system_cpu_usage', 0)
    online_cpus = cpu_stats.get('online_cpus') or len(cpu_usage.get('percpu_usage') or []) or 1
    cpu_percent = ((cpu_delta / system_delta) * online_cpus * 100.0) if system_delta > 0 else 0.0

    mem_mb = stats.get('memory_stats', {}).get('usage', 0) / (1024**2)
    return round(cpu_percent, 2), round(mem_mb, 2)

@router.get("/", response_model=List[ContainerInfo])
def list_containers():
    client = get_docker_client()
    if not client:
        raise HTTPException(status_code=503, detail="Docker socket is unavailable")

    try:
        docker_containers = client.containers.list(all=True)
    except DockerException as exc:
        raise HTTPException(status_code=503, detail="Docker socket is unavailable or unreadable") from exc

    containers = []
    for c in docker_containers:
        try:
            cpu_percent, mem_mb = get_container_stats(client, c.id)
        except DockerException:
            cpu_percent, mem_mb = 0.0, 0.0
        containers.append(ContainerInfo(
            id=c.short_id,
            name=c.name,
            image=c.image.tags[0] if c.image.tags else "unknown",
            status=c.status,
            state=c.attrs['State']['Status'],
            ports=c.ports,
            created=c.attrs['Created'],
            cpu_percent=round(cpu_percent, 2),
            memory_mb=round(mem_mb, 2)
        ))

    return containers

@router.post("/{container_id}/restart")
def restart_container(container_id: str):
    client = get_docker_client()
    if not client:
        raise HTTPException(status_code=503, detail="Docker not available")
    try:
        container = client.containers.get(container_id)
        container.restart()
        return {"message": f"Container {container_id} restarted"}
    except docker.errors.NotFound:
        raise HTTPException(status_code=404, detail="Container not found")
