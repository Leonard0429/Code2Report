# Code Analysis Component

**Owner:** Leonard  
**Project:** Code2Report  
**Component:** Part B – Code Analysis

## 1. Overview

The Code Analysis component is responsible for understanding code changes detected by Part A and identifying their impact on the wider software project.

It acts as the analytical engine of Code2Report.

Its findings are returned as structured JSON for processing by Part C.

## 2. Objectives

- Understand modified source code.
- Identify affected functions, classes and methods.
- Identify dependencies and architectural implications.
- Detect API and database schema changes.
- Identify potentially outdated documentation.
- Examine available automated testing results.
- Produce structured analysis findings.

## 3. Component Architecture

Part B consists of one orchestrator and three specialist agents.

### B00 – Execute Workflow Trigger

Receives commit information from Part A and starts the analysis process.

### B01 – Code Analysis Orchestrator

Coordinates the specialist agents and consolidates their findings.

Responsibilities:
- Receive commit information.
- Distribute analysis tasks.
- Coordinate specialist agents.
- Validate and consolidate results.
- Return structured JSON.

### B02 – Code Understanding Agent

Analyses modified source code.

Responsibilities:
- Retrieve source code from GitHub.
- Identify modified functions, classes and methods.
- Retrieve related codebase context.
- Explain the purpose and implications of code changes.

### B03 – Dependency, Architecture and API Analysis Agent

Analyses the wider impact of code modifications.

Responsibilities:
- Identify affected modules.
- Examine dependencies.
- Identify API changes.
- Identify database schema changes.
- Explain architectural implications.

### B04 – Documentation and Testing Agent

Analyses documentation and available testing evidence.

Responsibilities:
- Retrieve relevant documentation.
- Identify potentially outdated documentation.
- Examine available automated test results.
- Identify potential regressions.

## 4. Knowledge Sources

The component uses two Qdrant collections.

| Collection | Purpose |
|---|---|
| `code2report_codebase` | Retrieve relevant source code |
| `code2report_documentation` | Retrieve relevant technical documentation |

Embedding configuration:

- Model: `text-embedding-3-small`
- Dimensions: 1536

Relevant metadata should be retained to support traceability.

## 5. Input

The component receives commit information from Part A.

Expected information includes:

- Repository identifier.
- Branch.
- Commit SHA.
- Commit message.
- Changed file information.
- Relevant source code or retrieval references.

The final input contract will be documented in `docs/integration/`.

## 6. Output

The component returns structured JSON containing:

- Repository and commit information.
- Code change summaries.
- Dependency impacts.
- Architecture impacts.
- API changes.
- Database changes.
- Documentation impacts.
- Available testing findings.
- Overall analysis summary.

The final JSON contract must be agreed upon with the Part C integration owner.

## 7. Dependencies

| Dependency | Purpose |
|---|---|
| GitHub | Retrieve commit and source code information |
| n8n | Execute and coordinate analysis |
| OpenAI | AI reasoning and embeddings |
| Qdrant | Codebase and documentation retrieval |
| Supabase PostgreSQL | Structured information and agent memory |
| GitHub Actions | Retrieve available automated testing results |

Some integrations remain planned and must be verified before being considered operational.

## 8. Implementation Principles

- Use native n8n integrations where available.
- Ground analysis in actual source code and retrieved documentation.
- Avoid unsupported assumptions.
- Maintain structured JSON outputs.
- Keep specialist responsibilities separated.
- Validate outputs before passing them to Part C.
- Record limitations when information is unavailable.

## 9. Evaluation

The component should be evaluated using:

- Code understanding accuracy.
- Dependency identification accuracy.
- API change identification accuracy.
- Documentation impact identification accuracy.
- RAG retrieval relevance.
- JSON validity.
- Workflow reliability.
- Execution time.

Measured results must be recorded separately from proposed evaluation targets.

## 10. Implementation Status

The architecture and requirements are defined progressively.

Individual integrations, parsers, retrieval mechanisms and analysis capabilities must be verified through implementation and testing.

This README describes the intended component architecture, not a claim that every capability has been completed.