-- PulseGrid database schema
-- Runs automatically the first time the Postgres container starts
-- (mounted into /docker-entrypoint-initdb.d by docker-compose.yml)

CREATE EXTENSION IF NOT EXISTS timescaledb;

-- One row per simulated server. Small, slow-changing table.
CREATE TABLE IF NOT EXISTS servers (
    id          SERIAL PRIMARY KEY,
    name        TEXT NOT NULL UNIQUE,         -- e.g. "Server-1"
    status      TEXT NOT NULL DEFAULT 'healthy' -- 'healthy' | 'warning' | 'critical'
                CHECK (status IN ('healthy', 'warning', 'critical')),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- The high-volume table: one row every ~5 seconds per server.
-- time + server_id together form the natural key for time-series queries.
CREATE TABLE IF NOT EXISTS metrics (
    time        TIMESTAMPTZ NOT NULL,
    server_id   INTEGER NOT NULL REFERENCES servers(id),
    cpu_pct     REAL NOT NULL,
    memory_pct  REAL NOT NULL,
    error_count INTEGER NOT NULL DEFAULT 0
);

-- Turns "metrics" into a TimescaleDB hypertable: Postgres will silently split
-- it into time-based chunks behind the scenes. You still write/query it with
-- completely normal SQL — this only changes performance, not syntax.
SELECT create_hypertable('metrics', 'time', if_not_exists => TRUE);

-- Speeds up "give me Server-3's history" queries specifically, since that's
-- our most common query pattern (filter by server, then by time range).
CREATE INDEX IF NOT EXISTS idx_metrics_server_time
    ON metrics (server_id, time DESC);

-- One row every time the ML service flags a metric as anomalous.
CREATE TABLE IF NOT EXISTS alerts (
    id              SERIAL PRIMARY KEY,
    server_id       INTEGER NOT NULL REFERENCES servers(id),
    time            TIMESTAMPTZ NOT NULL DEFAULT now(),
    anomaly_type    TEXT NOT NULL,        -- e.g. 'memory_anomaly', 'cpu_anomaly'
    anomaly_score   REAL NOT NULL,        -- raw score from the Isolation Forest model
    message         TEXT NOT NULL,        -- human-readable, e.g. "Server-3: unusual memory spike"
    resolved        BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS idx_alerts_server_time
    ON alerts (server_id, time DESC);

-- Seed a handful of servers so there's something to simulate against immediately.
INSERT INTO servers (name) VALUES
    ('Server-1'),
    ('Server-2'),
    ('Server-3'),
    ('Server-4')
ON CONFLICT (name) DO NOTHING;