const { Pool } = require('pg');
const chalk = require('chalk');

// Load environment variables
require('dotenv').config({
  path: require('path').join(__dirname, '..', '.env'),
  silent: true,
});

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

async function testPatientQuery() {
  try {
    console.log(chalk.blue('Testing patient query for ID 4899...'));
    
    // Test database connection
    console.log(chalk.blue('1. Testing database connection...'));
    const client = await pool.connect();
    console.log(chalk.green('✅ Database connection successful'));
    
    // Test patient query
    console.log(chalk.blue('2. Testing patient query for ID 4899...'));
    const result = await client.query('SELECT * FROM pacientes WHERE id = $1', [4899]);
    
    if (result.rows.length === 0) {
      console.log(chalk.yellow('⚠️ No patient found with ID 4899'));
      return;
    }
    
    const patient = result.rows[0];
    console.log(chalk.green('✅ Patient query successful:', JSON.stringify(patient, null, 2)));
    
    // Check for any problematic data
    console.log(chalk.blue('3. Checking for problematic data...'));
    for (const [key, value] of Object.entries(patient)) {
      if (value && typeof value === 'string' && value.includes('\u0000')) {
        console.log(chalk.red(`❌ Null byte found in field ${key}`));
      }
    }
    
    client.release();
    
  } catch (error) {
    console.error(chalk.red('❌ Error in test:', error));
  } finally {
    await pool.end();
  }
}

testPatientQuery();