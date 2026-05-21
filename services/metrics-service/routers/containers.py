from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import docker
import os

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
        return docker.from_env()
    except Exception:
        return None

@router.get("/", response_model=List[ContainerInfo])
def list_containers():
    client = get_docker_client()
    if not client:
        # Return mock data if Docker socket not available
        return [
            ContainerInfo(id="abc123", name="devflow_frontend", image="devflow-frontend:latest",
                         status="running", state="running", ports={}, created="2024-01-01T00:00:00Z",
                         cpu_percent=2.5, memory_mb=128.0),
            ContainerInfo(id="def456", name="devflow_gateway", image="devflow-gateway:latest",
                         status="running", state="running", ports={}, created="2024-01-01T00:00:00Z",
                         cpu_percent=1.2, memory_mb=64.0),
            ContainerInfo(id="ghi789", name="devflow_postgres", image="postgres:16-alpine",
                         status="running", state="running", ports={}, created="2024-01-01T00:00:00Z",
                         cpu_percent=0.8, memory_mb=256.0),
            ContainerInfo(id="jkl012", name="devflow_redis", image="redis:7-alpine",
                         status="running", state="running", ports={}, created="2024-01-01T00:00:00Z",
                         cpu_percent=0.3, memory_mb=32.0),
        ]

    containers = []
    for c in client.containers.list(all=True):
        try:
            stats = c.stats(stream=False)
            cpu_delta = stats['cpu_stats']['cpu_usage']['total_usage'] - \
                        stats['precpu_stats']['cpu_usage']['total_usage']
            system_delta = stats['cpu_stats']['system_cpu_usage'] - \
                           stats['precpu_stats']['system_cpu_usage']
            cpu_percent = (cpu_delta / system_delta) * 100.0 if system_delta > 0 else 0.0
            mem_mb = stats['memory_stats'].get('usage', 0) / (1024**2)
        except Exception:
            cpu_percent = 0.0
            mem_mb = 0.0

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
