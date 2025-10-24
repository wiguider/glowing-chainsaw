import { useState, useEffect } from 'react';
import { CopilotKit } from '@copilotkit/react-core';
import { CopilotSidebar } from '@copilotkit/react-ui';
import '@copilotkit/react-ui/styles.css';
import DatabaseChat from './components/DatabaseChat';
import './App.css';

function App() {
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTables();
  }, []);

  const fetchTables = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/tables');
      const data = await response.json();
      setTables(data.tables || []);
    } catch (error) {
      console.error('Error fetching tables:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <CopilotKit runtimeUrl="http://localhost:3001/api/copilotkit">
      <div className="app">
        <CopilotSidebar
          defaultOpen={true}
          clickOutsideToClose={false}
          labels={{
            title: "Database Assistant",
            initial: "Ciao! Sono il tuo assistente per il database. Chiedimi qualsiasi cosa sui tuoi dati!"
          }}
        >
          <div className="main-content">
            <header className="app-header">
              <h1>Database Chat App</h1>
              <p>Chat con il tuo database Supabase usando AI</p>
            </header>

            <DatabaseChat
              tables={tables}
              selectedTable={selectedTable}
              setSelectedTable={setSelectedTable}
              loading={loading}
            />
          </div>
        </CopilotSidebar>
      </div>
    </CopilotKit>
  );
}

export default App;
