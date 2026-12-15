# One private research workspace per account

15 December 2026 · Local work from [PR #34](https://github.com/nadeemjabour/merhav-mahkar/pull/34) at `4df564b`. See [ADR-034](DECISION_REGISTER.md#adr-034).

## Acceptance criteria

- Bind a verified identity to exactly one approved personal workspace. Require an active membership. Keep unassigned legacy data untouched. Reject missing, disabled, mismatched and ambiguous bindings.
- Resolve web access, OAuth consent and each ChatGPT or Claude request through the same association. Keep the MCP allowlist and viewer, editor and owner roles. Avoid sharing selection across requests or reusing the old global workspace as a fallback.
- Exercise two distinct users with overlapping record IDs. Check projects, tasks, evidence, chat, backup and files. Verify write and retry behavior and denial after revocation. Keep a previous browser account's drafts separate.
- Test the database rules against isolated fixtures. Record the difference between real SQL, simulated identity providers and end-to-end tests in actual accounts. Do not use real research or activate anything remotely.

## What changes

The existing Vercel setting `RESEARCH_WORKSPACE_ID` identifies the site. Keep its value. [Web access and consent](../api/workspace.mts) ask Supabase for the session's own assignment using `public.current_private_workspace`. [MCP](../api/mcp.mts) validates the client, audience, scope, expiry and identity with the issuer, then uses the [restricted database adapter](../server/mcp-database.mts). Both paths validate the returned user, site, role and workspace. MCP also requires explicit enablement. No browser parameter, project ID, tool argument or email determines ownership.

The [migration](../supabase/migrations/20261215175814_private_research_workspaces.sql) creates one unique assignment per user and workspace. A confirmed, active account and current membership are mandatory. Row policies cover workspace and member visibility, state, conversations, recovery objects and the private file prefix. Each MCP read checks the pairing again. Writes lock the assignment, allowlist, member and account rows before the versioned update. Account lookup runs on every request. An old email approval can no longer restore a revoked membership.

The browser scopes draft keys by workspace and user. A hosted page sends its account fingerprint on same-origin API requests. The server rejects a mismatched fingerprint and requires one for writes. The fingerprint detects stale pages. Cookies, identity verification and database authorization control access. Old account-neutral drafts stay untouched. Use separate OS and browser profiles on shared computers. Local draft storage, files already downloaded and earlier assistant replies may still exist on a device or in the provider's history.

The optional Supabase-protected SQLite folder requires the owner's `RESEARCH_LOCAL_USER_ID`. Use a separate folder for each researcher. Do not repoint a populated folder to somebody else. The offline loopback app and the owner-only Sites Worker remain single-user systems.

## Before hosted use

1. Obtain separate authorization for staging and for any later live change. Back up the database, role grants, policies, identity links and private file bytes. Rehearse restore in isolation and compare record counts, references, file hashes, versions and approvals. Plan a maintenance window with access and writes paused.
2. Verify the original private import schema, missing from this public repository. Audit its tables, views, RPCs, policies, file grants, signed links, realtime subscriptions and any earlier copies. Keep archived research inaccessible to unapproved clients. Check that `auth.uid()` reflects the verified ID, Storage has RLS, `research-files` is private and existing permissive policies allow the intended member operations. Keep `research_private` and `research_mcp` outside the exposed Data API schemas. Confirm the migration owner can install policies and read the required account and membership columns.
3. In isolated staging, confirm [runtime](../supabase/migrations/20261126_runtime.sql) and [MCP](../supabase/migrations/20261206120000_mcp_access.sql) migrations are present before the private migration. Review differences from the recorded schema first. Use a transaction. No automatic assignment occurs. Applying the SQL alone leaves users pending. Publishing the web code alone leaves the new lookup unavailable.
4. Create fictional confirmed accounts and separate, newly created, empty workspace rows using the site's normal administrator procedure. Check each Auth UUID independently of email. A database administrator can use the following parameterized call for a fresh workspace. Bind the site UUID, fresh workspace UUID, verified user UUID, role and MCP permission in that order.

```sql
select research_private.enroll_empty($1::uuid,$2::uuid,$3::uuid,$4::text,$5::boolean);
```

The helper accepts viewer, editor or owner, defaults MCP to off and creates the initial empty state in the same transaction. It rejects existing runtime objects, memberships, email grants, file prefixes or MCP approval. Use an independently verified new workspace row. The helper cannot inspect untracked historical import tables.

5. For an existing workspace, review the entire inventory including deleted files, conversations, drafts, backups and evidence. Assign the workspace as a whole only after its sole ownership is documented and competing permissions have been reviewed. An administrator can then insert the approved `(site_id,workspace_id,user_id)` into `research_private.assignments` with the corresponding membership. Review old allowlist entries before enabling MCP. Remove stale entries and opt in only approved personal workspace IDs. Never bind a mixed workspace to one person. Leave mixed records unassigned pending a separately reviewed split and recovery plan.
6. Verify both [assistant connections and all four account/client combinations](MCP-USER-CHECKS.md) in staging. Check web and direct data access, recovery, actual token refresh and revocation. A missing study or an unexpected study blocks release. Require sign-off before a coordinated production rollout. Check private access again before reopening enrollment.

## Revocation and recovery

Disable an assignment with an administrator update to `enabled=false` for the approved user and workspace. The next access check denies the account. Remove its workspace from `research_mcp.allowed_workspaces` to disable only MCP. Revoke active sessions and both provider authorizations where appropriate. Account for previously issued signed links and material already returned. Keep ownership history intact. The assignment guard prevents deletion and reassignment. Plan any required account erasure separately with the data owner.

If verification fails, keep hosted requests paused. Preserve post-cutover changes and compare them against the snapshot. Rehearse any rollback in an isolated restore. Recover compatible code, database, policies and files together and verify access using both test identities before reopening. Do not return independent researchers to the older shared configuration. Closing an unmerged PR requires no database operation.

## Local evidence

Implementation `9cfab95` on Linux passed `npm run typecheck`, `node scripts/compile.cjs`, the build and `npm run verify`. All 223 tests passed on Node 24.22.3 and Node 22.17.0, including a clean checkout with automatic CRLF conversion and a locked offline install. No new npm dependency is required.

After the build, run `node scripts/check-private-workspaces.cjs` as a non-root user with PostgreSQL server tools on PATH. The [fixture](../scripts/check-private-workspaces.cts) starts a disposable Unix-socket cluster, builds a synthetic prerequisite schema and applies all three migrations. It exercises web, ChatGPT and Claude handlers with simulated Auth and REST transport and real database roles, policies and queries. Both Node versions passed with PostgreSQL 17.12. The Ubuntu CI job includes this check. Supabase CLI 3.6.0 database advisors against an isolated migrated fixture reported no warnings or errors. The two administrator-only tables intentionally have RLS with no client access policies. This test cannot certify the site's untracked import schema or managed Supabase services.

An isolated headless Chromium run checked simultaneous tabs, draft key separation, task-draft cleanup, reload on account change and rejection of a stale POST with HTTP 409. The tests used fictional content. There was no provider sign-in, production data access, migration or deployment.
