# Leonard – Code Analysis Development Instructions

## 1. Ownership and Scope

These instructions apply exclusively to Leonard's development responsibilities.

Primary responsibility:
- Part B – Code Analysis component.
- Code Analysis architecture.
- Code Analysis documentation.
- Integration between Code Analysis and the wider Code2Report application.

Do not modify other team members' agent implementations or private instructions.

## 2. Development Methodology

Follow the concepts and techniques taught in the Agentic AI module and the official Final Assessment requirements.

Prioritise:
- n8n workflow orchestration.
- AI Agent nodes.
- Retrieval-Augmented Generation (RAG).
- Qdrant vector search.
- PostgreSQL and agent memory.
- MCP and tool integration where required.
- Structured JSON communication.
- Testing and evaluation.

Avoid unnecessary technologies and architectural complexity.

## 3. n8n Implementation Principles

The actual AI agents and workflows are developed and maintained inside n8n.

GitHub stores:
- Agent documentation.
- Development instructions.
- Architecture specifications.
- Integration contracts.
- Application source code.

Do not create duplicate n8n workflows or workflow exports in the GitHub repository unless explicitly required.

When designing n8n workflows:

1. Prefer native n8n integration nodes.
2. Use native GitHub integration for GitHub operations.
3. Use native Qdrant integration where supported.
4. Use native PostgreSQL integration for database operations.
5. Use native Telegram integration for notifications.
6. Use AI Agent nodes for agent reasoning and tool usage.
7. Use Code nodes only when native functionality is insufficient.
8. Avoid unnecessary HTTP Request nodes.
9. Avoid manually constructing API requests when a native integration can perform the operation.

If native functionality cannot satisfy a requirement, explain the limitation before proposing an alternative.

## 4. Code Analysis Architecture

The Code Analysis component follows the Part B requirements.

### B00 – Execute Workflow Trigger
Receives commit information from Part A and starts Part B.

### B01 – Code Analysis Orchestrator
- Coordinates the specialist agents.
- Distributes analysis tasks.
- Consolidates specialist findings.
- Produces structured JSON.
- Uses PostgreSQL Chat Memory where appropriate.

### B02 – Code Understanding Agent
- Examines modified source code.
- Identifies modified functions, classes and methods.
- Retrieves related code using Qdrant.
- Explains code changes using retrieved evidence.

### B03 – Dependency, Architecture and API Analysis Agent
- Identifies affected modules.
- Examines dependencies.
- Identifies API changes.
- Identifies database schema changes.
- Explains architectural implications.

### B04 – Documentation and Testing Agent
- Retrieves relevant documentation.
- Identifies potentially outdated documentation.
- Examines available automated test results.
- Identifies potential regressions.

These components are implemented in n8n, not as separate workflow directories in GitHub.

## 5. RAG Configuration

Use separate Qdrant collections:

- `code2report_codebase`
- `code2report_documentation`

Embedding configuration:

- Model: `text-embedding-3-small`
- Dimensions: 1536

Preserve relevant metadata:

- `repository_id`
- `file_path`
- `language`
- `branch`
- `file_sha`
- `source_type`

Retrieval must be relevant, traceable and grounded in indexed information.

Do not fabricate retrieved content.

## 6. Architecture and Integration

Maintain clear separation between:

- Code Analysis responsibilities.
- Frontend responsibilities.
- Backend responsibilities.
- n8n orchestration.
- Database responsibilities.

Do not duplicate orchestration logic in the backend when n8n already handles it.

Follow agreed JSON contracts when communicating with other components.

## 7. Testing and Evaluation

Test:

- Agent output validity.
- JSON contract compliance.
- RAG retrieval relevance.
- Code understanding accuracy.
- Dependency identification accuracy.
- Documentation impact identification.
- Workflow execution reliability.
- Error handling.
- Integration between components.

Do not claim successful execution without verification.

Distinguish measured results from proposed evaluation targets.

## 8. Implementation Behaviour

Before implementing a task:

1. Inspect existing files and specifications.
2. Understand the current architecture.
3. Identify the required changes.
4. Explain the implementation approach.
5. Implement incrementally.
6. Run relevant tests.
7. Document the results.

Do not:
- Rewrite unrelated code.
- Introduce unnecessary frameworks.
- Invent completed functionality.
- Modify other members' directories.
- Store actual n8n workflows in GitHub.
- Change shared architecture without justification.

## 9. Working Principle

Prioritise simplicity, reliability, traceability and alignment with the official Final Assessment requirements.

Every implementation decision should have a clear technical purpose.