const { Pool } = require('pg');
require('dotenv').config();

// Database connection
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

// Data arrays for generating random patients
const fishNames = [
  'Nemo',
  'Dory',
  'Marlin',
  'Bruce',
  'Gill',
  'Peach',
  'Bubbles',
  'Deb',
  'Jacques',
  'Gurgle',
  'Bloat',
  'Crush',
  'Squirt',
  'Nigel',
  'Gerald',
  'Fluke',
  'Rudder',
  'Bailey',
  'Destiny',
  'Hank',
  'Charlie',
  'Jenny',
  'Becky',
  'Stan',
  'Otter',
  'Kelp',
  'Sheldon',
  'Pearl',
  'Bob',
  'Patrick',
  'Sandy',
  'Squidward',
  'Mr. Krabs',
  'Plankton',
  'Gary',
  'Larry',
  'Scooter',
  'Fred',
  'Nat',
  'Tom',
  'Harold',
  'Bill',
  'Nancy',
  'Evelyn',
  'Peterson',
  'Incidental',
  'Tyler',
  'Steven',
  'Blue',
  'Red',
  'Yellow',
  'Green',
  'Orange',
  'Purple',
  'Pink',
  'Silver',
  'Gold',
  'Crystal',
  'Luna',
  'Sol',
  'Estrela',
  'Coral',
  'Alga',
  'Onda',
  'Maré',
  'Brisa',
  'Tempestade',
  'Calma',
  'Azul',
  'Verde',
  'Amarelo',
  'Roxo',
  'Rosa',
  'Branco',
  'Preto',
  'Cinza',
  'Marrom',
  'Laranja',
  'Aqua',
  'Marina',
  'Oceano',
  'Rio',
  'Lago',
  'Fonte',
  'Cascata',
  'Riacho',
  'Lagoa',
  'Baía',
  'Pérola',
  'Diamante',
  'Rubi',
  'Esmeralda',
  'Safira',
  'Topázio',
  'Ametista',
  'Quartzo',
  'Jade',
  'Opala',
  'Atlas',
  'Zeus',
  'Poseidon',
  'Netuno',
  'Tritão',
  'Sereia',
  'Ondina',
  'Náiade',
  'Tétis',
  'Anfitrite',
  'Coral',
  'Recife',
  'Atol',
  'Abismo',
  'Fossa',
  'Plataforma',
  'Talude',
  'Planície',
  'Dorsal',
  'Trincheira',
  'Krill',
  'Plâncton',
  'Alga',
  'Kelp',
  'Sargaço',
  'Fitoplâncton',
  'Zooplâncton',
  'Bentônico',
  'Pelágico',
  'Nerítico',
  'Tropical',
  'Temperado',
  'Polar',
  'Equatorial',
  'Boreal',
  'Austral',
  'Ártico',
  'Antártico',
  'Mediterrâneo',
  'Caribe',
  'Pacífico',
  'Atlântico',
  'Índico',
  'Ártico',
  'Antártico',
  'Bering',
  'Coral',
  'Vermelho',
  'Negro',
  'Báltico',
  'Amazônico',
  'Pantaneiro',
  'Costeiro',
  'Estuarino',
  'Lagunar',
  'Fluvial',
  'Lacustre',
  'Paludoso',
  'Mangue',
  'Restinga',
];

