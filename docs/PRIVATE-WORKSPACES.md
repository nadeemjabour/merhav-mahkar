# One private research workspace per account

15 December 2026 · Local work from [PR #34](https://github.com/nadeemjabour/merhav-mahkar/pull/34) at `4df564b`. See [ADR-034](DECISION_REGISTER.md#adr-034).

## Acceptance criteria

- Bind a verified identity to exactly one approved personal workspace. Require an active membership. Keep unassigned legacy data untouched. Reject missing, disabled, mismatched and ambiguous bindings.
- Resolve web access, OAuth consent and each ChatGPT or Claude request through the same association. Keep the MCP allowlist and viewer, editor and owner roles. Avoid sharing selection across requests or reusing the old global workspace as a fallback.
- Exercise two distinct users with overlapping record IDs. Check projects, tasks, evidence, chat, backup and files. Verify write and retry behavior and denial after revocation. Keep a previous browser account's drafts separate.
- Test the database rules against isolated fixtures. Record the difference between real SQL, simulated identity providers and end-to-end tests in actual accounts. Do not use real research or activate anything remotely.
