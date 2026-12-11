# M02 — Engineering and TypeScript foundation

Base: main 0abf419fd2635a4e5cc03dee6b4e5a2b786b2c44. The user approved M01 and this bounded M02 scope on 2026-12-11.

## Scope implemented

- Standard test/check/build commands with isolated synthetic storage and a loopback port selected by the OS.
- Local document library resolution from the exact existing vendor bundles, replacing developer-machine paths. Hosted build reuses those same bundles.
- An explicitly synthetic migration fixture, replacing the missing private legacy test inputs. The importer itself is unchanged.
- Strict TypeScript contracts for the existing project summary/task read projection. Existing CommonJS functions are checked through JSDoc and use these contracts; the rest of the legacy application remains JavaScript.
- Read-only CI verification on Windows/Linux with Node 22. No deployment job is defined.

## Commands

| Command | Behavior |
| --- | --- |
| npm ci --ignore-scripts | Install the lockfile without lifecycle scripts |
| npm run verify | Scoped typecheck, syntax check, build and all supported tests |
| npm run typecheck | Strict no-emit check of contracts, the new read projection and compile-time compatibility cases |
| npm run check | Parse non-vendor JavaScript and the assembled browser scripts |
| npm test | Build, then run root, app and contract tests serially |
| npm run test:unit | Same unit/mock/export coverage without the local HTTP integration test |
| npm run test:integration | Build and run the synthetic local HTTP/SQLite/file integration |
| npm run test:vercel | Build and run the pre-existing eight-file Vercel/MCP selection |
| npm run build | Existing Vercel/Worker build; does not deploy |

## Compatibility and validation

Stored IDs, JSON shapes, extra legacy fields, API/tool names, permission checks and scientific functions are preserved. The read projection does not rewrite or validate away stored fields. Existing MCP argument validation/authorization remains the runtime boundary, while strict checking constrains the internal projected fields and nullable results. This is not a new full-state persistence schema.

The local document adapter evaluates only the fixed committed docx browser bundle to expose its existing bundle variable; it never evaluates research material. ZIP loading uses the committed CommonJS-compatible bundle. No new runtime dependency is introduced. Only TypeScript 7.0.2 and Node 22 type definitions 22.17.0 are added as pinned development tools.

The migration fixture contains no real research or references. Tests cover content, IDs, relationships, legacy extension fields, reimport and original snapshots. They replace the unavailable fixture contract; they do not claim verification against the former author's private backup. M01's original failure evidence remains in the separate audit delivery.

Tests clear application credentials and snapshot paths. The local integration runs from its own synthetic directory so it cannot load the application's existing .env.local file, uses a dedicated POSTDOC_DATA path and cleans up its child server. Test artifacts are retained in ignored .preview-data/tests directories for inspection.

## Deferred findings

M01 F01 (restore transaction), F02 (scoped source links), F03 (generic state references) and the missing cloud bootstrap schema remain unchanged and require separately bounded fixes before related data-affecting changes/release. No framework, UI, database, authentication, hosting or scientific-method migration is part of M02.

CI is defined but has not been executed on GitHub without publishing this branch. Local Windows results and preservation evidence are recorded in the M02 review delivery. M02 acceptance is separate from implementation and testing; no deployment is authorized.

## Verified results — 2026-12-11

On Windows with Node 22.17.0 and npm 11.6.0, a clean `npm ci --ignore-scripts`
and `npm run verify` passed: strict no-emit checking, syntax checks for 126 JavaScript
files/four rendered scripts, the Vercel build and all 86 tests (zero failed/skipped).
The full selection includes the original 70 Vercel/MCP cases, other Worker/app
tests, four replacement synthetic migration cases, the local HTTP/SQLite/file
integration and three read-contract compatibility cases. No audit dependency
bridge or CODEX_PACKAGES override is used.

The original main runtime dependency entries, scientific/auth/storage/recovery
source areas and separate pre-existing checkout/data were preserved. Linux and
remote GitHub CI execution remain unverified locally; the workflow is ready for
review. The earlier private legacy fixture is unavailable, so synthetic fixture
coverage does not establish behavior on that private backup.
