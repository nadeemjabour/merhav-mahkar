# M04.1 · Wave 5 · Existing qualitative setup and interviews

12 December 2026 · `92e1f79` → `1f7c7b6` · Linux verification complete. GitHub integration and Windows checks pending.

The [domain types](../../../contracts/qualitative.ts) separate setup history, consent, private transcripts, summaries and review drafts. The two compiler targets write to separate temporary directories to prevent a browser type import from changing CommonJS output. The build checks registration for both the browser and server scripts named qualitative-interviews. The browser runtime switch followed the typed source at `c86b463`. [Comparison tests](../../../tests/view-migration.test.cjs) exercise the shared setup implementation and rejected imports, text preservation, uncertainty flags and private response filtering. Existing Worker and local tests cover version conflicts, scoped reads and backup behavior. No new M05 features.

## Implementation register

Each source emits the original path under `app/` with the corresponding `.js` or `.cjs` extension. All 4 originals in the parallel `compat/` paths matched the M04 Git blobs at `9bdcc8a`. The migration now covers 69 of 134 baseline modules. The remaining 65 are pending. Tests added since M04 and build tooling are tracked separately for Wave 9.

| Source | First switch |
| --- | --- |
| [app/qualitative-interviews.cts](../../../app/qualitative-interviews.cts) | `ac7e824` |
| [app/qualitative-interviews.ts](../../../app/qualitative-interviews.ts) | `4fe85f9` |
| [app/qualitative-setup.cts](../../../app/qualitative-setup.cts) | `27f2c45` |
| [app/qualitative-workspace.ts](../../../app/qualitative-workspace.ts) | `2c1af66` |

## Verification and recovery

- Two fresh Linux Git archives at `1f7c7b6` ran `npm ci --offline --ignore-scripts --no-audit --no-fund`, `npm run compile` and `npm run verify`. Node 22.17.0 and 24.22.3 with npm 11.19.1 and TypeScript 7.0.2 passed all 137 tests with zero failures, skips or cancellations. Both regenerated identical runtime files and Worker SHA-256 `fc987e5405f148bd8ce5b91c4872c940e86042a026d8da69686cd3bfaeda2ab3`.
- Use a separate checkout of `92e1f79` to restore the previously verified code, compiler and matching readers together. Rebuild from its lockfile and rerun verification before using the previous code. Retain every existing data file, generation and backup. Never replace newer research with an old snapshot to reverse a code change.
- All storage tests used synthetic isolated data. No real participant information, live provider calls, hosted policy tests, Windows run or deployment. Platform acceptance remains pending.
