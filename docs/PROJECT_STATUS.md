# Project status · Research Workspace

## Function region next to the database · live

`vercel.json` sets `regions` to `syd1`. [ADR-059](DECISION_REGISTER.md#adr-059--run-the-primary-functions-next-to-the-database) records the reason. Vercel metrics for visits entering through Frankfurt on 1 January 2027, 20:29–20:56 UTC, with the functions in `iad1`: `/api/state-version` took 2859 ms (median of 5), `/api/state` 3122 ms (one request). Merged as `230f8e9` in PR 61 with Waseem's approval and deployed on 1 January 2027, 22:18 UTC, as `dpl_4uZ4pt9wAVD4Lnau5JdcMyPpkB69`. First measurement: `/api/state-version` took 267 ms in `syd1` (median of 3) against 2592 ms in `iad1` (median of 45) in the preceding minutes. These are function times and exclude the trip from the visitor to Sydney. [ADR-060](DECISION_REGISTER.md#adr-060--accept-a-frankfurt-database-address-before-the-move) prepares the release check for a Frankfurt database; no database has moved. Next action: Waseem approves each step of the move. Rollback target: `dpl_DSWCwf6e2YpLbZB3tmPkwXvUigB7`.

## Automatic releases from main · live

`vercel.json` enables `main` only. `assistantsReady` in `server/primary-profile.mts` gates the managed assistant path in `routes/mcp.mts` and `routes/workspace.mts`, and `scripts/primary-preflight.cts` accepts a release without it. `test-primary-profile.mts` covers both states with synthetic accounts. Merged as `6781f80` in PR 59 with Waseem's approval. Vercel deployed it automatically on 1 January 2027 as `dpl_7o8bEVXkwQp7mXuuAnwn5tfzVRAE`, and the primary domain points to it. Anonymous checks on the live site passed: the sign-in page loads, `/api/state` returns 401 and assistant discovery responds. Sign-in with a real account and an authenticated assistant request were not checked. Rollback target: `dpl_EKq2G77odxa7TUVuXMK6UngHj4N3` (`fe1b6ab`).

## One additional editor on the primary site · review branch

Commit `fe1b6ab` is `9cbdc10` plus an optional second binding in `server/primary-profile.mts` and its build check in `scripts/primary-preflight.cts`. [ADR-057](DECISION_REGISTER.md#adr-057--one-approved-editor-on-the-primary-site) records the decision. `test-primary-profile.mts` covers access, refusal of an owner role, a missing row, an unconfirmed account, a stranger and the assistant path, all with synthetic accounts. Typecheck and `npm run verify` (311 tests) passed on `fe1b6ab` on Linux. Results for the branch with main are on the pull request. The live row policies were not checked. Next action: review, then separate approval for the account, the membership row, the setting and the deployment.

## Vercel packaging for the release before PR 50

Vercel rejected `78574f3` with `conflicting_file_path` for `api/mcp-resource`. Commit `9cbdc10` applies only the route packaging change of PR 50 (`70bf9db`) to `78574f3`. See [the release note](PRIMARY-RELEASE.md#release-without-the-assistant-connections).

On Linux, Vercel CLI 69.11.1 `vercel build --prod` with synthetic settings reproduced the error on `78574f3` and passed on `9cbdc10`. The packaged functions answered the sign-in page, the anonymous denials and the assistant discovery route. The same build stops on `1a0f86f` while `RW_PRIMARY_ASSISTANTS` is missing, as designed. Typecheck, compile, syntax, 309 unit tests, the integration test, 51 browser tests and the disposable PostgreSQL check passed on `9cbdc10`; the 127-test Vercel subset also passed on Node 26, which Vercel selects from `engines`. The real production settings, sign-in and data were not checked. Next action: Waseem deploys `9cbdc10` to Production. Rollback target: the deployment of 22 December.

## Assistant search and sensitive files · merged in PR 50

`analysisScope` in `mcp-analysis.cts` now also filters analyses in `search_research_workspace` (`mcp-tasks.cts`). Before this, the search returned the title and ID of an analysis linked to a sensitive, archived or missing file. The regression test with synthetic data is in `test-mcp-analysis.cts`. Main at `78574f3` is merged into the branch. Test results are on the pull request. Merged to main as `1a0f86f`. The [release gates](production/ASSISTANTS.md#gates-and-recovery) still apply. No deployment, database change or access to research records.

## Private researcher enrollment and integrated launch checks

Added docs/production/provision-researcher.sql for administrator provisioning and the tests/browser PostgreSQL + Chrome checks. Use the disposable runner from .github/workflows/verify.yml. [CI 52105961368](https://github.com/nadeemjabour/merhav-mahkar/actions/runs/52105961368) passed on 44e8343 (Windows and Linux). Chrome exercised the two account contexts, project selection through both buttons, approval and a fresh page load backed by the disposable PostgreSQL cluster. External authentication remains simulated. CI now also checks the private production build with generated fixture settings, type checks, Vercel tests and dependency audit. Verify live recovery, private schema, grants and both real providers before promotion. No hosted database update.

## Assistant launch ordering · follow-up to 70bf9db

The panel can drop clicks during background checks. Local Node 24 synthetic handler checks reproduced 16 dropped actions on 70bf9db and passed 16/16 after the change in app/research-chat-ui.ts and .js. Linux CI runs tests/browser/assistant-connections.mts with an isolated Playwright install and runner Chrome. This exercises intercepted traffic only. No hosted client test or rollout. Production remains pending private assignments, schema readiness, recovery verification and authenticated client tests.

## Primary assistant connections · review pending

Branch `codex/production-assistant-connections` starts at `e61ff19`. On Linux with Node 24.22.3, compile, build, typecheck, syntax, targeted ESLint and npm audit passed. The full suite passed 295 tests including the 127-test Vercel subset. Four Chromium runs covered HE/AR/EN and 360–1440px with locally intercepted traffic. A disposable PostgreSQL 17 cluster exercised the production handlers with two synthetic identities, simulated Auth, version conflicts, approval, isolation, rate limits and revocation. See [capability map and gates](production/ASSISTANTS.md). The live primary profile remains owner-bound. A live read-only ChatGPT check returned zero results for a synthetic ID. Claude authentication, both new live buttons, the production schema and account verification remain open. Do not promote on simulated results alone.

## Statistics on phones and shared data files · merged in PR 55

Based on `09fdebd`. [ADR-056](DECISION_REGISTER.md#adr-056--one-analysis-per-file-and-study-and-suitable-test-variables) records the scope.

- `worker.mts` saves one analysis per file and study. A record under the former per-file ID stays in use by its study. `app/analysis-workbench.ts` applies the same rule and opens a study's analysis after its file moved to another study.
- Results record the column positions of their items. Item statistics use them instead of names, and alpha is matched by the order of the measures. Repeated names show a column or measure number in the variable lists.
- Pearson, Spearman, the paired t-test, regression and R accept ordinal or scale variables. Chi-square accepts original variables other than identifiers and open text. Earlier tests on unsuitable variables carry a warning and are left out of the Word report.
- `app/statistics-studio.css` limits the workbench column to the page width. Wide tables scroll inside their frame.

Tests with synthetic data are in `tests/statistical-migration.test.cts`, `test-cloud.cts` and `tests/browser/agenda-design.mts`, which checks the results at 320 and 390 px in three languages. Test results are on the pull request. Physical phones were not tested. The connector still lists an analysis only while its file belongs to the same study. Next action: review. No merge, deployment, migration or access to research records.

## Backup and restore · merged in PR 54

Based on `bfeacf8`. [ADR-055](DECISION_REGISTER.md#adr-055--incomplete-backups-and-crafted-archives) records the scope.

- `worker.mts` and `app/server.cts` check stored files before the ZIP starts. Confirmed absences go into `missingFiles` in `backup.json` and into `missing-files.txt`, and the archive name ends with `-missing-files`. Any other storage error still stops the backup, now before the download starts.
- Restore accepts a missing file only if the archive declares it. It keeps the record, reuses the copy this workspace has and ignores storage keys from the archive.
- `assertSafeIds` in `app/paper-backup.cts` rejects IDs containing quotes, markup, backslashes or control characters in a restore, the first migration and the previous-version import.
- `inlineId` in `app/workspace-core.ts` encodes IDs inside inline handlers. Other raw ID attributes, the activity type and saved analysis values are escaped.

Tests with synthetic data are in `tests/preservation.test.cts`, `tests/local-preservation.test.cts`, `tests/view-migration.test.cts` and `tests/browser/agenda-design.mts`. Test results are on the pull request. The hosted storage check reads the start of every file, so a backup with many files starts later; this was not measured on the live site. Inline handlers remain, so a Content-Security-Policy that blocks inline code is separate work. Merged to `main` as `09fdebd` with Waseem's approval. Next action: deployment by the site's manager. No deployment, migration or access to research records.

## Saved analyses and outdated results · review branch

Stacked on the statistical corrections branch at `9b15b04`. [ADR-054](DECISION_REGISTER.md#adr-054--saved-analyses-and-outdated-results) records the scope.

- In `app/analysis-workbench.ts`, choosing a stored CSV restores its saved analysis. A pending save finishes before another file opens. If the file has a saved analysis that is not open, saving stops with an explanation.
- Each measure, test and output table keeps a fingerprint of the settings it used. A different current fingerprint marks it as outdated, and restoring the setting clears the mark. Measure exports wait for recalculation. The Word report omits outdated tests and tables. An edited paragraph older than the latest calculation carries a reminder.
- `worker.mts` stores the paragraph fingerprints. `mcp-analysis.cts` adds `needs_recalculation` to outdated results.

Tests with synthetic data are in `tests/statistical-migration.test.cts`, `test-mcp-analysis.cts` and `tests/browser/agenda-design.mts`. Test results are on the pull request. Measures saved earlier are compared with a fresh calculation on opening. Earlier tests and tables cannot be checked this way and are assumed to match the settings saved with them. Analyses overwritten before this change are not recovered. The remaining limits, one analysis per file across studies and a results stage wider than a 390 px screen, are addressed by ADR-056 above. No deployment, migration or access to research records.

## Statistical corrections · review branch

Based on `146e08c`. [ADR-053](DECISION_REGISTER.md#adr-053--three-statistical-corrections) records the scope. Five defects could produce a wrong research result without a warning.

- `app/analysis-workbench.ts` reverses items as minimum plus maximum minus the value, using limits the researcher enters per item. It rejects a missing range or an answer outside it. The HTML and Word reports state the range used for each item. Results saved under the former fixed 1–5 formula stay unchanged and carry a notice.
- Chi-square drops incomplete pairs, including 99 when it is marked missing, before listing categories.
- The "99 missing" checkbox read a dataset key that does not exist, so ticking it threw an error and no calculation used it. It now saves the choice.
- One-way ANOVA and the description by groups leave out rows whose group is 99 when it is marked missing.
- `app/statistics-workspace.ts` and the workbench compare each CSV row with the header before padding, list the affected rows and require approval. Saved analyses reopen with a notice. The workbench also rejects an unclosed quote.

Regression tests are in `tests/statistical-migration.test.cts`, `tests/view-migration.test.cts` and `tests/browser/agenda-design.mts`, with synthetic data. The chi-square reference is SciPy `chi2_contingency` without continuity correction, and the ANOVA reference is SciPy `f_oneway`. Test results are on the pull request. Saved chi-square, ANOVA and group description results are not flagged automatically and need recalculation. So does every saved analysis of a file where 99 means no answer, after ticking the box again. No deployment, migration or access to research records.

## Dashboard writing layout · review branch

Based on `c831d0e`. The dashboard stack and the writing preview in `app/dashboard-orbit.css` use a shared one-rem gap. The browser regression in `tests/browser/agenda-design.mts` checks the actual space between rendered sections and writing controls at 320, 390 and 1440 px with synthetic records. Phone-width reminder and outline buttons were at least 44 px tall. Physical device testing is pending.

## Upcoming task surfaces · review branch

Based on `fe97848`. The dashboard task group uses the existing Aurora theme colors in `app/aurora-system.css`. The regression in `tests/browser/agenda-design.mts` checks the card and panel colors at 390 and 1440 pixels in both themes. Synthetic Chromium checks measured a minimum text contrast of 6.33:1 across the tested heading, task title, metadata, overdue label, urgent label and priority tag. Physical phone review is pending.

## Recent dashboard files · review branch

Based on `ba54fb7`. The dashboard opts into a compact layout in `app/views/files.ts` and `app/aurora-system.css`. The Chromium regression in `tests/browser/agenda-design.mts` covers Hebrew, Arabic and English at 360, 390 and 1440 pixels. It exercises wrapping, touch target geometry, focus and activation of the original file URL using synthetic data. Light and dark themes were exercised. Physical phone verification is pending.

## Multiline writing fields · review branch

Based on `c263c36`. The shared screen stylesheet in `app/aurora-system.css` sizes editable textareas to their content. `app/studio-preferences.ts` supplies a measured fallback for browsers without native field sizing. The Chromium regression in `tests/browser/agenda-design.mts` checks prefilling, mixed-language wrapping at 390 and 1440 pixels, multiline insertion, deletion, and the chapter and chat editors against synthetic data. It exercises both native sizing and the fallback. On Linux, `npm run verify` passed 295 tests and the agenda-design Chromium suite passed 15 tests. Physical phone verification is pending.

## Saved analysis plan study selector

Review branch based on `231d0ef`. In `app/analysis-planner-page.ts`, the study selector uses the existing study-scoped draft navigation during saved-plan editing. The browser regression in `tests/browser/agenda-design.mts` exercises switching away and back, draft isolation and a delayed save in synthetic storage. It covers Chromium at desktop and emulated touch widths.

## Workspace reading direction

The interface follows the selected language. Options and free-text inputs take their direction from their content. The existing study dialog aligns each title independently, and customizable study dropdowns wrap long titles. Explicit directions on identifiers and credential fields are preserved. The shared rules and regression tests are in `app/studio-preferences.ts`, `app/aurora-system.css` and `tests/browser/agenda-design.mts`. Checks use synthetic data in Chromium at desktop and phone widths. Physical Android/iOS verification is pending. On Linux, `npm run verify` passed 295 tests. The agenda, email-link and state-version Chromium suites passed 41 tests, including 360 combinations of view, language, theme and width. The Git review branch is `codex/mobile-file-scrolling` with automatic deployment disabled.

## Sign-in screen design · review candidate

Requested on 31 December 2026, based on `09fdebd`. The owner chose a centred dark layout with a continuously spinning planet. `server/atlas-login.mts` draws the planet on a canvas and `server/auth-page.mts` no longer renders the film. Sign-in handlers and copy are unchanged. The film files stay in `app/media`. Release preflight and tests now look for `id="atlas-planet"`.

`npm run verify` passed 308 tests on Linux with Node 22. The Chromium suite `tests/browser/email-link.mts` passed 16 cases, with two planet cases replacing five film-loading cases. Layout was viewed from 320 to 1440 px in Hebrew, Arabic and English on a local page without real sign-in. Not deployed.

## Mobile file scrolling · review candidate

Based on `e61ff19`. The stacked file list and detail in `app/file-cabinet.css` use page scrolling. The cover gives the filename and study the full card width. The Chromium regression in `tests/browser/agenda-design.mts` starts a touch gesture on the cover and checks page movement and return navigation.

Local synthetic workspace checks at widths 320, 390 and 1440 verified the four visible layer counts and the corresponding caption below the model. The touch gesture moved the page at both phone widths after the fix. Authenticated production verification is pending access to the signed-in tab. The scrolling change is included in the Git review branch.

## Primary sign-in and analysis release

Serve the Atlas film on the primary login and opening page. Keep the sample workspace restricted to the Nadeem Test profile. This release uses the merged analysis workspace and the existing primary authorization binding. The rollback deployment is `dpl_6eHRG2yEoyfMxzrc2nmXKnpNLjBs`.

## Login and four analysis stages · review candidate

Branch `codex/analysis-stages-test` starts at `25d54fd`. The prior Nadeem Test build with the layered model was `dpl_BGw5x8KJ4Rim8jTaih1oKnvtDmEE`. This review adds regression tests and removes obsolete player styles and strings. Git deployment is disabled for the branch. No merge, new deployment, migration or change to research records.

- `server/atlas-login.mts` and `server/auth-page.mts` show the caption immediately. `api/workspace.mts` serves the sandboxed sample only on Nadeem Test. The primary profile test uses synthetic bindings.
- `app/data-analysis.ts` and `app/analysis-planner-page.ts` distinguish main stages from planning steps, update the variable map and support mobile focus.
- Local Linux checks with synthetic fixtures passed. `npm run typecheck` succeeded and `npm run verify` passed all 295 tests. Chromium ran 19 checks in `tests/browser/email-link.mts` and three additional planning checks at 320, 390 and 1440 pixels. The browser runs use local assets and simulated requests, without a live account or identity provider.
- Review the Windows and Ubuntu checks on the pull request before considering integration. Browser checks are separate from the CI matrix.

## Nadeem Test · analysis planning UX

Deployed `dpl_9wHicw3iN8HaR8cPB8Evi4e9Vp1p` from the calendar baseline `eaf6ece`. The planning form distinguishes three internal steps, describes variable selections, and supports mobile focus from beneath the model. Save validation and the existing persistence path are retained. Type checking and 291 unit tests passed. Verified the hosted static assets and exercised them with synthetic state at widths 1440, 390 and 320. No signed-in research records were used. Prior test deployment: `dpl_7DeeAhMZVyjnxuxQoEcMxy9kdvzB`.

## Task calendar view preference

The By date task view now offers weekly and monthly calendars. The browser stores the layout preference locally. A synthetic mobile browser check covered leap February, day selection, switching layouts and reload persistence. Local implementation only.

## P4–P6 · Implemented in the local Nadeem Test profile

On synthetic fixtures, P4 constructed one Jerusalem calendar formatter and matched Hebrew, Arabic and English date boundaries. P5 showed six of 78 open tasks initially, expanded all 78 and opened the selected phone study. P6 opened Tasks and Sources directly and recovered an unknown initial link to the dashboard. Nadeem Test now serves deployment `dpl_8mnSXCLFMgN2mZtDmunHMsM6pVHz`. The public login, anonymous access checks and MCP discovery passed. Five hosted static assets matched the candidate byte for byte. Browser tests using those files and synthetic state passed for date formatting, progressive rendering and direct navigation. The previous ready deployment is `dpl_5XA9UZJpPSBwrPxsN3chUdrfpfsE`.

**21 December 2026 · Opening performance review**

The [follow-up measurements](WORKSPACE_STARTUP.md#follow-up-performance-review--21-december-2026) distinguish public sign-in from a saved session. The archived desktop replay read the full workspace twice. Repeated date formatting and offscreen work delayed display on a busy day. Thirteen public checks and 86 local openings or reloads used no real research. The next proposed step is to validate formatter reuse in isolation and measure the protected opening path on Nadeem Test. Only documentation changed in the repository. No release, configuration change or migration occurred.

**21 December 2026 · P1–P3 implemented and tested locally**

Branch `codex/nadeem-startup` starts at `d4c1efc`. [ADR-052](DECISION_REGISTER.md#adr-052--faster-opening-on-nadeem-test) records the scope. The [measurement notes](WORKSPACE_STARTUP.md) cover the observed timings and recovery plan. Commit `2fca6a9` overlaps the authorization checks, `9dfc7c8` introduces [test assets](../build-vercel.cts) and [the early read](../app/workspace-opening.ts), and `a1c77a8` carries redacted progress with approved snapshots. Browser recovery coverage ends at `cd68dea`.

Linux with Node 22.24.0 passed `npm run typecheck`, `npm run build`, `npm run verify` (292 tests), and `node scripts/check-private-workspaces.cjs` on disposable PostgreSQL 17.12. The latter used simulated web, ChatGPT and Claude identities and restricted roles. The three [Chromium suites](WORKSPACE_STARTUP.md#recheck-and-recovery) passed 33 tests, including 360 screen variants and 3,522 controls. They cover interrupted reads, delayed and blocked scripts, retry, draft safety, study selection, session isolation and matching interview counts on refresh.

The local Node 24.22.3 browser harness ran against both simulated site profiles at 390 and 1440 px. Registration and the confirmation page, the disabled Google fallback, password and email link sign-in, secure cookies, recovery, logout, revocation and denial passed. Nadeem Test also exercised expired sessions, renewal and caching. Dashboard timings improved, while the measured sign-in form showed no consistent gain.

No repository upload, merge, deployment, settings change, migration, real provider flow or access to research data was performed. GitHub CI on Windows and Ubuntu, callback delivery, hosted asset caching and field timings remain unverified for this branch. The next step is separate approval for GitHub review without deployment. The current primary site has not received this optimization.

**20 December 2026 · PR #45 merged and verified, no new deployment**

[PR #45](https://github.com/nadeemjabour/merhav-mahkar/pull/45) merged `fc9ad0d` into `edb1bfc` as [d4c1efc](https://github.com/nadeemjabour/merhav-mahkar/commit/d4c1efc50e2e49eb4955db831696eb2ef010561d). The merge and PR head have the same Git tree. [GitHub Actions](https://github.com/nadeemjabour/merhav-mahkar/actions/runs/50620678660) passed on Windows and Ubuntu for the PR. The prior main revision remains the reference for a revert. Both Vercel deployment IDs stayed unchanged. The public sign-in HTML matched the earlier primary template. Nadeem Test matched the Atlas template. The test-only guard in [the adapter](../api/workspace.mts) remains in effect.

Linux checks on the merge passed. Node 24.22.3 ran `npm run build`, `npm run typecheck`, `npm run verify` (285 tests), and `node --experimental-strip-types --test --test-concurrency=1 tests/browser/agenda-design.mts tests/browser/email-link.mts tests/browser/state-version.mts` (30 tests in Chromium). `node scripts/check-private-workspaces.cjs` passed with disposable PostgreSQL 17.12, two synthetic researchers and simulated provider identities. `node scripts/verify.cjs` passed the same 285 checks with Node 26.15.1. The runtime localStorage warning was reproducible in the bundled DOCX dependency. There was no associated test failure. npm audit reported zero known dependency vulnerabilities.

A separate local browser harness exercised the two site profiles at 390 and 1440 px using simulated mail, identity and storage. It covered registration, confirmation page, disabled Google response, password and email-link access, recovery, session cookies, dashboard, revocation and logout. Refresh was checked on the primary profile. OAuth discovery succeeded on both hosted sites. A read through the connected Nadeem Test ChatGPT tool matched the designated synthetic study. Live Claude, real mailbox delivery and interactive provider sign-in remain unverified in this pass. No live data was changed.

In five fresh signed-out cloud Chromium contexts per viewport after the suites finished, median primary LCP was 356 ms at 1440 px and 324 ms at 390 px. No video loaded. In the local desktop simulation the dashboard appeared in 431 ms without added latency, 2635 ms at 300 ms per upstream call and 3316 ms when access also needed renewal. The synthetic signed-in HTML was about 2.55 MB before compression. These are diagnostic examples. Measure actual user latencies before choosing a performance change. Preserve authorization on every protected request and private response caching rules.

**Research Atlas login · GitHub review against main after PR #44**

The review branch applies the same login code and media to `edb1bfc`, retaining active-study navigation. The hosted results below cover the earlier test build only. On Linux with Node 24.22.3, `npm run verify` passed 285 tests and `node --experimental-strip-types --test tests/browser/email-link.mts` passed 17 local Chromium cases with intercepted requests. The review disables Git deployments for `codex/atlas-login-test`. Windows and Ubuntu results are tracked in the PR checks. No deployment, migration or live sign-in is part of this review.

**20 December 2026 · Research Atlas login on Nadeem Test**

[ADR-051](DECISION_REGISTER.md#adr-051--research-atlas-sign-in-on-nadeem-test) was implemented in local commit `919b174`, from the verified main `315eb30`. The 46 source hashes of the previous staging package matched deployment `dpl_13hLvPSv6GcRwMZEuGQUzrVkAeCJ`. That deployment is the recovery point for this test project only. The new test deployment `dpl_5XA9UZJpPSBwrPxsN3chUdrfpfsE` serves [the sign-in form](https://merhav-mahkar-nadeem-test.vercel.app/auth/login). The authenticated workspace bundle, storage and authorization modules were preserved. The separate active-study branch was excluded. No production release, push, migration or user data access.

Linux Node 24 passed `npm run compile`, `npm run build`, `npm run typecheck`, `npm run verify` (284 checks) and `node --experimental-strip-types --test tests/browser/email-link.mts` (17 Chromium cases with local Playwright and intercepted provider requests). Tests include slow, failed and hung media, reduced motion, data saving, HE/AR/EN and both themes. Test build callback validation passed. Served HTML and new assets matched byte-for-byte. Hosted Chromium checked 320, 390, 768, 1366 and 1440 px with intercepted submissions. On the phone and desktop the sign-in button stayed in place when playback started. Password recovery opened the pre-existing page with its original still. Unauthenticated state and version access returned 401. Empty credential requests returned 400. Google reported its existing provider setting is disabled (409). No mailbox delivery, actual account sign-in or physical device verification was performed.

Performance evidence on the same cloud browser is indicative. Five fresh navigations per size showed median first frame after DOMContentLoaded at 342 to 382 ms from navigation on mobile and 316 to 371 ms on desktop, including network variability. An alternating replay of the captured pages with local static responses (15 measured loads per size and version) gave median first contentful paint after the HTML response of 52 to 44 ms at 390 px and 85 to 70 ms at 1440 px. The video source was attached after the first form frame. Check real sign-in and field performance before considering any wider rollout.

**19 December 2026 · Active research project · local verification**

[ADR-050](DECISION_REGISTER.md#adr-050--one-study-across-workspace-views) is implemented at `00d960d` on `codex/active-study` from main `315eb30` (PR #43). The [shared selector](../app/workspace-views.ts) remembers a valid selection per account and tab. Explicit valid links take precedence. All studies remains available, including a separate full export choice. Study filtering leaves the workspace snapshot intact. [Instrument matching](../app/instrument-match.cts) can narrow authorized tools. OAuth, MCP, permissions and the storage schema are unchanged.

On Linux with Node 24.22.3, `npm run compile`, `npm run build`, `npm run typecheck` and `npm run verify` passed (285 tests). Headless Chromium 156 passed 25 tests using `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium node --experimental-strip-types --test --test-concurrency=1 tests/browser/{agenda-design,email-link,state-version}.mts` in Bash. The [browser suite](../tests/browser/agenda-design.mts) covered 360 screen combinations across Hebrew, Arabic and English in both themes and two widths. The delayed CSV test initially timed out opening the chooser. Seeding the test files before load and finishing scroll before opening the menu gave three consecutive focused passes and a full suite pass. Other cases cover explicit and stale IDs, empty projects, scoped drafts, cancellation, new item defaults, backup choices and unchanged synthetic records. Checked active desk layouts at 390 and 1366 px.

All checks used local fixtures. Study changes preserve temporary chat and analysis drafts in memory within the page. Reload can discard unsaved text. A copied assistant request includes the study ID. Changing the site selection cannot redirect an independent ChatGPT or Claude conversation. Concurrent editing, recovery across devices and two authenticated accounts still need the [synchronization reviews](MASTER_PLAN.md#synchronization). Windows CI and live integrations were outside this check. No push, merge, migration, deployment or access to real research data. Next review the selection against synthetic projects and confirm the remaining M04.2 and M05 acceptance items before expansion.

**19 December 2026 · Local Aurora surface review**

[ADR-049](DECISION_REGISTER.md#adr-049--study-context-and-surface-contrast) is implemented in `bb9c977` on `codex/aurora-surface-review` from GitHub main `a80838e`. The [task agenda](../app/task-agenda.ts) shows the current study. The [chooser](../app/study-picker.css) retains full result titles. The compact trigger uses up to two lines. The [navigation and cards](../app/agenda-studio.css), [library](../app/agenda-library.css) and [view switches](../app/agenda-research.css) share higher contrast surfaces. The existing eight destinations, six footer shortcuts, animation settings and form handlers remain in place.

Linux with Node 24.22.3 passed `npm run compile`, `npm run build`, `npm run typecheck` and `npm run verify` (284 passed). Headless Chromium with local synthetic data passed 23 tests across `tests/browser/agenda-design.mts`, `email-link.mts` and `state-version.mts` using Node's test runner and type stripping. The first run found low separation of dark inactive tabs in the task cards view. After lightening them the [contrast checks](../tests/browser/tab-contrast.mts) passed across 360 views and 3,522 controls. The minimum measured text ratio was 5.14 to 1 using base colors for gradients. Separate local checks exercised long titles and reset at 360, 1031 and 1440 px in HE/AR/EN and both themes. A local gallery compares 15 fixture views against a fresh build of main.

Review the local gallery before publication. No Windows runner, physical device or signed-in remote session was used. No push, merge, deployment, migration or live data access.

**19 December 2026 · Local Aurora emphasis review**

[ADR-048](DECISION_REGISTER.md#adr-048--stronger-aurora-selection-and-navigation) builds on local revision `d925479` on `codex/sidebar-task-picker`. The [rail and palette](../app/agenda-studio.css), [library](../app/agenda-library.css), [view switches](../app/agenda-research.css) and [login selector](../server/auth-page.mts) distinguish current selections by fill and shape. Study and reading tabs include decorative icons at wider sizes. The first run identified two checks that depend on the original Aurora login color. The final build retains that color and enlarges the active marker. Authentication, data access and release gates are unchanged.

Local Linux with Node 24.22.3 and synthetic fixtures passed `npm run compile`, `npm run build`, `npm run typecheck` and `npm run verify` (284 tests). Headless Chromium passed [agenda design](../tests/browser/agenda-design.mts), [email link](../tests/browser/email-link.mts) and [state version](../tests/browser/state-version.mts). The matrix covered 30 views in three languages, two themes and two widths (390 and 1440 px). The minimum computed text contrast was 5.87 to 1 across the matrix of 3,462 enabled controls and visible rail utilities. Checks cover marker thickness, hover, icon activation and keyboard focus. Computed base colors approximate gradients. Physical devices, Windows and live sessions remain unverified.

Review the local side-by-side examples before deciding on publication. No push, merge, deployment, migration or live data access.

**19 December 2026 · Local Aurora navigation review**

[ADR-047](DECISION_REGISTER.md#adr-047--direct-navigation-and-study-selection) covers the local changes on `codex/sidebar-task-picker` based on [6056033](https://github.com/nadeemjabour/merhav-mahkar/commit/6056033ad83192869ec1825e9c1c89f56231c7d6). The sidebar exposes eight destinations and groups the utility icons below them. [Study selection](../app/study-picker.ts) searches the options of the current view. The [library](../app/agenda-library.css) aligns its three indexes at the reading start. View switches, login methods and analysis stages use contrasting fills and selection marks. The existing screen-style gates, authorization, research calculations and storage remain unchanged.

Local Linux checks used Node 24.22.3, headless Chromium and isolated synthetic data. Compilation, build, type checking and `npm run verify` passed, including 284 tests. The [browser design checks](../tests/browser/agenda-design.mts) covered 30 views at 390 and 1440 pixels in Hebrew, Arabic and English across both themes. The [contrast checks](../tests/browser/tab-contrast.mts) measure text and background colors on enabled controls and the selection mark. Extra checks cover long names, keyboard return, preserving dates, the task draft and a 1031-pixel English sidebar. The 12 email-link cases and nine RT3 scenarios also passed offline.

These measurements use computed colors and base surfaces behind gradients. They do not certify every pixel or assistive technology. No physical phone, Windows, live user session or external MCP call was tested here. Review the local design before publishing. No push, merge, migration or deployment was performed.

**19 December 2026 · [Primary release checkpoint](PRIMARY-RELEASE.md)**

[PR #40](https://github.com/nadeemjabour/merhav-mahkar/pull/40) brought RT3 and the Aurora web styles to main at `a8540a3`. The primary site runs a separate build with the existing single-workspace authorization model. This branch preserves that code with private configuration externalized. The multi-user test environment retains its separate RPCs. The active deployment and GitHub main stay unchanged during this checkpoint.

Real web sign-in, email delivery and authenticated Claude access remain to be verified. Test edits use synthetic records. See the [release checks and rollback boundaries](PRIMARY-RELEASE.md#verification). RT4 is pending.

### Prior review

**19 December 2026 · [Aurora across the workspace](AGENDA-STUDIO.md) on the review branch**

The local design includes RT3 and builds on the RT2 tree at `21917f2`. Existing workflows now share the calendar palette and navigation. The source list keeps two title lines and opens the complete title in the reading pane. [Verification and recovery](AGENDA-STUDIO.md#verification) cover 20 views, the environment boundary, synthetic accounts, keyboard navigation and motion. The screenshots show a local build with synthetic content. The review branch `codex/rt3-aurora-workspace` excludes automatic Vercel deployment. The hosted environments remain unchanged. Visual acceptance is pending. RT4 remains on hold.

## Earlier checkpoints

**19 December 2026 · [RT2 commit](https://github.com/nadeemjabour/merhav-mahkar/commit/cab922f8cbf6882dbfb6f084f55b68939a6abd2f) verified at [cab922f](https://github.com/nadeemjabour/merhav-mahkar/commit/cab922f8cbf6882dbfb6f084f55b68939a6abd2f), [RT3](RT3.md) local only**

The authorized publication created only the RT2 branch from `58f335c`, with a deployment exclusion for that exact branch. A separate GitHub action by the repository user merged [PR #39](https://github.com/nadeemjabour/merhav-mahkar/pull/39) while RT3 was in progress. Main at [21917f2](https://github.com/nadeemjabour/merhav-mahkar/commit/21917f22eb4407b2fa8f74275e24e1ef0bba42ce) matches the entire RT2 tree. No workflow run was found for the head SHA. No deployment was found for either SHA. The test deployment and all 48 inputs remained unchanged. The hosted tab still needs manual refresh.

[ADR-044](DECISION_REGISTER.md#adr-044) limits [automatic display](../app/workspace-refresh.ts) to eligible views in Nadeem’s test configuration. A changed summary can appear on the next successful check. Active editing or a save defers adoption. See [browser observations, limits and recovery](RT3.md#verification). Only isolated synthetic fixtures were used. RT3 stays local. The next decision concerns RT4 and concurrent saves.

**19 December 2026 · [PR #38](https://github.com/nadeemjabour/merhav-mahkar/pull/38) merged, [RT2](RT2.md) local only**

[main at 58f335c](https://github.com/nadeemjabour/merhav-mahkar/commit/58f335c50e6ffe32171008efcd1e4494637942b8) has the same tree as the tested PR head. The designated Vercel test project retained the same deployment and all 48 inputs. No deployment was found for the merge commit. The hosted site still requires manual refresh.

Under [ADR-043](DECISION_REGISTER.md#adr-043), the [test browser monitor](../app/workspace-monitor.ts) checks a scoped version while visible and online. The [handler](../api/workspace.mts) rechecks access and the requested version before returning a changed snapshot. A pending copy stays in memory. Displayed state and drafts stay untouched during checks. See [test results, limits and recovery](RT2.md#verification).

At this earlier checkpoint RT2 had no remote publication, hosted data access, migration or deployment.

**19 December 2026 · [RT1 read-only change detection](RT1.md)**

Implemented locally on the verified RT0 tree for Nadeem's test environment under [ADR-042](DECISION_REGISTER.md#adr-042). The [web handler](../api/workspace.mts) pairs an authorized snapshot with a version and checks for changes through a [single-column read](../server/supabase-bucket.mts). Open tabs still need a manual refresh. At that checkpoint RT1 was absent from the hosted build and GitHub main.

On Linux, Node 22.17.0 and 24.22.3 each passed 263 tests, including 11 new [server checks](../test-state-version.mts), and 13 separate intercepted Chromium tests. Both MCP client identities and two browser sessions were exercised with synthetic storage. Hosted checks covered the designated test deployment manifest, Supabase metadata and the authenticated query plan only. No research data was accessed there. No migration, merge, publication or deployment. See [commands, limits and recovery](RT1.md#verification).

RT2 was authorized separately after this checkpoint.

**19 December 2026 · [RT0 local consolidation](RT0.md)**

The local checkpoint combines GitHub main at `c9a1c645414ddb17e24e270faec376fa4603d6a0`, the isolated test OAuth update and the test email-link backup. All 48 source inputs were accounted for. The LF build matches the five changed runtime files, Worker and public assets. No GitHub publication, deployment, migration, account change or research data change.

Linux passed all 252 tests on Node 22.17.0 and 24.22.3, plus 12 intercepted Chromium checks on each version. See [verification and limits](RT0.md#local-checks) and [ADR-041](DECISION_REGISTER.md#adr-041). The owner reported successful cross-client updates. An open browser tab may still require a manual refresh. The next decision is whether to authorize RT1, the read-only version check in [Master Plan v1.2](MASTER_PLAN.md#synchronization). All earlier “next” items below reflect their own dates.

**18 December 2026 · Additional ChatGPT test callback**

Test-only change from `c9a1c64` under [ADR-039](DECISION_REGISTER.md#adr-039). The existing public ChatGPT client has an optional second callback. The current research access policy, Claude client and original callback remain in place. No GitHub or live deployment change.

Linux and Node 24.22.3 passed `npm run typecheck`, `node scripts/compile.cjs`, `node --test test-mcp-consent.mjs` (15 cases), `npm run verify` (242 tests) and `node scripts/check-private-workspaces.cjs` against disposable PostgreSQL. A separate local Supabase Auth exercise checked authorization starts for each exact URI, rejection of a different one, and rollback to a single URI.

The test deployment verified callback selection and restricted TLS access during build. Both ChatGPT registrations and Claude returned the sign-in page on anonymous PKCE starts and refused anonymous tool discovery. Enabled test identities could read only their own state in a read-only database check. Eight data and access table fingerprints remained unchanged. Auth configuration and ordinary sign-in activity fall outside those fingerprints. Signed-in tests through the new plugin and a separate Claude connection remain pending.

**17 December 2026 · Email password recovery for isolated testing**

The recovery branch from `481728b` adds an email request, a new password form and a clean retry path in Hebrew, Arabic and English. See [ADR-038](DECISION_REGISTER.md#adr-038). The test deployment uses its own database and domains. The [recovery guide](PASSWORD-RECOVERY.md) covers the test build, verification and remaining work. Automatic deployments are disabled for the review branch and `main`.

Node 24.22.3 on Linux passed `npm run typecheck`, `node scripts/compile.cjs` and `npm run verify` (238 tests). A separate local Chromium run used a disposable PostgreSQL cluster, Supabase Auth 2.199.0, a local mail sink and fictional credentials. Recovery worked via the direct callback and the Site URL fallback. The original password failed after reset, the new password worked, and the account still needed authorization. Hosted Gmail delivery and the mailbox owner's choice of a real password remain separate checks.

**15 December 2026 · [Master Plan v1.1](MASTER_PLAN.md)**

- Integrated through M04 at [PR #27](https://github.com/nadeemjabour/merhav-mahkar/pull/27), commit `9bdcc8a7d56b983ee8fda9afe1eafb7543fda32b`. Deployment from main remains disabled in the repository configuration.
- [Wave 1 results](milestones/M04.1/WAVE-1.md) cover research reads (`7e26598`) followed by Aurora (`ea9128a`). Both are implemented and tested. The owner authorized integration of this wave. Git-triggered Vercel builds are disabled for the integration branch and main. See [ADR-017](DECISION_REGISTER.md#adr-017).
- [Wave 2](milestones/M04.1/WAVE-2.md) includes the font helper, both catalogs, five visual scripts and preferences.
- [Wave 3](milestones/M04.1/WAVE-3.md) completed local conversion of 35 browser workflows at `0c0799c`. That brings the total to 46 of 134 baseline files.
- [Wave 4](milestones/M04.1/WAVE-4.md) converted 19 modules at `8512d12` for storage, attachments and recovery. 65 of the 134 baseline modules have been converted. 69 remain.
- [Wave 5](milestones/M04.1/WAVE-5.md) converted 4 modules at `1f7c7b6` for existing qualitative setup and interviews. 69 of the 134 baseline modules have been converted. 65 remain.
- [Wave 6](milestones/M04.1/WAVE-6.md) converted 7 modules at `ef9a188` for statistical analysis and reporting. 76 of the 134 baseline modules have been converted. 58 remain.
- [Wave 7](milestones/M04.1/WAVE-7.md) converted 19 modules at `cf2b460` for mcp, identity, storage and hosted routes. 95 of the 134 baseline modules have been converted. 39 remain.
- [Wave 8](milestones/M04.1/WAVE-8.md) converted 7 modules at `61e7270` for server, worker and build entry points. 102 of the 134 baseline modules have been converted. 32 remain.
- [Wave 9](milestones/M04.1/WAVE-9.md) converted 32 modules at `c996609` for tests, tools and dormant browser scripts. All 134 baseline files and eight additions now have TypeScript sources. See the [conversion register](milestones/M04.1/conversion.csv).
- M04.1 was merged in [the TypeScript migration PR](https://github.com/nadeemjabour/merhav-mahkar/pull/28). The Windows checkout fix is on main at `7e62929`. [GitHub verification](https://github.com/nadeemjabour/merhav-mahkar/actions/runs/48967890496) passed all 144 tests on Windows and Ubuntu.
- The first M04.2 delivery localizes qualitative setup feedback and adds independent language selection to statistical Word, writing Word and Excel exports. It was merged into `main` at `46d03f3` after 149 tests passed on Windows and Ubuntu. Full milestone review is pending. [Delivery record](milestones/M04.2/README.md) · [PR #30](https://github.com/nadeemjabour/merhav-mahkar/pull/30) · [Verification](https://github.com/nadeemjabour/merhav-mahkar/actions/runs/49026427905)
- [PR #31](https://github.com/nadeemjabour/merhav-mahkar/pull/31) merged the [research dashboard](RESEARCH-PROGRESS-DASHBOARD.md) at `65f52bc`. [PR #32](https://github.com/nadeemjabour/merhav-mahkar/pull/32) merged the [startup changes](WORKSPACE-STARTUP-PERFORMANCE.md) at `84d2afc`. [PR #33](https://github.com/nadeemjabour/merhav-mahkar/pull/33) merged the sidebar layout fix at `97d2a92`. This is the verified GitHub base for the follow-up.
- The [M04.2 follow-up](milestones/M04.2/README.md#follow-up-results) at `b4fad32` on `codex/m04-2-localization-review` covers dynamic messages, recovery, guided analysis text, print, legacy HTML, DOCX and XLSX. The build, type checks, generated file comparison and 160 tests passed on Linux with Node 24.22.3 and 22.17.0. Chromium covered 168 screen checks, 24 downloads and six print previews using synthetic data.
- Current limits include incomplete coverage of arbitrary third-party and historical strings, native Microsoft Office review, Windows and Ubuntu CI for this candidate, and the unresolved F06 hosted schema prerequisites. [Baseline risks](milestones/M04.1/README.md#evidence-for-this-inventory) remain applicable. No release, deployment or schema change was made.
- The [first Q0 change](Q0-REVIEW.md#local-results) at `d401906` on `codex/m05-q0-evidence` builds on the local M04.2 branch at `f8b6267`. It requires an available evidence description and a fresh researcher confirmation for each full or partial qualitative claim. Previous versions remain intact. Both Linux runs passed 163 tests each and 12 synthetic Chromium profiles passed.
- The [Q0 methodology change](Q0-METHODOLOGY.md) at `db6b1e2` on `codex/m05-q0-methodology` adds guidance for eight method options, separate explanations for choices that do not apply, and context gap review. All 167 tests passed on each Linux Node version. All 12 local Chromium profiles passed. Earlier versions and transcript access are preserved.
- [Q0 approval and review](Q0-APPROVAL.md) on `codex/m05-q0-review` adds account or self-reported attribution at `4dfd35d`, per-item analysis links at `9c500c2` and review of changes since the previous approval at `0585945`. All 170 tests passed on each of Node 22.17.0 and 24.22.3 on Linux. All 12 synthetic Chromium profiles passed. Earlier approvals remain intact and transcripts remain accessible.
- [Q1 interviews and familiarization](Q1-INTERVIEWS.md) on `codex/m05-q1-interviews` adds manual transcription with local playback at `cf7f671`, structured segment review at `9bdf403` and attributed whole-interview review through `cfaf9b2`. All 177 tests passed on both Linux Node versions. Twelve synthetic Chromium profiles passed. Audio remains on the researcher's device. Existing transcripts stay accessible. There is no automatic transcription or coding.
- [Q2 systematic coding](Q2-CODING.md) on `codex/m05-q2-coding` adds evidence and version checks at `0fafbb1`, the coding register and review interface at `a542a25`, and per-interview progress and edit protection through `7aa41f3`. The researcher selects exact quotations and makes each coding decision. The server checks assignments and coverage against Q0 and Q1. Current results and limitations are in the [verification record](Q2-CODING.md#verification).
- [Q3 categorization](Q3-CATEGORIES.md) on `codex/m05-q3-categories` adds private versioned grouping and evidence checks at `345afa2` and a multilingual category map and participant matrix at `a562572`. The researcher chooses supporting and contradictory evidence and reviews each remaining cell. The register requires current approved Q2 coding before submission and decision. See [verification and limits](Q3-CATEGORIES.md#verification).
- [Q4 themes and findings](Q4-THEMES.md) on `codex/m05-q4-themes` adds a private evidence register and review history at `ba40ee6` and a multilingual thematic map with full dataset review at `f5e1aac`. The workflow retains the original category and quotation for each decision. Upstream changes suspend readiness. See [verification and limits](Q4-THEMES.md#verification).
- [Q5 interpretation and reporting](Q5-REPORTS.md) on `codex/m05-q5-reports` adds the private register and two Word editions at `0ef2a90` and the multilingual workflow and final output adjustments at `53b2404`. [Local verification](Q5-REPORTS.md#verification) passed 212 tests on each of two Node versions and all 12 browser profiles. Native Windows and Word remain unverified.
- [MCP checks](MCP-USER-CHECKS.md) at `b314dcd` cover both clients and four simulated accounts. That baseline used shared workspace membership. A project selection does not isolate customers. Independent hosted user sign-in, real refresh and cross-account confirmation remain open.
- A [researcher guide](RESEARCHER-GUIDE.md) at `be874a0` documents the workflows and tests the exact saved-record questions in Hebrew, Arabic and English. The guide is standalone documentation. All 218 tests passed under Linux on Node 24.22.3 and a clean Node 22.17.0 checkout. Subsequently merged in PR #34. Deployment remains separate.
- [PR #34](https://github.com/nadeemjabour/merhav-mahkar/pull/34) merged the Q0–Q5 work at `4df564b`. Its Windows and Ubuntu jobs each passed 218 tests. These results cover the baseline only.
- [Private workspaces](PRIVATE-WORKSPACES.md) at `9cfab95` check the verified account for the browser and both MCP clients. The local Linux run passed 223 tests on Node 22.17.0 and 24.22.3. PostgreSQL 17.12 checked permission changes, isolation and independent retries. The access changes merged in [PR #35](https://github.com/nadeemjabour/merhav-mahkar/pull/35) at `6925131`. Live access and deployment require separate verification.
- The earlier [Tasks redesign](TASKS-DESIGN.md) at `05271b0` on `codex/task-design` builds on the private workspace branch. The list, board, study cards and editor passed 225 tests on each of Node 22 and 24, plus 27 synthetic Chromium scenarios. The subsequent calendar supersedes the initial list as the default view.
- The [study calendar](TASKS-DESIGN.md#project-calendar-results) at `baa86a5` and `ceed786` is now the local Tasks entry. It combines the study picker and weekly due dates with a blue and lavender palette. The build and 227 tests passed on Node 22 and 24. Chromium passed 27 calendar scenarios and six separate keyboard checks. The owner approved integration with the workspace sidebar.
- [Task motion](TASKS-DESIGN.md#local-results-for-motion) at `8680fd0` adds the existing card spread to the calendar selection and shares its pause control. All 228 tests passed locally on Node 24, with 18 Chromium motion cases and separate calendar, keyboard and positioning checks.
- [Task navigation](TASKS-DESIGN.md#integrated-navigation-results) at `3bc85e2` keeps the study shortcut and animated calendar together. The hosted storage label leaves the sidebar controls intact. All 231 tests, the isolated database check and 75 Chromium scenarios passed locally.
- [PR #36](https://github.com/nadeemjabour/merhav-mahkar/pull/36) merged the calendar and navigation at `481728b`.
- **Next** · Review the recovery changes against `481728b` and check the Windows and Ubuntu jobs on the recovery pull request. Check the calendar and navigation on the target devices. Review the private schema prerequisites, recovery plan and legacy ownership, then run [hosted acceptance](MCP-USER-CHECKS.md) with explicit authorization in an isolated environment. Owner review of the research workflows and separate approval for M06 remain open.

## Historical delivery records

The dates, branch names, pending checks and approval statements below describe earlier snapshots. Use the current record above and [approvals](../APPROVALS.md) for current scope.

Date: 2026-12-11. Base main: 0abf419fd2635a4e5cc03dee6b4e5a2b786b2c44.

M00 and M01 were explicitly approved by the user. The user authorized the proposed
M02 engineering/TypeScript slice while preserving existing code/data, freezing
features and prohibiting deployment.

M02 is implemented and locally verified on branch
`codex/m02-engineering-foundation`, in a separate worktree. The user's subsequent
“ok” to the proposed preservation follow-up was acknowledged as M02 acceptance
and authorization of F01–F03 fixes.
See [scope, commands and results](M02-ENGINEERING.md).

- Clean locked install: passed.
- Scoped strict TypeScript and JavaScript/browser syntax checks: passed.
- Vercel/Worker build and 86 tests: passed, zero failures/skips.
- Existing scientific, auth, storage and recovery source areas: unchanged.
- M01 F04/F05/F07 engineering gaps: addressed within this slice.
- M01 F01/F02/F03: implemented and locally tested in the separate
  `codex/data-preservation-fixes` branch. See [scope and recovery limits](PRESERVATION_FIXES.md).
- Preservation follow-up: clean install, type/syntax/build checks and 110 tests
  passed, with zero failures/skips. Hosted validation remains pending.
- Cloud schema prerequisites (F06): remain open.
- GitHub CI is defined; remote runs and Linux execution have not been performed.
- No database migration, deployment or new product feature is part of this change.

The user explicitly approved the preservation fixes and authorized M03 Aurora
on 2026-12-11, retaining the freeze, original preservation and no-deployment rule.

## M03 — Implemented and locally verified; owner review pending

Branch `codex/m03-aurora`, based on accepted preservation commit 70317d6.
The [implementation notes](M03-AURORA.md) describe typed light/dark tokens,
component compatibility, manuscript/evidence styling, focus and locale changes.

The final complete suite passed 114 tests with zero failures/skips; strict type,
syntax and build checks passed. The sibling M03 review bundle records exact
scope, patch hashes, unchanged original bytes and 204 browser smoke cases across
17 routes, six language/theme profiles and desktop/narrow widths. Enlarged text,
keyboard/drawer/focus, dialogs, manual motion and synthetic edit/save continuity
were checked. OS reduced-motion emulation is unavailable; hosted readiness,
screen-reader review and Linux/remote CI remain unverified. No accessibility
certification or M03 acceptance is inferred.

The owner approved M03 and authorized M04 for existing research management on 2026-12-11.

## M04 existing research management

The local M04 branch addresses editor conflicts and draft recovery, task dependencies and dates, chapter-linked materials, and scoped file recovery. See the sibling M04 review bundle for the tested workflows and preview.

## M00–M04 GitHub integration

On 11 December 2026 the owner authorized the completed milestone chain for GitHub integration. The [master plan](MASTER_PLAN.md), [M01 audit](milestones/M01/README.md), [M04 workflow record](M04-RESEARCH-MANAGEMENT.md) and [approvals](../APPROVALS.md) accompany the implementation. M05–M08 retain their separate approval gates.
