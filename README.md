# Database Chat App

Una webapp moderna che permette di chattare con il tuo database Supabase usando AI, costruita con React, CopilotKit e CrewAI.

## Caratteristiche

- Chat in linguaggio naturale con il tuo database
- Interfaccia utente moderna e responsive
- Integrazione con Supabase per il database
- AI-powered query usando CopilotKit
- Visualizzazione dei dati in tempo reale
- Backend Express con supporto CrewAI

## Tech Stack

- **Frontend**: React + Vite
- **AI Chat**: CopilotKit
- **Database**: Supabase
- **Backend**: Express.js
- **AI Orchestration**: CrewAI

## Prerequisiti

Prima di iniziare, assicurati di avere:

- Node.js (v18 o superiore)
- npm o yarn
- Un account Supabase (gratuito)
- (Opzionale) OpenAI API key per funzionalità AI avanzate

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
VITE_SUPABASE_URL=your_supabase_url_here
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here
PORT=3001
OPENAI_API_KEY=your_openai_api_key_here  # Opzionale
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
├── src/
│   ├── components/
│   │   ├── DatabaseChat.jsx      # Componente principale chat
│   │   └── DatabaseChat.css      # Stili componente chat
│   ├── lib/
│   │   └── supabaseClient.js     # Client Supabase
│   ├── App.jsx                   # Componente principale app
│   ├── App.css                   # Stili app
│   └── main.jsx                  # Entry point
├── server/
│   └── index.js                  # Server Express + API
├── .env.example                  # Esempio variabili d'ambiente
├── package.json
└── README.md
```

## Come usare l'app

1. **Visualizza le tabelle**: Alla sinistra vedrai l'elenco delle tabelle del tuo database
2. **Seleziona una tabella**: Clicca su una tabella per visualizzarne i dati
3. **Chatta con AI**: Usa la sidebar a destra per fare domande sui tuoi dati
4. **Query naturali**: Chiedi cose come "Mostrami i dati della tabella users" o "Quanti record ci sono?"

## Funzionalità AI

L'app usa CopilotKit per fornire:
- Query in linguaggio naturale
- Suggerimenti intelligenti
- Interpretazione dei risultati
- Assistenza contestuale

## API Endpoints

- `GET /health` - Health check
- `GET /api/tables` - Lista tutte le tabelle
- `POST /api/query` - Esegue una query su una tabella
- `POST /api/copilotkit` - Endpoint per CopilotKit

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

## Prossimi miglioramenti

- [ ] Integrazione completa CrewAI per query complesse
- [ ] Supporto per query SQL personalizzate
- [ ] Export dei risultati in CSV/JSON
- [ ] Grafici e visualizzazioni dei dati
- [ ] Autenticazione utenti
- [ ] Storico delle query
- [ ] Query salvate/preferiti

## Contribuire

Le pull request sono benvenute! Per modifiche importanti, apri prima un issue per discutere cosa vorresti cambiare.

## Licenza

MIT

## Supporto

Per problemi o domande, apri un issue su GitHub.

---

Creato con React, CopilotKit, e Supabase
