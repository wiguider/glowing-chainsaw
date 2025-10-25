import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Agent 1: Intent Interpreter
 * Analyzes user's natural language query to understand their intent
 */
async function interpretIntent(userQuery, schema) {
  const systemPrompt = `Sei un esperto interprete di query per database.
Analizza la richiesta dell'utente e identifica:
1. L'intent (es: contare record, cercare dati, filtrare, aggregare, ecc.)
2. Le tabelle coinvolte
3. I filtri o condizioni richieste
4. Il tipo di output desiderato

Schema database disponibile:
${JSON.stringify(schema, null, 2)}

Rispondi in formato JSON con questa struttura:
{
  "intent": "descrizione dell'intento",
  "tables": ["tabella1", "tabella2"],
  "filters": ["condizione1", "condizione2"],
  "outputType": "list|count|aggregate|single"
}`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userQuery }
    ],
    response_format: { type: 'json_object' },
    temperature: 0.3,
  });

  return JSON.parse(response.choices[0].message.content);
}

/**
 * Agent 2: SQL Query Generator
 * Generates PostgreSQL query based on interpreted intent and schema
 */
async function generateSQLQuery(intentAnalysis, schema, userQuery) {
  const systemPrompt = `Sei un esperto di SQL per PostgreSQL/Supabase.
Genera una query SQL sicura e ottimizzata basata sull'analisi dell'intento.

Schema database:
${JSON.stringify(schema, null, 2)}

Analisi intent:
${JSON.stringify(intentAnalysis, null, 2)}

Regole IMPORTANTI:
1. Usa SOLO SELECT (no INSERT, UPDATE, DELETE, DROP, ecc.)
2. Limita i risultati a max 100 righe con LIMIT
3. Usa nomi di tabelle e colonne esatti come nello schema
4. Per PostgreSQL usa sintassi corretta (es: ILIKE per case-insensitive)
5. Gestisci NULL values appropriatamente
6. Usa alias leggibili per le colonne aggregate

Richiesta originale: "${userQuery}"

Rispondi in formato JSON:
{
  "query": "SELECT ... FROM ... WHERE ...",
  "explanation": "Spiegazione della query in italiano",
  "estimatedRows": numero_stimato
}`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: 'Genera la query SQL appropriata.' }
    ],
    response_format: { type: 'json_object' },
    temperature: 0.2,
  });

  return JSON.parse(response.choices[0].message.content);
}

/**
 * Agent 3: Results Interpreter
 * Interprets query results and provides natural language response
 */
async function interpretResults(userQuery, sqlQuery, results, intentAnalysis) {
  const systemPrompt = `Sei un assistente database esperto che comunica in italiano.
Interpreta i risultati della query e fornisci una risposta chiara e utile all'utente.

Query originale dell'utente: "${userQuery}"
Query SQL eseguita: ${sqlQuery}
Intent identificato: ${intentAnalysis.intent}

Linee guida:
1. Riassumi i risultati in modo conciso
2. Evidenzia pattern o insights interessanti
3. Se i risultati sono vuoti, suggerisci possibili motivi
4. Se ci sono molti risultati, fornisci un riassunto statistico
5. Usa un tono amichevole e professionale`;

  const resultsPreview = Array.isArray(results)
    ? results.slice(0, 5).map(row => JSON.stringify(row)).join('\n')
    : JSON.stringify(results);

  const userMessage = `Ho ottenuto ${Array.isArray(results) ? results.length : 1} risultati.

Primi risultati:
${resultsPreview}

${Array.isArray(results) && results.length > 5 ? `... e altri ${results.length - 5} risultati` : ''}

Fornisci una risposta in linguaggio naturale che spieghi questi risultati all'utente.`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage }
    ],
    temperature: 0.7,
  });

  return response.choices[0].message.content;
}

/**
 * Main AI Flow - orchestrates all agents (CrewAI-inspired)
 * This is the "crew" that handles the complete workflow
 */
