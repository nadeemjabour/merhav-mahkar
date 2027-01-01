# Primary release · Aurora and RT3

For the later production connection candidate, use the [release checklist](production/ASSISTANTS.md). This page describes the earlier release.

19 December 2026 · Based on [PR #40](https://github.com/nadeemjabour/merhav-mahkar/pull/40) at [a8540a3](https://github.com/nadeemjabour/merhav-mahkar/commit/a8540a333fda5a50908439f6adeb45d330534838). See [ADR-046](DECISION_REGISTER.md#adr-046--preserve-the-primary-compatibility-release-on-a-separate-branch).

## What runs where

- The primary site uses the immediate login form, optional intro, password and email link, Aurora web layout and [RT3](RT3.md) background refresh. It retains the existing single-workspace access model. While the tab is visible and online, supported idle views check for changes every 30 seconds. The monitor defers adoption during edits and saves. Conflict resolution and multi-tab coordination remain separate work.
- The primary database lacks the private assignment functions used on the test site. The [web adapter](../routes/workspace.mts) requires a verified identity, a preapproved binding and a matching membership under RLS. The [assistant adapter](../server/mcp-database.mts) also checks the current restricted membership. Consent requires the two access decisions to agree. A successful email login alone gives no access to a research workspace.
- The test site keeps its independent assignment RPCs. Follow [private workspace enrollment](PRIVATE-WORKSPACES.md) for that model. Introducing extra accounts on the primary site requires a separate decision and verification.

## Automatic releases from main

`vercel.json` deploys only `main`, and every merge goes to Production. [ADR-058](DECISION_REGISTER.md#adr-058--automatic-releases-from-main) records the decision.

- The build runs the [offline checks](../scripts/primary-preflight.cts). If one fails, Vercel keeps the previous deployment live. The checks do not replace the tests, so merge only after CI passes.
- The managed assistant connections of PR 50 stay off until `RW_PRIMARY_ASSISTANTS=v1`. Until then the assistants work as in the release before PR 50: same tools, same owner-only access, no panel, no browser approval for updates. With `v1`, all [gates](production/ASSISTANTS.md#gates-and-recovery) and rules of PR 50 apply. Set it only after the SQL is installed.
- Without `v1`, the build refuses `RW_PRIMARY_ACCESS=private-assignments`, because the primary database lacks those functions and nobody could sign in.
- A merge never changes the database. A change that needs SQL or a new setting must stay off until they are ready.
- To undo a release, use Instant Rollback in Vercel. Automatic promotion stays off after a rollback until someone promotes a deployment again. To pause automatic releases, set `"main": false` in `vercel.json`.

## Release without the assistant connections

This section describes the manual releases of 1 January 2027. To publish the earlier fixes and the sign-in screen first, deploy commit `9cbdc103e01b0e8e2b48f3dd45d52c6999d7eced` to Production. It is `78574f3` with only the route packaging fix: TypeScript routes live in `routes/`, and `api/` holds one compiled entry per function. It needs the four settings below, and ignores `RW_PRIMARY_ACCESS` and `RW_PRIMARY_ASSISTANTS`. It adds no database change to the release described above.

`78574f3` itself cannot be built: Vercel stops with `conflicting_file_path` because `api/` holds both `.mts` and `.mjs` files.

## One additional editor

`RW_PRIMARY_EDITOR_SHA256` is optional and server-only. It approves one more person for web access to the same workspace, next to the owner. See [ADR-057](DECISION_REGISTER.md#adr-057--one-approved-editor-on-the-primary-site). Commit `fe1b6abba8815ebfc7853dc00cd55f9b18a95028` is `9cbdc10` with only this change, so it can be deployed without the assistant connections.

The value is the lowercase SHA-256 of `workspace-editor-v1|<site UUID>|<user UUID>`. Take both IDs from the verified database records, never from an email address or a request. Access also needs a confirmed Supabase account and exactly one `workspace_members` row with the role `editor` or `viewer`. A row with the role `owner` is refused for this account. The editor sees, changes and deletes everything in the workspace. The assistant connections still admit only the owner.

Before activation, confirm the agreement of the research owner, a recent backup and the rollback deployment. Afterwards check both accounts. To revoke, delete the membership row, which takes effect on the next request. Then remove the setting and redeploy.

## Before any later release

The current private deployment has its profile bound into the server module. The branch stores the same logic using private server configuration. No settings were added to Vercel by this publication. A clean GitHub checkout alone cannot replace the active deployment. Never publish the recovery archive.

| Server setting | Trusted source in the private release profile |
| --- | --- |
| `RW_PRIMARY_PROJECT_ID` | The approved project ID in `project` |
| `RW_PRIMARY_PROVIDER` | The approved provider origin in `provider` |
| `RW_PRIMARY_WORKSPACE_SHA256` | The approved site digest in `workspaceDigest` |
| `RW_PRIMARY_BINDING_SHA256` | The approved site and owner digest in `bindingDigest` |

Use only independently verified values from the original server profile. Do not infer a new binding from a request, email address or initial login. Keep the configuration on the server and out of the repository, build logs and browser code. Preserve the existing application URL, workspace setting, Supabase settings, OAuth clients and restricted MCP connection.

A Vercel repository build runs [offline checks](../scripts/primary-preflight.cts) before it can succeed. They validate configuration consistency, local routes and the expected database target. They cannot prove the owner binding, remote grants, email delivery or live API access. Before a separately authorized deployment, compare the binding against the approved assignment in place. Verify the provider, callbacks and restricted role over TLS with read-only checks. Confirm the rollback target. Exclude duplicate TypeScript routes when packaging. Retain the private deployment manifest and its build checks.

## Verification

The earlier primary deployment passed read-only database checks, anonymous access denials, discovery for both assistant origins and a read-only no-match search through the connected ChatGPT client. No live research edits were used. Direct Google login was disabled at the provider. An authenticated Claude request and browser sign-in through a delivered email are still pending.

The branch was tested locally on Linux with Node 24.22.3. The commands were `node scripts/compile.cjs`, `npm run build`, `npm run typecheck`, `npm run verify` (284 passed) and `npm run test:vercel` (118 passed, a subset). [Profile tests](../test-primary-profile.mts) exercise synthetic membership, denial, revocation, origin and client settings. Twelve further offline checks passed with synthetic accounts and intercepted traffic, including 240 layout checks and simulated ChatGPT and Claude changes on two active screens. A separate build rehearsal with missing private configuration stopped as expected. These local checks provide no native Windows result.

All 46 previous deployment inputs matched the private archive manifest. Replacing the four public configuration expressions with the archived private constants in memory reproduced all 27 runtime inputs. The generated Worker, five static files and routing rules matched. The public build guard and exclusion for this branch are separate from the private deployment wrapper.

## Recovery

For a primary incident, preserve drafts and pause edits. Confirm the active and prior deployment IDs against the private recovery record in the correct Vercel project. Use Instant Rollback to the previous ready deployment only if the active version is the affected release. Recheck the primary domain, sign-in, anonymous denials, assistant discovery and read-only data integrity. Rolling back the application leaves stored data in place. Database recovery requires a separate verified backup and explicit authorization.
