# DevFlow Dashboard

A full-stack DevOps monitoring and management dashboard built with modern technologies.

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion, Recharts
- **API Gateway**: Node.js + Express + TypeScript
- **Auth Service**: Node.js + JWT + bcrypt
- **Metrics Service**: Python + FastAPI
- **Database**: PostgreSQL + Redis
- **DevOps**: Docker, Docker Compose, Nginx, Jenkins

## Services

| Service | Port | Description |
|---------|------|-------------|
| Frontend | 3000 | Next.js Dashboard |
| API Gateway | 4000 | Main API entry point |
| Auth Service | 4001 | Authentication & Authorization |
| Metrics Service | 4002 | System metrics (FastAPI) |
| PostgreSQL | 5432 | Primary database |
| Redis | 6379 | Cache & pub/sub |
| Nginx | 80 | Reverse proxy |

## Getting Started

```bash
# Clone the repo
git clone https://github.com/yourusername/devflow.git
cd devflow

# Start all services
docker-compose up --build

# Visit the dashboard
open http://localhost
```

## Jenkins CI/CD

Import the `Jenkinsfile` in your Jenkins instance and point it to this repo.
