-- DevFlow Database Initialization

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'viewer' CHECK (role IN ('admin', 'developer', 'viewer')),
    avatar_url VARCHAR(500),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Pipeline runs table
CREATE TABLE IF NOT EXISTS pipeline_runs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pipeline_name VARCHAR(100) NOT NULL,
    branch VARCHAR(100) NOT NULL,
    commit_hash VARCHAR(40),
    commit_message TEXT,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'success', 'failed', 'cancelled')),
    triggered_by UUID REFERENCES users(id),
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    finished_at TIMESTAMP WITH TIME ZONE,
    duration_seconds INTEGER,
    logs TEXT
);

-- Alerts table
CREATE TABLE IF NOT EXISTS alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    severity VARCHAR(20) DEFAULT 'info' CHECK (severity IN ('info', 'warning', 'critical')),
    service VARCHAR(100),
    resolved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    resolved_at TIMESTAMP WITH TIME ZONE
);

-- Seed default admin user (password: Admin@123)
INSERT INTO users (name, email, password_hash, role)
VALUES (
    'Admin User',
    'admin@devflow.com',
    '$2a$10$MOZjEms.iSE380UNDsvQe.5i9HD/yTcG67kcpGwU2KBNNi8cd1Qye',
    'admin'
) ON CONFLICT (email) DO NOTHING;

-- Seed sample pipeline runs
INSERT INTO pipeline_runs (pipeline_name, branch, commit_hash, commit_message, status, duration_seconds)
VALUES
    ('Build & Test', 'main', 'a1b2c3d', 'feat: add user dashboard', 'success', 142),
    ('Build & Test', 'dev', 'e4f5g6h', 'fix: resolve auth token bug', 'success', 98),
    ('Deploy to Staging', 'main', 'a1b2c3d', 'feat: add user dashboard', 'running', NULL),
    ('Build & Test', 'feature/metrics', 'i7j8k9l', 'feat: add metrics charts', 'failed', 67),
    ('Deploy to Production', 'main', 'z9y8x7w', 'release: v1.2.0', 'success', 210);

-- Seed sample alerts
INSERT INTO alerts (title, message, severity, service)
VALUES
    ('High CPU Usage', 'CPU usage exceeded 85% threshold', 'warning', 'metrics-service'),
    ('Deployment Successful', 'v1.2.0 deployed to production', 'info', 'api-gateway'),
    ('Database Connection Pool', 'Connection pool at 90% capacity', 'critical', 'postgres');
