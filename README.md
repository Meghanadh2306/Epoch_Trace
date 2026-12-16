# EpochTrace — AI Data & Multilingual Services Platform

Production web application and API gateway for **EpochTrace Private Limited** (Hyderabad, Telangana).

## Prerequisites

- **Node.js `>=20.19.0`** (pinned in [`.nvmrc`](.nvmrc); Vite 8 and `@google/genai` require Node 20.19+ / 20.x)
- **Python `3.10+`** (optional, for running the typed Python API client tests)

## Project Structure

```text
Epoch_Trace/
├── backend/
│   ├── .env.example
│   ├── package.json              # Express 5 + @google/genai + node --test
│   ├── server.js                 # Local entrypoint & Vercel serverless export
│   ├── src/
│   │   ├── app.js                # DI Express app factory (CORS, headers, JSON limit)
│   │   ├── config/               # env.config.js, systemPrompt.js
│   │   ├── middleware/           # errorHandler, rateLimiter, requestLogger, securityHeaders
│   │   ├── routes/               # /api/health, /api/chat, /api/contact
│   │   ├── services/             # gemini.service.js, message.service.js
│   │   └── utils/                # logger.js (PII redacted), validators.js
│   └── tests/                    # Unit & HTTP integration tests
├── frontend/
│   ├── .env.example
│   ├── index.html
│   ├── package.json              # React 19 + Vite 8 + Vitest + oxlint
│   ├── vite.config.js            # Dev/preview /api proxy + Vitest jsdom config
│   ├── public/favicon.svg
│   ├── src/
│   │   ├── api/                  # apiClient.js, chatApi.js, contactApi.js
│   │   ├── components/
│   │   │   ├── common/           # Button, ErrorBoundary, FormField, SectionHeader
│   │   │   ├── layout/           # Navbar, Footer
│   │   │   └── sections/         # Hero, About, Services, Industries, Process, Contact, Chatbot
│   │   ├── config/               # env.config.js, navigation.config.js
│   │   ├── context/              # chatContextDef.js, ChatContext.jsx
│   │   ├── data/                 # company.data.js, services.data.js, industries.data.js, process.data.js
│   │   ├── hooks/                # useChat.js, useContactForm.js, useScrollSpy.js
│   │   ├── styles/               # desktop.css, mobile.css
│   │   ├── utils/                # validators.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── tests/                    # Unit & component accessibility tests
├── clients/                      # Typed API clients (TypeScript, Python, Go)
├── docs/openapi.yaml             # OpenAPI 3.1 contract
├── supabase/migrations/          # Draft Postgres + RLS migration (unapplied)
├── package.json
└── vercel.json
```

## Environment Variables

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env`:
- `PORT=3001`
- `NODE_ENV=development`
- `GEMINI_API_KEY` — Google Gemini API key for `/api/chat`
- `GEMINI_MODEL=gemini-2.5-flash`
- `CORS_ORIGINS=http://localhost:5173,http://localhost:4173`
- `RATE_LIMIT_WINDOW_MS=60000`
- `RATE_LIMIT_CHAT_MAX=20`
- `RATE_LIMIT_CONTACT_MAX=10`

### Frontend (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env`:
- `VITE_WEB3FORMS_ACCESS_KEY` — Optional public Web3Forms key used after backend validation when serverless `/tmp` storage is active (`storageMode: "ephemeral"`).

## API Contract (`docs/openapi.yaml`)

- `GET /api/health` -> `200` `{ success: true, status: "healthy", timestamp, uptimeSeconds, environment }`
- `POST /api/chat` -> `{ message: string (1..1000) }` -> `200` `{ success: true, reply, model }`
- `POST /api/contact` -> `{ fullName, emailAddress, companyName?, serviceInterest?, message }` -> `201` `{ success: true, message, data: { id, date, storageMode } }`
- Errors use `{ success: false, error: { code, message } }`.

## Development & Verification Commands

```bash
# Install dependencies
cd backend && npm install
cd ../frontend && npm install

# Run local servers
npm run dev:backend
npm run dev:frontend

# Run lint, tests, coverage, and production build
npm run lint
npm test
npm run build

# Verify Python API client
python3 -m py_compile clients/python/epochtrace_client.py
python3 -m unittest discover -s clients/python -v
```

## Technical Debt Policy

Intentional engineering deferrals are tagged directly in source comments using:
`// shortcut: <ceiling>, <upgrade trigger>`
Run `git grep -nE '(#|//|/[*]) ?shortcut:'` to list active shortcuts.
