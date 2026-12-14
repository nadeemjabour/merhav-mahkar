# Q0 approval and review of changes

14 December 2026 · Local work on top of `48d1aec`. See [ADR-028](DECISION_REGISTER.md#adr-028) and [Prompt 3.1](QUALITATIVE_REQUIREMENTS.md). GitHub updates, deployment, real research data and Q1–Q5 implementation remain outside this work.

## Acceptance checks

1. Record an approver on each new approval, together with its existing server timestamp and version. Use the authenticated account when available. Ignore client claims to a verified identity. Require a clearly labeled, self-reported name or initials otherwise. Preserve viewer restrictions. Drafts require no identity. Earlier versions must never acquire an invented approver.
2. Automatically associate every item ID with its analysis route and the chosen method in that version. Show the qualitative part and separate quantitative work for mixed questions. Preserve unresolved items and avoid inventing a quantitative test. Accept changes only through the existing validated setup action.
3. Compare the current study, draft and last approval. Identify changed or removed items and changes to evidence, method or context. Alert the researcher to affected work and withhold readiness on stale wording or pending changes. Require an explicit review tied to the previous version before approving a changed setup. Preserve the original approval and transcript versions and prevent stale or cross-study saves.
4. Verify the shared rules, hosted and local requests, backup and restore, and the browser in three languages, two themes and both layout directions. Use isolated synthetic data.
