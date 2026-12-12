# M04.1 · Wave 7 · MCP, identity, storage and hosted routes

12 December 2026 · `59526d3` → `cf2b460` · Linux verification complete. GitHub integration and Windows checks pending.

The pre-conversion fingerprint in tests/adapter-migration.test.cjs covers 31 ordered tool definitions. Synthetic read-only callers see only permitted tools and every write is denied before storage access. Five login variants match the original markup outside scripts, and serialized scripts parse. The existing local adapter suite covers consent, user and role changes, project isolation, replay, conflicts and conditional writes. No live identity or database was used. The hosted UI still includes pre-existing inline JavaScript strings, tracked separately from file-level conversion.

## Implementation register

Each source emits the original path with the corresponding JavaScript extension. All 19 originals in `compat/` (app files) or `compat/platform/` (other files) matched the M04 Git blobs at `9bdcc8a`. The migration now covers 95 of 134 baseline modules. The remaining 39 are pending. Tests added since M04 and build tooling are tracked separately for Wave 9.

| Source | First switch |
| --- | --- |
| [api/mcp-resource.mts](../../../api/mcp-resource.mts) | `9ab88de` |
| [api/mcp.mts](../../../api/mcp.mts) | `bb2121d` |
| [api/workspace.mts](../../../api/workspace.mts) | `b11a1e5` |
| [app/mcp-research-resources.cts](../../../app/mcp-research-resources.cts) | `0a8f373` |
| [mcp-analysis.cts](../../../mcp-analysis.cts) | `886c0ce` |
| [mcp-chapter-actions.cts](../../../mcp-chapter-actions.cts) | `1c5e78a` |
| [mcp-study-work.cts](../../../mcp-study-work.cts) | `6828b7b` |
| [mcp-tasks.cts](../../../mcp-tasks.cts) | `2d23d27` |
| [server/auth-art.mts](../../../server/auth-art.mts) | `bb53f44` |
| [server/auth-page.mts](../../../server/auth-page.mts) | `1e2cd47` |
| [server/auth-style.mts](../../../server/auth-style.mts) | `5d424dd` |
| [server/entrance-particles.mts](../../../server/entrance-particles.mts) | `fe1f4da` |
| [server/login-background.mts](../../../server/login-background.mts) | `3e8c022` |
| [server/login-cosmos.mts](../../../server/login-cosmos.mts) | `978d96b` |
| [server/mcp-consent.mts](../../../server/mcp-consent.mts) | `ffe4237` |
| [server/mcp-database.mts](../../../server/mcp-database.mts) | `3e3c9b6` |
| [server/mcp-resource.mts](../../../server/mcp-resource.mts) | `4d761ca` |
| [server/research-entrance.mts](../../../server/research-entrance.mts) | `5deb667` |
| [server/supabase-bucket.mts](../../../server/supabase-bucket.mts) | `2d6737b` |

## Verification and recovery

- Two fresh Linux Git archives at `cf2b460` ran `npm ci --offline --ignore-scripts --no-audit --no-fund`, `npm run compile` and `npm run verify`. Node 22.17.0 and 24.22.3 with npm 11.19.1 and TypeScript 7.0.2 passed all 143 tests with zero failures, skips or cancellations. Both regenerated identical runtime files and Worker SHA-256 `94977eedf904cc2c36938296328b4d3f5480e5ec8ec586d6c1b0138a73f6b5d0`.
- Use a separate checkout of `59526d3` to restore the previously verified code, compiler and matching readers together. Rebuild from its lockfile and rerun verification before using the previous code. Retain every existing data file, generation and backup. Never replace newer research with an old snapshot to reverse a code change.
- All storage tests used synthetic isolated data. No real participant information, live provider calls, hosted policy tests, Windows run or deployment. Platform acceptance remains pending.