const scientificNames = [
  'Amphiprion ocellatus',
  'Paracanthurus hepatus',
  'Amphiprion percula',
  'Carcharodon carcharias',
  'Zanclus cornutus',
  'Hepatus tangs',
  'Zebrasoma flavescens',
  'Pomacanthus imperator',
  'Chelmon rostratus',
  'Forcipiger flavissimus',
  'Chaetodon auriga',
  'Heniochus acuminatus',
  'Centropyge bicolor',
  'Labroides dimidiatus',
  'Thalassoma lunare',
  'Pseudanthias squamipinnis',
  'Chromis viridis',
  'Dascyllus trimaculatus',
  'Pomacentrus coelestis',
  'Chrysiptera cyanea',
  'Acanthurus leucosternon',
  'Naso lituratus',
  'Zebrasoma xanthurum',
  'Paracanthurus hepatus',
  'Acanthurus japonicus',
  'Platax teira',
  'Heniochus diphreutes',
  'Chaetodon lunula',
  'Forcipiger longirostris',
  'Chelmon marginalis',
  'Pomacanthus semicirculatus',
  'Centropyge loricula',
  'Genicanthus lamarck',
  'Pygoplites diacanthus',
  'Holacanthus ciliaris',
  'Bodianus rufus',
  'Coris julis',
  'Halichoeres chrysus',
  'Thalassoma bifasciatum',
  'Pseudocheilinus hexataenia',
  'Gramma loreto',
  'Pseudanthias tuka',
  'Anthias anthias',
  'Serraniculus pumilio',
  'Liopropoma rubre',
  'Gobiodon okinawae',
  'Valenciennea puellaris',
  'Amblyeleotris steinitzi',
  'Cryptocentrus cinctus',
  'Stonogobiops dracula',
  'Synchiropus splendidus',
  'Pterosynchiropus picturatus',
  'Callionymus lyra',
  'Synchiropus ocellatus',
  'Neosynchiropus moyeri',
  'Hippocampus kuda',
  'Hippocampus reidi',
  'Hippocampus erectus',
  'Hippocampus barbouri',
  'Hippocampus comes',
  'Diodon holocanthus',
  'Arothron nigropunctatus',
  'Canthigaster valentini',
  'Tetraodon biocellatus',
  'Sphoeroides spengleri',
  'Ostracion cubicus',
  'Lactoria cornuta',
  'Ostracion meleagris',
  'Tetrosomus gibbosus',
  'Rhinesomus triqueter',
  'Epinephelus morio',
  'Mycteroperca microlepis',
  'Cephalopholis miniata',
  'Variola louti',
  'Plectropomus leopardus',
  'Lutjanus sebae',
  'Lutjanus kasmira',
  'Caesio caerulaurea',
  'Pterocaesio tile',
  'Caesio teres',
  'Mulloidichthys flavolineatus',
  'Parupeneus cyclostomus',
  'Mulloidichthys vanicolensis',
  'Parupeneus multifasciatus',
  'Upeneus tragula',
  'Cheilinus undulatus',
  'Epibulus insidiator',
  'Bodianus diana',
  'Coris gaimard',
  'Halichoeres marginatus',
  'Siganus vulpinus',
  'Siganus magnificus',
  'Lo uspi',
  'Siganus doliatus',
  'Siganus corallinus',
  'Balistoides conspicillum',
  'Rhinecanthus aculeatus',
  'Balistapus undulatus',
  'Odonus niger',
  'Melichthys vidua',
];

const sexOptions = ['Masculino', 'Feminino', 'Indefinido'];

