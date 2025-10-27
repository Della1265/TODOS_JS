// Correção para a rota de eventos recentes
// Este código deve substituir a rota existente em index.js

app.get('/api/eventos/recentes', authenticateToken, async (req, res) => {
  try {
    console.log(
      chalk.blue('🩺 Requisição para /api/eventos/recentes recebida'),
    );
    console.log(
      chalk.blue('   Query params:'),
      chalk.cyan(JSON.stringify(req.query)),
    );

    const page = parseInt(req.query.page) || 1;
    const isExport = req.query.limit === '0';
    const limit = isExport ? null : parseInt(req.query.limit) || 10;
    const offset = limit ? (page - 1) * limit : 0;
    const orderBy = req.query.orderBy || 'data_evento';
    const orderDirection = req.query.orderDirection === 'desc' ? 'DESC' : 'ASC';
    const searchTerm = req.query.search || '';
    const tipoEvento = req.query.tipo_evento || '';

    console.log(
      chalk.blue('   Parsed params:'),
      chalk.cyan(
        JSON.stringify({
          page,
          limit,
          offset,
          orderBy,
          orderDirection,
          searchTerm,
          tipoEvento,
        }),
      ),
    );

    const allowedOrderBy = [
      'data_evento',
      'paciente_nome',
      'tipo_evento',
      'observacoes',
    ];
    if (!allowedOrderBy.includes(orderBy)) {
      console.warn(chalk.yellow('⚠️ Coluna de ordenação inválida:'), orderBy);
      return res.status(400).json({ error: 'Coluna de ordenação inválida.' });
    }

    // Build WHERE clauses for filters
    const whereClauses = [];
    const queryParams = [];
    let parameterIndex = 1;

    if (searchTerm) {
      console.log(
        chalk.blue('   Adding search filter for:'),
        chalk.cyan(searchTerm),
      );
      whereClauses.push(
        `(p.nome ILIKE $${parameterIndex} OR e.tipo_evento ILIKE $${parameterIndex} OR e.observacoes ILIKE $${parameterIndex} OR e.detalhes::text ILIKE $${parameterIndex})`,
      );
      queryParams.push(`%${searchTerm}%`);
      parameterIndex++;
    }

    if (tipoEvento) {
      console.log(
        chalk.blue('   Adding tipo_evento filter for:'),
        chalk.cyan(tipoEvento),
      );
      whereClauses.push(`e.tipo_evento = $${parameterIndex}`);
      queryParams.push(tipoEvento);
      parameterIndex++;
    }

    // Use LEFT JOIN to handle potential orphaned records gracefully
    // and filter out events without valid patients
    const baseWhereClause = 'p.id IS NOT NULL';
    const additionalWhere =
      whereClauses.length > 0 ? whereClauses.join(' AND ') : '';
    const fullWhereClause = additionalWhere
      ? `${baseWhereClause} AND ${additionalWhere}`
      : baseWhereClause;

    console.log(chalk.blue('   WHERE clause:'), chalk.cyan(fullWhereClause));
    console.log(
      chalk.blue('   Query params:'),
      chalk.cyan(JSON.stringify(queryParams)),
    );

    const countQuery = `
      SELECT COUNT(*)
      FROM eventos e
      LEFT JOIN pacientes p ON e.paciente_id = p.id
      WHERE ${fullWhereClause}
    `;
    console.log(
      chalk.blue('🔍 Executando countQuery para eventos:'),
      chalk.cyan(countQuery),
    );
    const countResult = await pool.query(countQuery, queryParams);
    const total = parseInt(countResult.rows[0].count);
    console.log(chalk.blue('   Total de eventos recentes:'), chalk.cyan(total));

    let dataQuery;
    const finalParams = [...queryParams];

    const baseQuery = `
      SELECT e.*, p.nome as paciente_nome
      FROM eventos e
      LEFT JOIN pacientes p ON e.paciente_id = p.id
      WHERE ${fullWhereClause}
    `;

    if (limit !== null) {
      dataQuery = `${baseQuery}
               ORDER BY ${orderBy} ${orderDirection}
               LIMIT $${parameterIndex} OFFSET $${parameterIndex + 1}`;
      finalParams.push(limit, offset);
    } else {
      dataQuery = `${baseQuery}
               ORDER BY ${orderBy} ${orderDirection}`;
    }

    console.log(
      chalk.blue('🔍 Executando dataQuery para eventos:'),
      chalk.cyan(dataQuery),
    );
    console.log(
      chalk.blue('   Parâmetros:'),
      chalk.cyan(JSON.stringify(finalParams)),
    );

    const result = await pool.query(dataQuery, finalParams);
    console.log(
      chalk.blue('   Registros retornados para eventos:'),
      chalk.cyan(result.rows.length),
    );

    // Clean up any orphaned events found during this query
    if (result.rows.length !== total) {
      console.log(
        chalk.yellow('⚠️ Detectados eventos órfãos, iniciando limpeza...'),
      );
      setImmediate(async () => {
        try {
          const cleanupResult = await pool.query(`
            DELETE FROM eventos
            WHERE paciente_id NOT IN (SELECT id FROM pacientes)
          `);
          if (cleanupResult.rowCount > 0) {
            console.log(
              chalk.green(
                `✅ ${cleanupResult.rowCount} eventos órfãos removidos`,
              ),
            );
          }
        } catch (cleanupError) {
          console.error(
            chalk.red('❌ Erro ao limpar eventos órfãos:'),
            cleanupError,
          );
        }
      });
    }

    const responseData = {
      data: result.rows,
      total,
      page,
      limit,
      totalPages: limit ? Math.ceil(total / limit) : 1,
    };

    console.log(
      chalk.green('✅ Eventos recentes retornados com sucesso:'),
      chalk.cyan(`${result.rows.length} registros`),
    );

    res.json(responseData);
  } catch (error) {
    console.error(chalk.red('❌ Erro ao buscar eventos recentes:'), error);
    res.status(500).json({
      error: 'Erro ao buscar eventos recentes.',
      details:
        process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});
