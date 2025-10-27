const { Pool } = require('pg');
const path = require('path');

// Load environment variables from backend/.env
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

// Database connection
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

// Data arrays for generating random events
const eventTypes = [
  'Movimentacao',
  'Necropsia',
  'Exame Preventivo',
  'Microchipagem',
  'Vacinação',
  'Consulta',
  'Cirurgia',
  'Internação',
  'Alta',
  'Óbito',
];

const observations = [
  'Animal apresentou melhora significativa.',
  'Sem alterações aparentes.',
  'Necessário acompanhamento nos próximos dias.',
  'Procedimento realizado com sucesso.',
  'Reação adversa observada.',
  'Dieta ajustada.',
  'Comportamento normal.',
  'Aguardando resultados de exames.',
  'Medicação administrada conforme prescrição.',
  'Limpeza do ambiente realizada.',
];

// Helper functions
function getRandomElement(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function generateRandomDate(start, end) {
  return new Date(
    start.getTime() + Math.random() * (end.getTime() - start.getTime()),
  );
}

async function populateEvents() {
  const client = await pool.connect();

  try {
    console.log('📅 Iniciando população do banco de dados com eventos...');

    // Get all patient IDs
    const patientIdsResult = await client.query('SELECT id FROM pacientes');
    const patientIds = patientIdsResult.rows.map(row => row.id);

    if (patientIds.length === 0) {
      console.warn(
        '⚠️ Não há pacientes no banco de dados. Popule a tabela de pacientes primeiro.',
      );
      return;
    }

    console.log(
      `🔍 Encontrados ${patientIds.length} pacientes para associar eventos.`,
    );

    // Get an existing user ID for created_by
    const userIdResult = await client.query('SELECT id FROM usuarios LIMIT 1');
    let createdByUserId = null;
    if (userIdResult.rows.length > 0) {
      createdByUserId = userIdResult.rows[0].id;
      console.log(
        `👤 Usando o usuário com ID ${createdByUserId} para created_by.`,
      );
    } else {
      console.warn(
        '⚠️ Não há usuários no banco de dados. Por favor, registre um usuário primeiro.',
      );
      return;
    }

    const events = [];
    const numEventsToGenerate = 500; // Generate 500 events
    console.log(`🎲 Gerando ${numEventsToGenerate} eventos aleatórios...`);

    const today = new Date();
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(today.getMonth() - 6);

    for (let i = 0; i < numEventsToGenerate; i++) {
      const randomPatientId = getRandomElement(patientIds);
      const randomEventType = getRandomElement(eventTypes);
      const randomDate = generateRandomDate(sixMonthsAgo, today);
      const randomObservation = getRandomElement(observations);

      events.push({
        paciente_id: randomPatientId,
        tipo_evento: randomEventType,
        data_evento: randomDate.toISOString(), // Salva a data e hora completas
        observacoes: randomObservation,
        detalhes: {},
        arquivos_anexados: [],
        created_by: createdByUserId, // Use the fetched user ID
      });
    }

    console.log('💾 Inserindo eventos no banco de dados...');

    for (let i = 0; i < events.length; i++) {
      const event = events[i];
      try {
        await client.query(
          'INSERT INTO eventos (paciente_id, tipo_evento, data_evento, observacoes, detalhes, arquivos_anexados, created_by) VALUES ($1, $2, $3, $4, $5, $6, $7)',
          [
            event.paciente_id,
            event.tipo_evento,
            event.data_evento,
            event.observacoes,
            event.detalhes,
            event.arquivos_anexados,
            event.created_by,
          ],
        );
        if ((i + 1) % 100 === 0 || i === events.length - 1) {
          console.log(`✅ Inseridos ${i + 1} eventos de ${events.length}`);
        }
      } catch (insertError) {
        console.error(
          `❌ Erro ao inserir evento ${i + 1}:`,
          insertError.message,
        );
        console.error('Dados do evento:', event);
      }
    }

    const finalCount = await client.query('SELECT COUNT(*) FROM eventos');
    console.log(`📊 Total de eventos no banco: ${finalCount.rows[0].count}`);

    console.log('🎉 População de eventos concluída com sucesso!');
  } catch (error) {
    console.error('❌ Erro ao popular eventos no banco de dados:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Run the population script
if (require.main === module) {
  populateEvents()
    .then(() => {
      console.log('✨ Script de população de eventos executado com sucesso!');
      process.exit(0);
    })
    .catch(error => {
      console.error(
        '💥 Erro na execução do script de população de eventos:',
        error,
      );
      process.exit(1);
    });
}

module.exports = { populateEvents };
