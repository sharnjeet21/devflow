from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import random

router = APIRouter()

class PipelineRun(BaseModel):
    id: str
    pipeline_name: str
    branch: str
    commit_hash: str
    commit_message: str
    status: str
    duration_seconds: Optional[int]
    started_at: str

# Mock pipeline data (in production, fetch from PostgreSQL)
MOCK_PIPELINES = [
    PipelineRun(id="1", pipeline_name="Build & Test", branch="main",
                commit_hash="a1b2c3d", commit_message="feat: add user dashboard",
                status="success", duration_seconds=142, started_at="2024-01-15T10:30:00Z"),
    PipelineRun(id="2", pipeline_name="Build & Test", branch="dev",
                commit_hash="e4f5g6h", commit_message="fix: resolve auth token bug",
                status="success", duration_seconds=98, started_at="2024-01-15T09:15:00Z"),
    PipelineRun(id="3", pipeline_name="Deploy to Staging", branch="main",
                commit_hash="a1b2c3d", commit_message="feat: add user dashboard",
                status="running", duration_seconds=None, started_at="2024-01-15T10:45:00Z"),
    PipelineRun(id="4", pipeline_name="Build & Test", branch="feature/metrics",
                commit_hash="i7j8k9l", commit_message="feat: add metrics charts",
                status="failed", duration_seconds=67, started_at="2024-01-15T08:00:00Z"),
    PipelineRun(id="5", pipeline_name="Deploy to Production", branch="main",
                commit_hash="z9y8x7w", commit_message="release: v1.2.0",
                status="success", duration_seconds=210, started_at="2024-01-14T18:00:00Z"),
]

@router.get("/", response_model=List[PipelineRun])
def get_pipelines():
    return MOCK_PIPELINES

@router.get("/stats")
def get_pipeline_stats():
    total = len(MOCK_PIPELINES)
    success = sum(1 for p in MOCK_PIPELINES if p.status == "success")
    failed = sum(1 for p in MOCK_PIPELINES if p.status == "failed")
    running = sum(1 for p in MOCK_PIPELINES if p.status == "running")
    avg_duration = sum(p.duration_seconds for p in MOCK_PIPELINES if p.duration_seconds) / max(1, total)

    return {
        "total": total,
        "success": success,
        "failed": failed,
        "running": running,
        "success_rate": round((success / total) * 100, 1),
        "avg_duration_seconds": round(avg_duration, 1)
    }
