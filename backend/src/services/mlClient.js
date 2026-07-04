const fetch = require('node-fetch');
const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:5001';
async function checkAnomaly({ server_id, cpu_pct, memory_pct, error_count }) {
  try {
    const response = await fetch(`${ML_SERVICE_URL}/check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ server_id, cpu_pct, memory_pct, error_count }),
    });
    if (!response.ok) return null;
    return await response.json();
  } catch (err) {
    console.error('ML service unreachable:', err.message);
    return null;
  }
}
module.exports = { checkAnomaly };
