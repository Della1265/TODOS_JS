const { Client } = require('pg');
const { faker } = require('@faker-js/faker');
const yargs = require('yargs/yargs');
const { hideBin } = require('yargs/helpers');
require('dotenv').config();

// --- Dados de Exemplo ---
const fishNames = [
  'Finley',
  'Nemo',
  'Dory',
  'Marlin',
  'Bubbles',
  'Gill',
  'Coral',
  'Squirt',
  'Sheldon',
  'Tad',
  'Pearl',
  'Bruce',
  'Anchor',
  'Chum',
  'Destiny',
  'Bailey',
  'Hank',
  'Flo',
  'Deb',
];
const scientificNames = [
  'Amphiprion ocellaris',
  'Paracanthurus hepatus',
  'Salmo salar',
  'Betta splendens',
  'Poecilia reticulata',
  'Carassius auratus',
  'Pterophyllum scalare',
  'Danio rerio',
  'Corydoras paleatus',
  'Astronotus ocellatus',
];
const origens = [
  'Criado em Cativeiro',
  'Nascido em Ambiente Controlado',
  'Capturado na Natureza',
  'Resgatado',
  'Reabilitado',
  'Doado',
  'Adquirido de Outro Aquário',
  'Transferido de Instituição Parceira',
  'Nascido em Programa de Reprodução',
  'Importado (com Documentação Legal)',
  'Confiscado de Comércio Ilegal',
  'Origem Desconhecida',
];
const sexos = ['Masculino', 'Feminino', 'Indefinido'];
const statusPaciente = ['Ativo', 'Óbito'];
const tiposEvento = [
  'Movimentacao',
  'Necropsia',
  'Exame Preventivo',
  'Microchipagem',
  'Tratamento Externo',
  'Óbito',
  'Alta',
  'Consulta',
  'Cirurgia',
  'Internação',
  'Vacinação',
];

const marcasMedicamentos = [
  'AquaPharm',
  'FishCare',
  'BioVet',
  'Marine-Meds',
  'EcoHeal',
  'Tetra',
  'Sera',
  'JBL',
];
const gruposProduto = [
  'Antibiótico',
  'Antifúngico',
  'Antiparasitário',
  'Vitamina',
  'Suplemento',
  'Anestésico',
];
const unidadesProduto = ['ml', 'g', 'comprimido', 'cápsula'];
const unidadesTratamento = ['mg/L', 'ml/100L', 'gotas/L', 'comprimido/50L'];
const frequenciasTratamento = [
  'Uma vez ao dia',
  'A cada 12 horas',
  'A cada 2 dias',
  'Dose única',
];

// --- Funções Utilitárias ---

/**
 * Gera um Chip ID único no formato: YYYY-NNNN-XXXX
 * Onde:
 * - YYYY = Ano atual
 * - NNNN = Sequência numérica com 4 dígitos (padded com zeros)
 * - XXXX = 4 caracteres alfanuméricos aleatórios (A-Z, 0-9)
 *
 * Garante que apenas letras, números e hífens sejam usados.
 */
function generateChipId(year, sequence) { // 'sequence' parameter is no longer used for the middle part
  // Define caracteres válidos: letras maiúsculas e números
  const validChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

  // Gera 4 caracteres alfanuméricos aleatórios para a parte final
  let randomPart = '';
  for (let i = 0; i < 4; i++) {
    randomPart += faker.helpers.arrayElement([...validChars]);
  }

  // Gera um número aleatório de 4 dígitos para a parte do meio
  const randomNumericPart = faker.string.numeric(4);

  return `${year}-${randomNumericPart}-${randomPart}`;
}

// Alternativa mais concisa usando faker.string.alphanumeric()
function generateChipIdAlternative(year, sequence) {
  // Gera 4 caracteres alfanuméricos e converte para maiúsculo
  const randomPart = faker.string.alphanumeric(4).toUpperCase();

  return `${year}-${String(sequence).padStart(4, '0')}-${randomPart}`;
}

function generateRandomDate(start, end) {
  return faker.date.between({ from: start, to: end });
}

const client = new Client({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: parseInt(process.env.DB_PORT),
});

// --- Funções de Limpeza ---

async function clearTables() {
  console.log(
    '🗑️  Limpando tabelas existentes (eventos, tratamentos, medicamentos, pacientes)...',
  );
  await client.query('DELETE FROM eventos;');
  await client.query('DELETE FROM tratamentos;');
  await client.query('DELETE FROM medicamentos;');
  await client.query('DELETE FROM pacientes;');
  console.log('✅ Tabelas limpas.');
}

// --- Funções de População ---

