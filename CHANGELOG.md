# Change history

## Release check ready for a Frankfurt database

The release check accepts a database address in Frankfurt as well as Sydney. The live database has not moved. [Decision](docs/DECISION_REGISTER.md#adr-060--accept-a-frankfurt-database-address-before-the-move).

## Function region next to the database

The Vercel functions run in Sydney, beside the primary database, instead of Northern Virginia. [Decision](docs/DECISION_REGISTER.md#adr-059--run-the-primary-functions-next-to-the-database).

## Automatic releases from main

A merge to `main` deploys to Production; other branches do not deploy. The managed assistant connections stay off until `RW_PRIMARY_ASSISTANTS=v1`, so main can be released before their database setup. [Release note](docs/PRIMARY-RELEASE.md#automatic-releases-from-main).

## One additional editor on the primary site

An optional server setting, `RW_PRIMARY_EDITOR_SHA256`, lets one more approved account edit the primary workspace on the website. The owner's access and the assistant connections are unchanged. [Release note](docs/PRIMARY-RELEASE.md#one-additional-editor).

## Vercel packaging for the release before PR 50

Commit `9cbdc10` is `78574f3` with the TypeScript routes moved out of `api/`, so Vercel can build it without the assistant connections. Main already has this change through PR 50. [Release note](docs/PRIMARY-RELEASE.md#release-without-the-assistant-connections).

## Assistant search and sensitive files

`search_research_workspace` applies the visibility rules of `get_research_analysis`. It omits analyses whose file is sensitive, archived, missing or in another study. The branch includes main at `78574f3`.

## Private researcher enrollment and integrated launch checks

Added docs/production/provision-researcher.sql for administrator provisioning and the tests/browser PostgreSQL + Chrome checks. Use the disposable runner from .github/workflows/verify.yml. External authentication remains simulated. Verify live recovery, private schema, grants and both real providers before promotion. No hosted database update.

## Assistant panel

Keep provider clicks responsive during background status checks. Ignore stale responses after a newer action. Exercise launches during delayed checks in Linux CI.

## Primary assistant connections · candidate

Move TypeScript sources to `routes/`, retain three `api/` entry points, verify emitted files in CI and check the primary profile during builds. Add the scoped connection panel, server-side MCP verification, activity, selection, record search and change review. The [SQL proposal and release checklist](docs/production/ASSISTANTS.md) require separate review. No live schema or researcher data change.

## Statistics on phones and shared data files

The results stage fits narrow screens, and only wide tables scroll sideways. Each study keeps its own saved analysis of a data file. Measures or columns that share a name keep their own alpha and item statistics. Tests list only variables with a suitable measurement type; earlier tests on unsuitable variables carry a warning and stay out of the Word report. The plain-language Hebrew explanation is in [docs/OWNER-FIXES.md](docs/OWNER-FIXES.md).

## Sign-in screen

The Atlas sign-in screen is a night sky with a centred form card, a continuously spinning planet above it and a full-width closing strip. The planet is drawn on a canvas in the page and replaces the film, so the screen requests no video. Reduced-motion users see it still. The plain-language Hebrew explanation is in [docs/OWNER-FIXES.md](docs/OWNER-FIXES.md).

## Backup and restore

A file missing from storage no longer breaks the whole backup. The archive lists the missing files, its name says so, and it can be restored. Restore and the previous-version import reject record IDs that could run code, and the views encode IDs and saved result values. The plain-language Hebrew explanation is in [docs/OWNER-FIXES.md](docs/OWNER-FIXES.md).

## Saved analyses and outdated results

Opening a CSV that has a saved analysis restores it, so the next edit no longer replaces it with an empty one. The workbench refuses to save over an analysis of the same file that is not open. Results whose settings changed after the calculation carry a notice and must be recalculated before export. Outdated tests and tables are marked and left out of the Word report.

## Statistical corrections

Reverse scoring uses the scale range entered for each item, and the reports state that range. Chi-square ignores categories seen only beside a missing value. The option to treat 99 as missing now takes effect when ticked. ANOVA and the averages by group leave out a group coded 99 when 99 is marked missing. CSV rows whose length differs from the header are listed and need approval before loading. The plain-language Hebrew explanation is in [docs/OWNER-FIXES.md](docs/OWNER-FIXES.md).

## Dashboard reminder and writing spacing

The dashboard now separates successive panels and the stages of continuing a chapter. On narrow screens the reminder action has its own row and each chapter in the outline has a full-width touch target.

## Upcoming dashboard tasks

A blue-lavender panel separates light task cards on the dashboard. Dark mode places the cards on a deeper navy surface. Urgent tasks keep their distinct label and fill.

## Recent files on the dashboard

Each recent file has a full-row link, a format badge and a date underneath its name. Long names wrap on phones, including names that mix languages.

## Writing fields

Multiline editors fit the text when a form opens, lines wrap, or the researcher types, pastes or deletes paragraphs. This includes the analysis question, chapter draft and chat composer on desktop and mobile.

## Analysis planner study navigation

The active study selector works while editing a saved plan. Returning to a study restores its in-tab plan draft and planning step. The selector pauses during a save.

## RTL and mixed-language reading

Hebrew and Arabic workspaces align navigation, table labels and study choices from the right. English titles and text fields follow their own reading direction inside those workspaces. Compatible browsers display long research choices in a wrapped menu.

## Mobile files and versions

In the stacked library, a swipe inside the file cover scrolls the page to version history. The file type and illustration share a row above the full-width filename and study name.

## Nadeem Test · sign-in and sample workspace

The login film shows its caption from the first frame without playback buttons. A dedicated link opens a read-only analysis demo with synthetic data on Nadeem Test. The hosted workspace and its API still require authentication.

## Analysis model layers

The quantitative analysis model builds one plate per stage. The active plate carries the highlighted edge and core. Backward navigation removes later plates. Reduced-motion users see the same stage count.

## Nadeem Test · analysis planning UX

Deployed `dpl_9wHicw3iN8HaR8cPB8Evi4e9Vp1p` from the calendar baseline `eaf6ece`. The planning form distinguishes three internal steps, describes variable selections, and supports mobile focus from beneath the model. Save validation and the existing persistence path are retained. Type checking and 291 unit tests passed. Verified the hosted static assets and exercised them with synthetic state at widths 1440, 390 and 320. No signed-in research records were used. Prior test deployment: `dpl_7DeeAhMZVyjnxuxQoEcMxy9kdvzB`.

## Task calendar view preference

The By date task view now offers weekly and monthly calendars. The browser stores the layout preference locally. A synthetic mobile browser check covered leap February, day selection, switching layouts and reload persistence. Local implementation only.

## P4–P6 · Nadeem Test candidate

Reuse date formatters, defer hidden mobile study details and show the first six dashboard task cards. Direct links now render the requested view on initial load.

## 21 December 2026 · Workspace performance investigation

- Document public sign-in, synthetic saved sessions, screen transitions, snapshot size, region placement and isolated rendering experiments in [the startup notes](docs/WORKSPACE_STARTUP.md#follow-up-performance-review--21-december-2026).
- Record the proposed first optimization in [project status](docs/PROJECT_STATUS.md). Application code and hosted environments are unchanged.

## 21 December 2026 · Faster workspace opening · local Nadeem Test candidate

- Overlap the authenticated identity and membership checks on test startup, recheck after renewal and preserve the account boundary on the first read.
- Start the protected read before the main script loads. Use immutable filenames for static assets and fetch the two analysis bundles on demand. Add retry controls for failed downloads and an interrupted first read.
- Reuse the authorized snapshot for documented interview counts. Keep matching counts with automated refreshes so a remote change cannot leave the previous counter on the desk.
- Record [timing, coverage and rollback](docs/WORKSPACE_STARTUP.md). No release, hosted writes or database changes.

## 20 December 2026 · Sign-in review merged

- Merged [PR #45](https://github.com/nadeemjabour/merhav-mahkar/pull/45) at `d4c1efc`. Kept video sign-in scoped to Nadeem Test. No release or database changes.
- Recorded [post-merge results](docs/PROJECT_STATUS.md) for Chromium, Node 24 and 26, PostgreSQL isolation, MCP and startup timing. Live provider acceptance is still partial.

## 20 December 2026 · Research Atlas sign-in · Nadeem Test

- Added the [test-only sign-in layout](server/auth-page.mts), inline [player](server/atlas-login.mts) and locally served Heebo font. The user-supplied 21.44-second teaser has separate phone and desktop encodes.
- Retained email link, password, registration, recovery, Google, language and theme controls. Extended [browser checks](tests/browser/email-link.mts) for unavailable media and reduced motion.
- Verified the login on top of PR #44 with 285 local checks and 17 Chromium cases. Kept automatic deployment disabled for the review branch.

## 19 December 2026 · One active study across workspace screens · local

- Keep the [active study](app/workspace-views.ts) across navigation and reloads within the same tab and account. Offer all studies explicitly. Scope the desk, agenda, library, analysis, chat, publication opportunities, activity and backup defaults. Retain the full workspace export option.
- Keep unsent chat text and analysis drafts separate during study changes. Discard late CSV results from a previous selection. Limit instrument matching to the intersection of the chosen candidates and the authorized collection.
- Add [browser scenarios](tests/browser/agenda-design.mts) for empty studies, selection, navigation, interrupted edits and delayed file loading. See [project status](docs/PROJECT_STATUS.md) for limitations.

## 19 December 2026 · Aurora study selection and contrast · local

- Show the selected study on the [agenda switcher](app/task-agenda.ts) and distinguish the current result in the [search dialog](app/study-picker.css).
- Give [workspace tabs](app/agenda-research.css) a dark background and an underlined pale selection. Separate [library filters](app/agenda-library.css), task cards and [sidebar utilities](app/agenda-studio.css) from surrounding content.
- Added [browser coverage](tests/browser/agenda-design.mts) for long selections and [contrast checks](tests/browser/tab-contrast.mts) for inactive tabs and the picker. See [project status](docs/PROJECT_STATUS.md) for evidence and review scope.

## 19 December 2026 · Stronger Aurora selections · local

- Separated navigation from page content with an [indigo rail](app/agenda-studio.css) and a light current page. Marked the selected study and library record at the reading start.
- Gave [view switches](app/agenda-research.css) individually tinted tabs, a contrasting active bar and a keyboard outline. Added icons to [study](app/views/papers.ts) and [reading](app/views/sources.ts) tabs when space allows.
- Extended [browser checks](tests/browser/tab-contrast.mts) for the active mark, sidebar caption and utility controls. [Project status](docs/PROJECT_STATUS.md) records coverage, limits and the local review step.

## 19 December 2026 · Aurora navigation, study selection and contrast · local

- Made publication, activity and backup direct links in [the sidebar](app/workspace-core.ts). Placed utilities at the bottom, with their panels opening above them. Retained pinning and mobile keyboard navigation.
- Added [search by study name or code](app/study-picker.ts) to the sidebar, library, task views, timeline and task form. Reused the existing scoped choices, selection handlers and draft recovery.
- Aligned [library indexes and search fields](app/agenda-library.css). Added a shared selection mark and stronger contrast across [view controls](app/agenda-research.css) and [sign-in methods](server/auth-page.mts). Preserved animation controls and reduced motion.
- Extended the offline [design](tests/browser/agenda-design.mts) and [login](tests/browser/email-link.mts) checks. See [project status](docs/PROJECT_STATUS.md) for coverage and release boundaries.

## 19 December 2026 · Primary Aurora and RT3 compatibility

- Preserved primary login, email-link, consent, scoped membership and assistant checks in [the hosted handler](api/workspace.mts), [email flow](server/email-link.mts), [primary profile](server/primary-profile.mts) and [MCP adapter](server/mcp-database.mts). Allowed the [version monitor](app/workspace-monitor.ts) on the designated primary origin.
- Separated private settings from public source and added [offline preflight](scripts/primary-preflight.cts) and [synthetic tests](test-primary-profile.mts). Registered generated JS, retained the existing test path and excluded this branch from Git deployments.
- See [verification and outstanding checks](docs/PRIMARY-RELEASE.md). This publication contains no database change.

## 19 December 2026 · RT3 and Aurora review branch

- Prepared `codex/rt3-aurora-workspace` from `21917f2` with the [RT3](docs/RT3.md) and [design](docs/AGENDA-STUDIO.md) changes. [Vercel configuration](vercel.json) disables Git deployments for the exact branch. The private backup and local gallery are excluded.

## 19 December 2026 · Local Aurora redesign for Nadeem’s test configuration

- Applied the existing task calendar style to the [navigation and shared surfaces](app/agenda-studio.css), [library](app/agenda-library.css) and [research workflows](app/agenda-research.css). Kept the existing animated illustrations and user controls.
- Scoped the new screen styles to [the test handler](api/workspace.mts) and [test sign-in page](server/auth-page.mts). The [build](build-vercel.cts) packages the CSS locally. The [rail](app/studio-visuals.ts) starts expanded on larger screens and still supports manual pinning.
- Added a [test for environment isolation](test-state-version.mts) and a [browser check](tests/browser/agenda-design.mts). See the [local results](docs/AGENDA-STUDIO.md#verification). No hosted changes.

## 19 December 2026 · RT2 on GitHub and local RT3

- Published RT2 on a separate branch at [cab922f](https://github.com/nadeemjabour/merhav-mahkar/commit/cab922f8cbf6882dbfb6f084f55b68939a6abd2f) with a [branch-specific deployment exclusion](vercel.json). A separate user merge through [PR #39](https://github.com/nadeemjabour/merhav-mahkar/pull/39) brought the identical tree to main at [21917f2](https://github.com/nadeemjabour/merhav-mahkar/commit/21917f22eb4407b2fa8f74275e24e1ef0bba42ce). No migration or deployment was performed in this work.
- Added [targeted display updates](app/workspace-refresh.ts) to the existing scoped [monitor](app/workspace-monitor.ts). The local test configuration waits during editing and saving, then rechecks authorization and freshness. No change to providers, storage, authentication or MCP handlers.
- Extended [monitor tests](tests/workspace-monitor.test.cts) and [intercepted Chromium tests](tests/browser/state-version.mts). [RT3 evidence and recovery](docs/RT3.md#verification) cover idle updates, editors, selected research, filters, scrolling, focus and two synthetic accounts. Concurrent save resolution remains outside this step.

## 19 December 2026 · PR #38 and local RT2

- Merged [PR #38](https://github.com/nadeemjabour/merhav-mahkar/pull/38) into [main at 58f335c](https://github.com/nadeemjabour/merhav-mahkar/commit/58f335c50e6ffe32171008efcd1e4494637942b8) without deployment. The test alias and deployment inputs stayed unchanged.
- Added [background version checks](app/workspace-monitor.ts) and [conditional snapshot reads](api/workspace.mts) for the designated test site. The client stops on loss of access, pauses during saves and stages changes separately from displayed data.
- Added [timing and recovery tests](tests/workspace-monitor.test.cts) and extended the [handler](test-state-version.mts) and [intercepted browser](tests/browser/state-version.mts) coverage. [RT2 results](docs/RT2.md#verification) are local. Automatic display awaits RT3.

## 19 December 2026 · RT1 read-only change detection

- Added a test-only version check and a matching response header on scoped snapshots. The check uses current account permissions and reads just one storage column.
- Added [server checks](test-state-version.mts) for two accounts and both MCP clients, plus an [intercepted Chromium test](tests/browser/state-version.mts).
- Recorded [verification and limits](docs/RT1.md) and updated the [master plan](docs/MASTER_PLAN.md#synchronization). No automatic polling, UI changes, migration or deployment.

## 19 December 2026 · RT0 local checkpoint

- Preserved the test site's email sign-in, existing password flow and recovery, both ChatGPT registration paths and Claude consent on the GitHub password-recovery baseline.
- Registered the new TypeScript module and the email tests in the build. Kept browser checks separate so ordinary verification needs no browser installation.
- Documented [how the local code matches the isolated test deployment](docs/RT0.md). [Master Plan v1.2](docs/MASTER_PLAN.md) records the proposed synchronization steps. This checkpoint includes no automatic refresh, database change or release.

## 18 December 2026 · ChatGPT test connector transition

- Added an optional second callback for one existing ChatGPT OAuth client. Each approval follows the exact callback that opened the form.
- Covered approval, denial, previous consent, wrong destinations, account checks and Claude separation. See [test status](docs/PROJECT_STATUS.md).

## 17 December 2026 · Email password recovery

- Added a localized recovery link to email sign-in. Request and open the newest email in the same browser, choose a password and sign in normally.
- The server uses a one-time code with PKCE, closes the recovery session and preserves workspace and assistant permissions. No schema changes.
- [Recovery guide](docs/PASSWORD-RECOVERY.md) and [verification record](docs/PROJECT_STATUS.md) cover a local email flow, the staged forms and existing authentication safeguards. Automatic deployments remain disabled for `main` and the review branch.

## 15 December 2026 · Task calendar with workspace navigation

- [The task sidebar](docs/TASKS-DESIGN.md#integrated-navigation-results) opens on wide screens, respects manual pinning and follows the selected study. Narrow screens keep the existing menu.
- The hosted storage indicator now preserves More, Sign out and Pin across workspace views.
- Revision `3bc85e2` passed 231 local tests and 75 Chromium cases. GitHub checks are pending. No deployment or database migration.

## 15 December 2026 · Animated cards within By date

- [The calendar](docs/TASKS-DESIGN.md#local-results-for-motion) can spread the selected study and dates into the existing animated deck. Returning to the regular cards keeps the selection.
- The weekly ribbon and study panel share the deck's background pause control. Narrow screens retain a stacked layout and reduced-motion preferences are respected.
- Local revision `8680fd0` passed 228 tests on Node 24. Windows CI and owner review remain open. No deployment.

## 15 December 2026 · Tasks by study and date in local review

- [By date](docs/TASKS-DESIGN.md#project-calendar-results) combines the study selector and weekly calendar. Switch studies without losing the selected day. Browse a week, all dates or tasks without deadlines. The existing editor accepts the selected study and date.
- Updated the study panel, Add task button, progress bar and weekly ribbon with blue and lavender tones. Keyboard focus adapts to the selected day in both themes.
- Local revisions `baa86a5` and `ceed786` passed the documented checks. No hosted changes or data migrations.

## 15 December 2026 · Tasks design in local review

- [Tasks](docs/TASKS-DESIGN.md) at `05271b0` opens on a list with visible assignments, deadlines, priorities and prerequisites. The study cards and board use the same labels and controls.
- Updated the task editor, narrow layouts and status selection by keyboard. Preserved the prerequisite rules, study scope, research data and existing task views.
- On Linux the build, type checks, generated file comparison and all 225 tests passed on Node 22 and 24. Chromium passed 27 synthetic scenarios. Windows CI and owner review are pending. Deployment remains off.

## 15 December 2026 · Private workspaces in local review

- After [PR #34](https://github.com/nadeemjabour/merhav-mahkar/pull/34), [private access](docs/PRIVATE-WORKSPACES.md) at `9cfab95` binds web, consent, ChatGPT and Claude to a single verified account and workspace. The site ID no longer chooses the research document. Older shared content stays unassigned.
- Added restrictive database and Storage policies, separate MCP enrollment, stale-tab rejection, account-specific draft keys and a pinned owner for Supabase-protected local folders. Updated the [researcher guide](docs/researcher-guide.html) in three languages.
- Linux passed 223 tests on Node 22 and 24 plus isolated PostgreSQL and browser checks. [Hosted sign-in and recovery checks](docs/MCP-USER-CHECKS.md) remain open. No live migration or release.

## 1.0 — 2026-12-11 — M00 documentation review bundle

- Consolidated the final M00–M08 roadmap and original ADR-001–ADR-015 decisions.
- Recovered and read the original Qualitative Master Prompt 3.1 in the authenticated conversation; documented stages 0–5 and scientific integrity contracts.
- Read latest main and existing repository docs; separated it from the pre-existing local Aurora/TypeScript branch.
- Prepared governance, design, security, feature inventory, architecture reconciliation, status, evidence, backlog and owner adoption notes.
- Ran the existing local scientific preservation check: PASS, six original modules, complete inline analysis and 17 reference outputs/errors at source revision 833d869.
- Did not alter source code, databases, permissions, Git branches or deployments. No remote publication occurred.

This is local documentation history, not a repository release or production changelog.

## 2026-12-11 — M00 approval and M01 audit

- Recorded explicit user approval of M00 v1.0 and authorization for full M01 audit/baseline tests.
- Completed isolated current-main audit, build, configured 70-test suite, supplemental Worker/local/export checks and browser smoke.
- Reproduced three preservation defects in synthetic storage; recorded missing legacy fixtures and cloud schema prerequisites.
- Original code/data fingerprints matched; no application source or deployment changed.
- Detailed evidence is in the sibling M01-Audit-2026-12-11 package. M01 acceptance and M02 implementation remain pending.

## 2026-12-11 — M01 approval and M02 implementation

- Recorded user approval of M01 and authorization of the bounded M02 engineering scope.
- Delivered local commit c6251a6 on codex/m02-engineering-foundation: portable existing vendor resolution, synthetic migration fixtures, isolated test runners, strict shared read contracts and CI definition.
- Clean locked install and full verification passed: 86 tests, zero failures/skips; original code/data fingerprints matched.
- F01–F03 and hosted schema prerequisites remained open at M02 delivery. No remote push, merge or deployment occurred. M02 acceptance was pending at that point.

## 2026-12-11 — Authorized preservation follow-up

- Recorded the user's subsequent “ok” and its acknowledged scope: M02 acceptance
  and the three proposed F01–F03 fixes; M03 remains pending.
- Delivered 70317d60339d86cc0e481c7e5e4fe06131febc8e in a separate local branch.
- Verified consistent restore/chat publication, complete scoped source backups,
  orphan study-link rejection and preservation of original code/data fingerprints.
- Full suite: 110 passed, zero failures/skips; strict TypeScript, syntax and build
  passed. No dependency change from M02.
- Supplied preservation-only and cumulative patches, evidence, hosted/rollback
  limits and the [review bundle](docs/PRESERVATION_FIXES.md).
- No remote push, PR, merge, migration or deployment. Hosted/F06 and remote/Linux
  checks remain pending; implementation acceptance is not presumed.

## 2026-12-11 — Preservation approved; M03 Aurora authorized

- Recorded the explicit preservation approval and M03 authorization, retaining
  original code/data preservation, feature freeze and no deployment.
- Added the [whole-plan entry point](PLAN-START-HERE.md); the canonical roadmap,
  ADRs and six qualitative stages remain unchanged.
- Implemented typed Aurora theme roles, component compatibility and accessibility
  presentation in a separate M03 worktree. Initial complete regression: 114 passes.
- Recorded representative desktop evidence and the unfinished acceptance matrix
  after browser controller timeouts. M03 remains in progress, not approved/complete.
- No remote publication, merge, schema change or deployment.

## 2026-12-11 — M03 local verification completed; owner review pending

- Recovered browser control and completed 204 route/language/theme/layout smoke
  cases, plus keyboard, drawer, dialog, manual motion and synthetic edit/save checks.
- Corrected and rechecked the dark Draft badge and a six-pixel source-library
  overflow at 200% text size. Eight representative enlarged layouts pass.
- Final full verification passed 114 tests, zero failures/skips; strict types,
  syntax and build passed. Original code/data fingerprints matched.
- Retained raw initial findings, audit-harness corrections and interrupted runs.
  OS reduced-motion emulation, screen-reader, hosted and Linux/remote CI remain
  unverified. No accessibility certification is claimed.
- Updated the whole-plan index and review/status documents. M03 is ready for
  owner visual review; M04 remains unauthorized. No deployment or publication.


## 2026-12-11 — M03 approved and M04 delivered locally

M04 commit dfe337c improves record and draft saves, task consistency, chapter-linked material visibility, and file recovery. The [review bundle](docs/M04-RESEARCH-MANAGEMENT.md) links the verification logs, patch and local sample project.

## 2026-12-11 — GitHub integration authorized

The owner requested GitHub integration of M00 through M04, including the approved master plan, audit, engineering foundation, preservation fixes, Aurora and existing management workflows. See the [delivery index](PLAN-START-HERE.md).

## 2026-12-12 — M04.1 mapping and Master Plan v1.1

- Updated [the plan](docs/MASTER_PLAN.md), [index](PLAN-START-HERE.md), [approvals](APPROVALS.md), [ADR-016](docs/DECISION_REGISTER.md#adr-016) and [current status](docs/PROJECT_STATUS.md) for the owner-approved sequence. TypeScript conversion and localization precede M05.
- Added the [M04.1 plan](docs/milestones/M04.1/README.md), [files](docs/milestones/M04.1/files.csv) and [dependencies](docs/milestones/M04.1/dependencies.csv) for the 234 tracked paths at `9bdcc8a`. Proposed nine waves and a pilot covering two read functions.
- Locked Linux baseline passed all 118 tests. Checked source assembly order in memory. Browser dependency hints require review. Hosted F06 and real platform checks remain open.
- Documentation only. No application, dependency, configuration, schema, deployment or research-data changes.

## 2026-12-12 — M04.1 wave 1

- Converted `app/research-read.cts` and then `app/aurora-tokens.cts` with stable CommonJS paths. Preserved M04 originals in `compat/`. Added `npm run compile` and a stale-output check to the build.
- Added differential read, Worker, theme and type checks. [Wave 1 evidence and rollback](docs/milestones/M04.1/WAVE-1.md) record 121 passing tests on two Linux Node versions. The owner authorized merging this wave. The integration branch has the same Git deployment exclusion as main. No rollout or data changes.

## 2026-12-12 — M04.1 wave 2

- Converted font scaling and eight classic browser scripts. Added a separate strict DOM project, shared browser declarations and eight comparison tests. Preserved all nine original JS files. [Results and rollback](docs/milestones/M04.1/WAVE-2.md) cover 129 passing tests under Linux on two Node versions.
- Disabled automatic Git deployments for the wave 2 branch. GitHub checks remain pending. No deployment or data migration.

## 2026-12-12 — M04.1 wave 3

- Converted the 35 existing view and workflow scripts individually, preserving classic browser order and M04 originals. Guarded the hosted window override and disabled Git deployments for the branch.
- Added comparisons for editing, private records, planner output and deep links. [Evidence and rollback](docs/milestones/M04.1/WAVE-3.md) cover 132 passing tests on both Linux runtimes. GitHub integration and Windows verification remain pending.

## 2026-12-12 — M04.1 wave 4

- Converted 19 modules for storage, attachments and recovery with preserved M04 sources. Disabled automatic Git deployments for this branch.
- [Comparison and recovery record](docs/milestones/M04.1/WAVE-4.md) covers 136 passing tests on both Linux runtimes. Windows and GitHub integration remain pending.

## 2026-12-12 — M04.1 wave 5

- Converted 4 modules for existing qualitative setup and interviews with preserved M04 sources. Disabled automatic Git deployments for this branch.
- [Comparison and recovery record](docs/milestones/M04.1/WAVE-5.md) covers 137 passing tests on both Linux runtimes. Windows and GitHub integration remain pending.

## 2026-12-12 — M04.1 wave 6

- Converted 7 modules for statistical analysis and reporting with preserved M04 sources. Disabled automatic Git deployments for this branch.
- [Comparison and recovery record](docs/milestones/M04.1/WAVE-6.md) covers 140 passing tests on both Linux runtimes. Windows and GitHub integration remain pending.

## 2026-12-12 — M04.1 wave 7

- Converted 19 modules for mcp, identity, storage and hosted routes with preserved M04 sources. Disabled automatic Git deployments for this branch.
- [Comparison and recovery record](docs/milestones/M04.1/WAVE-7.md) covers 143 passing tests on both Linux runtimes. Windows and GitHub integration remain pending.

## 2026-12-12 — M04.1 wave 8

- Converted 7 modules for server, worker and build entry points with preserved M04 sources. Disabled automatic Git deployments for this branch.
- [Comparison and recovery record](docs/milestones/M04.1/WAVE-8.md) covers 144 passing tests on both Linux runtimes. Windows and GitHub integration remain pending.

## 2026-12-12 — M04.1 wave 9

- Converted 32 modules for tests, tools and dormant browser scripts with preserved M04 sources. Disabled automatic Git deployments for this branch.
- [Comparison and recovery record](docs/milestones/M04.1/WAVE-9.md) covers 144 passing tests on both Linux runtimes. Windows and GitHub integration remain pending.

## 2026-12-12 — M04.1 Windows checkout

- Keep LF line endings in TypeScript sources so Windows Git checkouts produce the same multiline templates. A checkout with CRLF conversion enabled passed all 144 tests on both Linux Node versions. Windows CI remains pending.

## 2026-12-12 — M04.2 localization

- Localized qualitative setup feedback and missing labels across existing research workflows.
- Added independent language selection to statistical Word and Excel exports and to chapter and session Word exports. Original research text and stored values are preserved.
- Verified 149 tests on both Linux Node versions. The synthetic browser run covered 168 screen checks and 18 downloads. See the [milestone record](docs/milestones/M04.2/README.md) for evidence and remaining review.

## 2026-12-13 — Research progress dashboard review

- Kept the overall calculation and introduced four study-level indicators for task completion, chapter writing, documented data collection and saved analysis results.
- Added explanatory labels in Hebrew, Arabic and English, responsive Aurora cards and keyboard access to the existing progress details.
- Verified 156 tests on both Linux Node versions and 18 synthetic Chromium profiles. The local feature branch is ready for review. [Dashboard review record](docs/RESEARCH-PROGRESS-DASHBOARD.md)

## 2026-12-13 — Workspace startup performance

- Made the sign-in form immediately available with a still background and an optional introduction film.
- The authenticated homepage checks workspace existence with metadata. The worker uses the data request's existing snapshot for its first read.
- Passed 157 tests on Linux under Node 24 and Node 22. Measured sign-in readiness and authenticated startup before and after on the same synthetic fixture. Checked three languages, both themes and desktop and mobile layouts. [Startup performance review](docs/WORKSPACE-STARTUP-PERFORMANCE.md)

## 2026-12-13 — Sidebar layout stability

- Keep the research area in place while pointer hover or keyboard focus expands the [sidebar](app/spectral-sidebar.css). The sidebar's controls keep their positions while the rail reveals them. Explicit pinning reserves extra space on wide screens.
- At a 1112 px viewport, the Hebrew light dashboard previously changed width by 152 px during a hover. Chromium recorded zero hover-related layout shifts after the fix across 14 desktop profiles with synthetic data. The checks covered Hebrew, Arabic and English, light and dark, reduced motion, enlarged type, pinning and keyboard navigation. Six 390 px profiles matched the existing mobile drawer behavior.
- The build, type checks and verification suite passed locally on Linux with Node 24.

## 2026-12-14 — M04.2 localization review

- Localized the editor's recovery and save feedback, upload progress, selected file activity and statistical guidance. The form distinguishes a confirmed browser draft from a failed save. Stored content, permissions and research calculations are unchanged.
- Applied the chosen output language to printed consolidation and legacy HTML. Filled the missing variance cells, corrected right-to-left alignment in Word and fitted the Excel summary to one printed page across.
- Verified the [follow-up](docs/milestones/M04.2/README.md#follow-up-results) at `b4fad32` with 160 passing tests in each of two Linux environments and 168 synthetic browser screen checks. Native Office, new GitHub CI and owner review remain open.
- Updated the [master plan](docs/MASTER_PLAN.md) and documented a [Q0 proposal](docs/Q0-REVIEW.md) using in-memory examples. No change to qualitative approval logic, storage schema or production.

## 2026-12-14 — Q0 evidence and coverage

- Added [per-item evidence confirmation](docs/Q0-REVIEW.md#local-results) to full and partial qualitative coverage, including the qualitative part of mixed questions. Incomplete drafts remain editable. The interface identifies the field to review in Hebrew, Arabic or English.
- Preserved source wording, IDs and earlier approvals. The interview workspace flags unsupported approvals for review while retaining transcript access. The researcher remains responsible for evaluating the evidence.
- Verified `d401906` locally on Linux with Node 24.22.3 and 22.17.0. Both passed all 163 tests. Twelve Chromium profiles passed. GitHub integration, Windows and Ubuntu CI, and deployment remain deferred.

## 2026-12-14 — Q0 methodology and context

- Added [guidance for all eight method choices](docs/Q0-METHODOLOGY.md) in Hebrew, Arabic and English. Researchers can explain why a listed approach or depth does not apply and describe how they will use their chosen method.
- Show missing study context and the researcher's note about its implications. Keep drafts editable and earlier approvals intact. Identify setups requiring review before reporting readiness in the interview workspace.
- Local revision `db6b1e2` passed 167 tests on each of Node 22.17.0 and 24.22.3 on Linux and 12 Chromium profiles using synthetic data. GitHub and the deployed application are unchanged.

## 2026-12-14 — Q0 approvals and review of changes

- Recorded a workspace account reference or explicitly self-reported name on each new approval at `4dfd35d`. Added versioned analysis links for questions and objectives at `9c500c2`.
- Added a review of changes against the last approval at `0585945`. The interview workspace warns about pending changes while preserving access to existing transcripts.
- Updated the [master plan](docs/MASTER_PLAN.md) and [verification and recovery record](docs/Q0-APPROVAL.md). All 170 tests passed on each of Node 22.17.0 and 24.22.3 on Linux. All 12 Chromium profiles passed with synthetic records. Owner review, Windows and remote checks remain pending. No GitHub upload or deployment.

## 2026-12-14 — Q1 interviews and familiarization

- Added an authorized source inventory and browser-only audio playback for manual transcription at `cf7f671`. Recording files stay on the device.
- Preserved original text and stable segment IDs alongside speaker roles, optional known times, language notes, separate translations and reviewed corrections at `9bdf403`.
- Added a whole-interview summary, memo and attributed approval tied to coding readiness at `cfaf9b2`. Prior approvals remain readable after a revision. See the [Q1 record](docs/Q1-INTERVIEWS.md) and [master plan](docs/MASTER_PLAN.md).
- All 177 tests passed on each of Node 22.17.0 and 24.22.3 on Linux. All 12 local Chromium profiles passed. Native Windows and remote checks remain pending. No deployment, GitHub upload or change to real research records.

## 2026-12-14 — Q2 systematic qualitative coding

- Added a private study register, exact participant quotation checks, evidence links, coverage and attributed decisions at `0fafbb1`. Prior versions remain readable when dependencies change. Full and scoped recovery check evidence against its source versions.
- Connected transcript selection, code definitions, alternative readings, a coding register and the researcher review workflow at `a542a25`. Added per-interview progress and unsaved edit protection through `7aa41f3`.
- Updated the [master plan](docs/MASTER_PLAN.md) and [Q2 verification record](docs/Q2-CODING.md#verification). All 185 tests passed on Linux with Node 22.17.0 and 24.22.3. All 12 local Chromium profiles passed. Native Windows, remote checks and owner review remain pending. No deployment, GitHub upload or use of real research data.

## 2026-12-14 — Q3 categorization and participant matrix

- Added a private, versioned category register and participant evidence checks at `345afa2`. The register resolves approved Q2 assignments and preserves historical decisions after source changes.
- Connected the category map, code search, participant matrix, interview links and researcher review in Hebrew, Arabic and English at `a562572`. Linked evidence, reviewed absence, topics never elicited and pending review have distinct states.
- Updated the [master plan](docs/MASTER_PLAN.md) and [Q3 verification record](docs/Q3-CATEGORIES.md#verification). All 192 tests passed on each Linux Node version and 12 Chromium profiles passed. Native Windows, remote checks and owner review remain pending. No GitHub upload, deployment or use of real research data.

## 2026-12-14 — Q4 theme development and refinement

- Added a private versioned register for themes, method-equivalent findings, justified subthemes and decisions at `ba40ee6`. Evidence resolves to approved categories, codes and original interview passages.
- Connected the multilingual thematic map, direct navigation to pending evidence, full dataset review and human approval at `f5e1aac`. Changed inputs suspend readiness and preserve access to earlier versions.
- Updated the [master plan](docs/MASTER_PLAN.md) and [Q4 verification record](docs/Q4-THEMES.md#verification). All 202 tests passed on each Linux Node version and all 12 synthetic Chromium profiles passed. Native Windows, remote checks and owner review remain pending. GitHub integration, deployment and Q5 remain separate.

## 2026-12-15 — Q5 interpretation, alignment and reporting

- Added a private versioned report register and editable confidential and publication Word editions at `0ef2a90`. Publication requires separate human privacy clearance.
- Connected per-question evidence inspection, literature review and the multilingual reporting interface at `53b2404`. Changed evidence suspends readiness and preserves history.
- Updated the [master plan](docs/MASTER_PLAN.md) and [verification record](docs/Q5-REPORTS.md#verification). All 212 tests passed on both Linux Node versions. All 12 Chromium profiles passed. Reviewed synthetic Word outputs with LibreOffice. Owner review, Windows, Microsoft Word and remote CI remain open. No deployment, data migration or GitHub upload.

## 2026-12-15 — Researcher guidance and multi-user checks

- Added [shared workspace tests and sign-off steps](docs/MCP-USER-CHECKS.md) at `b314dcd`. Both client configurations enforce workspace roles under simulated authentication. A viewer can see the shared study list. Independent accounts in the real assistants still require a hosted trial.
- Added the [standalone multilingual guide](docs/RESEARCHER-GUIDE.md) and [saved-record question checks](tests/researcher-guide.test.cts) at `be874a0`. All 30 internal examples and 12 guide browser combinations passed. A navigation link remains a [proposal](docs/FUTURE_BACKLOG.md).
- Linux Node 24.22.3 passed `npm run compile`, `npm run build`, `npm run typecheck` and `npm run verify`. A clean Node 22.17.0 clone with 437 CRLF files passed offline installation, type checking, compiler consistency and verification. Each run passed all 218 tests with zero skipped. There was no hosted write, release or migration.
