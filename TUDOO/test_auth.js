const jwt = require('jsonwebtoken');
const { Pool } = require('pg');
const chalk = require('chalk');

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

async function testAuthenticateToken() {
  try {
    console.log(chalk.blue('Testing authenticateToken middleware...'));
    
    // Test database connection
    console.log(chalk.blue('1. Testing database connection...'));
    const client = await pool.connect();
    console.log(chalk.green('✅ Database connection successful'));
    
    // Test user query
    console.log(chalk.blue('2. Testing user query...'));
    const userResult = await client.query(
      'SELECT id, email, role, is_active, theme FROM usuarios WHERE id = $1',
      [2] // Using user ID 2 as an example
    );
    
    if (userResult.rows.length === 0) {
      console.log(chalk.yellow('⚠️ No user found with ID 2'));
      return;
    }
    
    const user = userResult.rows[0];
    console.log(chalk.green('✅ User query successful:', JSON.stringify(user)));
    
    // Test JWT verification (if we have a valid token)
    console.log(chalk.blue('3. Testing JWT verification...'));
    // Generate a test token
    const testToken = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: '1h',
    });
    
    console.log(chalk.green('✅ Generated test token:', testToken));
    
    // Verify the token
    jwt.verify(testToken, JWT_SECRET, (err, decoded) => {
      if (err) {
        console.log(chalk.red('❌ JWT verification failed:', err.message));
        return;
      }
      
      console.log(chalk.green('✅ JWT verification successful:', JSON.stringify(decoded)));
    });
    
    client.release();
    
  } catch (error) {
    console.error(chalk.red('❌ Error in test:', error));
  } finally {
    await pool.end();
  }
}

testAuthenticateToken();