# n8n orchestration setup

## Status

Placeholder only. No n8n instance, workflow export, credentials, or agent handoff is included in this repository foundation.

## Proposed purpose

n8n is the proposed orchestration layer for coordinating the five specialized agents and communication between the backend, integrations, and data services. The proposal's intended flow includes a Telegram or web request, GitHub change retrieval, agent analysis and routing, draft generation, and a dashboard approval checkpoint.

## Setup direction

The deployment model (hosted or self-managed), workflow versioning/export format, webhook authentication, retries, timeouts, secrets management, and failure recovery have not been decided. Do not commit credentials or live webhook URLs.

Before adding workflows, define versioned input/output contracts for each handoff and record the human approval gate explicitly. When implementation begins, add prerequisites, local setup, import/run steps, required credentials, and recovery procedures here.
