// Check database connection with current credentials
require('dotenv').config({
  path: require('path').join(__dirname, '..', '.env'),
  silent: true,
});

const { Pool } = require('pg');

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

async function testConnection() {
  try {
    console.log('Testing database connection with current credentials...');
    console.log('DB_USER:', process.env.DB_USER);
    console.log('DB_HOST:', process.env.DB_HOST);
    console.log('DB_NAME:', process.env.DB_NAME);
    console.log('DB_PORT:', process.env.DB_PORT);
    
    const client = await pool.connect();
    console.log('✅ Connection successful');
    
    // Test a simple query
    const result = await client.query('SELECT NOW() as now');
    console.log('✅ Query successful:', result.rows[0].now);
    
    client.release();
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    console.error('Error code:', error.code);
    if (error.detail) console.error('Error detail:', error.detail);
  } finally {
    await pool.end();
  }
}

testConnection();