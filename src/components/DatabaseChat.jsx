import { useState } from 'react';
import { useCopilotAction, useCopilotReadable } from '@copilotkit/react-core';
import './DatabaseChat.css';

function DatabaseChat({ tables, selectedTable, setSelectedTable, loading }) {
  const [queryResults, setQueryResults] = useState(null);
  const [isQuerying, setIsQuerying] = useState(false);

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

  // Define action for querying the database
  useCopilotAction({
    name: 'queryDatabase',
    description: 'Query data from a specific table in the database',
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
        return `Successfully queried table "${tableName}". Found ${data.count} records.`;
      } catch (error) {
        console.error('Query error:', error);
        return `Error querying table: ${error.message}`;
      } finally {
        setIsQuerying(false);
      }
    },
  });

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
      </div>

      <div className="results-section">
        <h2>Risultati Query</h2>
        {isQuerying ? (
          <p>Esecuzione query...</p>
        ) : queryResults ? (
          <div className="results">
            <p className="count">
              Trovati {queryResults.count} record in "{selectedTable}"
            </p>
            <div className="results-table-container">
              <table className="results-table">
                <thead>
                  <tr>
                    {queryResults.data &&
                      queryResults.data.length > 0 &&
                      Object.keys(queryResults.data[0]).map((key) => (
                        <th key={key}>{key}</th>
                      ))}
                  </tr>
                </thead>
                <tbody>
                  {queryResults.data &&
                    queryResults.data.map((row, idx) => (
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
        ) : (
          <div className="no-results">
            <p>Seleziona una tabella o chiedi qualcosa alla chat AI</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default DatabaseChat;
