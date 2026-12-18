# Code2Report – System Architecture

## 1. Purpose

This document describes the overall architecture of Code2Report, including its application components, AI agents, orchestration workflows, databases and external integrations.

It provides a shared architectural reference for all team members.

## 2. System Overview

Code2Report is an Agentic AI system designed to help software development teams maintain accurate technical documentation.

The system analyses software development activities, processes relevant information through specialised AI agents and generates structured findings for the application.

The architecture consists of three major areas:

- Application layer.
- Agent and orchestration layer.
- Data and integration layer.

## 3. Application Layer

### 3.1 Frontend

Technology: React

Responsibilities:
- Display the application dashboard.
- Present agent analysis results.
- Display processing status.
- Provide access to historical records.
- Present relevant notifications and findings.

### 3.2 Backend

Technology: Node.js

Responsibilities:
- Handle application API requests.
- Receive and process agent outputs.
- Manage application data.
- Communicate with databases.
- Provide data to the frontend.
- Handle application-level validation and errors.

## 4. Agent and Orchestration Layer

Technology: n8n

n8n is responsible for coordinating workflows, executing AI agents and integrating external services.

The system contains specialised agents owned by different team members.

Each agent must have:
- Clearly defined responsibilities.
- Defined input and output requirements.
- Appropriate tools and integrations.
- Error-handling procedures.
- Evaluation criteria.

The team-owned agent components for Leonard, Sean, Bob, Cheparti and Melvin are documented in their respective ownership directories under `n8n-agents/`. These ownership areas are part of the system architecture; component-specific implementation details remain in their individual documentation.

The actual n8n workflows are maintained in n8n and are not duplicated in this repository.

## 5. Data and Knowledge Layer

### 5.1 Supabase PostgreSQL

Responsibilities may include:
- Structured application data.
- Relational records.
- Agent memory.
- Execution and analysis records.

### 5.2 Qdrant

Responsibilities:
- Store vector embeddings.
- Support semantic retrieval.
- Provide relevant knowledge to AI agents.

Different agents may use separate collections depending on their knowledge requirements.

### 5.3 OpenAI

Responsibilities:
- AI reasoning.
- Natural language processing.
- Embedding generation.
- Structured output generation.

## 6. External Integration Layer

Potential integrations include:

| Integration | Purpose |
|---|---|
| GitHub | Repository and development information |
| Telegram | Notifications |
| OpenAI | AI models and embeddings |
| Supabase | Structured data and memory |
| Qdrant | Vector retrieval |
| n8n | Workflow orchestration |

Integration requirements must be documented in `docs/integration/`.

## 7. System Communication

The system uses defined interfaces to exchange information.

Communication may involve:
- Webhooks.
- REST APIs.
- Structured JSON.
- Database operations.
- Native n8n integrations.

Each component owner is responsible for maintaining compatible communication contracts.

## 8. Architectural Principles

All components should follow these principles:

1. Modularity: Separate responsibilities between components.
2. Maintainability: Keep implementation understandable.
3. Scalability: Allow components to evolve independently.
4. Reusability: Avoid unnecessary duplication.
5. Interoperability: Maintain consistent integration contracts.
6. Reliability: Handle failures and incomplete information.
7. Security: Protect credentials and sensitive information.
8. Traceability: Maintain relevant execution and data references.

## 9. Component Ownership

Each team member owns their assigned component and its implementation.

Shared architectural decisions and integration changes must be coordinated with affected members.

Individual component documentation should remain within its respective ownership directory.

## 10. Architecture Maintenance

This document represents the shared system architecture.

Update it when significant architectural decisions or component responsibilities change.

Distinguish between proposed architecture and verified implementation.