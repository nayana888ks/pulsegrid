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
  await connectRedis();
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use('/api/servers', serversRouter);
  app.use('/api/alerts', alertsRouter);
  app.get('/health', (req, res) => res.json({ status: 'ok' }));
  const httpServer = http.createServer(app);
  const io = new Server(httpServer, { cors: { origin: '*' } });
  initSockets(io);
  startConsumer(io);
  httpServer.listen(PORT, () => {
    console.log(`PulseGrid backend running on http://localhost:${PORT}`);
  });
}

main().catch((err) => {
  console.error('Backend failed to start:', err);
  process.exit(1);
});
