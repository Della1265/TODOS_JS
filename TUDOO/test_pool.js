const { Pool } = require('pg');

// Load environment variables
require('dotenv').config({
  path: require('path').join(__dirname, '..', '.env'),
  silent: true,
});

// Create a simple test to check database connection pool
async function testDatabasePool() {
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
    console.log('Testing database connection pool...');
    
    // Test multiple concurrent connections
    const promises = [];
    for (let i = 0; i < 10; i++) {
      promises.push(
        pool.query('SELECT * FROM pacientes WHERE id = $1', [4899])
          .then(result => {
            console.log(`Query ${i + 1} successful:`, result.rows.length, 'rows');
            return result;
          })
          .catch(error => {
            console.error(`Query ${i + 1} failed:`, error.message);
            throw error;
          })
      );
    }
    
    const results = await Promise.all(promises);
    console.log('All queries successful');
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await pool.end();
  }
}

testDatabasePool();