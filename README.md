# Code2Report

Code2Report is a proposed agentic documentation synchronizer for Year 3 Polytechnic Final Year Project teams. It connects a team's active GitHub codebase with its technical report so code changes can be analyzed and proposed report updates reviewed before approval. 1

This repository currently contains the project foundation and planning documents only. The application, agents, integrations, and workflows described here are proposed; they are not implemented by these placeholders.

## Problem statement

During a 15-week FYP, teams change their code, database schemas, and API endpoints while their academic reports often remain unchanged. Near submission, students must manually reverse-engineer their systems to update API specifications, system descriptions, and diagrams. This is time-consuming and can leave the report inconsistent with the application being demonstrated.

Code2Report aims to reduce that effort by analyzing repository changes, identifying report sections that may be outdated, and preparing proposed text and diagram updates. A student remains responsible for reviewing and approving every proposed change; the system must not update a report without approval.

## Proposed user flow

1. A student asks Code2Report through the Telegram assistant or web application to review recent GitHub changes.
2. The Git Commander retrieves relevant commits, pull requests, and diffs, filters low-value changes, summarizes them, and requests confirmation before starting an update.
3. The Code Analysis Agent retrieves relevant repository context and produces a grounded account of the technical impact.
4. The Discrepancy & Routing Agent compares that account with the current report draft and routes work to the appropriate specialist agents.
5. The Technical Documentation Agent and Architecture & Diagram Agent prepare draft text and Mermaid diagrams.
6. The web dashboard presents proposed updates for human review and approval before they are applied to the report.

This is the proposal's intended flow, not a claim that these steps exist in the current repository.

## Proposed architecture

```mermaid
flowchart LR
    Student[Student] --> Web[React web dashboard]
    Student --> Telegram[Telegram assistant]
    Web --> API[Node.js and Express API]
    Telegram --> API
    API --> Orchestrator[n8n orchestration]
    API <--> GitHub[GitHub REST API and MCP]
    Orchestrator --> Agents[Five specialized agents]
    Agents --> OpenAI[OpenAI API]
    Agents <--> Supabase[Supabase PostgreSQL and Storage]
    Agents --> Mermaid[Mermaid.js diagrams]
    Orchestrator --> API
    API --> Web
```

### Technology stack

| Area | Proposed technology | Purpose in the proposal |
| --- | --- | --- |
| Frontend | React | Dashboard for reviewing generated documentation and approving updates |
| Backend | Node.js and Express | Authentication, request validation, and connections to integrations and orchestration |
| Agent orchestration | n8n | Coordinate agent workflows and component communication |
| Database and file storage | Supabase PostgreSQL and Storage | Store report drafts, user information, approval records, and retrieval data |
| AI services | OpenAI API | Analyze code changes and generate proposed technical documentation |
| Source control integration | GitHub REST API and MCP integration | Retrieve repositories, commits, pull requests, and code changes |
| Student interaction | Telegram Bot API | Accept commands and provide an alternative interaction channel |
| Diagrams | Mermaid.js | Generate and render proposed ERDs and system sequence diagrams |

The proposal identifies vector search and code embeddings as part of the RAG direction. The vector extension/provider, embedding model, data model, service boundaries, and deployment choices remain to be decided. C334 lesson-specific implementation techniques are deliberately left for later verification against the lesson materials.

## Proposed five-agent structure

The responsibilities below follow the FA proposal. They describe intended responsibilities only; no agent has been implemented in this foundation.

| Agent | Proposed responsibility |
| --- | --- |
| Git Commander | Connect to GitHub; accept Telegram or web commands; retrieve commits, pull requests, and diffs; filter formatting and lockfile noise; summarize relevant changes; maintain conversation and repository information; request confirmation before documentation work begins. |
| Code Analysis | Analyze changes against repository context; inspect routes, data models, business logic, and dependencies; use RAG to identify impacts to APIs, database structures, and authentication; distinguish major changes from minor improvements; ground explanations in source code. |
| Discrepancy & Routing | Retrieve the current report draft; compare it with verified code analysis; flag outdated API specifications, system descriptions, and schemas; assign update tasks to the appropriate agents; track proposed changes and approval state. |
| Technical Documentation | Draft technical explanations, API specifications, database tables, and report content; keep terminology and style consistent; show proposed changes alongside existing content; save drafts for human review and approval. |
| Architecture & Diagram | Inspect system structures and relationships; prepare Mermaid ERDs and system sequence diagrams; validate diagram syntax; update diagrams when relevant structures or processes change; provide written descriptions when a diagram is insufficient. |

## Repository layout

```text
agents/
  code-analysis/       Code Analysis agent planning and contracts
apps/
  api/                 Backend setup placeholder
  web/                 Frontend setup placeholder
docs/
  architecture/        Architecture decisions and open questions
  evaluation/          Evaluation plan placeholder
workflows/
  n8n/                 Orchestration setup placeholder
```

## Setup

This foundation has no application packages or runnable services yet. It intentionally adds no runtime dependencies. To prepare for later local configuration:

1. Clone this repository and create a feature branch for your change.
2. Copy `.env.example` to `.env` and fill only the values needed for the work. Keep `.env` private; never commit real API keys or tokens.
3. Install dependencies only when an application or workflow implementation is added, following the relevant app or workflow README.

No application start command is available yet. The environment variable names are initial placeholders and must be confirmed when the API, frontend, and n8n integration are implemented.

## Development workflow

1. Create a focused branch from `main` and make a small, reviewable change.
2. Keep proposal scope and implementation status clear in documentation. Do not describe planned placeholders as working features.
3. Before implementing C334-specific techniques, verify them against the C334 lesson materials and record relevant decisions in `docs/architecture/DECISIONS.md`.
4. For agent work, agree on input/output contracts and evaluation cases before integrating it into n8n.
5. Validate the change with the checks available for the touched component, update its documentation, then open a pull request for review.
6. Preserve the human approval checkpoint for every report or diagram update.

## Project documents

- [Architecture decisions](docs/architecture/DECISIONS.md)
- [Code Analysis agent plan](agents/code-analysis/README.md)
- [Web frontend placeholder](apps/web/README.md)
- [API backend placeholder](apps/api/README.md)
- [n8n orchestration placeholder](workflows/n8n/README.md)
- [Evaluation plan placeholder](docs/evaluation/README.md)
