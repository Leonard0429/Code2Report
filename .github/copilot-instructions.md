# Code2Report – Shared Copilot Instructions

## 1. Project Context

Code2Report is an Agentic AI system designed to help software development teams maintain accurate technical documentation through automated code analysis.

The system integrates:
- GitHub
- n8n
- AI models
- Qdrant
- Supabase PostgreSQL
- React
- Node.js
- Telegram

These technologies form the agreed project direction. Implementation details may evolve as development progresses.

## 2. General Coding Standards

All contributors must:

- Write clean, readable and maintainable code.
- Follow modular development practices.
- Use meaningful variable, function and component names.
- Avoid unnecessary dependencies.
- Reuse existing functionality where appropriate.
- Validate inputs and outputs.
- Implement appropriate error handling.
- Avoid hardcoding credentials and API keys.
- Use environment variables for sensitive configuration.
- Keep implementation consistent with the existing architecture.

## 3. Integration Standards

- Follow agreed integration contracts.
- Use structured JSON for communication between components where appropriate.
- Maintain consistent data formats.
- Avoid duplicating functionality between services.
- Document integration requirements.
- Coordinate changes that affect other components.

## 4. Git Collaboration Standards

- Develop using individual feature branches.
- Do not commit directly to main.
- Use meaningful commit messages.
- Keep commits focused on specific changes.
- Submit changes through pull requests.
- Do not overwrite another contributor's work.
- Never force-push shared branches.
- Check Git status before committing.

## 5. Documentation Standards

Important components should have documentation covering:

- Purpose and responsibilities.
- Dependencies.
- Configuration.
- Setup instructions.
- Integration requirements.
- Known limitations.

Documentation must reflect actual implementation status.

Do not describe planned functionality as completed functionality.

## 6. Testing Standards

- Test important functionality.
- Validate API responses.
- Validate JSON structures.
- Test error-handling behaviour.
- Verify integrations before declaring them operational.
- Report actual test results.

Never claim that a feature works without verification.

## 7. Security Standards

- Never expose API keys, access tokens or passwords.
- Do not commit `.env` files.
- Validate external inputs.
- Avoid exposing sensitive information in logs.
- Follow least-privilege principles when configuring integrations.

## 8. Development Behaviour

Before modifying files:

1. Inspect the relevant project files.
2. Understand the existing implementation.
3. Identify affected components.
4. Explain significant implementation decisions.
5. Implement only the requested scope.
6. Run relevant tests.
7. Report modified files and verification results.

## 9. Team Ownership

Each member is responsible for their designated development directory.

Do not modify another member's private implementation or instructions without permission.

Shared architecture and integration changes must be coordinated with the team.

## 10. General Principle

Prioritise correctness, simplicity, maintainability and compatibility with the overall Code2Report architecture.

Do not introduce unnecessary frameworks, services or abstractions.