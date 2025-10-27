const jwt = require('jsonwebtoken');
const { Pool } = require('pg');

// Load environment variables
require('dotenv').config({
  path: require('path').join(__dirname, '..', '.env'),
  silent: true,
});

const JWT_SECRET = process.env.JWT_SECRET;

// Create a simple test to see if we can reproduce the issue
async function testPatientEndpoint() {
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

  try {
    // Generate a token
    const token = jwt.sign({ id: 2, email: 'admin@example.com' }, JWT_SECRET, {
      expiresIn: '1h',
    });
    
    console.log('Generated token:', token);
    
    // Test database connection
    const client = await pool.connect();
    console.log('Database connection successful');
    
    // Test patient query
    const result = await client.query('SELECT * FROM pacientes WHERE id = $1', [4899]);
    console.log('Patient query successful:', result.rows.length, 'records found');
    
    if (result.rows.length > 0) {
      console.log('Patient data:', JSON.stringify(result.rows[0], null, 2));
    }
    
    client.release();
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await pool.end();
  }
}

testPatientEndpoint();