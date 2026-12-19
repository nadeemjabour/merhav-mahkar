# RT3 · Refresh idle views after a verified change

19 December 2026 · [Master plan](MASTER_PLAN.md#synchronization) · [Approval](../APPROVALS.md) · [ADR-044](DECISION_REGISTER.md#adr-044)

**Historical review branch `codex/rt3-aurora-workspace`** · The designated Nadeem test configuration uses [RT2](RT2.md) to check for an external change. A researcher reading an overview can see an updated abstract without a page reload. Someone editing a chapter keeps the editor and its text. At the time of review the hosted build had no RT3 code. See the later [primary release](PRIMARY-RELEASE.md).

## Source and deployment

The RT2 publication created `codex/rt2-background-checks` at [cab922f](https://github.com/nadeemjabour/merhav-mahkar/commit/cab922f8cbf6882dbfb6f084f55b68939a6abd2f) from `58f335c`. Its only addition to the local RT2 checkpoint was a Vercel Git deployment exclusion for that exact branch. The publication run passed 275 local tests. Publication preceded RT3 implementation.

A separate repository user merged [PR #39](https://github.com/nadeemjabour/merhav-mahkar/pull/39) while RT3 was in progress. The PR head and [main at 21917f2](https://github.com/nadeemjabour/merhav-mahkar/commit/21917f22eb4407b2fa8f74275e24e1ef0bba42ce) share Git tree `549319b403e27c099446c85cdc0213fca3b191e0`. The head remains available via the PR reference. No GitHub Actions result was found for that head. No Vercel deployment was found for either SHA. Nadeem’s test alias and all 48 deployment input identifiers matched the RT0 checkpoint. These are separate from the local results below.

## When the screen changes

1. The [monitor](../app/workspace-monitor.ts) requires the exact test origin, a private page scope and an initial version. It keeps the same visible, online 30-second interval and reconnect behavior. After a changed version, the conditional read must agree with the probe and the current account. A lower revision cannot replace newer local state. Equal revisions can carry a changed storage version.
2. The [presenter](../app/workspace-refresh.ts) prepares detached regions using the existing localized renderers. It preserves navigation, the selected study, tab, filters, language, theme, focus and scroll. A summary-only change keeps the hero and tab controls mounted. Lists with handlers that capture rows are rebound when those rows change, even if a filter hides the row.
3. Eligible views include the dashboard, task workbench, sources, files, tools, opportunities, activity timeline and the study overview, chapters list, tasks, notes, files and submissions. Independently loaded interview counts stay on their existing foreground path. Chat, active editors, qualitative analysis, settings and the activity calendar defer until a supported view is active and another check succeeds.
4. Editing, selections, dialogs, a missing selected study, unmatched focus or a save can defer adoption. A deferred copy needs a new successful matching probe. A newer version replaces the pending copy. A write clears it and pauses checks through response parsing. A failed workspace save prevents automatic adoption until a successful save or foreground load. Revocation or an account change stops the monitor. The presenter adds no request, background write, persistent copy, tab message or provider subscription.

## Verification

Both Linux runs used synthetic fixtures and intercepted browser requests. Node 22 used Windows line endings in a separate checkout. These results do not establish native Windows, real-device, live ChatGPT or Claude behavior. No hosted account, research data, schema, authentication settings, MCP handler or production site was used or changed for these tests. A separate anonymous availability check on the test host returned HTTP 200 for the sign-in page and 401 for the protected state endpoint. It cannot establish connectivity from the researcher's computer.

| Check | Node 24.22.3 | Node 22.17.0 |
| --- | ---: | ---: |
| Generated JS parity, build and type checks | Passed | Passed |
| `npm run verify` | 279 passed | 279 passed |
| `npm run test:vercel` local subset | 113 passed | 113 passed |
| [Monitor](../tests/workspace-monitor.test.cts) and [handler](../test-state-version.mts) subset | 27 passed | 27 passed |
| [Workspace browser scenarios](../tests/browser/state-version.mts) excluding the parent test | 9 passed | 9 passed |
| [Email link browser tests](../tests/browser/email-link.mts) | 12 passed | 12 passed |

Run `node scripts/compile.cjs`, `npm run build`, `npm run typecheck` and the two npm checks above. The focused command is `node --test tests/workspace-monitor.test.cjs test-state-version.mjs`. With Playwright 1.62.1 and Chromium 156 available, use `node --experimental-strip-types --test tests/browser/state-version.mts tests/browser/email-link.mts`. Set `PLAYWRIGHT_TEST_MODULE` and `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` when needed. No PostgreSQL rehearsal was performed.

- Two synthetic accounts stayed separate. Hebrew, Arabic and English overview cases retained direction, theme, selection, focus and scroll at desktop or narrow widths. A changed abstract rendered as text. A filtered library item showed its latest value after clearing the filter. The study and date remained selected when tasks changed.
- With an open project form, chapter editor or delayed POST, the pending copy did not replace local input. Closing an editor alone did not adopt it. The next verified check displayed the latest change. The two-account 90-second simulation still made six probes, two initial state reads and one conditional read.
- Chromium simulated `ERR_ADDRESS_UNREACHABLE` during a conditional state read on the open `#tasks` route. The visible agenda kept revision 4. After five simulated seconds the retry rechecked access and showed revision 6 with the same selected study, date and navigation. A failure on the initial page load occurs before the monitor starts and is outside this recovery path.

## Limits and recovery

No concurrent save reconciliation, automatic merge of drafts, cross-tab coordination or hosted rollout is included. RT4 needs a separate decision. The existing [task design](TASKS-DESIGN.md) and sources layout are unchanged.

For recovery, verify the private archive checksums in a separate folder. The source already includes RT3. Applying the RT3 patch once to a clean RT2 tree reproduces the checkpoint. Its reverse restores the exact RT2 tree. The separate published RT2 patch covers the change from `58f335c` to that tree. Keep recovery material private. No database rollback is needed.
