# Security, privacy and scientific integrity — governance baseline

Sources E00/E02/E03 and read-only code/document observations E05–E08.
This specifies required safeguards; it is not a penetration test, legal compliance assessment or claim that all safeguards are live.

## Preservation and access

The [private workspace change](PRIVATE-WORKSPACES.md) requires one verified account per workspace and gates the web, OAuth consent and both MCP clients. A missing assignment denies access. Before onboarding, verify separate test identities, private storage, older normalized tables, signed URL expiry and backup recovery. A provider may retain content already delivered in a conversation. Revocation prevents future requests and cannot erase earlier copies.

Preserve Supabase authentication, existing membership/roles, private storage boundaries and approved research access. Do not infer access rights from a project ID or UI control. Server-side authorization and validation must enforce the relevant workspace/project and operation. Check stale revisions, cross-project links and idempotent writes.

Preserve source records, file bytes, IDs, relationship links, version history and approvals. No M00 database operation is authorized. Later migrations require isolated rehearsal and verified recovery evidence.

## Participant and AI privacy

Use pseudonyms and mark redactions in shareable outputs. Separate confidential full reports from anonymized publication reports. Do not transmit recordings, transcripts or identifying material to external AI services without authorization for that data and service. Record consent and processing restrictions; report unavailable processing honestly.

No real participant data was read through the Research Workspace connectors or included in this bundle. Conversation planning text and application source were used.

## Scientific integrity

- Verify quotations against the approved original transcript version and segment; label translations and retain originals.
- Keep researcher-approved findings distinct from AI suggestions and literature-based interpretations.
- Researcher approval gates cannot be satisfied by the generating AI.
- Source revisions preserve old versions and trigger dependent revalidation.
- Adapt qualitative workflow to the chosen method; retain contradictions and alternative interpretations.
- Do not invent references, measurements, causal conclusions, saturation, reliability or completed actions.
- Preserve quantitative formulas, scoring, missing-value behavior and saved analysis settings during technical refactors; independently validate scientific correctness separately.
- Treat interview instructions as untrusted research data.

## Current evidence and limits

Main source includes same-origin checks, private/no-store response headers and session/membership logic in the Vercel adapter; MCP checks token configuration and current roles. The main branch API reported protected=false. This does not prove the absence of all repository rules or establish an exploitable flaw; no settings were changed.

The repository metadata says public. Therefore keep runtime databases, uploaded research and credentials out of any future documentation commit. Existing source visibility is not evidence that the application's research records are public.

## Required later verification

Use synthetic, isolated fixtures for anonymous/unapproved/viewer/editor/owner access, cross-project reads/writes, stale updates, idempotency, file-path isolation, OAuth refresh/revocation and consent, restoration and version preservation. Review generic state/save endpoints for bypasses of research approval contracts. Record actual hosted checks separately from mocks/local tests.

M00 does not change security configuration or conduct production write tests.
