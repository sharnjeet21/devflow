<div align="center">

# ⚡ DevFlow Dashboard

### A Full-Stack DevOps Monitoring & Management Platform

[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)](https://typescriptlang.org)
[![Python](https://img.shields.io/badge/Python-FastAPI-green?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker)](https://docker.com)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?style=for-the-badge&logo=postgresql)](https://postgresql.org)
[![Redis](https://img.shields.io/badge/Redis-7-DC382D?style=for-the-badge&logo=redis)](https://redis.io)
[![Jenkins](https://img.shields.io/badge/Jenkins-CI%2FCD-D24939?style=for-the-badge&logo=jenkins)](https://jenkins.io)
[![Nginx](https://img.shields.io/badge/Nginx-Proxy-009639?style=for-the-badge&logo=nginx)](https://nginx.org)

A production-grade, multi-service DevOps dashboard that demonstrates the complete DevOps lifecycle — containerization, CI/CD automation, real-time monitoring, and microservices architecture — all in one project.

</div>

---

## 📸 Screenshots

### Overview Dashboard
![Overview Dashboard](assets/overview.png)
> Real-time CPU, Memory, Disk & Network stats with live area charts streamed via WebSocket

### CI/CD Pipeline Status
![Pipeline Runs](assets/pipelines.png)
> Jenkins pipeline run history with branch, commit, status badges and duration

### Docker Container Monitoring
![Container Grid](assets/container.png)
> Live Docker container cards showing CPU %, RAM usage and container state

### Alerts & Notifications
![Alerts Feed](assets/alerts.png)
> Color-coded alert feed with severity levels — critical, warning, info, success

---

## 🏗️ Architecture

```
Browser
   │
   ▼
Nginx (Port 80)  ──  Reverse Proxy
   │
   ├── /           ──▶  Frontend    (Next.js  :3000)
   ├── /api/       ──▶  API Gateway (Node.js  :4000)
   └── /ws         ──▶  WebSocket   (Node.js  :4000)
                             │
                             ├── /auth/*        ──▶  Auth Service    (:4001)
                             ├── /metrics/*     ──▶  Metrics Service (:4002)
                             ├── /containers/*  ──▶  Metrics Service (:4002)
                             └── /pipelines/*   ──▶  Metrics Service (:4002)
                                                          │
                                                          ├── PostgreSQL (:5432)
                                                          └── Redis      (:6379)
```

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | Next.js 14 + TypeScript | Dashboard UI with App Router |
| **Styling** | Tailwind CSS + Framer Motion | Animations and responsive design |
| **Charts** | Recharts | Real-time area charts |
| **State** | Zustand | Global auth and metrics state |
| **API Gateway** | Node.js + Express + TypeScript | Central request router |
| **Auth Service** | Node.js + JWT + bcrypt | User authentication |
| **Metrics Service** | Python + FastAPI + psutil | System and container metrics |
| **Database** | PostgreSQL 16 | Users, pipelines, alerts |
| **Cache** | Redis 7 | Session cache and pub/sub |
| **Proxy** | Nginx | Reverse proxy and rate limiting |
| **CI/CD** | Jenkins | Automated build and deploy pipeline |
| **Containers** | Docker + Docker Compose | Service orchestration |

---

## 📦 Services

| Service | Port | Description |
|---------|------|-------------|
| `devflow_frontend` | 3000 | Next.js 14 dashboard |
| `devflow_gateway` | 4000 | API Gateway + WebSocket server |
| `devflow_auth` | 4001 | JWT authentication service |
| `devflow_metrics` | 4002 | FastAPI system metrics service |
| `devflow_postgres` | 5432 | PostgreSQL database |
| `devflow_redis` | 6379 | Redis cache |
| `devflow_nginx` | 8080 | Nginx reverse proxy |
| `devflow_prometheus` | 9090 | Prometheus metrics store |
| `devflow_grafana` | 3001 | Grafana observability dashboards |

---

## Advanced Operations Layer

DevFlow now includes a production-style observability and topology layer:

- **Service topology view** at `/dashboard/topology` with dependency health, SLO burn rate, blast radius, and release gate status.
- **Prometheus scrape endpoints** exposed by the custom services at `/internal/metrics`.
- **Prometheus** on `http://localhost:9090` scraping the API gateway, auth service, and metrics service.
- **Grafana** on `http://localhost:3001` with the `DevFlow Observability` dashboard provisioned automatically.

Grafana login:

| Field | Value |
|-------|-------|
| Username | `admin` |
| Password | `devflow` |

---

## 🚀 Getting Started

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) installed and running
- [Git](https://git-scm.com/) installed
- Minimum **4 GB RAM** recommended

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/devflow.git
cd devflow
```

### 2. Start All Services

```bash
docker compose up --build
```

This single command will:
- ✅ Build all 4 custom Docker images (frontend, auth, gateway, metrics)
- ✅ Pull PostgreSQL, Redis, and Nginx images
- ✅ Initialize the database with schema and seed data
- ✅ Start all 7 services in the correct dependency order
- ✅ Set up Docker network and persistent volumes

### 3. Open the Dashboard

```
http://localhost:8080
```

### 4. Login

| Field | Value |
|-------|-------|
| Email | `admin@devflow.com` |
| Password | `Admin@123` |

---

## 🔧 Common Commands

```bash
# Start all services (detached)
docker compose up -d

# Start with fresh build
docker compose up --build

# Stop all services
docker compose down

# Stop and remove all data (fresh start)
docker compose down -v

# View logs of all services
docker compose logs -f

# View logs of a specific service
docker compose logs -f auth-service
docker compose logs -f metrics-service
docker compose logs -f api-gateway
docker compose logs -f frontend

# Check running containers
docker compose ps

# Restart a specific service
docker compose restart api-gateway

# Rebuild a single service
docker compose build frontend
docker compose up -d frontend
```

---

## 📁 Project Structure

```
devflow/
├── docker-compose.yml          # Orchestrates all 7 services
├── Jenkinsfile                 # CI/CD pipeline (5 stages)
├── init.sql                    # PostgreSQL schema + seed data
├── nginx/
│   └── nginx.conf              # Reverse proxy + rate limiting
│
├── assets/                     # UI screenshots
│   ├── overview.png
│   ├── pipelines.png
│   ├── container.png
│   └── alerts.png
│
├── frontend/                   # Next.js 14 application
│   ├── Dockerfile              # Multi-stage production build
│   ├── package.json
│   └── src/
│       ├── app/
│       │   ├── layout.tsx      # Root layout with theme provider
│       │   ├── page.tsx        # Root redirect (login/dashboard)
│       │   ├── login/          # Login page (glassmorphism UI)
│       │   └── dashboard/      # Protected dashboard pages
│       ├── components/
│       │   ├── layout/         # Sidebar, Topbar
│       │   ├── dashboard/      # StatsCards, MetricsCharts,
│       │   │                   # PipelineTable, ContainerGrid,
│       │   │                   # AlertsFeed
│       │   └── providers/      # ThemeProvider (dark/light)
│       ├── store/
│       │   ├── authStore.ts    # JWT auth state (Zustand)
│       │   └── metricsStore.ts # Live metrics state (Zustand)
│       └── lib/
│           ├── api.ts          # Axios API client
│           └── websocket.ts    # WebSocket connection manager
│
└── services/
    ├── auth-service/           # Node.js + Express + TypeScript
    │   ├── Dockerfile
    │   └── src/
    │       ├── routes/
    │       │   ├── auth.ts     # /login, /register, /verify
    │       │   └── user.ts     # /me, /users (admin)
    │       └── middleware/
    │           └── authenticate.ts  # JWT middleware
    │
    ├── api-gateway/            # Node.js + WebSocket proxy
    │   ├── Dockerfile
    │   └── src/
    │       └── index.ts        # Proxy routes + WS broadcast
    │
    └── metrics-service/        # Python FastAPI
        ├── Dockerfile
        ├── main.py             # FastAPI app entry point
        └── routers/
            ├── metrics.py      # CPU, memory, disk, network
            ├── containers.py   # Docker container stats
            └── pipelines.py    # Pipeline run data
```

---

## 🗄️ Database Schema

The PostgreSQL database is auto-initialized on first run via `init.sql`.

```sql
-- Users (authentication)
users (id, name, email, password_hash, role, created_at)

-- CI/CD pipeline run history
pipeline_runs (id, pipeline_name, branch, commit_hash,
               commit_message, status, duration_seconds, started_at)

-- System alerts
alerts (id, title, message, severity, service, resolved, created_at)
```

---

## ⚙️ CI/CD Pipeline (Jenkins)

The `Jenkinsfile` defines a 5-stage automated pipeline:

```
Checkout  →  Lint & Validate  →  Build Images  →  Push to Hub  →  Deploy
```

| Stage | Description |
|-------|-------------|
| **Checkout** | Pull latest code from GitHub |
| **Lint & Validate** | TypeScript checks on all Node.js services (parallel) |
| **Build Docker Images** | Build all 4 custom images (parallel) |
| **Push to Docker Hub** | Push versioned images to registry |
| **Deploy** | `docker compose down` + `docker compose up -d` |

### Setting up Jenkins

1. Install Jenkins and the **Git**, **GitHub**, and **Docker** plugins
2. Create a new **Pipeline** job
3. Set **Pipeline script from SCM** → Git → your repo URL
4. Add GitHub webhook: `http://your-jenkins-url:8080/github-webhook/`
5. Every `git push` to `main` will now trigger the full pipeline automatically

---

## 🌐 API Endpoints

### Auth Service (`/api/auth/`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/auth/login` | Login with email + password, returns JWT |
| `POST` | `/auth/register` | Register new user |
| `POST` | `/auth/verify` | Verify JWT token validity |

### Metrics Service (`/api/metrics/`, `/api/containers/`, `/api/pipelines/`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/metrics/system` | CPU, memory, disk, network stats |
| `GET` | `/metrics/cpu/history` | Last 30 CPU data points |
| `GET` | `/metrics/memory/history` | Last 30 memory data points |
| `GET` | `/containers/` | All Docker container stats |
| `GET` | `/pipelines/` | All pipeline runs |
| `GET` | `/pipelines/stats` | Pipeline success rate and averages |

### WebSocket (`ws://localhost/ws`)

Connects automatically on dashboard load. Receives live metrics every 5 seconds:

```json
{ "type": "metrics", "data": { "cpu_percent": 23.4, "memory_percent": 61.2, ... } }
```

---

## 🔒 Environment Variables

| Variable | Service | Description |
|----------|---------|-------------|
| `DATABASE_URL` | auth-service | PostgreSQL connection string |
| `REDIS_URL` | auth-service, api-gateway | Redis connection string |
| `JWT_SECRET` | auth-service, api-gateway | Secret key for JWT signing |
| `NEXT_PUBLIC_API_URL` | frontend | API base URL for browser |
| `NEXT_PUBLIC_WS_URL` | frontend | WebSocket URL for browser |

> All defaults are pre-configured in `docker-compose.yml` for local development.

---

## 🎨 Dashboard Features

- **Real-time metrics** — CPU, Memory, Disk, Network updated every 5s via WebSocket
- **Live area charts** — 30-point rolling history for CPU and Memory
- **Pipeline table** — CI/CD run history with status badges and commit info
- **Container grid** — Per-container CPU and RAM with progress bars
- **Alerts feed** — Color-coded notifications (critical / warning / info / success)
- **Dark / Light mode** — Toggle with localStorage persistence
- **JWT authentication** — Secure login with role-based access (admin / developer / viewer)
- **Responsive design** — Works on desktop, tablet, and mobile

---

## 📚 DevOps Concepts Covered

| Concept | Implementation |
|---------|---------------|
| **Containerization** | All 7 services in Docker containers |
| **Orchestration** | Docker Compose manages the full stack |
| **CI/CD** | Jenkins 5-stage automated pipeline |
| **Version Control** | Git + GitHub with webhook integration |
| **Reverse Proxy** | Nginx routes traffic to microservices |
| **Persistent Storage** | Docker named volumes for PostgreSQL + Redis |
| **Microservices** | 3 independent backend services |
| **Real-time Monitoring** | WebSocket + psutil for live metrics |
| **Authentication** | JWT tokens with bcrypt password hashing |
| **Image Registry** | Docker Hub for storing built images |

---

## 👨‍💻 Author

**Sharnjeet Singh** — 2303059  
Department of Information Technology  
Guru Nanak Dev Engineering College, Ludhiana

---

<div align="center">
Made with ❤️ for the DevOps Laboratory (LPEIT-115)
</div>
