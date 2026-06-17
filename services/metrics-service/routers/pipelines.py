from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import os

router = APIRouter()

class PipelineRun(BaseModel):
    id: str
    pipeline_name: str
    branch: str
    commit_hash: Optional[str]
    commit_message: Optional[str]
    status: str
    duration_seconds: Optional[int]
    started_at: str

def get_database_url() -> str:
    database_url = os.getenv("DATABASE_URL")
    if not database_url:
        raise HTTPException(status_code=503, detail="DATABASE_URL is not configured")
    return database_url

def connect():
    try:
        import psycopg2
        import psycopg2.extras
    except ImportError as exc:
        raise HTTPException(status_code=503, detail="PostgreSQL driver is not installed") from exc

    try:
        return psycopg2.connect(get_database_url(), cursor_factory=psycopg2.extras.RealDictCursor)
    except Exception as exc:
        raise HTTPException(status_code=503, detail="PostgreSQL is unavailable") from exc

@router.get("/", response_model=List[PipelineRun])
def get_pipelines():
    with connect() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT
                    id::text,
                    pipeline_name,
                    branch,
                    commit_hash,
                    commit_message,
                    status,
                    duration_seconds,
                    started_at::text
                FROM pipeline_runs
                ORDER BY started_at DESC
                LIMIT 100
                """
            )
            return cur.fetchall()

@router.get("/stats")
def get_pipeline_stats():
    with connect() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT
                    COUNT(*)::int AS total,
                    COUNT(*) FILTER (WHERE status = 'success')::int AS success,
                    COUNT(*) FILTER (WHERE status = 'failed')::int AS failed,
                    COUNT(*) FILTER (WHERE status = 'running')::int AS running,
                    COALESCE(AVG(duration_seconds) FILTER (WHERE duration_seconds IS NOT NULL), 0)::float AS avg_duration_seconds
                FROM pipeline_runs
                """
            )
            row = cur.fetchone()

    total = row["total"] or 0
    success = row["success"] or 0
    return {
        "total": total,
        "success": success,
        "failed": row["failed"] or 0,
        "running": row["running"] or 0,
        "success_rate": round((success / total) * 100, 1) if total else 0,
        "avg_duration_seconds": round(row["avg_duration_seconds"] or 0, 1),
    }
