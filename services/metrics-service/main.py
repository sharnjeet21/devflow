from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import metrics, containers, pipelines
import uvicorn
import os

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

# Health check
@app.get("/health")
def health():
    return {"status": "ok", "service": "metrics-service"}

# Routers
app.include_router(metrics.router, prefix="/metrics", tags=["Metrics"])
app.include_router(containers.router, prefix="/containers", tags=["Containers"])
app.include_router(pipelines.router, prefix="/pipelines", tags=["Pipelines"])

if __name__ == "__main__":
    port = int(os.getenv("PORT", 4002))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=False)
