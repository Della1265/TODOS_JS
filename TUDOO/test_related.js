const { Pool } = require('pg');
const chalk = require('chalk');

// Load environment variables
require('dotenv').config({
  path: require('path').join(__dirname, '.env'),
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

async function testRelatedQueries() {
  try {
    console.log(chalk.blue('Testing related queries for patient ID 4899...'));
    
    // Test database connection
    console.log(chalk.blue('1. Testing database connection...'));
    const client = await pool.connect();
    console.log(chalk.green('✅ Database connection successful'));
    
    // Test treatments query
    console.log(chalk.blue('2. Testing treatments query...'));
    const treatmentsResult = await client.query(
      `SELECT t.*, m.nome as medicamento_nome
       FROM tratamentos t
       JOIN medicamentos m ON t.medicamento_id = m.id
       WHERE t.paciente_id = $1
       ORDER BY t.data_inicio DESC`,
      [4899]
    );
    console.log(chalk.green(`✅ Treatments query successful: ${treatmentsResult.rows.length} records found`));
    
    // Test events query
    console.log(chalk.blue('3. Testing events query...'));
    const eventsResult = await client.query(
      'SELECT * FROM eventos WHERE paciente_id = $1 AND tipo_evento IS NOT NULL ORDER BY data_evento DESC, created_at DESC',
      [4899]
    );
    console.log(chalk.green(`✅ Events query successful: ${eventsResult.rows.length} records found`));
    
    // Check for any problematic data in events
    if (eventsResult.rows.length > 0) {
      console.log(chalk.blue('4. Checking events for problematic data...'));
      for (const event of eventsResult.rows) {
        // Check detalhes field
        if (event.detalhes) {
          try {
            const parsedDetalhes = typeof event.detalhes === 'string' ? JSON.parse(event.detalhes) : event.detalhes;
            console.log(chalk.green(`   Event ${event.id} detalhes parsed successfully`));
          } catch (parseError) {
            console.log(chalk.red(`   ❌ Event ${event.id} detalhes parsing failed:`, parseError.message));
          }
        }
        
        // Check arquivos_anexados field
        if (event.arquivos_anexados) {
          try {
            const parsedArquivos = typeof event.arquivos_anexados === 'string' ? JSON.parse(event.arquivos_anexados) : event.arquivos_anexados;
            console.log(chalk.green(`   Event ${event.id} arquivos_anexados parsed successfully`));
          } catch (parseError) {
            console.log(chalk.red(`   ❌ Event ${event.id} arquivos_anexados parsing failed:`, parseError.message));
          }
        }
      }
    }
    
    client.release();
    
  } catch (error) {
    console.error(chalk.red('❌ Error in test:', error));
  } finally {
    await pool.end();
  }
}

testRelatedQueries();