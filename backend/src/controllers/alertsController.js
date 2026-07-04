const pool = require('../config/db');
async function getRecentAlerts(req, res) {
  try {
    const result = await pool.query(
      `SELECT a.id, a.server_id, s.name AS server_name, a.time, a.anomaly_type, a.anomaly_score, a.message, a.resolved FROM alerts a JOIN servers s ON s.id = a.server_id ORDER BY a.time DESC LIMIT 50`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch alerts' });
  }
}
module.exports = { getRecentAlerts };
