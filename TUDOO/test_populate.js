const { Pool } = require('pg');
require('dotenv').config();

// Test database connection and generate sample data
async function testPopulation() {
  const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
  });

  const client = await pool.connect();

  try {
    console.log('🔍 Testando conexão com banco de dados...');

    // Test connection
    const result = await client.query('SELECT NOW()');
    console.log('✅ Conexão estabelecida:', result.rows[0].now);

    // Check if patients table exists
    const tableCheck = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables
        WHERE table_schema = 'public'
        AND table_name = 'pacientes'
      );
    `);

    if (tableCheck.rows[0].exists) {
      console.log('✅ Tabela pacientes encontrada');

      // Check current count
      const countResult = await client.query('SELECT COUNT(*) FROM pacientes');
      console.log(`📊 Pacientes atuais no banco: ${countResult.rows[0].count}`);

      // Test sample data generation
      console.log('\n🎲 Testando geração de dados de exemplo:');

      const fishNames = ['Nemo', 'Dory', 'Marlin'];
      const scientificNames = [
        'Amphiprion ocellatus',
        'Paracanthurus hepatus',
        'Amphiprion percula',
      ];
      const sexOptions = ['Masculino', 'Feminino', 'Indefinido'];
      const originOptions = [
        'Criado em Cativeiro',
        'Nascido em Ambiente Controlado',
        'Capturado na Natureza',
      ];
      const statusOptions = ['Ativo', 'Óbito'];

      function getRandomElement(array) {
        return array[Math.floor(Math.random() * array.length)];
      }

      function generateChipId() {
        const year = new Date().getFullYear();
        const number = Math.floor(Math.random() * 10000)
          .toString()
          .padStart(4, '0');
        const letters = Math.random()
          .toString(36)
          .substring(2, 6)
          .toUpperCase();
        return `${year}-${number}-${letters}`;
      }

      function generateRandomDate() {
        const now = new Date();
        const fiveYearsAgo = new Date(
          now.getFullYear() - 5,
          now.getMonth(),
          now.getDate(),
        );
        const sixMonthsAgo = new Date(
          now.getFullYear(),
          now.getMonth() - 6,
          now.getDate(),
        );

        const randomTime =
          fiveYearsAgo.getTime() +
          Math.random() * (sixMonthsAgo.getTime() - fiveYearsAgo.getTime());
        return new Date(randomTime).toISOString().split('T')[0];
      }

      // Generate 3 sample patients
      for (let i = 0; i < 3; i++) {
        const samplePatient = {
          nome: getRandomElement(fishNames),
          nome_cientifico: getRandomElement(scientificNames),
          chip_id: generateChipId(),
          data_nascimento: generateRandomDate(),
          sexo: getRandomElement(sexOptions),
          origem: getRandomElement(originOptions),
          status: getRandomElement(statusOptions),
        };

        console.log(`  Paciente ${i + 1}:`, samplePatient);
      }

      console.log('\n✅ Teste concluído com sucesso!');
      console.log('🚀 Pronto para executar: npm run populate-patients');
    } else {
      console.log(
        '❌ Tabela pacientes não encontrada. Execute os scripts SQL de inicialização primeiro.',
      );
    }
  } catch (error) {
    console.error('❌ Erro no teste:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

testPopulation();
