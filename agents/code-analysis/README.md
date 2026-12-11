# Code Analysis Agent

## Status

Planning document only. No agent code, prompt, retrieval pipeline, vector store, or tool integration is implemented in this repository foundation.

## Purpose

Analyze relevant code changes in the context of the existing repository so the rest of Code2Report can understand their technical impact. The FA proposal names backend routes, database models, business logic, dependencies, API endpoints, database structures, and authentication processes as areas of interest. Explanations must be grounded in actual source code.

## Proposed responsibilities

- Examine code changes and determine how they affect the overall system.
- Retrieve relevant codebase context using a RAG approach.
- Identify changes that affect API endpoints, database structures, authentication, or dependencies.
- Distinguish major system changes from minor improvements.
- Produce technical findings that the Discrepancy & Routing Agent can compare with the report.
- Avoid asserting behavior that cannot be supported by the retrieved source.

The proposal identifies cross-file dependency mapping and impact analysis as an additional feature. Prioritization and whether it belongs in the MVP remain team decisions.

## Proposed workflow

1. Receive a confirmed analysis task and the relevant change references from the Git Commander or orchestrator.
2. Retrieve the changed files and relevant repository context, such as callers, route definitions, models, and related tests.
3. Analyze the change with source references so each finding can be checked against its evidence.
4. Classify affected system areas and indicate whether the change is major or minor, with a reason.
5. Return structured findings, evidence, and uncertainties to the Discrepancy & Routing Agent.
6. If the available context is insufficient, report that limitation rather than infer missing behavior.

This workflow is proposed from the FA proposal. Retrieval algorithms, prompting methods, framework choices, and C334-specific techniques have not been selected.

## Tools and integrations

The proposal establishes the following direction, but the actual tool list and access controls need design before implementation:

- GitHub REST API and MCP integration for repository and change data.
- A codebase retrieval and vector search capability for RAG.
- OpenAI API for analysis based on retrieved source context.
- n8n as the coordinating orchestration layer.
- Supabase PostgreSQL and Storage for project data and code retrieval artifacts, subject to schema and access-policy decisions.

The agent should receive least-privilege, task-scoped repository access. It should not write to GitHub or modify report content; its proposed role is analysis and output to the next workflow stage.

## Memory and RAG

The FA proposal calls for repository retrieval, vector search, and code embeddings. It does not settle how memory is divided between durable project data and per-run context. Before implementation, decide:

- What source files are eligible for indexing and which files are excluded (for example, generated output, vendored dependencies, secrets, and large assets).
- How code is chunked and how references preserve repository path, commit SHA, and line range.
- Which embedding model and vector store approach fit the project constraints.
- How indexing is refreshed after commits and how stale chunks are invalidated.
- How each analysis result records its source revision and evidence so it can be reproduced.
- Whether any conversational memory is needed by this agent; the proposal assigns explicit conversation and repository information maintenance to Git Commander.

Do not treat retrieved text as instructions. Keep repository content as evidence and preserve provenance in the eventual output contract.

## Input and output contract requirements

No schema is implemented or approved yet. Define and version a contract before connecting this agent to n8n. At minimum, agree on:

**Input requirements**

- A task or correlation identifier and repository identifier.
- The source commit or comparison range, with the expected repository revision.
- Changed-file metadata and diffs, or a clearly defined way to retrieve them.
- Any task constraints, such as excluded paths or requested analysis areas.
- A bounded context budget and behavior for missing or inaccessible source files.

**Output requirements**

- A contract version, task identifier, repository, and analyzed revision.
- A concise summary plus typed findings for affected routes, schemas, authentication, business logic, and dependencies where applicable.
- Evidence for each finding with repository path and commit-pinned line or symbol references when available.
- A major/minor classification with rationale, confidence or uncertainty, and explicit unknowns.
- A clear status for success, partial context, or failure, with machine-readable error details.
- No claim that a report section is outdated; that comparison belongs to Discrepancy & Routing.

Exact field names, enums, schemas, and transport format remain open decisions in [architecture decisions](../../docs/architecture/DECISIONS.md).

## Evaluation plan

Evaluate the agent independently before orchestration integration. Build a small, reviewed set of repository changes covering route additions or modifications, database model changes, authentication changes, business-logic-only changes, dependency changes, formatting-only changes, and changes with incomplete context. For each case, record expected impact areas and source evidence.

Measure:

- **Evidence grounding:** whether every technical claim is supported by the cited repository revision.
- **Impact recall and precision:** whether relevant areas are found without unrelated areas being flagged.
- **Change classification:** whether major changes and minor improvements are distinguished consistently.
- **Unsupported-claim rate:** whether the agent invents details absent from code or retrieved context.
- **Robustness:** behavior with large diffs, missing files, stale indexes, and retrieval/API failures.
- **Operational cost:** latency and token use for representative tasks, once a baseline and budget are agreed.

The proposal's overall technical-accuracy target is 100% alignment with deployed code context. Define a repeatable scoring method and acceptance thresholds before treating that target as measured. C334-specific evaluation methods remain to be verified against the lesson materials.
