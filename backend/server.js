const express = require('express');
const cors = require('cors');
const path = require('path');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Tier 3: PostgreSQL connection pool
const pool = new Pool({
  host: process.env.DB_HOST || 'postgres',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  user: process.env.DB_USER || 'opspulse',
  password: process.env.DB_PASSWORD || 'opspulse_pass123',
  database: process.env.DB_NAME || 'opspulse_db',
});

async function initDB(retries = 10) {
  while (retries > 0) {
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS incidents (
          id SERIAL PRIMARY KEY,
          title VARCHAR(255) NOT NULL,
          service VARCHAR(100) NOT NULL,
          severity VARCHAR(20) DEFAULT 'MEDIUM',
          status VARCHAR(20) DEFAULT 'OPEN',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);
      const countRes = await pool.query('SELECT COUNT(*) FROM incidents');
      if (parseInt(countRes.rows[0].count, 10) === 0) {
        await pool.query(
          `INSERT INTO incidents (title, service, severity, status) VALUES
           ('Initial K8s Cluster Check Passed', 'devops-k8s-worker', 'LOW', 'OPEN'),
           ('Prometheus Scraping Active', 'devops-monitoring', 'MEDIUM', 'OPEN')`
        );
      }
      console.log('PostgreSQL database initialized successfully.');
      return;
    } catch (err) {
      console.log(`Waiting for PostgreSQL... (${retries} retries left):`, err.message);
      retries -= 1;
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
  console.error('Could not connect to PostgreSQL after multiple retries.');
}

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'UP', database: 'PostgreSQL connected' });
  } catch (err) {
    res.status(500).json({ status: 'DOWN', error: err.message });
  }
});

app.get('/api/incidents', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM incidents ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/incidents', async (req, res) => {
  try {
    const { title, service, severity } = req.body;
    const result = await pool.query(
      'INSERT INTO incidents (title, service, severity) VALUES ($1, $2, $3) RETURNING *',
      [title, service, severity || 'MEDIUM']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/incidents/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM incidents WHERE id = $1', [req.params.id]);
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, '0.0.0.0', async () => {
  console.log(`OpsPulse server listening on port ${PORT}`);
  await initDB();
});
