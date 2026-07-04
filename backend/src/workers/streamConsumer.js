const { client: redis } = require('../config/redis');
const pool = require('../config/db');
const { checkAnomaly } = require('../services/mlClient');
const { createAlert } = require('../services/alertService');
const STREAM_KEY = 'metrics_stream';
let lastId = '$';
async function startConsumer(io) {
  console.log('Stream consumer started — waiting for metrics...');
  while (true) {
    try {
      const results = await redis.xRead([{ key: STREAM_KEY, id: lastId }], { COUNT: 10, BLOCK: 2000 });
      if (!results) continue;
      for (const { messages } of results) {
        for (const { id, message } of messages) {
          lastId = id;
          const server_id = parseInt(message.server_id);
          const cpu_pct = parseFloat(message.cpu_pct);
          const memory_pct = parseFloat(message.memory_pct);
          const error_count = parseInt(message.error_count);
          const time = message.time;
          await pool.query(
            `INSERT INTO metrics (time, server_id, cpu_pct, memory_pct, error_count) VALUES ($1, $2, $3, $4, $5)`,
            [time, server_id, cpu_pct, memory_pct, error_count]
          );
          io.emit('metric:update', { server_id, server_name: message.server_name, cpu_pct, memory_pct, error_count, time });
          const mlResult = await checkAnomaly({ server_id, cpu_pct, memory_pct, error_count });
          if (mlResult && mlResult.is_anomaly) {
            await createAlert({ server_id, anomaly_type: mlResult.anomaly_type, anomaly_score: mlResult.score, message: `${message.server_name}: ${mlResult.anomaly_type} detected` }, io);
          }
        }
      }
    } catch (err) {
      console.error('Stream consumer error:', err.message);
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
}
module.exports = { startConsumer };
