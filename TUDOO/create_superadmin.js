const { Client } = require('pg');
const bcrypt = require('bcrypt');
const yargs = require('yargs/yargs');
const { hideBin } = require('yargs/helpers');
require('dotenv').config();

async function createSuperadmin(email, password, contraSenha) {
  const client = new Client({
    connectionString: `postgresql://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`,
  });

  try {
    await client.connect();
    console.log('🔌 Conectado ao banco de dados para criar superadmin.');

    const passwordHash = await bcrypt.hash(password, 10);
    const contraSenhaHash = await bcrypt.hash(contraSenha, 10);

    // Verifica se o superadmin ja existe
    const checkUser = await client.query(
      `SELECT id FROM usuarios WHERE email = $1 AND role = 'superadmin'`,
      [email],
    );

    if (checkUser.rows.length > 0) {
      // Atualiza o usuario existente
      await client.query(
        `UPDATE usuarios SET password_hash = $1, contra_senha_hash = $2, is_active = TRUE WHERE id = $3`,
        [passwordHash, contraSenhaHash, checkUser.rows[0].id],
      );
      console.log(`✅ Superadmin ${email} atualizado com sucesso.`);
    } else {
      // Insere um novo usuario superadmin
      await client.query(
        `INSERT INTO usuarios (email, password_hash, role, is_active, contra_senha_hash) VALUES ($1, $2, 'superadmin', TRUE, $3)`,
        [email, passwordHash, contraSenhaHash],
      );
      console.log(`✅ Superadmin ${email} criado com sucesso.`);
    }
  } catch (err) {
    console.error('❌ Erro ao criar/atualizar superadmin:', err);
    throw err;
  } finally {
    await client.end();
    console.log('🔌 Conexão com o banco de dados fechada.');
  }
}

async function main() {
  const argv = yargs(hideBin(process.argv)).options({
    email: {
      type: 'string',
      demandOption: true,
      description: 'Email do superadmin',
    },
    password: {
      type: 'string',
      demandOption: true,
      description: 'Senha do superadmin',
    },
    contra: {
      type: 'string',
      demandOption: true,
      description: 'Contra-senha do superadmin',
    },
  }).argv;

  try {
    await createSuperadmin(argv.email, argv.password, argv.contra);
  } catch (error) {
    console.error('Falha na execucao do create_superadmin.js', error.message);
    process.exit(1);
  }
}

main();
