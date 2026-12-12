# M04.1 · Wave 6 · Statistical analysis and reporting

12 December 2026 · `9428879` → `ef9a188` · Linux verification complete. GitHub integration and Windows checks pending.

Before the first conversion, tests/statistical-migration.test.cjs captured 22 cases covering all 12 engine exports in Node and the browser. Cases include ties, missing values, invalid input, Welch, regression and ANOVA. The synthetic workbench comparison exercises coded responses, the 99 sentinel, reverse scoring, partial and complete measures, alpha and item diagnostics. A mixed-language report comparison checks the entire word/document.xml including RTL flags, rounded cells and small probabilities. These are equivalence checks. Independent statistical validation remains in M06. The original workbench ends in a blank line, retained with a file-specific whitespace attribute.

## Implementation register

Each source emits the original path under `app/` with the corresponding `.js` or `.cjs` extension. All 7 originals in the parallel `compat/` paths matched the M04 Git blobs at `9bdcc8a`. The migration now covers 76 of 134 baseline modules. The remaining 58 are pending. Tests added since M04 and build tooling are tracked separately for Wave 9.

| Source | First switch |
| --- | --- |
| [app/analysis-report.cts](../../../app/analysis-report.cts) | `ef9a188` |
| [app/analysis-workbench.ts](../../../app/analysis-workbench.ts) | `2e625bf` |
| [app/data-analysis.ts](../../../app/data-analysis.ts) | `6cfacef` |
| [app/statistics-engine.cts](../../../app/statistics-engine.cts) | `8bbaa2d` |
| [app/statistics-guided-analysis.ts](../../../app/statistics-guided-analysis.ts) | `f9347a0` |
| [app/statistics-studio.ts](../../../app/statistics-studio.ts) | `8daf19a` |
| [app/statistics-workspace.ts](../../../app/statistics-workspace.ts) | `d54c4cd` |

## Verification and recovery

- Two fresh Linux Git archives at `ef9a188` ran `npm ci --offline --ignore-scripts --no-audit --no-fund`, `npm run compile` and `npm run verify`. Node 22.17.0 and 24.22.3 with npm 11.19.1 and TypeScript 7.0.2 passed all 140 tests with zero failures, skips or cancellations. Both regenerated identical runtime files and Worker SHA-256 `e0faaa89ac9e8a52d4d06955eeb95e3f6472c7e1a4bd9b5ee72693eb61ac7c54`.
- Use a separate checkout of `9428879` to restore the previously verified code, compiler and matching readers together. Rebuild from its lockfile and rerun verification before using the previous code. Retain every existing data file, generation and backup. Never replace newer research with an old snapshot to reverse a code change.
- All storage tests used synthetic isolated data. No real participant information, live provider calls, hosted policy tests, Windows run or deployment. Platform acceptance remains pending.
