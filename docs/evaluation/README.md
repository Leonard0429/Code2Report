# Code2Report – Testing and Evaluation Framework

## 1. Purpose

This document establishes the shared testing and evaluation framework for Code2Report.

It defines how application functionality, AI agents, integrations, retrieval mechanisms and overall system reliability should be evaluated.

All team members must follow these standards when evaluating their assigned components.

## 2. Evaluation Objectives

The evaluation process aims to determine whether Code2Report:

- Performs its intended functions correctly.
- Produces accurate and relevant AI-generated outputs.
- Retrieves appropriate information from knowledge sources.
- Maintains consistent communication between components.
- Handles errors and unexpected inputs appropriately.
- Provides reliable results to users.

## 3. Evaluation Categories

### 3.1 Functional Testing

Verify that individual features operate according to their requirements.

Examples:
- Correct application behaviour.
- Successful workflow execution.
- Correct processing of inputs.
- Successful database operations.
- Correct notification delivery.

### 3.2 AI Agent Evaluation

Evaluate each agent according to its assigned responsibilities.

Common evaluation dimensions:

- Task completion accuracy.
- Output relevance.
- Instruction adherence.
- Reasoning consistency.
- Tool usage correctness.
- Structured output validity.
- Error-handling behaviour.

Each agent owner must define additional metrics relevant to their agent's purpose.

### 3.3 RAG Evaluation

For agents using Retrieval-Augmented Generation, evaluate:

- Retrieval relevance.
- Retrieval accuracy.
- Context completeness.
- Source traceability.
- Retrieval latency.
- Grounded response accuracy.

### 3.4 Integration Testing

Verify communication between components.

Examples:
- Agent-to-agent communication.
- n8n-to-backend communication.
- Backend-to-frontend communication.
- Database connectivity.
- External service integrations.

### 3.5 Application Testing

Evaluate the frontend and backend.

Frontend:
- Interface functionality.
- Data presentation.
- Navigation.
- Error and loading states.

Backend:
- API correctness.
- Input validation.
- Database operations.
- Error responses.
- Security controls.

### 3.6 Reliability Testing

Evaluate the system under unexpected conditions.

Examples:
- Missing inputs.
- Invalid JSON.
- Failed API requests.
- Database connection failures.
- Agent execution failures.
- Empty retrieval results.
- Incomplete responses.

## 4. Evaluation Metrics

The following metrics may be used where appropriate.

| Metric | Purpose |
|---|---|
| Accuracy | Correctness of predictions or findings |
| Precision | Proportion of identified results that are correct |
| Recall | Proportion of actual relevant results successfully identified |
| F1-score | Balance between precision and recall |
| JSON validity | Proportion of outputs satisfying the required schema |
| Retrieval relevance | Quality of retrieved information |
| Task completion rate | Proportion of successfully completed tasks |
| Execution time | Time required to complete an operation |
| Error rate | Frequency of failed operations |

Not every metric applies to every component. Each team member should select appropriate metrics.

## 5. Testing Methodology

Each component should follow a consistent testing process:

1. Define the functionality being tested.
2. Establish test inputs.
3. Define expected results.
4. Execute the component.
5. Record actual results.
6. Compare actual and expected results.
7. Calculate relevant metrics.
8. Document failures and limitations.

## 6. Test Evidence

Evaluation should be supported by evidence such as:

- Test cases.
- Input datasets.
- Expected outputs.
- Actual outputs.
- Screenshots.
- Execution logs.
- Metric calculations.
- Error records.

## 7. Individual Component Evaluation

Each team member is responsible for evaluating their assigned component.

Their evaluation should document:

- Component objectives.
- Test methodology.
- Test cases.
- Evaluation metrics.
- Results.
- Limitations.
- Improvement opportunities.

Individual evaluation documentation should remain within the respective component's ownership directory.

## 8. End-to-End System Evaluation

The complete Code2Report system should also be evaluated.

End-to-end testing should verify:

- Successful information flow across components.
- Correct agent coordination.
- Consistent JSON communication.
- Successful data storage and retrieval.
- Correct application presentation.
- Reliable notification delivery.

## 9. Reporting Standards

All evaluation reports must:

- Use actual measured results.
- Explain the testing methodology.
- Identify limitations.
- Distinguish measured results from proposed targets.
- Avoid unsupported claims.
- Include evidence where available.

## 10. Evaluation Maintenance

This document establishes the shared evaluation framework.

Update it when the project introduces significant new components, evaluation methods or system requirements.