const originOptions = [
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

const statusOptions = ['Ativo', 'Óbito'];

// Helper functions
function getRandomElement(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function generateChipId() {
  // Generate unique chip ID in format: YYYY-NNNN-AAAA
  const year = new Date().getFullYear();
  const number = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, '0');
  const letters = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${year}-${number}-${letters}`;
}

function generateRandomDate() {
  // Generate random birth date between 5 years ago and 6 months ago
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

  // Ensure we have the correct date range (older date to newer date)
  const startDate = Math.min(fiveYearsAgo.getTime(), sixMonthsAgo.getTime());
  const endDate = Math.max(fiveYearsAgo.getTime(), sixMonthsAgo.getTime());

  const randomTime = startDate + Math.random() * (endDate - startDate);
  return new Date(randomTime).toISOString().split('T')[0]; // Format as YYYY-MM-DD
}

function generatePatient() {
  return {
    nome: getRandomElement(fishNames),
    nome_cientifico: getRandomElement(scientificNames),
    chip_id: generateChipId(),
    data_nascimento: generateRandomDate(),
    sexo: getRandomElement(sexOptions),
    origem: getRandomElement(originOptions),
    status: getRandomElement(statusOptions),
  };
}

async function replaceOldData() {
  const client = await pool.connect();

  try {
    console.log('🔄 Iniciando substituição dos dados antigos...');

    // Check current patient count
    const currentCount = await client.query('SELECT COUNT(*) FROM pacientes');
    console.log(`📊 Pacientes atuais no banco: ${currentCount.rows[0].count}`);

    // Check how many have names with numbers (old data)
    const oldDataCount = await client.query(
      "SELECT COUNT(*) FROM pacientes WHERE nome ~ '[0-9]'",
    );
    console.log(
      `🗑️  Pacientes com dados antigos (nomes com números): ${oldDataCount.rows[0].count}`,
    );

    // Start transaction
    await client.query('BEGIN');

    try {
      // Delete all existing patients (this will cascade to related tables)
      console.log('🗑️  Removendo todos os dados existentes...');
      await client.query('DELETE FROM pacientes');
      console.log('✅ Dados antigos removidos com sucesso');

      // Generate new patients
      const patients = [];
      const usedChipIds = new Set();

      console.log('🎲 Gerando 300 novos pacientes seguindo todas as regras...');

      // Generate 300 unique patients
      while (patients.length < 300) {
        const patient = generatePatient();

        // Ensure chip_id is unique
        if (!usedChipIds.has(patient.chip_id)) {
          usedChipIds.add(patient.chip_id);
          patients.push(patient);
        }
      }

      console.log('💾 Inserindo novos pacientes no banco de dados...');

      // Insert patients one by one for reliability
      for (let i = 0; i < patients.length; i++) {
        const patient = patients[i];

        await client.query(
          'INSERT INTO pacientes (nome, nome_cientifico, chip_id, data_nascimento, sexo, origem, status) VALUES ($1, $2, $3, $4, $5, $6, $7)',
          [
            patient.nome,
            patient.nome_cientifico,
            patient.chip_id,
            patient.data_nascimento,
            patient.sexo,
            patient.origem,
            patient.status,
          ],
        );

        if ((i + 1) % 50 === 0 || i === patients.length - 1) {
          console.log(`✅ Inseridos ${i + 1} pacientes de ${patients.length}`);
        }
      }

      // Commit transaction
      await client.query('COMMIT');
      console.log('✅ Transação confirmada com sucesso');
    } catch (error) {
      // Rollback transaction on error
      await client.query('ROLLBACK');
      console.error('❌ Erro durante a transação, fazendo rollback...');
      throw error;
    }

    // Get final statistics
    const finalStats = await client.query(`
      SELECT
        COUNT(*) as total,
        COUNT(CASE WHEN status = 'Ativo' THEN 1 END) as ativos,
        COUNT(CASE WHEN status = 'Óbito' THEN 1 END) as obitos,
        COUNT(CASE WHEN sexo = 'Masculino' THEN 1 END) as masculinos,
        COUNT(CASE WHEN sexo = 'Feminino' THEN 1 END) as femininos,
        COUNT(CASE WHEN sexo = 'Indefinido' THEN 1 END) as indefinidos
      FROM pacientes
    `);

    const originStats = await client.query(`
      SELECT origem, COUNT(*) as count
      FROM pacientes
      GROUP BY origem
      ORDER BY count DESC
    `);

    // Verify no names have numbers
    const namesWithNumbers = await client.query(
      "SELECT COUNT(*) FROM pacientes WHERE nome ~ '[0-9]'",
    );

    // Verify no duplicate chip_ids
    const duplicateChips = await client.query(`
      SELECT chip_id, COUNT(*) as count
      FROM pacientes
      WHERE chip_id IS NOT NULL
      GROUP BY chip_id
      HAVING COUNT(*) > 1
    `);

    console.log('\n📊 Estatísticas finais dos novos pacientes:');
    console.log(`Total de pacientes: ${finalStats.rows[0].total}`);
    console.log(`Pacientes ativos: ${finalStats.rows[0].ativos}`);
    console.log(`Pacientes óbito: ${finalStats.rows[0].obitos}`);
    console.log(`Masculinos: ${finalStats.rows[0].masculinos}`);
    console.log(`Femininos: ${finalStats.rows[0].femininos}`);
    console.log(`Indefinidos: ${finalStats.rows[0].indefinidos}`);

    console.log('\n🌍 Distribuição por origem:');
    originStats.rows.forEach(row => {
      console.log(`  ${row.origem}: ${row.count}`);
    });

    console.log('\n✅ Verificações de qualidade:');
    console.log(
      `Nomes com números: ${namesWithNumbers.rows[0].count} (deve ser 0)`,
    );
    console.log(
      `Chip IDs duplicados: ${duplicateChips.rows.length} (deve ser 0)`,
    );

    if (
      namesWithNumbers.rows[0].count === '0' &&
      duplicateChips.rows.length === 0
    ) {
      console.log('🎉 Todos os dados seguem as regras especificadas!');
    } else {
      console.log(
        '⚠️  Alguns dados podem não seguir as regras. Verifique manualmente.',
      );
    }

    console.log('\n🎉 Substituição dos dados concluída com sucesso!');
  } catch (error) {
    console.error('❌ Erro ao substituir dados:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Run the replacement script
if (require.main === module) {
  replaceOldData()
    .then(() => {
      console.log('✨ Script de substituição executado com sucesso!');
      process.exit(0);
    })
    .catch(error => {
      console.error('💥 Erro na execução do script:', error);
      process.exit(1);
    });
}

module.exports = { replaceOldData };