async function populatePacientes(total) {
  console.log(`🎲 Gerando ${total} pacientes...`);
  const insertedPacientes = [];
  for (let i = 0; i < total; i++) {
    const res = await client.query(
      'INSERT INTO pacientes (nome, nome_cientifico, chip_id, data_nascimento, sexo, origem, status) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id',
      [
        `${faker.helpers.arrayElement(fishNames)} ${faker.person.lastName()}`,
        faker.helpers.arrayElement(scientificNames),
        generateChipId(new Date().getFullYear(), i + 1),
        generateRandomDate(
          new Date(new Date().setFullYear(new Date().getFullYear() - 5)),
          new Date(new Date().setMonth(new Date().getMonth() - 6)),
        ),
        faker.helpers.arrayElement(sexos),
        faker.helpers.arrayElement(origens),
        faker.helpers.arrayElement(statusPaciente),
      ],
    );
    insertedPacientes.push(res.rows[0].id);
  }
  console.log(`✅ ${total} pacientes inseridos.`);
  return insertedPacientes;
}

async function populateMedicamentos(total) {
  console.log(`💊 Gerando ${total} medicamentos...`);
  const insertedMedicamentos = [];
  for (let i = 0; i < total; i++) {
    const res = await client.query(
      'INSERT INTO medicamentos (codigo, nome, marca, estoque_atual, estoque_minimo, unidade_produto, grupo_produto, unidade_embalagem, validade_mais_recente) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id',
      [
        `MED-${faker.string.sample(6).toUpperCase()}`,
        faker.commerce.productName(),
        faker.helpers.arrayElement(marcasMedicamentos),
        faker.number.int({ min: 0, max: 200 }),
        faker.number.int({ min: 10, max: 30 }),
        faker.helpers.arrayElement(unidadesProduto),
        faker.helpers.arrayElement(gruposProduto),
        faker.helpers.arrayElement(['Caixa', 'Frasco', 'Ampola', 'Seringa']),
        faker.date.future(),
      ],
    );
    insertedMedicamentos.push(res.rows[0].id);
  }
  console.log(`✅ ${total} medicamentos inseridos.`);
  return insertedMedicamentos;
}

