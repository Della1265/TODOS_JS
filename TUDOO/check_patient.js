const { Pool } = require('pg');

const pool = new Pool({
  user: 'veronika_user',
  host: 'localhost',
  database: 'veronikasheets',
  password: 'veroka',
  port: 5432,
});

async function checkPatient() {
  try {
    const client = await pool.connect();
    console.log('Connected to database');
    
    // Check if patient with ID 4899 exists
    const result = await client.query('SELECT id, nome FROM pacientes WHERE id = $1', [4899]);
    console.log('Patient found:', result.rows);
    
    // Check total number of patients
    const countResult = await client.query('SELECT COUNT(*) as total FROM pacientes');
    console.log('Total patients:', countResult.rows[0].total);
    
    client.release();
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await pool.end();
  }
}

checkPatient();