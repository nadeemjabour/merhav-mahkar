# M04.1 · Wave 9 · Tests, tools and dormant browser scripts

12 December 2026 · `9d85454` → `c996609` · Linux verification complete. GitHub integration and Windows checks pending.

The final wave retains the test runner, integration checks, build tools and original runtime paths. The historical import and folder QA utilities were inspected and type-checked without executing them. Both inactive browser scripts remain outside the renderer. The compiler itself now comes from TypeScript and can rebuild its checked-in bootstrap.

## Implementation register

The [conversion register](conversion.csv) maps all 142 runtime paths to their TypeScript sources, first commits and preserved Git blobs. The 32 M04 paths below finish the original 134. Wave 9 also covers the compiler and seven test files introduced during Waves 1–8. All eight additions have reference copies from `9d85454`.

Of the 134 M04 originals, 132 are exact copies. In `tests/aurora-theme.test.cjs` and `tests/research-read.test.cjs` the complete baseline text is the byte-identical prefix of the preserved Wave 1 version, which added parity tests. Every M04 file remains available at `9bdcc8a`. The two vendor bundles are unchanged. Generated runtime files, archived references and JavaScript embedded in templates remain in the project.

| Source | First switch |
| --- | --- |
| [app/import-existing.cts](../../../app/import-existing.cts) | `0f4486d` |
| [app/next-update.ts](../../../app/next-update.ts) | `b65d1ba` |
| [app/start-folder-qa.cts](../../../app/start-folder-qa.cts) | `040ec7c` |
| [app/statistics-guided-ui.ts](../../../app/statistics-guided-ui.ts) | `785ac83` |
| [app/test-chapter-exports.cts](../../../app/test-chapter-exports.cts) | `8517a96` |
| [app/test-migration.cts](../../../app/test-migration.cts) | `ed433e2` |
| [app/test-paper-backup.cts](../../../app/test-paper-backup.cts) | `77c33b3` |
| [app/test-record-saving.cts](../../../app/test-record-saving.cts) | `4c9c14e` |
| [app/test-research-chat.cts](../../../app/test-research-chat.cts) | `6713d1b` |
| [app/test-ui.cts](../../../app/test-ui.cts) | `7c5cc43` |
| [app/test.cts](../../../app/test.cts) | `99987c8` |
| [scripts/check.cts](../../../scripts/check.cts) | `29b2dd4` |
| [scripts/preview-m04.cts](../../../scripts/preview-m04.cts) | `98e3aa1` |
| [scripts/test.cts](../../../scripts/test.cts) | `aa24a50` |
| [scripts/verify.cts](../../../scripts/verify.cts) | `092f28f` |
| [test-cloud.cts](../../../test-cloud.cts) | `760c1c7` |
| [test-create-mcp.cts](../../../test-create-mcp.cts) | `39835ed` |
| [test-mcp-analysis.cts](../../../test-mcp-analysis.cts) | `8bd2e4c` |
| [test-mcp-consent.mts](../../../test-mcp-consent.mts) | `c58891c` |
| [test-mcp-expanded.cts](../../../test-mcp-expanded.cts) | `e9d7f14` |
| [test-mcp-research-resources.cts](../../../test-mcp-research-resources.cts) | `674abe0` |
| [test-mcp-study-work.cts](../../../test-mcp-study-work.cts) | `1c78379` |
| [test-mcp.cts](../../../test-mcp.cts) | `e785a84` |
| [test-project-actions.cts](../../../test-project-actions.cts) | `27a3098` |
| [test-vercel-mcp.mts](../../../test-vercel-mcp.mts) | `3223cf5` |
| [test-vercel.mts](../../../test-vercel.mts) | `6af04ad` |
| [tests/aurora-theme.test.cts](../../../tests/aurora-theme.test.cts) | `4e85482` |
| [tests/helpers/isolation.cts](../../../tests/helpers/isolation.cts) | `8d0416a` |
| [tests/local-preservation.test.cts](../../../tests/local-preservation.test.cts) | `57eccc8` |
| [tests/management-workflows.test.cts](../../../tests/management-workflows.test.cts) | `46d40f4` |
| [tests/preservation.test.cts](../../../tests/preservation.test.cts) | `a6da6e5` |
| [tests/research-read.test.cts](../../../tests/research-read.test.cts) | `13cec79` |

## Verification and recovery

- The pre-conversion and emitted test inventories matched across 30 files. A syntax-tree comparison counted the same 127 direct test declarations and 1,231 assertion calls in order. Loops and parameterized cases produce 144 executed tests. This check compares call names and test titles. The suite exercises behavior.
- The two dormant scripts matched their originals after normalizing parentheses, empty statements and formatting. The compiler restores the earlier shadowed `statisticsPreview` name in `next-update.js` to preserve both declarations. All 56 browser scripts retained their ordered string, template and regular expression literals.
- The compiler regenerated itself identically. All 142 emitted files matched the checked-in outputs across both runtimes. Separate strict compilation and historical JS checks keep generated Worker code out of the application type check. With output already present, Node 24 also passed `npm run typecheck` and another `npm run verify` with 144 passes. The Worker digest is unchanged from Wave 8.

- Two fresh Linux Git archives at `c996609` ran `npm ci --offline --ignore-scripts --no-audit --no-fund`, `npm run compile` and `npm run verify`. Node 22.17.0 and 24.22.3 with npm 11.19.1 and TypeScript 7.0.2 passed all 144 tests with zero failures, skips or cancellations. Both regenerated identical runtime files and Worker SHA-256 `4a75f6adfd16709aa7ad69179c8a96ab4944f25af26f9089333ca81b592d9779`.
- Use a separate checkout of `9d85454` to restore the previously verified code, compiler and matching readers together. Rebuild from its lockfile and rerun verification before using the previous code. Retain every existing data file, generation and backup. Never replace newer research with an old snapshot to reverse a code change.
- All storage tests used synthetic isolated data. No real participant information, live provider calls, hosted policy tests, Windows run or deployment. Platform acceptance remains pending.

## Windows checkout follow-up

The migration landed via [PR #28](https://github.com/nadeemjabour/merhav-mahkar/pull/28) at `b960ef4`. Ubuntu passed. The Windows checkout converted TypeScript source lines to CRLF. The compiler retained those line endings inside emitted multiline templates, which triggered the stale-output check for `app/test-ui.cjs`.

Commit `47f51fa` uses Git attributes to keep TypeScript sources at LF. In fresh Linux clones with `core.autocrlf=true`, the original checkout reproduced the CI failure and the fixed checkout passed the compiler comparison and all 144 verification tests on Node 22.17.0 and 24.22.3. The fix leaves the checked-in application and generated outputs intact. Actual Windows CI still needs to pass. Automatic Vercel deployment is disabled for the fix branch.
