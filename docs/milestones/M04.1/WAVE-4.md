# M04.1 · Wave 4 · Storage, attachments and recovery

12 December 2026 · `357b252` → `8512d12` · Linux verification complete. GitHub integration and Windows checks pending.

The [storage contracts](../../../contracts/storage.ts) describe ownership, attachment history, scoped state and immutable conversation objects. [Comparison tests](../../../tests/storage-migration.test.cjs) check missing and legacy links, archived sensitivity and numbering, failed staging, foreign study rejection, archive selection and multilingual answer filtering against the preserved implementations. Existing tests cover record conflicts, rollback on write failures, byte recovery, Word and Markdown output and Worker paths. The file filter counter explicitly converts its count to a string before setting DOM text. The existing document bundles and Worker module keys are unchanged.

## Implementation register

Each source emits the original path under `app/` with the corresponding `.js` or `.cjs` extension. All 19 originals in the parallel `compat/` paths matched the M04 Git blobs at `9bdcc8a`. The migration now covers 65 of 134 baseline modules. The remaining 69 are pending. Tests added since M04 and build tooling are tracked separately for Wave 9.

| Source | First switch |
| --- | --- |
| [app/backup-center.ts](../../../app/backup-center.ts) | `e9b1149` |
| [app/chapter-exports.cts](../../../app/chapter-exports.cts) | `f003f3e` |
| [app/chapter-structure.cts](../../../app/chapter-structure.cts) | `81bb0d3` |
| [app/conversation-storage.cts](../../../app/conversation-storage.cts) | `46a15a7` |
| [app/document-libraries.cts](../../../app/document-libraries.cts) | `517039f` |
| [app/file-cabinet.ts](../../../app/file-cabinet.ts) | `d0e8461` |
| [app/file-versions.cts](../../../app/file-versions.cts) | `c58c9d4` |
| [app/file-workflow.ts](../../../app/file-workflow.ts) | `a5d54a5` |
| [app/folder-upload.cts](../../../app/folder-upload.cts) | `63fadbe` |
| [app/instrument-match.cts](../../../app/instrument-match.cts) | `cd46612` |
| [app/migrate-legacy.cts](../../../app/migrate-legacy.cts) | `b7fbc84` |
| [app/paper-backup.cts](../../../app/paper-backup.cts) | `705be2d` |
| [app/record-saving.cts](../../../app/record-saving.cts) | `1dd99a7` |
| [app/research-chat-language.cts](../../../app/research-chat-language.cts) | `0af8eb7` |
| [app/research-chat.cts](../../../app/research-chat.cts) | `cdcfa5c` |
| [app/research-links.cts](../../../app/research-links.cts) | `42a76c7` |
| [app/views/files.ts](../../../app/views/files.ts) | `766b85d` |
| [app/word.cts](../../../app/word.cts) | `6c51283` |
| [app/workspace-actions.cts](../../../app/workspace-actions.cts) | `b502b40` |

## Verification and recovery

- Two fresh Linux Git archives at `8512d12` ran `npm ci --offline --ignore-scripts --no-audit --no-fund`, `npm run compile` and `npm run verify`. Node 22.17.0 and 24.22.3 with npm 11.19.1 and TypeScript 7.0.2 passed all 136 tests with zero failures, skips or cancellations. Both regenerated identical runtime files and Worker SHA-256 `8f2808ba3d84b863c1ea567fb64c402dd847a734f7459b1e5f7a916e969d4ff3`.
- Use a separate checkout of `357b252` to restore the previously verified code, compiler and matching readers together. Rebuild from its lockfile and rerun verification before using the previous code. Retain every existing data file, generation and backup. Never replace newer research with an old snapshot to reverse a code change.
- All storage tests used synthetic isolated data. No real participant information, live provider calls, hosted policy tests, Windows run or deployment. Platform acceptance remains pending.
