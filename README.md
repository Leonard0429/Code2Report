# Code2Report

**AI-Powered Software Documentation Synchronisation System**

## 1. Project Overview

Code2Report is an Agentic AI system designed to help software development teams maintain accurate and up-to-date technical documentation.

Software projects frequently evolve through GitHub commits. However, technical documentation, architecture diagrams and API specifications are often not updated alongside code changes.

Code2Report addresses this problem by analysing code changes, identifying their potential impact on existing documentation and generating structured findings for review.

## 2. Problem Statement

Traditional software development workflows often separate code implementation from technical documentation.

This creates several problems:

- Documentation becomes outdated.
- Developers must manually identify affected documentation.
- Architectural changes may not be reflected in technical diagrams.
- API documentation may become inconsistent with implementation.
- Teams spend additional time reviewing code changes and their documentation impact.

Code2Report aims to reduce these problems through automated code analysis and documentation impact identification.

## 3. Project Objectives

1. Automatically detect new GitHub commits.
2. Analyse source code modifications.
3. Identify dependency, architecture, API and database impacts.
4. Identify potentially outdated technical documentation.
5. Examine available automated testing results.
6. Generate structured analysis findings.
7. Deliver analysis notifications through the application and Telegram.

## 4. System Architecture

Code2Report consists of three major processing stages.

### Part A – GitHub Commit Detection

Responsible for detecting new GitHub commits and retrieving relevant commit information.

### Part B – Code Analysis

Responsible for analysing the commit and identifying its impact on the wider project.

The system's team-owned agent components support the analysis and processing stages. Component-specific responsibilities are documented in their respective ownership directories.

### Part C – Result Processing

Responsible for processing the analysis output and distributing notifications to the application and Telegram.

## 5. Technology Stack

| Technology | Purpose |
|---|---|
| GitHub | Source code and version control |
| n8n | Workflow orchestration and agent execution |
| OpenAI | AI reasoning and embeddings |
| Qdrant | Vector database and RAG retrieval |
| Supabase PostgreSQL | Structured data and agent memory |
| React | Frontend application |
| Node.js | Backend application |
| Telegram | Notifications |

## 6. Repository Structure

```text
Code2Report/
├── README.md
├── .gitignore
├── .env.example
├── apps/
│   ├── frontend/
│   │   ├── public/
│   │   ├── src/
│   │   ├── index.html
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── vite.config.ts
│   └── backend/
│       └── README.md
├── agent-instructions/
│   └── copilot-instructions.md
├── n8n-agents/
│   ├── leonard/
│   │   ├── README.md
│   │   └── agent-instructions/
│   │       └── copilot-instructions.md
│   ├── sean/
│   │   └── README.md
│   ├── bob/
│   │   └── README.md
│   ├── cheparti/
│   │   └── README.md
│   └── melvin/
│       └── README.md
└── docs/
    ├── architecture/
    │   └── README.md
    ├── evaluation/
    │   └── README.md
    └── integration/
        └── README.md
```

The actual n8n workflows are maintained in n8n. This repository contains their supporting documentation and integration specifications, not duplicate workflow implementations.

## 7. Development and Collaboration

Team members work independently within their designated directories.

Development practices:

- Use individual feature branches.
- Avoid direct commits to main.
- Submit changes through pull requests.
- Follow shared coding instructions.
- Maintain integration compatibility.
- Document significant implementation decisions.

## 8. Project Status

Development is ongoing.

Features, integrations and evaluation results must be verified before being described as completed.

## 9. Documentation

Additional technical documentation:

- `docs/architecture/` – System architecture.
- `docs/evaluation/` – Testing and evaluation methodology.
- `docs/integration/` – Component communication and integration contracts.
- `agent-instructions/` – Shared development instructions for all team members.
- `n8n-agents/` – Individually owned agent component documentation.

## 10. Security

- Never commit API keys or credentials.
- Use environment variables.
- Keep `.env` files out of version control.
- Use `.env.example` to document required configuration variables.