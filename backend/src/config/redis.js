const { createClient } = require('redis');
const client = createClient({ url: process.env.REDIS_URL || 'redis://localhost:6379' });
client.on('error', (err) => console.error('Redis client error:', err.message));
async function connectRedis() {
  await client.connect();
  console.log('Connected to Redis');
}
module.exports = { client, connectRedis };
