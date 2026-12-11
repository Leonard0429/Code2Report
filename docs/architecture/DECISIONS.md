# Architecture decisions and open questions

This document records decisions supported by the Code2Report FA proposal and separates them from implementation details that still need evidence or team agreement. The C334 lesson materials were not needed to establish this repository foundation; lesson-specific implementation techniques remain unverified.

## Decisions established by the proposal

| Topic | Decision | Basis |
| --- | --- | --- |
| Product shape | A web application with a Telegram assistant for initiating and reviewing synchronization work. | The proposed solution and core application flow. |
| Frontend | React web dashboard for monitoring changes and reviewing/approving generated updates. | Proposed technology components. |
| Backend | Node.js and Express for authentication, request validation, and integration with orchestration. | Proposed technology components. |
| Orchestration | n8n coordinates the five agents and communication between components. | Proposed technology components and agentic analysis flow. |
| Data and storage | Supabase PostgreSQL and Storage hold report drafts, user information, approvals, and code retrieval data. | Proposed technology components. |
| AI | OpenAI API supports code analysis and proposed technical documentation generation. | Proposed technology components. |
| GitHub | Use GitHub REST APIs and MCP integration to retrieve repository changes. | Proposed solution and Git Commander responsibilities. |
| Diagram format | Mermaid.js is the proposed format for ERDs and system sequence diagrams. | Architecture & Diagram Agent responsibilities. |
| Agent boundaries | Git Commander, Code Analysis, Discrepancy & Routing, Technical Documentation, and Architecture & Diagram have the responsibilities summarized in the root README. | Agent definitions in the FA proposal. |
| Approval safety | Generated changes are drafts; a student reviews and approves updates before they are applied. | Human-in-the-loop flow and success criteria. |
| MVP direction | Demonstrate an end-to-end code modification flow with Telegram, n8n routing, and staged text and diagram updates in the dashboard for approval. | Week 10 MVP scope. |

## Open questions to resolve before implementation

| Question | Why it matters | Status |
| --- | --- | --- |
| What exact schemas will agents use for inputs, outputs, errors, and task state? | Enables independent agent evaluation and reliable n8n handoffs. | Open; define with the team before integration. |
| How will GitHub authorization work (OAuth app, GitHub App, or another approved flow), and what repository permissions are required? | Affects user consent, token handling, and least-privilege access. | Open. |
| How will Telegram identities link to dashboard users and repositories? | Needed for a consistent approval identity and session model. | Open. |
| Which Supabase schema, access policies, and storage layout will hold reports, approval records, and repository context? | Protects user data and keeps drafts traceable. | Open. |
| Which vector search extension/provider, embedding model, chunking strategy, and refresh policy will support RAG? | The proposal names vector search and embeddings but does not specify these choices. | Open; verify technical and lesson constraints. |
| What source formats and report versions will be supported for reading, comparison, and update export? | Determines how proposed edits map to report sections and files. | Open. |
| Which n8n deployment model, webhook security, retries, and timeout policies will be used? | Affects availability and safe external-trigger handling. | Open. |
| How will Mermaid diagrams be validated and how will generated failures be shown to students? | The proposal calls for syntax validation and a text fallback. | Open. |
| What numeric acceptance thresholds and representative test cases define technical accuracy and time savings? | The proposal gives high-level success criteria but no measurement protocol. | Open; define in the evaluation plan. |
| Which implementation methods taught in C334 apply to retrieval, tools, memory, orchestration, and evaluation? | This foundation does not have the C334 lesson materials. | Verify against lesson materials before implementation; do not assume a technique. |

## Decision log

Record future decisions with the date, context, selected option, alternatives considered, and consequences. Update the status above when a question is resolved. Keep proposal commitments distinct from implementation choices and measured results.