async function populateEventos(total, pacienteIds) {
  console.log(`🗓️  Gerando ${total} eventos...`);
  if (pacienteIds.length === 0) {
    console.log('⚠️ Nao ha pacientes para gerar eventos. Pulando.');
    return;
  }

  // Primeiro, criar eventos de Óbito para pacientes com status Óbito
  const pacientesObito = await client.query(
    "SELECT id FROM pacientes WHERE status = 'Óbito' AND id = ANY($1)",
    [pacienteIds],
  );

  console.log(
    `📊 Criando eventos de óbito para ${pacientesObito.rows.length} pacientes...`,
  );

  for (const paciente of pacientesObito.rows) {
    const dataObito = generateRandomDate(
      new Date(new Date().setMonth(new Date().getMonth() - 6)),
      new Date(new Date().setDate(new Date().getDate() - 1)),
    );

    await client.query(
      'INSERT INTO eventos (paciente_id, tipo_evento, data_evento, detalhes) VALUES ($1, $2, $3, $4)',
      [
        paciente.id,
        'Óbito',
        dataObito.toISOString(),
        JSON.stringify({
          causa: faker.helpers.arrayElement([
            'Doença infecciosa',
            'Complicações pós-cirúrgicas',
            'Idade avançada',
            'Falha orgânica',
            'Acidente',
          ]),
          observacoes: faker.lorem.sentence(),
        }),
      ],
    );
  }

  // Criar alguns eventos de Alta para pacientes ativos (simulando recuperação)
  const pacientesAtivos = await client.query(
    "SELECT id FROM pacientes WHERE status = 'Ativo' AND id = ANY($1)",
    [pacienteIds],
  );

  const numAltas = Math.min(Math.floor(pacientesAtivos.rows.length * 0.1), 20); // 10% dos ativos ou máximo 20
  console.log(`📊 Criando ${numAltas} eventos de alta...`);

  for (let i = 0; i < numAltas; i++) {
    const paciente = faker.helpers.arrayElement(pacientesAtivos.rows);
    const dataAlta = generateRandomDate(
      new Date(new Date().setMonth(new Date().getMonth() - 3)),
      new Date(),
    );

    await client.query(
      'INSERT INTO eventos (paciente_id, tipo_evento, data_evento, detalhes) VALUES ($1, $2, $3, $4)',
      [
        paciente.id,
        'Alta',
        dataAlta.toISOString(),
        JSON.stringify({
          motivo: faker.helpers.arrayElement([
            'Recuperação completa',
            'Tratamento concluído com sucesso',
            'Transferência para habitat natural',
            'Adoção',
          ]),
          observacoes: faker.lorem.sentence(),
        }),
      ],
    );
  }

  // Gerar eventos restantes (normais)
  const eventosRestantes = total - pacientesObito.rows.length - numAltas;
  console.log(`📊 Gerando ${eventosRestantes} eventos diversos...`);

  for (let i = 0; i < eventosRestantes; i++) {
    const pacienteId = faker.helpers.arrayElement(pacienteIds);
    const tipo_evento = faker.helpers.arrayElement([
      'Movimentação',
      'Necropsia',
      'Exame Preventivo',
      'Microchipagem',
      'Tratamento Externo',
    ]); // Excluir Óbito e Alta dos eventos aleatórios
    let detalhes = {};

    switch (tipo_evento) {
      case 'Movimentação':
        detalhes = {
          de: `Tanque ${faker.number.int({ min: 1, max: 10 })}`,
          para: `Tanque ${faker.number.int({ min: 11, max: 20 })}`,
          motivo: faker.lorem.sentence(),
        };
        break;
      case 'Necropsia':
        detalhes = {
          causa_morte: faker.lorem.words(3),
          achados: faker.lorem.paragraph(),
        };
        break;
      case 'Exame Preventivo':
        detalhes = {
          tipo_exame: 'Raspado de muco',
          resultado: faker.lorem.sentence(),
        };
        break;
      case 'Microchipagem':
        detalhes = {
          local_aplicacao: 'Dorsal',
          responsavel: faker.person.fullName(),
        };
        break;
      case 'Tratamento Externo':
        detalhes = {
          clinica: faker.company.name(),
          motivo: faker.lorem.words(4),
          resultado: faker.lorem.sentence(),
        };
        break;
      case 'Consulta':
        detalhes = {
          veterinario: faker.person.fullName(),
          diagnostico: faker.lorem.sentence(),
          prescricao: faker.lorem.words(5),
        };
        break;
      case 'Cirurgia':
        detalhes = {
          tipo_cirurgia: faker.lorem.words(3),
          cirurgiao: faker.person.fullName(),
          resultado: faker.helpers.arrayElement(['Sucesso', 'Complicações', 'Em recuperação']),
        };
        break;
      case 'Internação':
        detalhes = {
          motivo: faker.lorem.sentence(),
          data_entrada: faker.date.recent(),
          previsao_alta: faker.date.future(),
        };
        break;
      case 'Vacinação':
        detalhes = {
          vacina: faker.lorem.words(2),
          lote: faker.string.alphanumeric(8).toUpperCase(),
          proxima_dose: faker.date.future(),
        };
        break;
    }

    await client.query(
      'INSERT INTO eventos (paciente_id, tipo_evento, data_evento, detalhes) VALUES ($1, $2, $3, $4)',
      [
        pacienteId,
        tipo_evento,
        generateRandomDate(
          new Date(new Date().setFullYear(new Date().getFullYear() - 1)),
          new Date(),
        ).toISOString(),
        JSON.stringify(detalhes),
      ],
    );
  }
  console.log(
    `✅ ${total} eventos inseridos (incluindo óbitos e altas consistentes).`,
  );
}

async function populateTratamentos(total, pacienteIds, medicamentoIds) {
  console.log(`💉 Gerando ${total} tratamentos...`);
  if (pacienteIds.length === 0 || medicamentoIds.length === 0) {
    console.log(
      '⚠️ Nao ha pacientes ou medicamentos para gerar tratamentos. Pulando.',
    );
    return;
  }

  // Buscar apenas pacientes ativos para tratamentos
  const pacientesAtivos = await client.query(
    "SELECT id FROM pacientes WHERE status = 'Ativo' AND id = ANY($1)",
    [pacienteIds],
  );

  const pacientesAtivosIds = pacientesAtivos.rows.map(row => row.id);

  if (pacientesAtivosIds.length === 0) {
    console.log('⚠️ Nenhum paciente ativo encontrado para gerar tratamentos.');
    return;
  }

  console.log(
    `📊 Gerando tratamentos para ${pacientesAtivosIds.length} pacientes ativos...`,
  );

  for (let i = 0; i < total; i++) {
    const paciente_id = faker.helpers.arrayElement(pacientesAtivosIds);
    const medicamento_id = faker.helpers.arrayElement(medicamentoIds);

    // Gerar datas mais realistas
    const data_inicio = generateRandomDate(
      new Date(new Date().setDate(new Date().getDate() - 60)), // Até 60 dias atrás
      new Date(), // No máximo, hoje
    );

    // 70% dos tratamentos são ativos (sem data_fim ou data_fim futura)
    // 30% dos tratamentos já finalizaram
    let data_fim = null;
    if (faker.datatype.boolean({ probability: 0.3 })) {
      // Tratamento já finalizado
      data_fim = new Date(data_inicio);
      data_fim.setDate(
        data_fim.getDate() + faker.number.int({ min: 3, max: 14 }),
      );
    } else {
      // Tratamento ativo
      if (faker.datatype.boolean({ probability: 0.5 })) {
        // Gera data_fim futura baseada no data_inicio
        data_fim = new Date(data_inicio);
        data_fim.setDate(
          data_fim.getDate() + faker.number.int({ min: 1, max: 30 }),
        );
      }
      // Senão, tratamento indefinido -> data_fim = null
    }

    await client.query(
      'INSERT INTO tratamentos (paciente_id, medicamento_id, dose, volume, unidade, frequencia, data_inicio, data_fim, observacoes) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)',
      [
        paciente_id,
        medicamento_id,
        faker.number.int({ min: 1, max: 100 }),
        parseFloat(
          faker.number.float({ min: 0.1, max: 500.0, fractionDigits: 2 }),
        ),
        faker.helpers.arrayElement(unidadesTratamento),
        faker.helpers.arrayElement(frequenciasTratamento),
        data_inicio,
        data_fim,
        faker.lorem.sentence(),
      ],
    );
  }
  console.log(
    `✅ ${total} tratamentos inseridos (apenas para pacientes ativos).`,
  );
}

