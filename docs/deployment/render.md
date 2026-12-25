# Code2Report Render backend preparation

This document belongs to Track B (`deployment/render-backend`). Track A application documentation remains in the project README files. The Blueprint at repository root is a deployment template; it contains no service URL, database URL, or secret value, and `autoDeploy` is disabled.

## Service configuration

The Blueprint deploys the existing FastAPI app from `apps/backend` with Render's Python runtime. It installs `requirements.txt`, starts `app.main:app` on Render's `$PORT`, and checks `GET /api/v1/health`. The health route also checks the database connection.

Set these values in the Render service environment, not in Git:

- `DATABASE_URL`: the existing Aiven SQLAlchemy PostgreSQL URL using `postgresql+psycopg` and `sslmode=require`. Keep the complete value in Render's secret environment configuration.
- `FRONTEND_ORIGINS`: comma-separated exact origins for the deployed frontend. Do not use a guessed URL or `*`.
- `B01_API_TOKEN`: a long random secret shared only by Render and an n8n Header Auth credential. Do not put it in workflow JSON or frontend code.
- `PYTHON_VERSION`: pinned by `render.yaml`.

Generate the token in a trusted local terminal (for example, `python -c "import secrets; print(secrets.token_urlsafe(32))"`), then copy it directly into Render's secret field and the n8n credential. Do not paste it into source, chat, or logs.

## Aiven networking and schema

Keep Aiven as the database provider. The backend configuration rejects a `DATABASE_URL` that lacks `sslmode=require`. If the Aiven service uses an IP allowlist, allow only the Render outbound addresses shown for the deployed service. Do not open Aiven to all addresses. Confirm that the chosen Render plan provides stable outbound addresses if Aiven requires them.

Migrations are deliberately not part of the web service start command. After setting Render environment variables and confirming connectivity, run `alembic upgrade head` once from the Render Shell for the service (its root directory is `apps/backend`). Review migration output without printing environment values. For later schema changes, run the controlled migration before switching traffic to code that requires the new schema.

## n8n B01 configuration

Set the n8n variable `CODE2REPORT_API_BASE_URL` to the actual FastAPI origin shown by Render after deployment, with no `/api/v1` suffix. Do not record that generated URL here. Attach an n8n Header Auth credential to C03 with header name `X-Code2Report-Token` and the same `B01_API_TOKEN` value. The endpoint is `POST /api/v1/analyses/b01`; its B01 JSON body contract is unchanged.

Register the watched GitHub repository in Code2Report Repository Management before running B01. The API rejects an unknown repository rather than creating a misleading record.

## Authentication and exposure notes

`POST /api/v1/analyses/b01` requires the `X-Code2Report-Token` header on this track. If `B01_API_TOKEN` is unset, the endpoint returns HTTP 503; a missing or incorrect token returns HTTP 401. The token is compared without logging or echoing it.

The other existing API routes retain their current authentication behavior. They are not protected by this B01 token. Treat this deployment as a restricted test environment until the application has an authentication design for the frontend and all data-changing API routes.

## Manual deployment sequence

1. Push the `deployment/render-backend` branch to the personal GitHub remote only after reviewing its full diff and excluding local environment files.
2. In Render, create a Blueprint from that branch and supply the environment values privately. No deployment is performed by this preparation.
3. Confirm Aiven reachability and run the controlled Alembic migration.
4. Confirm the Render health check, then copy the generated service origin into the n8n variable and set the Header Auth credential.
5. Confirm the watched repository is registered, then manually activate and test the existing B01 workflow.

The API URL, Aiven values, Render service selection, and n8n instance settings are intentionally left unset until the services are available.
