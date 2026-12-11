# Architecture baseline and reconciliation

Read-only 2026-12-11. This is an **addendum**, not a replacement for root `ARCHITECTURE.md`, `VERCEL.md`, `MCP_README.md`, integration guides or the local `docs/ARCHITECTURE-V2.md`.

## Verified reference points

| Reference | SHA / state |
| --- | --- |
| GitHub main | `0abf419fd2635a4e5cc03dee6b4e5a2b786b2c44` |
| Commit date | 2026-12-10 13:50:48 UTC / 15:50:48 Asia/Jerusalem |
| Main tree | `f87177955de5f903dd0d42e8b456e5316375c514`; 177 tracked blobs; recursive result not truncated |
| Local HEAD, work/aurora-local | `91c22b0d92de38968686749fd6f3aeecf6336ff5` |
| Local branch named main | `833d869f2269c8102ed975dc29f3cd9f9b511ee5` |
| Local origin/main tracking ref | `b62ae31ebfe41bf1be4a2aa264ed211811bd498d` |

Local refs are stale and are not evidence of latest GitHub main. The current remote commit was not present in the local object database; no fetch, pull, checkout or merge was performed.

## Main application paths

Browser HTML shell → `render-workspace.cjs` assembles scripts/styles → workspace core dispatcher and feature workflows → API.

For the documented Vercel path: `api/workspace.mjs` validates session/membership and wraps the shared Worker with Supabase runtime-object/private-file storage. `vercel.json` selects `build-vercel.cjs` and `public`, and routes MCP separately.

For retained Sites: `build.cjs` produces the Worker bundle, with private Sites dispatch and R2 binding. Local legacy mode uses SQLite/files. These environments have different authentication and persistence assumptions.

Vercel MCP uses dedicated OAuth/token validation, workspace membership and restricted database access in its adapter. The main branch now includes expanded analysis/study/chapter operations. Their existence is not evidence that production OAuth configuration or permissions were tested in this task.

## Main package/build facts

`package.json`: version 1.0.0; Node >=22; dependency `pg` 8.23.1; build `node build-vercel.cjs`; `test:vercel` lists eight Node test files. No tracked .ts/.tsx files or GitHub workflow files were found in the recursive main tree.

## Local Aurora facts

`package.json`: version 2.0.0; Node >=22.17; Next/React/TypeScript and Supabase packages. `apps/web/tsconfig.json` uses strict=true and allowJs=true. Modules reside in apps/web, packages/core and packages/research-engine. Its documented record-level storage and job architecture differs from main's runtime document.

`docs/ARCHITECTURE-V2.md` describes unapplied cloud schema, local migration/recovery, a compatibility route and production migration gates. These are existing document claims; M00 did not verify cloud state or run a migration.

## Documentation drift requiring reconciliation

| Existing source | Mismatch / limit | Treatment |
| --- | --- | --- |
| Main ARCHITECTURE.md | New top section documents Vercel/Supabase; later sections describe Sites as live and an older five-tool MCP surface | Preserve historical path; later revision should label deployment modes and refresh tool inventory |
| Main MCP_README.md | Expanded tools including analysis-plan update; differs from old architecture table | Use current code and this guide for inventory, then verify runtime |
| docs/vercel-chatgpt-mcp.md | Dec 6 OAuth/admin-access observations | Historical status, not a current live check |
| Local README / ARCHITECTURE-V2 | Next.js/local migration versus current main JS/Vercel path | Preserve separately; do not copy over main docs |
| Current and local design CSS | Different palettes/layouts and language behavior | M03 must reconcile approved design and preserve main functionality |

## Bounded target direction

The approved target is modular and progressively typed while retaining authentication, data and behavior. It is not an unconditional framework, storage or hosting replacement. Start at a small audited boundary, establish compatible contracts and regression evidence, then decide whether specific prior local work can be reused. Preserve original scientific algorithms unless a separate scientific correction is approved.

No schema, storage bucket, access rule, runtime state, deployment or secret was changed.
