# PulseGrid 🟢

> Real-time server monitoring and anomaly detection system built with a polyglot microservices architecture.

![Tech Stack](https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)
![Python](https://img.shields.io/badge/Python-3776AB?style=flat&logo=python&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=flat&logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=flat&logo=redis&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat&logo=docker&logoColor=white)

---

## What is PulseGrid?

PulseGrid is a full-stack distributed system that simulates 4 servers streaming live
CPU, memory, and error metrics every 5 seconds. The data flows through a Redis Stream
pipeline, gets stored in a TimescaleDB time-series database, is checked by a Python
ML microservice for anomalies, and the results are pushed live to a React dashboard
over Socket.IO — no page refresh needed.

One server (Server-3) has a deliberate memory leak profile built in, which the
Isolation Forest model learns to detect automatically over time without any hardcoded
thresholds.

---

## Architecture

Simulator → Redis Stream → Node.js Consumer → PostgreSQL/TimescaleDB
↓
Python ML Service (Isolation Forest)
↓
Socket.IO → React Dashboard


---

## Features

- **Live metrics** — CPU %, memory %, error count streamed every 5 seconds per server
- **Redis Streams pipeline** — persistent, replayable message queue between simulator and backend
- **TimescaleDB** — time-series optimized PostgreSQL with hypertables for fast range queries
- **ML anomaly detection** — scikit-learn Isolation Forest, one model per server, no hardcoded thresholds
- **Real-time dashboard** — Socket.IO pushes metric updates and alerts to browser instantly
- **Alerts feed** — anomaly alerts appear live with server name, time, and anomaly type
- **Health summary bar** — shows healthy / warning / critical count across all servers
- **Soft modern UI** — teal and purple palette, rounded cards, bar charts

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, Recharts, Socket.IO client |
| Backend | Node.js, Express, Socket.IO |
| Data pipeline | Redis Streams |
| Database | PostgreSQL + TimescaleDB |
| ML service | Python, Flask, scikit-learn (Isolation Forest) |
| Infrastructure | Docker, Docker Compose |

---

## Project Structure

pulsegrid/
├── docker-compose.yml        # Postgres + Redis containers
├── db/init/001_schema.sql    # Database schema + TimescaleDB hypertable setup
├── simulator/                # Fake server metric generator (Node.js)
├── backend/                  # Express API + Socket.IO + Redis Stream consumer
│   └── src/
│       ├── config/           # Postgres and Redis connections
│       ├── workers/          # Redis Stream consumer (engine room)
│       ├── routes/           # REST API endpoints
│       ├── controllers/      # Request handlers
│       ├── services/         # ML client + alert service
│       └── sockets/          # Socket.IO event setup
├── ml-service/               # Python Flask + Isolation Forest anomaly detection
└── frontend/                 # React dashboard with live charts and alerts
└── src/
├── api/              # REST + Socket.IO client
├── hooks/            # useSocket custom hook
└── components/       # SummaryBar, ServerCard, ServerDetailPanel, AlertsFeed


---

## How to Run Locally

### Prerequisites
- Node.js v18+
- Python 3.10+
- Docker Desktop

### Steps

**1. Start infrastructure**
```bash
docker compose up -d
```

**2. Start backend**
```bash
cd backend
npm install
npm run dev
```

**3. Start ML service**
```bash
cd ml-service
pip install -r requirements.txt
python app.py
```

**4. Start simulator**
```bash
cd simulator
npm install
npm start
```

**5. Start frontend**
```bash
cd frontend
npm install
npm start
```

Open **http://localhost:3000** — the dashboard will start showing live metrics immediately.

---

## How anomaly detection works

Each server gets its own Isolation Forest model. The model is pre-warmed with 100
synthetic normal data points on startup, then keeps learning from real incoming metrics.
Isolation Forest works by randomly drawing lines through data points — normal values
that cluster together require many lines to isolate, while anomalies far from the
cluster require very few. "Few lines to isolate = anomaly."

Server-3 has a memory leak built into its simulator profile — memory climbs 0.6%
every 5 seconds until it hits ~95%, then resets (simulating a server restart). The
model detects this pattern without being told what to look for.

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Backend health check |
| GET | `/api/servers` | All servers and current status |
| GET | `/api/servers/:id/history?minutes=15` | Metric history for one server |
| GET | `/api/alerts` | 50 most recent anomaly alerts |

---

## ML Service Endpoint

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | ML service health check |
| POST | `/check` | Check one metric for anomaly |

**POST /check request:**
```json
{ "server_id": 3, "cpu_pct": 45.2, "memory_pct": 88.1, "error_count": 0 }
```

**Response:**
```json
{ "is_anomaly": true, "score": -0.23, "anomaly_type": "memory_anomaly" }
```

---

## Socket.IO Events

| Event | Direction | Payload |
|---|---|---|
| `metric:update` | Server → Browser | `{ server_id, server_name, cpu_pct, memory_pct, error_count, time }` |
| `alert:new` | Server → Browser | `{ id, server_id, server_name, anomaly_type, message, time }` |

---

*Built as a portfolio project demonstrating real-time data pipelines, time-series databases, and applied machine learning in a microservices architecture.*

