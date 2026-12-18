# Code2Report – System Integration Specifications

## 1. Purpose

This document defines the integration architecture and communication standards across the entire Code2Report system.

It establishes how individual components, agents, databases and application services exchange information.

These standards apply to all team members and their respective components.

## 2. Integration Architecture

Code2Report consists of several interconnected components:

- GitHub
- n8n workflows and AI agents
- Frontend application
- Backend services
- Supabase PostgreSQL
- Qdrant vector database
- OpenAI services
- Telegram notifications

Each component must follow agreed integration contracts to ensure compatibility.

## 3. Agent-to-Agent Communication

Individual AI agents may exchange information through structured outputs.

Requirements:

- Use consistent JSON structures.
- Define required and optional fields.
- Validate outputs before passing them downstream.
- Include execution status where appropriate.
- Handle missing or incomplete information.
- Preserve relevant source references.

Each agent owner is responsible for documenting their component's input and output requirements.

## 4. n8n Integration

n8n acts as the workflow orchestration platform.

It coordinates:
- Workflow triggers.
- Agent execution.
- Data processing.
- External integrations.
- Result delivery.

Implementation should prioritise native n8n integration nodes where available.

Actual workflow implementations remain in n8n rather than being duplicated in this GitHub repository.

## 5. GitHub Integration

GitHub provides source code and version-control information.

Potential integration capabilities include:
- Commit detection.
- Source code retrieval.
- Changed-file information.
- Repository information.
- Pull request information.
- Automated testing results.

Individual component owners should document the GitHub information their components require.

## 6. Backend Integration

The backend acts as the application's service layer.

Responsibilities may include:
- Receiving workflow results.
- Validating incoming data.
- Storing structured information.
- Providing APIs to the frontend.
- Managing application-level operations.

The backend should not duplicate orchestration responsibilities already handled by n8n.

## 7. Frontend Integration

The frontend communicates with the backend through defined API endpoints.

It is responsible for presenting:
- Project information.
- Agent analysis results.
- Processing status.
- Historical records.
- Notifications and relevant findings.

The frontend should consume validated backend responses rather than directly accessing internal agent workflows.

## 8. Database Integration

### Supabase PostgreSQL

Used for structured application data, relational records and agent memory where required.

### Qdrant

Used for vector storage and semantic retrieval.

Different components may use different collections depending on their knowledge requirements.

Database ownership, schemas and access requirements must be documented.

## 9. External Service Integration

External services may include:

- OpenAI for AI models and embeddings.
- Telegram for notifications.
- GitHub for repository operations.

Use appropriate native integrations where available.

Credentials must be managed securely through environment variables or the relevant platform's credential management.

## 10. JSON Contract Standards

All components exchanging structured information should define:

- Contract name.
- Purpose.
- Required fields.
- Optional fields.
- Data types.
- Example payload.
- Error responses.
- Contract version where necessary.

Changes to shared contracts must be communicated to affected component owners.

## 11. Error Handling and Reliability

All integrations should account for:

- Invalid inputs.
- Missing fields.
- Invalid JSON.
- Authentication failures.
- External service failures.
- Database connection failures.
- Workflow execution failures.
- Incomplete agent responses.

Errors should be logged appropriately and handled without silently producing misleading results.

## 12. Security

- Never expose credentials in JSON payloads or logs.
- Use secure authentication.
- Apply appropriate access permissions.
- Validate external inputs.
- Avoid transmitting unnecessary sensitive information.

## 13. Integration Ownership

Each team member is responsible for documenting and maintaining the integration requirements of their assigned component.

Shared integration changes must be coordinated with affected team members.

## 14. Documentation Maintenance

This document should be updated as the system architecture and integrations evolve.

Planned integrations must be distinguished from implemented and verified integrations.