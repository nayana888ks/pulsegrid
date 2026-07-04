const pool = require('../config/db');
async function getAllServers(req, res) {
  try {
    const result = await pool.query(`SELECT id, name, status FROM servers ORDER BY id ASC`);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch servers' });
  }
}
async function getServerHistory(req, res) {
  const { id } = req.params;
  const minutes = parseInt(req.query.minutes) || 15;
  try {
    const result = await pool.query(
      `SELECT time, cpu_pct, memory_pct, error_count FROM metrics WHERE server_id = $1 AND time >= now() - interval '1 minute' * $2 ORDER BY time ASC`,
      [id, minutes]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch server history' });
  }
}
module.exports = { getAllServers, getServerHistory };
