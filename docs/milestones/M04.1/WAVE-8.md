# M04.1 · Wave 8 · Server, Worker and build entry points

12 December 2026 · `683bf35` → `61e7270` · Linux verification complete. GitHub integration and Windows checks pending.

The original renderer, supplied the same assets, produces identical HTML for the four local variants in tests/entry-migration.test.cjs. Worker source worker.mts emits the existing worker.js fragment. The original M04 builder remains in compat/platform. Test coverage includes local startup and restart, HTTP access, versioned uploads, streaming archives, JSON and binary restoration, conflicts and both hosted builds. Windows speech synthesis and opening a browser window remain untested on Windows.

## Implementation register

Each source emits the original path with the corresponding JavaScript extension. All 7 originals in `compat/` (app files) or `compat/platform/` (other files) matched the M04 Git blobs at `9bdcc8a`. The migration now covers 102 of 134 baseline modules. The remaining 32 are pending. Tests added since M04 and build tooling are tracked separately for Wave 9.

| Source | First switch |
| --- | --- |
| [app/render-workspace.cts](../../../app/render-workspace.cts) | `7ed0df3` |
| [app/research-chat-speech.cts](../../../app/research-chat-speech.cts) | `bbefedc` |
| [app/server.cts](../../../app/server.cts) | `420ed99` |
| [app/standalone-window.cts](../../../app/standalone-window.cts) | `0500c4e` |
| [build-vercel.cts](../../../build-vercel.cts) | `61e7270` |
| [build.cts](../../../build.cts) | `c099e49` |
| [worker.mts](../../../worker.mts) | `15bf89a` |

## Verification and recovery

- Two fresh Linux Git archives at `61e7270` ran `npm ci --offline --ignore-scripts --no-audit --no-fund`, `npm run compile` and `npm run verify`. Node 22.17.0 and 24.22.3 with npm 11.19.1 and TypeScript 7.0.2 passed all 144 tests with zero failures, skips or cancellations. Both regenerated identical runtime files and Worker SHA-256 `4a75f6adfd16709aa7ad69179c8a96ab4944f25af26f9089333ca81b592d9779`.
- Use a separate checkout of `683bf35` to restore the previously verified code, compiler and matching readers together. Rebuild from its lockfile and rerun verification before using the previous code. Retain every existing data file, generation and backup. Never replace newer research with an old snapshot to reverse a code change.
- All storage tests used synthetic isolated data. No real participant information, live provider calls, hosted policy tests, Windows run or deployment. Platform acceptance remains pending.
