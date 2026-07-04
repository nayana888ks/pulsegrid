const { createClient } = require('redis');
const servers = require('./servers.config');

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';
const STREAM_KEY = 'metrics_stream';
const TICK_MS = 5000;

// Tracks how far each "memory_leak" server has crept up so far, so the
// growth is gradual across many ticks instead of a random jump.
const leakState = {};

function randomNoise(spread) {
  // roughly -spread/2 to +spread/2, just to make the numbers wobble realistically
  return (Math.random() - 0.5) * spread;
}

function generateMetric(server) {
  let cpu = server.baselineCpu + randomNoise(10);
  let memory = server.baselineMemory + randomNoise(8);
  // most ticks have 0 errors; occasionally a small burst
  let errors = Math.random() < 0.05 ? Math.floor(Math.random() * 3) + 1 : 0;

  if (server.anomalyProfile === 'memory_leak') {
    leakState[server.id] = (leakState[server.id] || 0) + 0.6;
    memory += leakState[server.id];

    // once memory gets unrealistically high, pretend the server restarted
    if (memory > 95) {
      leakState[server.id] = 0;
      memory = server.baselineMemory + randomNoise(8);
    }
  }

  cpu = Math.max(0, Math.min(100, cpu));
  memory = Math.max(0, Math.min(100, memory));

  return {
    server_id: String(server.id),
    server_name: server.name,
    cpu_pct: cpu.toFixed(2),
    memory_pct: memory.toFixed(2),
    error_count: String(errors),
    time: new Date().toISOString(),
  };
}

async function main() {
  const client = createClient({ url: REDIS_URL });
  client.on('error', (err) => console.error('Redis client error:', err.message));

  await client.connect();
  console.log(`Connected to Redis at ${REDIS_URL}`);
  console.log(`Pushing metrics for ${servers.length} servers every ${TICK_MS / 1000}s into stream "${STREAM_KEY}"`);

  setInterval(async () => {
    for (const server of servers) {
      const metric = generateMetric(server);
      try {
        // XADD: appends one entry onto the Redis Stream, like adding a new
        // item to a conveyor belt. '*' tells Redis to auto-generate the entry ID.
        await client.xAdd(STREAM_KEY, '*', metric);
        console.log(
          `[${metric.time}] ${metric.server_name} cpu=${metric.cpu_pct}% mem=${metric.memory_pct}% errors=${metric.error_count}`
        );
      } catch (err) {
        console.error(`Failed to push metric for ${server.name}:`, err.message);
      }
    }
  }, TICK_MS);
}

main().catch((err) => {
  console.error('Simulator crashed:', err);
  process.exit(1);
});