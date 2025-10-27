const jwt = require('jsonwebtoken');
const { Pool } = require('pg');

// Load environment variables
require('dotenv').config({
  path: require('path').join(__dirname, '..', '.env'),
  silent: true,
});

const JWT_SECRET = process.env.JWT_SECRET;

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

async function generateTestToken() {
  try {
    // Test database connection
    const client = await pool.connect();
    
    // Get a user from the database
    const userResult = await client.query(
      'SELECT id, email, role FROM usuarios WHERE email = $1',
      ['admin@example.com']
    );
    
    if (userResult.rows.length === 0) {
      console.log('No user found with email admin@example.com');
      return;
    }
    
    const user = userResult.rows[0];
    
    // Generate a token
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: '1h',
    });
    
    console.log('Generated token:', token);
    
    client.release();
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await pool.end();
  }
}

generateTestToken();