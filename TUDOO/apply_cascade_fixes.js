#!/usr/bin/env node

/**
 * Script para aplicar correções de CASCADE e limpeza de dados órfãos
 * Execute com: node apply_cascade_fixes.js
 */

const { Pool } = require('pg');
const chalk = require('chalk');
require('dotenv').config();

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

async function checkCurrentConstraints() {
  console.log(chalk.blue('🔍 Verificando constraints atuais...'));

  const query = `
    SELECT
        tc.table_name,
        kcu.column_name,
        ccu.table_name AS foreign_table_name,
        ccu.column_name AS foreign_column_name,
        rc.delete_rule
    FROM
        information_schema.table_constraints AS tc
        JOIN information_schema.key_column_usage AS kcu
          ON tc.constraint_name = kcu.constraint_name
          AND tc.table_schema = kcu.table_schema
        JOIN information_schema.constraint_column_usage AS ccu
          ON ccu.constraint_name = tc.constraint_name
          AND ccu.table_schema = tc.table_schema
        JOIN information_schema.referential_constraints AS rc
          ON tc.constraint_name = rc.constraint_name
    WHERE tc.constraint_type = 'FOREIGN KEY'
      AND ccu.table_name = 'pacientes'
      AND tc.table_schema = 'public'
    ORDER BY tc.table_name;
  `;

  const result = await pool.query(query);

  console.log(chalk.yellow('📋 Constraints atuais:'));
  result.rows.forEach(row => {
    const status =
      row.delete_rule === 'CASCADE'
        ? chalk.green('✅ CASCADE')
        : chalk.red(`❌ ${row.delete_rule}`);
    console.log(
      `   ${row.table_name}.${row.column_name} -> ${row.foreign_table_name}.${row.foreign_column_name} [${status}]`,
    );
  });

  return result.rows;
}

async function fixConstraints() {
  console.log(chalk.blue('🔧 Corrigindo constraints...'));

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Tratamentos
    console.log(chalk.yellow('   Corrigindo constraint de tratamentos...'));
    await client.query(`
      DO $$
      BEGIN
          IF EXISTS (
              SELECT 1 FROM information_schema.table_constraints
              WHERE constraint_name = 'tratamentos_paciente_id_fkey'
              AND table_name = 'tratamentos'
          ) THEN
              ALTER TABLE tratamentos DROP CONSTRAINT tratamentos_paciente_id_fkey;
          END IF;

          ALTER TABLE tratamentos
          ADD CONSTRAINT tratamentos_paciente_id_fkey
          FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE;

          RAISE NOTICE 'Constraint tratamentos_paciente_id_fkey atualizada com CASCADE';
      END $$;
    `);

    // Eventos
    console.log(chalk.yellow('   Corrigindo constraint de eventos...'));
    await client.query(`
      DO $$
      BEGIN
          IF EXISTS (
              SELECT 1 FROM information_schema.table_constraints
              WHERE constraint_name = 'eventos_paciente_id_fkey'
              AND table_name = 'eventos'
          ) THEN
              ALTER TABLE eventos DROP CONSTRAINT eventos_paciente_id_fkey;
          END IF;

          ALTER TABLE eventos
          ADD CONSTRAINT eventos_paciente_id_fkey
          FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE;

          RAISE NOTICE 'Constraint eventos_paciente_id_fkey atualizada com CASCADE';
      END $$;
    `);

    // Logs diários
    console.log(chalk.yellow('   Corrigindo constraint de logs_diarios...'));
    await client.query(`
      DO $$
      BEGIN
          IF EXISTS (
              SELECT 1 FROM information_schema.table_constraints
              WHERE constraint_name = 'logs_diarios_paciente_id_fkey'
              AND table_name = 'logs_diarios'
          ) THEN
              ALTER TABLE logs_diarios DROP CONSTRAINT logs_diarios_paciente_id_fkey;
          END IF;

          ALTER TABLE logs_diarios
          ADD CONSTRAINT logs_diarios_paciente_id_fkey
          FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE;

          RAISE NOTICE 'Constraint logs_diarios_paciente_id_fkey atualizada com CASCADE';
      END $$;
    `);

    await client.query('COMMIT');
    console.log(chalk.green('✅ Constraints corrigidas com sucesso!'));
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(chalk.red('❌ Erro ao corrigir constraints:'), error);
    throw error;
  } finally {
    client.release();
  }
}

async function cleanOrphanedRecords() {
  console.log(chalk.blue('🧹 Limpando registros órfãos...'));

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Limpar tratamentos órfãos
    console.log(chalk.yellow('   Limpando tratamentos órfãos...'));
    const tratamentosResult = await client.query(`
      DELETE FROM tratamentos
      WHERE paciente_id NOT IN (SELECT id FROM pacientes)
    `);
    console.log(
      chalk.green(
        `   ✅ ${tratamentosResult.rowCount} tratamentos órfãos removidos`,
      ),
    );

    // Limpar eventos órfãos
    console.log(chalk.yellow('   Limpando eventos órfãos...'));
    const eventosResult = await client.query(`
      DELETE FROM eventos
      WHERE paciente_id NOT IN (SELECT id FROM pacientes)
    `);
    console.log(
      chalk.green(`   ✅ ${eventosResult.rowCount} eventos órfãos removidos`),
    );

    // Limpar logs diários órfãos
    console.log(chalk.yellow('   Limpando logs diários órfãos...'));
    const logsResult = await client.query(`
      DELETE FROM logs_diarios
      WHERE paciente_id NOT IN (SELECT id FROM pacientes)
    `);
    console.log(
      chalk.green(`   ✅ ${logsResult.rowCount} logs diários órfãos removidos`),
    );

    await client.query('COMMIT');
    console.log(chalk.green('✅ Limpeza de registros órfãos concluída!'));
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(chalk.red('❌ Erro ao limpar registros órfãos:'), error);
    throw error;
  } finally {
    client.release();
  }
}

async function main() {
  try {
    console.log(
      chalk.blue('🚀 Iniciando correções de integridade referencial...'),
    );

    // Verificar estado atual
    await checkCurrentConstraints();

    // Corrigir constraints
    await fixConstraints();

    // Limpar registros órfãos
    await cleanOrphanedRecords();

    // Verificar estado final
    console.log(chalk.blue('🔍 Verificando estado final...'));
    await checkCurrentConstraints();

    console.log(
      chalk.green('🎉 Todas as correções foram aplicadas com sucesso!'),
    );
    console.log(
      chalk.blue(
        '💡 Agora quando um paciente for deletado, todos os dados relacionados serão removidos automaticamente.',
      ),
    );
  } catch (error) {
    console.error(chalk.red('❌ Erro durante a execução:'), error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  checkCurrentConstraints,
  fixConstraints,
  cleanOrphanedRecords,
};
