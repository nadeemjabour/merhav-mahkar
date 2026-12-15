# Feature inventory — read-only M01 baseline

As of 2026-12-11. Remote baseline `0abf419`; local Aurora baseline `91c22b0`. Evidence E04–E10.

Historical preliminary inventory from M00. The subsequently authorized [M01 feature inventory](milestones/M01/FEATURE_INVENTORY.md), [test results](milestones/M01/TEST_BASELINE.md) and [findings](milestones/M01/TECHNICAL_DEBT.md) supersede the verification status below.

**Statuses describe evidence, not percentages.** “Present” means source/docs were identified; “partial” means the full approved workflow is not established; “unverified” is not “missing.” No production functionality was tested here.

| Existing area | Main evidence | Observed status / remaining check |
| --- | --- | --- |
| Dashboard/research projects | `app/views/dashboard.js`, `app/views/papers.js`, dashboard/gallery modules; README | Present; verify complete existing edit/navigation flows |
| Writing/chapters | chapter-writing/workflow/structure/export modules; architecture | Present; save/conflict/version and export regression needed |
| Sources/materials | `app/views/sources.js`, materials-library modules and source preview | Present; verify citations and project linkage |
| Tasks/Gantt/calendar | tasks view, task-workbench, task-priority, research-gantt, activity-calendar | Present; verify dependencies, dates and shared priority behavior |
| Files/versions/uploads | files view, file-cabinet, file-workflow, file-versions, folder-upload | Present; verify metadata/bytes, size limits and cross-project isolation |
| Instruments/questionnaires | instrument-registry, instrument-match, questionnaire-workflow | Present; optional matching is not proof of configured AI access |
| Notes/submissions/publication opportunities | existing record/workspace actions and publication modules, architecture | Documented/present; full field and permission inventory pending |
| Backup/recovery/archive | backup-center, paper-backup, Worker restore described in architecture | Present; no production backup/restore performed |
| Qualitative Q0 setup | `qualitative-setup.cjs`, `qualitative-workspace.js` | Partial approved scope: classification, scope/method validation, revisions and approval source present |
| Qualitative Q1 interviews | `qualitative-interviews.cjs/js` | Partial: TXT/pasted transcripts, consent assertion, segments, revisions, approvals; not proof of automatic audio transcription |
| Qualitative Q2 | Prompt 3.1 | The inspected main predates the [local coding register and evidence review](Q2-CODING.md) |
| Qualitative Q3 | Prompt 3.1 | [Local category register, code map and participant matrix](Q3-CATEGORIES.md) with review of evidence |
| Qualitative Q4 | Prompt 3.1 | [Local thematic map and findings](Q4-THEMES.md) with source links, review of contrary evidence, full interview review and versioned decisions |
| Qualitative Q5 | Prompt 3.1 | [Local interpretation and qualitative Word reports](Q5-REPORTS.md) with item-level evidence, literature review, version history and separate human clearance for a publication edition |
| Quantitative analysis | analysis-workbench, statistics-engine and guided/statistics workspace modules | Present; retain calculations and inspect methods against independent references in M06 |
| Reports/exports | word, analysis-report, chapter-exports and architecture | Present; verify export fidelity and source/result linkage |
| Research chat | research-chat, UI, language, voice modules | Present; capability/provider behavior must be verified; older deterministic-chat docs may lag |
| MCP | mcp-tasks, mcp-analysis, mcp-study-work, mcp-chapter-actions, research resource module; MCP_README | Expanded tool surface present; selected analysis-plan update is in main; actual OAuth/editor/viewer flows unverified |
| Authentication/access | api/workspace, api/mcp, VERCEL docs | Supabase membership/session/OAuth checks in source; deployed policies/configuration unverified |
| HE/AR/EN and themes | studio-preferences, feature dictionaries, CSS | Language/direction/theme code present; exhaustive translations and visual parity unverified |

## Qualitative source-level details

Q0 preserves project question/objective wording, checks expected revisions, validates classification/scope and requires a justified method for qualitative scope. Q1 depends on approved, current setup, uses pseudonymous participant metadata, accepts text/TXT, limits transcript length/segments and retains version approval metadata. These observations do not establish complete Prompt 3.1 compliance.

The Q1 UI strings explicitly reference 160,000 characters and 2,000 segments. Treat these as current implementation constraints, not newly approved product requirements.

## Existing local Aurora work

The local branch contains typed dashboard, writing, library, calendar, record editors, API routing, core modules, SQLite/Supabase adapters, jobs and a scientific wrapper. Its own documentation says advanced functions use the compatibility `/workspace` route. It lacks the newer main tree's dedicated qualitative modules and Vercel/MCP file layout. This is a distinct baseline requiring reconciliation; it must not be described as main or automatically merged.

The local layout fixes `lang="he" dir="rtl"`; main has broader preference logic. Audit feature parity explicitly before any local migration is adopted.

## Completion evidence required

For each row: baseline path/SHA, actual user workflow, data/API dependencies, source presence, runtime test, missing approved behavior, regression risk, owner decision and milestone. Record duplicate-looking implementations as candidates for analysis; do not delete or combine them from names alone.

The full tracked main path inventory is in [MAIN_TREE.md](MAIN_TREE.md). Detailed audit work remains in [M01-AUDIT.md](milestones/M01-AUDIT.md).

## 15 December 2026 · Access update

The [private workspace candidate](PRIVATE-WORKSPACES.md) scopes the site and existing MCP tools to the approved account. A viewer can discover 15 read tools. Editors and owners can also use 16 change tools. Each assistant needs its own OAuth connection. The [test record](MCP-USER-CHECKS.md) distinguishes local behavior from the older shared deployment.
