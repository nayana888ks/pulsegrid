const { Pool } = require('pg');
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://pulsegrid:pulsegrid_dev_pw@localhost:5432/pulsegrid',
});
pool.on('error', (err) => console.error('Postgres pool error:', err.message));
module.exports = pool;
