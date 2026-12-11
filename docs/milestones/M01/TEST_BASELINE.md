# M01 — Baseline tests

Date: 2026-12-11. Windows, Node v22.17.0, npm 11.6.0. Main `0abf419`.
Commands were run in the separate clone, with application credentials omitted and synthetic storage. Raw logs and command metadata are retained under evidence.

## Existing commands and results

| Check | Result | Evidence |
| --- | --- | --- |
| Locked install | PASS: npm ci --ignore-scripts --no-audit --no-fund, 14 packages | install-online.log |
| Build | PASS: npm run build; Worker 3,044,211 bytes; Vercel output generated | build.log |
| Configured Vercel suite | PASS: 70/70, zero skipped | vercel-tests.log |
| Other root tests | PASS: test-cloud.cjs, test-mcp.cjs, test-create-mcp.cjs (three file-level Node tests with embedded assertions) | worker-tests.log |
| Existing app units, unmodified | 4 passed / 2 failed: UI, records, paper backup and research chat passed; chapter export missing docx; migration missing legacy/seed.js | app-unit-tests.log |
| Existing local integration, clean dependency environment | BLOCKED: cannot resolve jszip from author-machine path | local-integration-unmodified.log |
| Chapter export, audit dependency bridge | PASS: Markdown/Word, nested chapters, exact text, RTL and same-day versions | chapter-export-vendor-fixed.log |
| Local integration, audit dependency bridge | PASS: SQLite persistence/restart, uploads/downloads, conflicts, three-language DOCX, versions, full/scoped backup/restore, drafts and local access | local-integration-isolated.log |
| Original legacy migration fixture | BLOCKED: tracked repository lacks both legacy/seed.js and legacy/app.js | Original failure retained; no replacement fixture was passed off as the original |
| Syntax | PASS: 119 tracked non-vendor JS/CJS/MJS files and four assembled browser scripts | syntax-check.log |
| Locked dependency advisories | PASS: npm audit --omit=dev --json; zero advisories reported | dependency-audit.log |

Do not add the file-level counts to the 70 individual tests as though they were equivalent units. The app's old tests use self-executing assertions. No npm test, lint or typecheck script exists on pinned main.

## Audit-only supplemental probes

tools/audit-probes.cjs executed the unchanged compiled Worker and domain modules:

- Confirmed F01 partial restore after injected conversation-write failure.
- Confirmed F02 scoped backup omits singular paperId/chapterId sources.
- Confirmed F03 orphan chapter is accepted through generic state save.
- Passed eight numerical assertions: mean, sample SD, uniform beta CDF, Cauchy t probability, df=1 critical t, independence chi-square p, exact-line slope and intercept.
- Passed a small synthetic legacy import check for exact chapter content and duplicate IDs. This does not resolve the original missing-fixture test.
- Observed meanSd correctly excludes null/blank input in the exercised example.

Evidence: integrity-probes-final.log. A process exit of zero means the probes executed successfully; it does **not** mean the observed preservation defects passed their desired safety condition.

## Browser baseline

The unchanged compiled Worker served a loopback-only in-memory fixture with three clearly synthetic studies. Browser controls were exercised through CUA; no live research account was used.

Verified dashboard states: he/dark, he/light, en/light, en/dark, ar/dark and ar/light. Root lang/dir/theme matched; dashboard labels translated while synthetic study titles and mixed-language chapter text remained intact. The five navigation entries opened tasks, sources, analyses, chat and dashboard with nonempty content. No error/warning console entries were observed.

The qualitative view exposed Q0 setup and Q1 interviews. At a temporary 390×844 viewport, Q1 document/body width was 390px and the sidebar collapsed behind a menu. The viewport was reset. This is a smoke check, not exhaustive accessibility, keyboard, contrast, translation or mobile parity certification.

See browser observations and request log. The fixture process was stopped after use.

## Environment adaptations and failed attempts

The sandbox initially blocked Git DNS, npm offline cache completion and loopback connections. The isolated clone, lockfile install, registry advisory query and loopback test were then run with approved tool escalation. No automatic-review rejection occurred.

The old Node modules expect a developer-specific absolute path . The audit bridge sets CODEX_PACKAGES and NODE_PATH to audit-only modules that expose the repository's existing vendor/docx.js and vendor/jszip.js. Source files, package.json and lockfile were not edited or extended. This establishes a bounded execution result, not that the clean npm dependency setup supports local mode.

The first bridge returned an empty CommonJS docx export; that audit-harness error was corrected to return its existing docx bundle variable. Both attempt logs remain. The first local loopback run failed with EACCES before execution could proceed; the isolated rerun passed.

## Limits

Vercel/Supabase/OAuth tests use mocks or in-memory storage. No hosted sign-in, SQL execution, real RLS/storage policy test, real audio/AI call, load test or production restore occurred. Vendored libraries are outside the npm advisory graph. The previous M00 science result belonged to the old local branch and is not counted as a current-main test.
