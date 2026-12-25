# Code2Report API

FastAPI service for persistent documentation management. SQLAlchemy maps the
document and version models to PostgreSQL; Alembic owns schema changes. The
managed database target is Aiven PostgreSQL (`defaultdb`, `avnadmin`, TLS
required). Credentials are read from local environment configuration and are
never stored in source control.

## Setup

Use Python 3.11 or newer. From this directory:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Set `DATABASE_URL` in `.env` to the Aiven SQLAlchemy URL:

```text
postgresql+psycopg://avnadmin:<password>@<host>:<port>/defaultdb?sslmode=require
```

Use the host, port, and password shown in the Aiven service connection
information. Keep `.env` private; `.env` files are ignored by Git.

## Run

Apply the schema migration and start the API from this directory:

```powershell
alembic upgrade head
uvicorn app.main:app --reload
```

The interactive API reference is available at `http://127.0.0.1:8000/docs`.
The health endpoint is `GET /api/v1/health`; it checks the PostgreSQL
connection instead of reporting API process health alone.

## API scope

- `GET`, `POST`, `PUT /{id}`, and `DELETE /{id}` are available for
  `/api/v1/repositories`, `/api/v1/analyses`, and `/api/v1/reports`.
- `POST /api/v1/analyses/b01` accepts the B01 JSON output directly or the
  existing C01 envelope. It resolves the repository against existing records,
  stores the complete B01 object in `analyses.b01_json`, and returns the
  frontend-compatible analysis record. The repository and commit pair forms a
  stable idempotency key, so workflow retries do not duplicate analyses. Add
  the watched GitHub repository through Repository Management first; unknown
  repositories are rejected rather than silently created.
- `GET /api/v1/documents` lists documents with optional repository, category,
  status, and title search filters. `POST`, `GET /{id}`, and `PUT /{id}` create,
  read, and update documents; `DELETE /{id}` archives a document.
- `GET /api/v1/documents/{id}/versions` reads immutable snapshots.
  `POST /api/v1/documents/{id}/versions` appends a snapshot and updates current
  content. Updating a document with changed Markdown also appends a version.
- `GET /api/v1/health` checks the database connection.

Repository, analysis, and report IDs remain strings to preserve the IDs already
used by the frontend. Repository and report records are stored as JSONB. Each
analysis stores its complete frontend record plus the original B01
`raw_result` in a dedicated JSONB column. Documents and versions keep structured
columns and explicit foreign keys. The frontend imports missing demo records
idempotently on startup and also migrates saved browser documents using stable
source keys; existing server records are not overwritten.

IDs for linked repository, analysis, and report records remain strings because
those services do not yet have shared database tables. The API does not claim
GitHub synchronization or generated documentation. Configure
`FRONTEND_ORIGINS` as a comma-separated list of trusted local frontend origins
when the frontend runs on a different origin.

## n8n B01 integration

The B01 workflow's `C03 - PERSIST: B01 Analysis` HTTP Request node posts the
full C01 envelope to `/api/v1/analyses/b01`. It runs alongside the existing
Telegram notification path, so a persistence error does not prevent that
notification. Configure the n8n variable `CODE2REPORT_API_BASE_URL` with the
FastAPI origin only (for example, `http://127.0.0.1:8000`); the workflow adds
`/api/v1/analyses/b01`. Keep this value in n8n configuration, not in source
code. The persistence node does not need database credentials: FastAPI remains
responsible for writing this analysis to PostgreSQL.

The checked-in workflow JSON is an export for review. Import or update the
existing B01 workflow in the n8n instance with the C03 node and variable
configuration; this repository change does not update a live n8n instance.
