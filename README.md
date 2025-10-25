# Database Chat App

Una webapp moderna che permette di chattare con il tuo database Supabase usando AI, costruita con React, CopilotKit e un sistema multi-agente ispirato a CrewAI.

## Caratteristiche

- **Chat in linguaggio naturale** con il tuo database tramite AI
- **Sistema multi-agente** ispirato a CrewAI con 3 agenti specializzati:
  - Agent 1: Interpreta l'intento dell'utente
  - Agent 2: Genera query SQL ottimizzate
  - Agent 3: Interpreta e spiega i risultati
- **Interfaccia utente moderna e responsive** con visualizzazione dati in tempo reale
- **Integrazione Supabase** per database PostgreSQL
- **Generazione automatica SQL** da linguaggio naturale
- **Spiegazioni AI** dei risultati delle query

## Tech Stack

- **Frontend**: React 19 + Vite 7
- **AI Chat**: CopilotKit 1.10
- **Database**: Supabase (PostgreSQL)
- **Backend**: Express.js 5
- **AI Engine**: OpenAI GPT-4o-mini
- **Multi-Agent System**: Custom CrewAI-inspired flow

## Prerequisiti

Prima di iniziare, assicurati di avere:

- Node.js (v18 o superiore)
- npm o yarn
- Un account Supabase (gratuito) - [Registrati qui](https://supabase.com)
- **OpenAI API key** (RICHIESTA) - [Ottieni qui](https://platform.openai.com/api-keys)
  - Necessaria per il sistema multi-agente AI
  - Usata per interpretare query e generare SQL

## Installazione

### 1. Clona il repository

```bash
git clone <your-repo-url>
cd glowing-chainsaw
```

### 2. Installa le dipendenze

```bash
npm install
```

### 3. Configura Supabase

1. Vai su [Supabase](https://supabase.com) e crea un nuovo progetto
2. Crea alcune tabelle di esempio nel tuo database
3. Copia l'URL e l'Anon Key del progetto da Project Settings > API

### 4. Configura le variabili d'ambiente

Copia il file `.env.example` in `.env`:

```bash
cp .env.example .env
```

Modifica il file `.env` e inserisci le tue credenziali:

```env
# Supabase (REQUIRED)
VITE_SUPABASE_URL=your_supabase_url_here
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here

# Server
PORT=3001

# OpenAI (REQUIRED per query AI)
OPENAI_API_KEY=your_openai_api_key_here
```

## Avvio dell'applicazione

### Modalità di sviluppo

Avvia sia frontend che backend contemporaneamente:

```bash
npm run dev
```

Oppure avviali separatamente:

```bash
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend
npm run client
```

L'applicazione sarà disponibile su:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001

## Struttura del progetto

```
glowing-chainsaw/
├── src/                          # Frontend React
│   ├── components/
│   │   ├── DatabaseChat.jsx      # Componente principale chat + NL query
│   │   └── DatabaseChat.css      # Stili componente chat
│   ├── lib/
│   │   └── supabaseClient.js     # Client Supabase
│   ├── App.jsx                   # Componente principale app + CopilotKit
│   ├── App.css                   # Stili app
│   └── main.jsx                  # Entry point React
├── server/                       # Backend Express
│   ├── index.js                  # Server Express + API endpoints
│   └── aiAgents.js               # Sistema multi-agente AI (CrewAI-inspired)
├── .env.example                  # Template variabili d'ambiente
├── package.json                  # Dependencies e scripts
├── vite.config.js                # Configurazione Vite
└── README.md                     # Documentazione
```

### File chiave:

- **`server/aiAgents.js`**: Cuore del sistema AI
  - `interpretIntent()` - Agent 1: Analisi intento
  - `generateSQLQuery()` - Agent 2: Generazione SQL
  - `interpretResults()` - Agent 3: Interpretazione risultati
  - `executeAIFlow()` - Orchestrator principale del flow

- **`src/components/DatabaseChat.jsx`**: UI principale
  - Form per query in linguaggio naturale
  - Visualizzazione risultati con interpretazione AI
  - Integrazione con azioni CopilotKit

- **`server/index.js`**: API backend
  - Endpoint `/api/ai-query` per query AI
  - Endpoint `/api/copilotkit` per chat integration
  - Schema fetching da Supabase

## Come usare l'app

### Modalità 1: Selezione diretta tabella
1. **Visualizza le tabelle**: Nella colonna sinistra vedi l'elenco delle tabelle
2. **Clicca su una tabella**: Visualizza automaticamente tutti i record (max 100)

### Modalità 2: Query in linguaggio naturale (Form)
1. **Usa il form** nella sezione sinistra sotto le tabelle
2. **Scrivi una query** in italiano, ad esempio:
   - "Mostra tutti i record dalla tabella users"
   - "Conta i record nella tabella orders"
   - "Trova tutti gli utenti con età maggiore di 25"
3. **Clicca "Esegui"** e l'AI elaborerà la richiesta

### Modalità 3: Chat AI (Sidebar)
1. **Apri la sidebar** CopilotKit a destra
2. **Chatta liberamente** con il database
3. **L'AI capirà** la tua richiesta, genererà SQL ed eseguirà la query

## Sistema Multi-Agente AI (CrewAI-inspired)

L'applicazione implementa un sistema di agenti AI che collaborano per elaborare le tue richieste:

### Flow di elaborazione:
```
Richiesta utente
    ↓
[Agent 1] Intent Interpreter
    → Analizza cosa vuoi fare
    → Identifica tabelle coinvolte
    → Estrae filtri e condizioni
    ↓
[Agent 2] SQL Generator
    → Genera query PostgreSQL ottimizzata
    → Applica best practices di sicurezza
    → Limita risultati e gestisce edge cases
    ↓
[Agent 3] Results Interpreter
    → Esegue la query su Supabase
    → Analizza i risultati
    → Fornisce spiegazione in linguaggio naturale
    ↓
Risposta all'utente + Dati visualizzati
```

### Funzionalità AI avanzate:
- **Comprensione contestuale**: L'AI capisce il database schema
- **Generazione SQL sicura**: Solo SELECT queries, protezione SQL injection
- **Spiegazioni dettagliate**: Ogni query viene spiegata in italiano
- **Gestione errori intelligente**: Suggerimenti quando qualcosa va storto

## API Endpoints

- `GET /health` - Health check del server
- `GET /api/tables` - Lista tutte le tabelle e schema del database
- `POST /api/query` - Esegue una query diretta su una tabella specifica
- `POST /api/ai-query` - **Nuovo!** Esegue query in linguaggio naturale tramite sistema multi-agente
- `POST /api/copilotkit` - Endpoint per integrazione CopilotKit chat

### Esempio API ai-query

```bash
curl -X POST http://localhost:3001/api/ai-query \
  -H "Content-Type: application/json" \
  -d '{"query": "Mostra tutti i record dalla tabella users"}'
```

Risposta:
```json
{
  "success": true,
  "intent": {...},
  "sql": "SELECT * FROM users LIMIT 100",
  "sqlExplanation": "Query che seleziona tutti i record...",
  "data": [...],
  "interpretation": "Ho trovato 42 utenti nel database...",
  "metadata": {
    "rowCount": 42,
    "estimatedRows": 50
  }
}
```

## Sviluppo

### Build per produzione

```bash
npm run build
```

### Lint

```bash
npm run lint
```

## Troubleshooting

### Errore: "Missing Supabase environment variables"
Assicurati di aver creato il file `.env` e configurato correttamente le variabili.

### Le tabelle non vengono visualizzate
Verifica che:
1. Le credenziali Supabase siano corrette
2. Il database contenga almeno una tabella
3. Le RLS policies di Supabase permettano l'accesso

### Il server non si avvia
Controlla che la porta 3001 non sia già in uso:
```bash
lsof -i :3001
```

## Stato Implementazione

### Completato ✅
- [x] **Sistema multi-agente** ispirato a CrewAI per query complesse
- [x] **Generazione automatica SQL** da linguaggio naturale
- [x] **Interpretazione intelligente** dei risultati con AI
- [x] **Query in linguaggio naturale** tramite form e chat
- [x] **Integrazione CopilotKit** con sidebar interattiva

### Roadmap Futuri Miglioramenti 🚀

- [ ] **Query SQL avanzate**: Support per JOIN, aggregazioni complesse, subquery
- [ ] **Export dati**: Esportazione risultati in CSV/JSON/Excel
- [ ] **Visualizzazioni**: Grafici automatici dai dati (chart.js integration)
- [ ] **Autenticazione**: Sistema login utenti con Supabase Auth
- [ ] **Storico query**: Salvataggio e recupero query precedenti
- [ ] **Query preferite**: Bookmark delle query più usate
- [ ] **Database multipli**: Supporto per connettere più database
- [ ] **Query scheduling**: Esecuzione automatica query programmate
- [ ] **Notifiche**: Alert quando i dati cambiano
- [ ] **Colaborazione**: Condivisione query tra team members

## Contribuire

Le pull request sono benvenute! Per modifiche importanti, apri prima un issue per discutere cosa vorresti cambiare.

## Licenza

MIT

## Supporto

Per problemi o domande, apri un issue su GitHub.

---

Creato con React, CopilotKit, e Supabase
