#!/usr/bin/env node

/**
 * Script para aplicar patch na rota de eventos recentes
 * Execute com: node patch_eventos_recentes.js
 */

const fs = require('fs');
const path = require('path');
const chalk = require('chalk');

const indexPath = path.join(__dirname, '..', 'index.js');

console.log(chalk.blue('🔧 Aplicando patch na rota de eventos recentes...'));

// Ler o arquivo atual
let content = fs.readFileSync(indexPath, 'utf8');

// Encontrar e substituir a parte problemática das queries
const oldJoinPattern = /JOIN pacientes p ON e\.paciente_id = p\.id/g;
const newJoinPattern = 'LEFT JOIN pacientes p ON e.paciente_id = p.id';

const oldWherePattern = /WHERE \$\{whereClause\}/g;
const newWherePattern =
  'WHERE p.id IS NOT NULL ${whereClause ? `AND ${whereClause.replace("WHERE ", "")}` : ""}';

const oldParameterPattern = /\$\{parameterIndex\}/g;

// Aplicar as correções
let patchedContent = content;

// Corrigir os JOINs
patchedContent = patchedContent.replace(oldJoinPattern, newJoinPattern);

// Corrigir os placeholders de parâmetros
let parameterCount = 1;
patchedContent = patchedContent.replace(/ILIKE \${parameterIndex}/g, () => {
  return `ILIKE $${parameterCount++}`;
});

// Reset parameter count for the second occurrence
parameterCount = 1;
patchedContent = patchedContent.replace(/= \${parameterIndex}/g, () => {
  const current = parameterCount;
  if (patchedContent.includes('ILIKE')) parameterCount++;
  return `= $${current + (patchedContent.includes('ILIKE') ? 1 : 0)}`;
});

// Corrigir LIMIT e OFFSET
patchedContent = patchedContent.replace(
  /LIMIT \${parameterIndex} OFFSET \${parameterIndex \+ 1}/g,
  (match, offset) => {
    // Contar quantos parâmetros já foram usados
    const searchMatches = (patchedContent.match(/ILIKE \$\d+/g) || []).length;
    const tipoEventoMatches = (
      patchedContent.match(/tipo_evento = \$\d+/g) || []
    ).length;
    const nextParam = searchMatches + tipoEventoMatches + 1;
    return `LIMIT $${nextParam} OFFSET $${nextParam + 1}`;
  },
);

// Adicionar verificação de eventos órfãos
const orphanCheckCode = `
    // Clean up any orphaned events found during this query
    if (result.rows.some(row => !row.paciente_nome)) {
      console.log(chalk.yellow('⚠️ Detectados eventos órfãos, iniciando limpeza...'));
      setImmediate(async () => {
        try {
          const cleanupResult = await pool.query(\`
            DELETE FROM eventos
            WHERE paciente_id NOT IN (SELECT id FROM pacientes)
          \`);
          if (cleanupResult.rowCount > 0) {
            console.log(chalk.green(\`✅ \${cleanupResult.rowCount} eventos órfãos removidos\`));
          }
        } catch (cleanupError) {
          console.error(chalk.red('❌ Erro ao limpar eventos órfãos:'), cleanupError);
        }
      });
    }
`;

// Inserir o código de limpeza antes da resposta
patchedContent = patchedContent.replace(
  /(\s+)(res\.json\(\{[\s\S]*?\}\);)/,
  `$1${orphanCheckCode}$1$2`,
);

// Corrigir a cláusula WHERE para incluir a verificação de p.id IS NOT NULL
patchedContent = patchedContent.replace(
  /const whereClause =[\s\S]*?whereClauses\.join\(' AND '\) : '';/,
  `const baseWhereClause = 'p.id IS NOT NULL';
    const additionalWhere = whereClauses.length > 0 ? whereClauses.join(' AND ') : '';
    const fullWhereClause = additionalWhere ? \`\${baseWhereClause} AND \${additionalWhere}\` : baseWhereClause;`,
);

// Atualizar as queries para usar fullWhereClause
patchedContent = patchedContent.replace(
  /FROM eventos e LEFT JOIN pacientes p ON e\.paciente_id = p\.id \$\{whereClause\}/g,
  'FROM eventos e LEFT JOIN pacientes p ON e.paciente_id = p.id WHERE ${fullWhereClause}',
);

// Escrever o arquivo corrigido
fs.writeFileSync(indexPath, patchedContent);

console.log(chalk.green('✅ Patch aplicado com sucesso!'));
console.log(
  chalk.blue(
    '💡 A rota de eventos recentes agora usa LEFT JOIN e limpa eventos órfãos automaticamente.',
  ),
);
