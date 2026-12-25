# Code2Report Frontend

The frontend is a React and TypeScript single-page application built with Vite
and styled with Tailwind CSS. Its dashboard and navigation are presentation-only
until backend and workflow data integrations are implemented.

## Requirements

- Node.js `20.19+` or `22.12+`
- npm

## Development

From this directory, install dependencies and start the Vite development server:

```sh
npm install
npm run dev
```

Start the FastAPI service from `apps/backend` in a second terminal after
configuring its local `.env`. The frontend uses
`http://127.0.0.1:8000/api/v1` by default. Set `VITE_API_BASE_URL` to another
API origin if needed. On startup, the frontend imports any missing repository,
analysis, report, and document demo records into PostgreSQL. Existing records
are kept, and saved browser documentation is imported with stable source keys.

Run the TypeScript check and production build with:

```sh
npm run typecheck
npm run build
```

The initial routes are `/`, `/repositories`, `/code-analysis`,
`/documentation`, `/agent-activity` and `/architecture`. Sections without
integrated live data show explicit empty states.
