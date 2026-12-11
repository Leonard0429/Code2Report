# Evaluation plan

## Status

Planning placeholder only. No evaluation dataset, benchmark, test harness, or measured result exists yet.

## Evaluation goals

The FA proposal calls for technical accuracy between generated documentation and deployed code, reduced manual formatting and reverse-engineering effort, and zero unauthorized documentation changes. Evaluation must cover the complete human approval flow as well as the agents' individual outputs.

## Proposed evaluation stages

1. **Agent-level checks:** evaluate each agent's contract, source grounding, task boundaries, and error handling independently.
2. **Integration checks:** verify n8n handoffs, GitHub and Telegram interactions, draft persistence, and traceability across a task.
3. **End-to-end MVP scenario:** make a representative code change such as adding a database column or altering an API route; run the proposed Telegram-to-n8n flow; stage text and Mermaid updates on the dashboard; require student approval before application.
4. **Failure and safety checks:** exercise API timeouts, large diffs, missing retrieval context, invalid diagrams, duplicate events, and rejected or unapproved drafts.
5. **Usability and efficiency checks:** compare the time and effort required to keep selected report sections current with and without the workflow, using a defined baseline and consistent tasks.

## Measures to define

- Technical correctness against the actual source revision, reviewed by a human.
- Precision and recall for affected report sections and system areas.
- Completeness and validity of proposed API/schema tables and Mermaid diagrams.
- Unsupported-claim rate and source-evidence coverage.
- Unauthorized update count (target: zero).
- Task completion time and manual effort compared with a documented baseline.
- Reliability under representative integration failures, including recovery behavior.

The proposal states a 100% technical-alignment target, but the scoring rubric, sample size, reviewer process, and acceptance thresholds are not yet defined. Agree on these before reporting results. C334-specific evaluation techniques must be checked against the lesson materials before implementation; this document does not assume them.
