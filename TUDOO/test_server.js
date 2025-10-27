const jwt = require('jsonwebtoken');
const { Pool } = require('pg');

// Load environment variables
require('dotenv').config({
  path: require('path').join(__dirname, '..', '.env'),
  silent: true,
});

const JWT_SECRET = process.env.JWT_SECRET;

// Create a simple server to test the patient endpoint without rate limiting
const express = require('express');
const app = express();

app.use(express.json());

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: parseInt(process.env.DB_PORT),
  connectionTimeoutMillis: 5000,
  idleTimeoutMillis: 30000,
  max: 20,
});

// Simple authentication middleware without rate limiting
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token == null) {
    return res.sendStatus(401);
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.sendStatus(403);
    }
    req.user = user;
    next();
  });
};

// Patient endpoint
app.get('/api/pacientes/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM pacientes WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Paciente não encontrado.' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching patient:', error);
    res.status(500).json({ error: 'Erro ao buscar paciente.' });
  }
});

app.listen(3002, () => {
  console.log('Test server running on port 3002');
});