// --- Função Principal ---

async function main() {
  const argv = yargs(hideBin(process.argv)).options({
    populate: {
      type: 'boolean',
      default: false,
      description: 'Ativa a população de dados',
    },
    clean: {
      type: 'boolean',
      default: true,
      description: 'Apenas limpa as tabelas',
    },
    pacientes: {
      type: 'number',
      default: 310,
      description: 'Número de pacientes a criar',
    },
    medicamentos: {
      type: 'number',
      default: 320,
      description: 'Número de medicamentos a criar',
    },
    tratamentos: {
      type: 'number',
      default: 330,
      description: 'Número de tratamentos a criar',
    },
    eventos: {
      type: 'number',
      default: 500,
      description: 'Número total de eventos a criar',
    }, // 5 eventos por paciente * 300 pacientes
  }).argv;

  console.log('Argumentos recebidos:', argv); // Log para depuracao

  try {
    await client.connect();
    console.log('🔌 Conectado ao banco de dados com sucesso!');

    await clearTables();

    if (argv.populate) {
      console.log(
        '\n🚀 Iniciando população do banco de dados com dados de exemplo...',
      );
      const pacienteIds = await populatePacientes(argv.pacientes);
      const medicamentoIds = await populateMedicamentos(argv.medicamentos);

      if (pacienteIds.length > 0 && medicamentoIds.length > 0) {
        // Criar tratamentos primeiro (apenas para pacientes ativos)
        await populateTratamentos(
          argv.tratamentos,
          pacienteIds,
          medicamentoIds,
        );

        // Depois criar eventos (incluindo óbitos e altas consistentes)
        await populateEventos(argv.eventos, pacienteIds);

        // Relatório final
        console.log('\n📊 RELATÓRIO FINAL:');
        const stats = await client.query(`
          SELECT
            'Pacientes Ativos' as categoria,
            COUNT(*) as total
          FROM pacientes WHERE status = 'Ativo'
          UNION ALL
          SELECT
            'Pacientes com Óbito' as categoria,
            COUNT(*) as total
          FROM pacientes WHERE status = 'Óbito'
          UNION ALL
          SELECT
            'Tratamentos Ativos' as categoria,
            COUNT(*) as total
          FROM tratamentos WHERE data_fim IS NULL OR data_fim >= CURRENT_DATE
          UNION ALL
          SELECT
            'Eventos de Óbito' as categoria,
            COUNT(*) as total
          FROM eventos WHERE tipo_evento = 'Óbito'
          UNION ALL
          SELECT
            'Eventos de Alta' as categoria,
            COUNT(*) as total
          FROM eventos WHERE tipo_evento = 'Alta'
        `);

        stats.rows.forEach(row => {
          console.log(`   ${row.categoria}: ${row.total}`);
        });
      } else {
        console.log(
          '⚠️ Nenhum paciente ou medicamento foi criado, pulando tratamentos e eventos.',
        );
      }

      console.log('\n🎉 População do banco de dados concluída com sucesso!');
    } else {
      console.log(
        '\n🧼 O banco de dados foi limpo e está pronto para uso (sem população de dados).',
      );
    }
  } catch (err) {
    console.error('❌ Erro durante a execução do script:', err);
  } finally {
    await client.end();
    console.log('🔌 Conexão com o banco de dados fechada.');
  }
}

main();
