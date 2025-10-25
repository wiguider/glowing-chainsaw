import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { CopilotRuntime, OpenAIAdapter } from '@copilotkit/runtime';
import { executeAIFlow, validateQuery } from './aiAgents.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Supabase client
const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_ANON_KEY
);

// Initialize OpenAI Adapter for CopilotKit
const openaiAdapter = new OpenAIAdapter({
  apiKey: process.env.OPENAI_API_KEY
});

// Initialize CopilotKit Runtime
const copilotRuntime = new CopilotRuntime();

// Get database schema
async function getDatabaseSchema() {
  try {
    const { data: tables, error } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public');

    if (error) throw error;

    const schema = {};
    for (const table of tables || []) {
      const { data: columns } = await supabase
        .from('information_schema.columns')
        .select('column_name, data_type')
        .eq('table_name', table.table_name);

      schema[table.table_name] = columns;
    }

    return schema;
  } catch (error) {
    console.error('Error fetching schema:', error);
    return {};
  }
}

// AI-powered natural language query endpoint
app.post('/api/ai-query', async (req, res) => {
  try {
    const { query } = req.body;

    if (!query || typeof query !== 'string') {
      return res.status(400).json({ error: 'Query is required' });
    }

    // Get database schema
    const schema = await getDatabaseSchema();

    // Execute AI flow (CrewAI-inspired multi-agent system)
    const result = await executeAIFlow(query, schema, supabase);

    res.json(result);
  } catch (error) {
    console.error('AI Query error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      suggestion: 'Si è verificato un errore. Verifica che la chiave OpenAI API sia configurata.'
    });
  }
});

// CopilotKit endpoint - handles chat interactions
app.post('/api/copilotkit', async (req, res) => {
  try {
    const { messages } = req.body;

    // Get database schema for context
    const schema = await getDatabaseSchema();

    // Extract the last user message
    const lastMessage = messages && messages.length > 0
      ? messages[messages.length - 1]
      : null;

    if (!lastMessage || lastMessage.role !== 'user') {
      return res.json({
        role: 'assistant',
        content: 'Ciao! Sono il tuo assistente per il database. Chiedimi qualsiasi cosa sui tuoi dati!'
      });
    }

    const userQuery = lastMessage.content;

    // Check if this is a database query request
    const isDatabaseQuery = userQuery.toLowerCase().includes('mostra') ||
                           userQuery.toLowerCase().includes('cerca') ||
                           userQuery.toLowerCase().includes('trova') ||
                           userQuery.toLowerCase().includes('quanti') ||
                           userQuery.toLowerCase().includes('conta') ||
                           userQuery.toLowerCase().includes('elenca') ||
                           userQuery.toLowerCase().includes('dammi');

    if (isDatabaseQuery) {
      // Execute AI flow for database queries
      const result = await executeAIFlow(userQuery, schema, supabase);

      if (result.success) {
        return res.json({
          role: 'assistant',
          content: result.interpretation,
          metadata: {
            sql: result.sql,
            sqlExplanation: result.sqlExplanation,
            rowCount: result.metadata.rowCount,
            data: result.data
          }
        });
      } else {
        return res.json({
          role: 'assistant',
          content: `Mi dispiace, non sono riuscito a elaborare la tua richiesta. ${result.suggestion || ''}`
        });
      }
    }

    // For general questions, provide schema information
    const tablesList = Object.keys(schema).join(', ');
    return res.json({
      role: 'assistant',
      content: `Posso aiutarti a esplorare il tuo database. Le tabelle disponibili sono: ${tablesList}. Prova a chiedermi qualcosa come "Mostra tutti i record dalla tabella X" o "Quanti record ci sono in Y?"`
    });

  } catch (error) {
    console.error('CopilotKit error:', error);
    res.status(500).json({
      role: 'assistant',
      content: 'Si è verificato un errore. Riprova più tardi.'
    });
  }
});

// Query endpoint
app.post('/api/query', async (req, res) => {
  try {
    const { query, tableName } = req.body;

    if (!tableName) {
      return res.status(400).json({ error: 'Table name is required' });
    }

    // Execute a simple select query
    const { data, error } = await supabase
      .from(tableName)
      .select('*')
      .limit(100);

    if (error) throw error;

    res.json({ data, count: data?.length || 0 });
  } catch (error) {
    console.error('Query error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get all tables
app.get('/api/tables', async (req, res) => {
  try {
    const schema = await getDatabaseSchema();
    res.json({ tables: Object.keys(schema), schema });
  } catch (error) {
    console.error('Error fetching tables:', error);
    res.status(500).json({ error: error.message });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`API available at http://localhost:${PORT}`);
});
