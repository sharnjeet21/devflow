from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import os

router = APIRouter()

class AlertRecord(BaseModel):
    id: str
    title: str
    message: str
    severity: str
    service: Optional[str]
    resolved: bool
    created_at: str
    resolved_at: Optional[str]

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

@router.get("/", response_model=List[AlertRecord])
def get_alerts():
    with connect() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT
                    id::text,
                    title,
                    message,
                    severity,
                    service,
                    resolved,
                    created_at::text,
                    resolved_at::text
                FROM alerts
                ORDER BY resolved ASC, created_at DESC
                LIMIT 100
                """
            )
            return cur.fetchall()

@router.patch("/{alert_id}/resolve", response_model=AlertRecord)
def resolve_alert(alert_id: str):
    with connect() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                UPDATE alerts
                SET resolved = TRUE, resolved_at = NOW()
                WHERE id = %s
                RETURNING
                    id::text,
                    title,
                    message,
                    severity,
                    service,
                    resolved,
                    created_at::text,
                    resolved_at::text
                """,
                (alert_id,),
            )
            row = cur.fetchone()
            if not row:
                raise HTTPException(status_code=404, detail="Alert not found")
            return row
