# Prioritized findings and risks

Pinned main 0abf419. Priorities express impact and sequencing, not permission to modify code.
P1: preservation/release blocker; P2: material engineering/completion gap; P3: documentation/maintenance.

| ID | Priority | Evidence / finding | Bounded resolution and acceptance |
| --- | --- | --- | --- |
| F01 | P1 | worker.js:164–173 saves restored state, deletes old chats, then writes restored chats. Injected chat-write failure returned 400 after records committed and chat disappeared; safety snapshot lacks conversations | Transactional or recoverable restore protocol; fault-injection at each commit boundary must preserve/recover records, chats and files together |
| F02 | P1 | app/paper-backup.cjs:4 selects sources only by paperIds, but app/views/sources.js:35–39 supports paperId and chapterId. Probe included only 1 of 3 valid source relationships | Shared source-link resolution for backup; full/scoped round trip for every supported relation with unrelated studies intact |
| F03 | P1 | worker.js:11 and 120–127 validate array presence and protected metadata, not all relations. Generic state POST persisted an orphan chapter with status 200 | Runtime schemas/reference checks across generic, record, MCP and restore paths; reject inconsistent links without losing unrelated fields |
| F04 | P2 | Local server/word/report and old tests resolve author-machine packages; clean lockfile lacks docx/jszip. Audit bridge makes supplementary tests pass | Reproducible declared/local vendor resolution; clean install can run supported local/export tests without machine-specific paths |
| F05 | P2 | app/test-migration.cjs needs untracked legacy/seed.js and legacy/app.js | Restore an authorized synthetic fixture or replace fixture contract in a reviewed change; no real legacy research data committed |
| F06 | P1 before cloud recreation/release | Tracked SQL depends on missing base tables/import schema and external storage policies; SQL not executed by current mocks | Obtain/version schema-only prerequisites, rehearse in isolated DB and verify real Auth/Storage/RLS before cutover |
| F07 | P2 | No main TS configuration, lint/typecheck scripts or tracked CI workflow; no GitHub check runs returned | M02 introduces a bounded JS-compatible type/check pipeline with existing behavior preserved |
| F08 | P2 | Q0/Q1 partial; Q2–Q5, actor approval provenance and full revalidation graph absent | M05 completion requirements and negative tests, after approved sequencing; no generic export relabeled as Q5 |
| F09 | P2 | Main and local Aurora contain 29 changed plus 191 one-sided files; runtime/storage/permissions differ | Compare contracts and selected slices from main; no wholesale branch replacement |
| F10 | P2 | Whole-workspace JSON reads/writes and client-side computation; no load/size baseline for actual large datasets | Measure with synthetic bounded-size data before scale claims; avoid silent data omission |
| F11 | P2 | Language/theme smoke passes, but statistical Word output/formatting remains Hebrew-specific and full accessibility coverage is missing | Verify six UI combinations plus report language requirements and access needs in M03/M06 |
| F12 | P3 | Root architecture retains older live-Sites/five-tool descriptions; actual MCP has 31 tools and Vercel paths | Preserve history but label deployment modes; update current maps through a documentation-only review |
| F13 | P2 | Uploaded/statistical results largely client-calculated; eight baseline assertions do not validate every method, reliability rule or report | M06 independent scientific reference fixtures, assumptions/missing-data/scoring audit and reviewed corrections |

## Reproduction and limits

F01–F03 were executed against synthetic in-memory data by audit-probes.cjs, with raw observations. F02 also has a direct UI/source mismatch. They are existing main behaviors, not changes introduced by this audit.

F06 describes repository reproducibility, not a finding that the currently hosted database is broken. F11 describes incomplete evidence/specific hardcoded paths, not a claim that all English/Arabic screens fail.

## Sequencing

Engineering work can start with reproducible test commands and a small contract boundary. Fixing F01–F03 should be explicitly scoped before data-affecting refactors or release; the audit does not silently authorize those fixes. Conditional frameworks/services remain deferred under the approved feature freeze.
