// alertService.js — when the ML service says "this is anomalous", this file:
// 1. Writes a row into the alerts table in Postgres
// 2. Updates that server's status to 'critical' in the servers table
// 3. Broadcasts the alert instantly to every browser watching the dashboard

const pool = require('../config/db');

async function createAlert({ server_id, anomaly_type, anomaly_score, message }, io) {
  try {
    // Step 1: save to the alerts table
    const result = await pool.query(
      `INSERT INTO alerts (server_id, anomaly_type, anomaly_score, message)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [server_id, anomaly_type, anomaly_score, message]
    );

    const alert = result.rows[0];

    // Step 2: update the server's status to 'critical'
    await pool.query(
      `UPDATE servers SET status = 'critical' WHERE id = $1`,
      [server_id]
    );

    // Step 3: push the alert to all connected browsers in real time
    // io is the Socket.IO server object, passed in from server.js
    if (io) {
      io.emit('alert:new', alert);
    }

    console.log(`Alert created for server_id=${server_id}: ${message}`);
    return alert;
  } catch (err) {
    console.error('Failed to create alert:', err.message);
  }
}

module.exports = { createAlert };