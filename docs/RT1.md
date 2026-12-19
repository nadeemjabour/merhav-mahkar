# RT1 · Read-only change detection

19 December 2026 · [Master Plan v1.2](MASTER_PLAN.md#synchronization) · [Scope](../APPROVALS.md) · [ADR-042](DECISION_REGISTER.md#adr-042)

Implemented in an isolated local copy of [RT0](RT0.md) for Nadeem's test site. No hosted release. The browser still needs a manual refresh to display external edits. There is no automatic request loop, subscription, draft replacement or UI change.

## Contract

1. A signed-in test page loads `GET /api/state` with its existing `X-Research-Scope` header. The [web handler](../api/workspace.mts) adds `X-Research-State-Version` to a successful scoped response using the storage version that came with that very snapshot. A save between that read and the first check remains detectable.
2. A caller can issue `GET /api/state-version` with the same page scope and session. It accepts no query parameters. The site, configured app and Supabase origin must match [the test guard](../server/email-link.mts). A supplied Vercel project ID must match too. Local authorization-only mode is excluded. Requests with a foreign origin or a fetch-site value other than same-origin are denied.
3. The handler verifies the access cookie with Auth and resolves the user's current private workspace through the existing membership RPC. The page scope binds the request to that user and workspace. The [storage adapter](../server/supabase-bucket.mts) uses the user's bearer under RLS to select only `version` for the resolved workspace and `state.json`, with a limit of one. The version route returns before loading any research JSON or the Worker.
4. Success returns one JSON field, `version`, with a 43-character opaque value. The body is 57 bytes before transport encoding. The response is private and cannot be cached. The value binds scope, role and storage UUID. Compare for equality only. The value grants no access. A change can indicate a save anywhere in the workspace or a role change. It does not identify the record or the writer.
5. Compare with the version of the snapshot actually displayed. A missing or invalid baseline is unknown. Only a matching pair confirms unchanged state at the moment of the read. On a difference, a future client will need a fresh authorized read before it can safely adopt a new baseline. Existing conditional writes and conflict checks still apply.

The storage UUID can change while the numeric snapshot revision stays the same. The revision is inside JSONB. Reading the version column avoids pulling that document into the function. In the successful fixture each check uses one browser request and three provider requests for identity, membership and version. Actual hosted latency and billing remain unmeasured.

| Response | Meaning |
| --- | --- |
| 400 / 405 | Query supplied or method other than GET |
| 401 | Missing or expired access. The check never refreshes credentials or sets cookies. Foreground authentication retains its normal renewal flow. |
| 403 | Cross-origin request or no valid private assignment |
| 404 | Test guard disabled |
| 409 | Missing or changed page scope. The existing account-change header is set. |
| 503 | Unavailable configuration, ambiguous membership or unavailable version, including a denied or missing row |
| Other failure | Treat as unknown. Never assume unchanged, replace a draft or retry with broader permissions. |

## Verification

Base commit `c9a1c645414ddb17e24e270faec376fa4603d6a0`. RT0 tree `8e1ca1081ef77bc69743bc111b78f6b8c0c52ec3`. The private recovery manifest identifies the RT1 tree. The original test alias still pointed to the same READY deployment and all 48 input identifiers matched RT0. The local LF build reproduced the Worker and five static assets. Relative to RT0, only the two web runtime modules changed. The deployment-specific configuration remains separate. OAuth, email sign-in, the MCP service, dependencies, SQL and the user interface were preserved.

**Hosted checks were metadata only.** In the designated Supabase test project, read-only catalog checks confirmed a UUID version column, RLS, member and private read policies, and column read permission for authenticated users with anonymous access denied. An authenticated-role `EXPLAIN` with a fictional workspace ID planned an index scan on the workspace and key primary key. Its output was only the version column, with membership and session restrictions present. The query was never executed against the records. These checks do not establish end-to-end account isolation in a deployed RT1 build.

**Local verification used synthetic fixtures.** Both Linux runs used the existing lockfile and TypeScript 7.0.2. Node 22 used a separate checkout with `core.autocrlf=true` to exercise Windows line endings. No native Windows or GitHub Actions run was performed.

| Check | Node 24.22.3 | Node 22.17.0 |
| --- | ---: | ---: |
| `npm run typecheck` and `node scripts/compile.cjs` | Passed | Passed |
| `npm run verify` | 263 passed | 263 passed |
| `npm run test:vercel` (included above) | 111 passed | 111 passed |
| [New server tests](../test-state-version.mts) (included above) | 11 passed | 11 passed |
| Separate intercepted Chromium suites | 13 passed | 13 passed |

The new tests use in-memory Auth and storage with the application handlers. ChatGPT and Claude client fixtures each updated one synthetic study through the MCP handler. A second account's version remained unchanged. Retrying either edit with the same idempotency key caused no additional write. Tests also cover a save during the initial read, simultaneous accounts with identical storage versions, role changes, revocation, expired sessions, workspace reassignment, stale pages, invalid methods, malformed replies and storage failures. No full-state fallback is allowed.

After `npm run build`, run `node --test test-state-version.mjs` for the focused suite. For the optional [two-session browser case](../tests/browser/state-version.mts) and [email checks](../tests/browser/email-link.mts), use `node --experimental-strip-types --test tests/browser/state-version.mts tests/browser/email-link.mts` with a local Playwright installation. The verification used Playwright 1.62.1 and Chromium 156. Set `PLAYWRIGHT_TEST_MODULE` and `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` if needed. Browser requests were intercepted. Each isolated browser issued two explicit version checks via the existing page wrapper and loaded exactly one full snapshot. Only the changed account detected a difference.

No research record was queried or changed on the hosted service. No password change, email, OAuth grant, live client write, migration, merge, publication or deployment occurred. The optional PostgreSQL migration rehearsal was excluded.

## Recovery and next decision

Keep the private archive outside the public repository. Extract to a new folder and verify its checksums. The source already contains RT0 and RT1. For an isolated reconstruction use either the combined patch on the exact GitHub base or the incremental patch on the exact RT0 tree. The incremental patch also reverses cleanly to that tree. Keep deployment inputs and the research backup separate from the code.

Later update · [PR #38](https://github.com/nadeemjabour/merhav-mahkar/pull/38) integrated RT0 and RT1 without deployment. See the separately authorized [RT2 local work](RT2.md). A test deployment requires separate approval.
