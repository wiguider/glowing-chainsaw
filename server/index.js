import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { CopilotRuntime, OpenAIAdapter } from '@copilotkit/runtime';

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

// Database query function
async function queryDatabase(query) {
  try {
    // Parse the natural language query to SQL
    // This is a simplified version - in production you'd use CrewAI here
    const { data, error } = await supabase.rpc('execute_query', { query_text: query });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
}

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

// CopilotKit endpoint
app.post('/api/copilotkit', async (req, res) => {
  try {
    const { messages } = req.body;

    // Get database schema for context
    const schema = await getDatabaseSchema();

    // Create system message with schema context
    const systemMessage = {
      role: 'system',
      content: `You are a helpful database assistant. You can help users query their Supabase database.

Database Schema:
${JSON.stringify(schema, null, 2)}

When users ask questions about their data, help them formulate queries and interpret results.`
    };

    // Here you would integrate CrewAI for more sophisticated query planning
    // For now, we'll use a simple approach

    res.json({
      response: 'Database chat is ready. Ask me anything about your data!',
      schema
    });
  } catch (error) {
    console.error('CopilotKit error:', error);
    res.status(500).json({ error: error.message });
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