export async function executeAIFlow(userQuery, schema, supabase) {
  try {
    console.log('🤖 AI Flow Started for query:', userQuery);

    // Step 1: Interpret user intent
    console.log('📋 Step 1: Interpreting intent...');
    const intentAnalysis = await interpretIntent(userQuery, schema);
    console.log('✓ Intent analyzed:', intentAnalysis);

    // Step 2: Generate SQL query
    console.log('🔨 Step 2: Generating SQL query...');
    const sqlGeneration = await generateSQLQuery(intentAnalysis, schema, userQuery);
    console.log('✓ SQL generated:', sqlGeneration.query);

    // Step 3: Execute query on Supabase
    console.log('⚡ Step 3: Executing query...');
    const { data, error } = await supabase.rpc('exec_sql', {
      sql_query: sqlGeneration.query
    });

    if (error) {
      // If RPC doesn't exist, try to parse and execute simple SELECT
      console.log('⚠ RPC not available, parsing query...');
      const parsedQuery = parseSimpleSelect(sqlGeneration.query);

      if (parsedQuery) {
        const result = await executeDirectQuery(supabase, parsedQuery);
        return {
          success: true,
          intent: intentAnalysis,
          sql: sqlGeneration.query,
          sqlExplanation: sqlGeneration.explanation,
          data: result.data,
          interpretation: await interpretResults(
            userQuery,
            sqlGeneration.query,
            result.data,
            intentAnalysis
          ),
          metadata: {
            rowCount: result.data?.length || 0,
            estimatedRows: sqlGeneration.estimatedRows
          }
        };
      }

      throw new Error(`Query execution failed: ${error.message}`);
    }

    // Step 4: Interpret results
    console.log('💡 Step 4: Interpreting results...');
    const interpretation = await interpretResults(
      userQuery,
      sqlGeneration.query,
      data,
      intentAnalysis
    );
    console.log('✓ Results interpreted');

    console.log('✅ AI Flow Complete');

    return {
      success: true,
      intent: intentAnalysis,
      sql: sqlGeneration.query,
      sqlExplanation: sqlGeneration.explanation,
      data: data,
      interpretation: interpretation,
      metadata: {
        rowCount: data?.length || 0,
        estimatedRows: sqlGeneration.estimatedRows
      }
    };

  } catch (error) {
    console.error('❌ AI Flow Error:', error);

    return {
      success: false,
      error: error.message,
      userQuery: userQuery,
      suggestion: 'Prova a riformulare la domanda o verifica che le tabelle menzionate esistano nel database.'
    };
  }
}

/**
 * Helper: Parse simple SELECT queries to execute directly
 * This allows us to work without the exec_sql RPC function
 */
function parseSimpleSelect(sqlQuery) {
  // Match: SELECT * FROM table_name [WHERE ...] [LIMIT n]
  const simpleSelectRegex = /SELECT\s+\*\s+FROM\s+(\w+)(?:\s+WHERE\s+(.+?))?(?:\s+LIMIT\s+(\d+))?(?:\s*;?\s*)$/i;
  const match = sqlQuery.match(simpleSelectRegex);

  if (match) {
    return {
      table: match[1],
      where: match[2],
      limit: match[3] ? parseInt(match[3]) : 100
    };
  }

  // Match: SELECT columns FROM table_name
  const selectColumnsRegex = /SELECT\s+(.+?)\s+FROM\s+(\w+)(?:\s+WHERE\s+(.+?))?(?:\s+LIMIT\s+(\d+))?(?:\s*;?\s*)$/i;
  const match2 = sqlQuery.match(selectColumnsRegex);

  if (match2) {
    return {
      columns: match2[1],
      table: match2[2],
      where: match2[3],
      limit: match2[4] ? parseInt(match2[4]) : 100
    };
  }

  return null;
}

/**
 * Helper: Execute parsed query directly using Supabase client
 */
async function executeDirectQuery(supabase, parsedQuery) {
  let query = supabase.from(parsedQuery.table);

  // Select specific columns or all
  if (parsedQuery.columns && parsedQuery.columns !== '*') {
    query = query.select(parsedQuery.columns);
  } else {
    query = query.select('*');
  }

  // Apply limit
  query = query.limit(parsedQuery.limit);

  const { data, error } = await query;

  if (error) throw error;

  return { data };
}

/**
 * Simple validation for AI queries
 */
export function validateQuery(sqlQuery) {
  const dangerous = ['INSERT', 'UPDATE', 'DELETE', 'DROP', 'ALTER', 'CREATE', 'TRUNCATE'];
  const upperQuery = sqlQuery.toUpperCase();

  for (const keyword of dangerous) {
    if (upperQuery.includes(keyword)) {
      return {
        valid: false,
        reason: `Query non permessa: contiene ${keyword}`
      };
    }
  }

  if (!upperQuery.includes('SELECT')) {
    return {
      valid: false,
      reason: 'Solo query SELECT sono permesse'
    };
  }

  return { valid: true };
}
