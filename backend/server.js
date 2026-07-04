// server.js — the starting point of the entire backend.
// Order of events when you run "npm run dev":
//   1. Connect to Redis
//   2. Start Express (the REST API)
//   3. Attach Socket.IO to the same server (for live updates)
//   4. Start the stream consumer (begins reading from Redis)

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const { connectRedis } = require('./config/redis');
const { initSockets } = require('./sockets/index');
const { startConsumer } = require('./workers/streamConsumer');
const serversRouter = require('./routes/servers');
const alertsRouter = require('./routes/alerts');

const PORT = process.env.PORT || 4000;

async function main() {
  // Step 1: connect to Redis before anything else
  await connectRedis();

  // Step 2: create Express app
  const app = express();
  app.use(cors());
  app.use(express.json());

  // REST API routes
  app.use('/api/servers', serversRouter);
  app.use('/api/alerts', alertsRouter);

  // Health check endpoint — useful to confirm the backend is running
  app.get('/health', (req, res) => res.json({ status: 'ok' }));

  // Step 3: attach Socket.IO to the same HTTP server as Express
  const httpServer = http.createServer(app);
  const io = new Server(httpServer, {
    cors: { origin: '*' },
  });

  initSockets(io);

  // Step 4: start the Redis Stream consumer, passing `io` so it can
  // broadcast live metrics and alerts to connected browsers
  startConsumer(io); // intentionally not awaited — runs forever in background

  httpServer.listen(PORT, () => {
    console.log(`PulseGrid backend running on http://localhost:${PORT}`);
    console.log(`REST API: http://localhost:${PORT}/api/servers`);
    console.log(`Health:   http://localhost:${PORT}/health`);
  });
}

main().catch((err) => {
  console.error('Backend failed to start:', err);
  process.exit(1);
});