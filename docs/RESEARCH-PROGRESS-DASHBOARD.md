# Research Progress Dashboard

## Baseline audit

The research desk previously showed one percentage and a combined count for the selected study. The progress dialog listed the complete and remaining records. In `46d03f3`, `researchProgress` counted every task and chapter whose `paperId` matched the selected study. Each record carried equal weight. Only `status === 'הושלם'` counted toward the numerator. The calculation rounded `100 × completed / total` to the nearest integer and returned 0 when the total was zero. [Research desk](../app/views/dashboard.ts) · [Study selection](../app/dashboard-orbit.ts) · [Progress dialog](../app/dashboard-desk.ts)

Tasks have four stored statuses and an optional due date. Chapters have a separate status, saved text and an optional parent ID. The chapter editor stores draft text separately until save. Instruments describe research tools. A study's `sample`, instrument records and analysis plans provide context for the research design.

The statistical workspace stores `statistics_dataset`, `statistics_attachment`, `statistics_mapping` and `statistics_result` rows in `analyses`. A dataset record links to file metadata and records the research approach and CSV dimensions. The analysis workbench stores measures, results, inference history, reliability and statistical tables in `analysis_workbench_state`. The analysis planner stores `analysis_plan`. The existing study-scoped interview inventory endpoint returns transcript status and segment counts. The general workspace state omits private transcripts.

## Decisions and acceptance

This slice addresses the selected study panel on the research desk. It uses the existing state and authorized reads. The original percentage and record list retain their formula and scope.

| Indicator | Evidence and acceptance |
| --- | --- |
| Overall research progress | Preserve the baseline formula and rounding. The example with 3 complete tasks, 7 total tasks and 23 incomplete chapters shows **10%**, with the numerator and denominator visible. |
| Task completion | 3 out of 7 displays **43%**. Report all four workflow statuses and flag overdue tasks separately. Treat a missing or invalid date as unscheduled. |
| Chapter writing | Count each chapter's own saved, non-blank text once. A child's body contributes only to the child. Use the stored completion and revision statuses. Saved text with neither status is a draft. |
| Data collection | Count active datasets marked quantitative that have recorded rows and columns and a linked active file in the same study. Count documented interviews with segments through the existing interview inventory. Report evidence recorded or unverified for each kind. The current model has no reliable collection target or completion milestone. |
| Data analysis | Report saved analysis plans, saved configurations without a result, and records containing a computed result. A workbench record may contain multiple outputs. Its study association is explicit and may reference an authorized file attached to another study. Count the analysis in its associated study. Exclude attachments, datasets, error-only outputs and unrecognized record types from completed results. |

## Changed files

| Source | Purpose |
| --- | --- |
| `app/research-progress.ts`, `app/workspace-core.ts` | Centralize the original formula, task and chapter summaries, and evidence rules. Existing progress callers use the shared formula. |
| `app/research-progress-view.ts`, `app/research-progress.css` | Render the five indicators with localized labels, accessible bars, Aurora tokens and a layout that adapts to the available width. Fetch interview metadata for the visible study. |
| `app/dashboard-orbit.ts`, `app/dashboard-orbit.css`, `app/aurora-system.css` | Mount the progress cards in the selected study panel, keep study actions accessible and update the mobile reading view and focus offset. |
| `app/render-workspace.cts`, `scripts/compile.cts` | Include the browser modules, stylesheet and tests in the existing build. Each TypeScript runtime has a checked-in JavaScript counterpart. |
| `tests/research-progress.test.cts`, `tests/browser-compat.test.cts`, `tests/view-migration.test.cts`, `tests/aurora-theme.test.cts`, `tests/entry-migration.test.cts`, `app/test-ui.cts` | Verify scoped calculations, evidence, translated output, contrast, desktop composition and compatibility for the retained workflows. |
| `docs/MASTER_PLAN.md`, `docs/PROJECT_STATUS.md`, `CHANGELOG.md` | Record this follow-up and the status of localization integration. |

## Review evidence

On 13 December 2026, `npm run compile`, `npm run typecheck` and `npm run build` succeeded. `npm run verify` passed all 156 tests on Linux with Node 24.22.3 and all 156 with Node 22.17.0 in a clean checkout with Git CRLF conversion enabled. Both runs had zero failures and zero skips. The new tests cover the 10% and 43% example, scoped evidence, missing dates and records, and stale interview responses.

The 18 Chromium profiles covered Hebrew RTL, Arabic RTL and English LTR, each in light and dark at viewport widths of 1440, 1024 and 390 pixels. A 320-pixel profile with 200% text checked reflow. Keyboard review covered the progress dialog, focus return, mobile navigation and forced colors. A delayed response exercise confirmed the selected study kept its own interview evidence. The synthetic storage revision stayed fixed through the browser checks. Three screenshots show the desktop, tablet and mobile states.

The branch is `codex/research-progress-dashboard`, based on `46d03f3`. Its Vercel configuration disables automatic deployments from the review branch. The quantitative collection indicator requires metadata identifying the dataset as quantitative. Mixed, unlabelled and stand-alone files require more specific evidence. Interview records establish documented collection. The current data model provides neither a verified collection target nor a collection completion milestone. Analysis cards count records with saved calculations and treat plans and setup as their own stages. Transcripts and qualitative setup establish the inputs to qualitative work. Verification used synthetic data in Linux Chromium. A native Windows run and review with an assistive technology are pending for this branch.
