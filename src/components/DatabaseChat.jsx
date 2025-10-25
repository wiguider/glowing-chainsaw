import { useState } from 'react';
import { useCopilotAction, useCopilotReadable } from '@copilotkit/react-core';
import './DatabaseChat.css';

function DatabaseChat({ tables, selectedTable, setSelectedTable, loading }) {
  const [queryResults, setQueryResults] = useState(null);
  const [isQuerying, setIsQuerying] = useState(false);
  const [nlQuery, setNlQuery] = useState('');
  const [aiResponse, setAiResponse] = useState(null);

  // Make tables readable by Copilot
  useCopilotReadable({
    description: 'Available database tables',
    value: tables,
  });

  // Make current table readable by Copilot
  useCopilotReadable({
    description: 'Currently selected table',
    value: selectedTable,
  });

  // Define action for AI-powered natural language queries
  useCopilotAction({
    name: 'queryDatabaseWithAI',
    description: 'Query the database using natural language. The AI will interpret your request, generate SQL, execute it, and explain the results.',
    parameters: [
      {
        name: 'query',
        type: 'string',
        description: 'Natural language query (e.g., "mostra tutti i record", "conta i record nella tabella X")',
        required: true,
      },
    ],
    handler: async ({ query }) => {
      setIsQuerying(true);
      setNlQuery(query);
      try {
        const response = await fetch('http://localhost:3001/api/ai-query', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ query }),
        });

        const result = await response.json();

        if (result.success) {
          setAiResponse(result);
          setQueryResults({ data: result.data, count: result.metadata.rowCount });
          return result.interpretation;
        } else {
          setAiResponse(result);
          return `Errore: ${result.error}. ${result.suggestion || ''}`;
        }
      } catch (error) {
        console.error('AI Query error:', error);
        return `Errore durante l'esecuzione della query: ${error.message}`;
      } finally {
        setIsQuerying(false);
      }
    },
  });

  // Define action for direct table queries (legacy support)
  useCopilotAction({
    name: 'queryDatabase',
    description: 'Query all data from a specific table in the database',
    parameters: [
      {
        name: 'tableName',
        type: 'string',
        description: 'The name of the table to query',
        required: true,
      },
    ],
    handler: async ({ tableName }) => {
      setIsQuerying(true);
      try {
        const response = await fetch('http://localhost:3001/api/query', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ tableName }),
        });

        const data = await response.json();
        setQueryResults(data);
        setSelectedTable(tableName);
        setAiResponse(null);
        return `Successfully queried table "${tableName}". Found ${data.count} records.`;
      } catch (error) {
        console.error('Query error:', error);
        return `Error querying table: ${error.message}`;
      } finally {
        setIsQuerying(false);
      }
    },
  });

  // Handler for natural language query form
  const handleNLQuery = async (e) => {
    e.preventDefault();
    if (!nlQuery.trim()) return;

    setIsQuerying(true);
    try {
      const response = await fetch('http://localhost:3001/api/ai-query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query: nlQuery }),
      });

      const result = await response.json();

      if (result.success) {
        setAiResponse(result);
        setQueryResults({ data: result.data, count: result.metadata.rowCount });
      } else {
        setAiResponse(result);
        setQueryResults(null);
      }
    } catch (error) {
      console.error('AI Query error:', error);
      setAiResponse({
        success: false,
        error: error.message
      });
    } finally {
      setIsQuerying(false);
    }
  };

  const handleTableSelect = async (table) => {
    setSelectedTable(table);
    setIsQuerying(true);

    try {
      const response = await fetch('http://localhost:3001/api/query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ tableName: table }),
      });

      const data = await response.json();
      setQueryResults(data);
    } catch (error) {
      console.error('Query error:', error);
    } finally {
      setIsQuerying(false);
    }
  };

  return (
    <div className="database-chat">
      <div className="tables-section">
        <h2>Tabelle Disponibili</h2>
        {loading ? (
          <p>Caricamento tabelle...</p>
        ) : tables.length === 0 ? (
          <div className="no-tables">
            <p>Nessuna tabella trovata</p>
            <p className="hint">Assicurati di aver configurato correttamente Supabase</p>
          </div>
        ) : (
          <ul className="tables-list">
            {tables.map((table) => (
              <li
                key={table}
                className={selectedTable === table ? 'active' : ''}
                onClick={() => handleTableSelect(table)}
              >
                {table}
              </li>
            ))}
          </ul>
        )}

        <div className="nl-query-section">
          <h3>Query in Linguaggio Naturale</h3>
          <form onSubmit={handleNLQuery}>
            <input
              type="text"
              value={nlQuery}
              onChange={(e) => setNlQuery(e.target.value)}
              placeholder="es: Mostra tutti i record dalla tabella users"
              disabled={isQuerying}
            />
            <button type="submit" disabled={isQuerying || !nlQuery.trim()}>
              {isQuerying ? 'Elaborazione...' : 'Esegui'}
            </button>
          </form>
          <p className="hint">
            Oppure usa la chat AI nella sidebar →
          </p>
        </div>
      </div>

      <div className="results-section">
        <h2>Risultati Query</h2>

        {aiResponse && (
          <div className={`ai-response ${aiResponse.success ? 'success' : 'error'}`}>
            {aiResponse.success ? (
              <>
                <div className="ai-interpretation">
                  <strong>Interpretazione AI:</strong>
                  <p>{aiResponse.interpretation}</p>
                </div>
                <details className="sql-details">
                  <summary>Dettagli Query SQL</summary>
                  <div className="sql-info">
                    <p><strong>SQL generato:</strong></p>
                    <code>{aiResponse.sql}</code>
                    <p><strong>Spiegazione:</strong> {aiResponse.sqlExplanation}</p>
                    <p><strong>Righe trovate:</strong> {aiResponse.metadata.rowCount}</p>
                  </div>
                </details>
              </>
            ) : (
              <div className="error-message">
                <strong>Errore:</strong>
                <p>{aiResponse.error}</p>
                {aiResponse.suggestion && <p className="hint">{aiResponse.suggestion}</p>}
              </div>
            )}
          </div>
        )}

        {isQuerying ? (
          <p>Esecuzione query...</p>
        ) : queryResults && queryResults.data && queryResults.data.length > 0 ? (
          <div className="results">
            <p className="count">
              Trovati {queryResults.count} record
              {selectedTable && ` in "${selectedTable}"`}
            </p>
            <div className="results-table-container">
              <table className="results-table">
                <thead>
                  <tr>
                    {Object.keys(queryResults.data[0]).map((key) => (
                      <th key={key}>{key}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {queryResults.data.map((row, idx) => (
                    <tr key={idx}>
                      {Object.values(row).map((value, i) => (
                        <td key={i}>
                          {typeof value === 'object'
                            ? JSON.stringify(value)
                            : String(value)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : queryResults && queryResults.count === 0 ? (
          <div className="no-results">
            <p>Nessun risultato trovato</p>
          </div>
        ) : (
          <div className="no-results">
            <p>Seleziona una tabella, usa il form qui sopra, o chiedi qualcosa alla chat AI</p>
            <p className="hint">Esempi: "Mostra i primi 10 record", "Conta tutti i record nella tabella X"</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default DatabaseChat;
