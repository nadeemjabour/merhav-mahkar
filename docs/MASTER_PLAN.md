# Research Workspace 4.0 — Master Plan v1.2

## P4–P6 · Nadeem Test startup

P4 formatter reuse, P5 progressive dashboard rendering and P6 direct initial navigation have passed sequential local test-profile checks. The release is ready on Nadeem Test. Hosted smoke checks and synthetic browser checks with the published assets passed.

**21 December 2026 · Opening performance · local review.** [P1–P3](WORKSPACE_STARTUP.md) covers concurrent authorization checks, earlier scoped loading, deferred analysis tools and interview counts from the same snapshot. The candidate targets Nadeem Test only. Hosted verification and primary performance remain open. Preserve the separate review gates for GitHub, hosting and the primary profile.

**19 December 2026 · Active study navigation · local review.** [ADR-050](DECISION_REGISTER.md#adr-050--one-study-across-workspace-views) carries a study selection across the existing screens. See [verification and limits](PROJECT_STATUS.md). The selection is a navigation preference. Authorization still comes from the server. No live changes.

**Remaining reviews.** Confirm the [M04.2 follow-up](milestones/M04.2/README.md#follow-up-results) and walk one synthetic study through Q0–Q5 with the researcher. Trace every reported quotation back to its approved interview version, include partial and missing evidence, then revise a source and check downstream review flags. Keep M06 independent quantitative validation, M07 permission and integration tests and M08 recovery and performance checks open. The navigation change does not close RT4–RT7. Expansion ideas remain in the [future backlog](FUTURE_BACKLOG.md).

**19 December 2026 · RT3 and Aurora on the primary site.** [PR #40](https://github.com/nadeemjabour/merhav-mahkar/pull/40) was merged. A separately authorized release adapted the primary site to its existing access model. The [release checkpoint](PRIMARY-RELEASE.md) records compatibility, verification, recovery and outstanding authenticated checks. RT4 and later stages remain pending.

### Earlier review notes

**19 December 2026 · Workspace design review.** [The task calendar design](AGENDA-STUDIO.md) now covers the existing web screens in the local Nadeem test configuration. See [ADR-045](DECISION_REGISTER.md#adr-045). Review Sources and reading, the navigation, and mobile layouts against the prior version. The approved review branch is `codex/rt3-aurora-workspace`. Merge, deployment and RT4 require separate decisions.

**19 December 2026 · RT0 through RT2 merged, RT3 on the review branch.** [PR #37](https://github.com/nadeemjabour/merhav-mahkar/pull/37) added password recovery. [PR #38](https://github.com/nadeemjabour/merhav-mahkar/pull/38) brought [RT0 reconciliation](RT0.md) and [RT1 detection](RT1.md) to [main at 58f335c](https://github.com/nadeemjabour/merhav-mahkar/commit/58f335c50e6ffe32171008efcd1e4494637942b8) without deployment. [RT2](RT2.md) checks for changes in the background and keeps one verified copy in memory for Nadeem’s test site. The separate [PR #39](https://github.com/nadeemjabour/merhav-mahkar/pull/39) merge brought RT2 to main at [21917f2](https://github.com/nadeemjabour/merhav-mahkar/commit/21917f22eb4407b2fa8f74275e24e1ef0bba42ce) with the same tree as the tested branch. [RT3](RT3.md) updates idle views after a verified read in the local test configuration. The hosted test build still requires a manual refresh. [RT4 and later steps](#synchronization) await approval. The M00–M08 order and product scope remain unchanged.

### Prior plan v1.1

12 December 2026 · Delivery order revised with owner approval. The product scope and scientific requirements from v1.0 remain frozen.

**17 December 2026** · [Private researcher accounts and MCP isolation](PRIVATE-WORKSPACES.md) merged in [PR #35](https://github.com/nadeemjabour/merhav-mahkar/pull/35). The [task calendar and sidebar](TASKS-DESIGN.md) merged in [PR #36](https://github.com/nadeemjabour/merhav-mahkar/pull/36) at `481728b`. [Email password recovery](PASSWORD-RECOVERY.md) is available for isolated testing. The live site remains unchanged.

**Earlier milestones** · [PR #34](https://github.com/nadeemjabour/merhav-mahkar/pull/34) merged [Q5 interpretation and reporting](Q5-REPORTS.md), [Q4 themes and findings](Q4-THEMES.md), [Q3 categorization and participant evidence](Q3-CATEGORIES.md), [Q2 systematic qualitative coding](Q2-CODING.md), [Q1 interviews and transcripts](Q1-INTERVIEWS.md), [Q0 approvals and change review](Q0-APPROVAL.md), [Q0 methodology](Q0-METHODOLOGY.md), [Q0 evidence](Q0-REVIEW.md) and [M04.2 localization](milestones/M04.2/README.md). The approved order is **M04 → M04.1 → M04.2 → M05 → M06 → M07 → M08**. M04.1 covered all 134 original first-party JavaScript files and eight additions. The migration and follow-up are on main at `7e62929`, with [Windows and Ubuntu verification](https://github.com/nadeemjabour/merhav-mahkar/actions/runs/48967890496). The [conversion register](milestones/M04.1/conversion.csv) preserves the source and revision mappings. The first localization delivery is on main at `46d03f3`. [PR #30](https://github.com/nadeemjabour/merhav-mahkar/pull/30)

**15 December 2026** · Main at `4df564b` includes the [research dashboard](RESEARCH-PROGRESS-DASHBOARD.md), [startup improvements](WORKSPACE-STARTUP-PERFORMANCE.md) and [sidebar fix](https://github.com/nadeemjabour/merhav-mahkar/pull/33). PR #34 added the M04.2 follow-up, evidence checks at `d401906`, method review at `db6b1e2`, approval tracking through `0585945`, Q1 interviews through `cfaf9b2`, Q2 coding through `7aa41f3`, Q3 categorization through `a562572`, Q4 themes through `f5e1aac` and Q5 interpretation and reporting through `53b2404`. The private account change covers existing web, ChatGPT and Claude access only. Hosted testing, migration and release remain separate. M06 still needs approval. The product scope and milestone order are unchanged.

[Original v1.0 at the merge](https://github.com/nadeemjabour/merhav-mahkar/blob/9bdcc8a7d56b983ee8fda9afe1eafb7543fda32b/docs/MASTER_PLAN.md) · [Order decision](DECISION_REGISTER.md#adr-016)
See the [approval record](../APPROVALS.md) for milestone decisions and release authority.
Repository: [nadeemjabour/merhav-mahkar](https://github.com/nadeemjabour/merhav-mahkar).

## 1. Purpose and authority

Complete, modernize, secure and refine the existing Research Workspace while preserving research data, permissions, scientific behavior and existing workflows. Consolidate approved conversation decisions into one reference.

Authority order for this plan: the current user request; the later approved M00–M08 governance and scope freeze; the uploaded Qualitative Master Prompt 3.1 for qualitative requirements; verified repository evidence for implementation status. Earlier suggestions are not implementation authorization. The original twelve-stage proposal is historical and maps into M00–M08; it is not a competing roadmap.

Sources and recovery limitations are recorded in [EVIDENCE_REGISTER.md](EVIDENCE_REGISTER.md). The full decision IDs are retained in [DECISION_REGISTER.md](DECISION_REGISTER.md).

## 2. Frozen scope

- Complete existing research management and the already specified qualitative workflow.
- Preserve and validate existing quantitative research functions.
- Adopt TypeScript progressively, with JavaScript interoperability and compatibility checks.
- Apply the approved Aurora identity consistently, with Hebrew/Arabic/English, RTL/LTR and light/dark.
- Preserve Supabase, existing authentication, project boundaries and user permissions.
- Preserve source material, original wording, file bytes, IDs, relationships, versions and research decisions.
- Maintain scientific integrity, researcher approval, evidence traceability, security and meaningful regression testing.

M00 covered documentation and read-only inspection. Its approval did not authorize later milestones, database migrations or production releases.

Completion of a specified capability remains planned scope; it is not permission to implement it during M00. New commercial modules, speculative integrations and additional scientific methods remain outside active scope. See [FUTURE_BACKLOG.md](FUTURE_BACKLOG.md).

## 3. Baseline that must guide implementation

Start from the latest verified GitHub `main`. On 12 December 2026, HEAD and GitHub `main` resolved to `9bdcc8a7d56b983ee8fda9afe1eafb7543fda32b` after [PR #27](https://github.com/nadeemjabour/merhav-mahkar/pull/27). See the [file register](milestones/M04.1/files.csv) and [dependency register](milestones/M04.1/dependencies.csv). Check drift and local edits before each conversion.

### Historical M00 and M01 comparison

| Baseline | Evidence | Consequence |
| --- | --- | --- |
| Remote main | `0abf419`, rechecked on 2026-12-11 | Historical audit reference before integration |
| Existing local Aurora branch | `91c22b0`, clean before inspection | Preserve as separate prior work; do not replace main with it |
| Remote architecture | Modular JS/CommonJS browser app, Vercel adapter, Supabase runtime state/private storage; retained Sites/Worker path | The project is not a blank Next.js application |
| Local architecture | Next.js/TypeScript, record-oriented adapters and preserved scientific boundary | Candidate work requiring reconciliation, not proof of an approved or deployed target |
| Qualitative functionality | Setup and text interview/transcript modules on main | Validate and complete; do not duplicate |
| Localization/theme | HE/AR/EN and theme preference code on main | Preserve behavior during any later UI migration |

Detailed reconciliation: [ARCHITECTURE_BASELINE.md](ARCHITECTURE_BASELINE.md). Source presence does not establish end-to-end correctness or deployment.

## 4. Canonical milestone sequence

M04.1 and M04.2 make two continuing obligations explicit. M02 delivered the type-checking foundation. M03 delivered Aurora and tested representative interface states. The new milestones track completion across the system. Sequencing does not authorize extra features.

| ID | Objective and bounded outputs | Entry condition | Exit evidence |
| --- | --- | --- | --- |
| M00 | Canonical plan, decisions, design rules, inventory, agent rules, security, status and backlog | Current authorization | Traceable documents, source reconciliation and owner review of v1.0 |
| M01 | Architecture audit and feature inventory: screens, APIs/MCP, storage, tests, debt and gaps | M00 approved; read-only baseline allowed now | Pinned main, isolated baseline test/build results, current data-flow and access inventory, prioritized verified gaps, review |
| M02 | TypeScript and engineering foundation | M01 approved; exact slice selected | Strict new modules, runtime validation, JS interoperability, existing build and behavior preserved; CI/type/lint/test evidence |
| M03 | Unified Aurora design system | M02 approved | Reconciled tokens/components; existing screens remain functional; HE/AR/EN × light/dark and RTL/LTR, keyboard, reduced-motion and responsive evidence |
| M04 | Complete existing research management | M03 approved | Inventory gaps resolved for existing project/writing/source/task/file/workflow functions; save/conflict/export/recovery regression evidence |
| M04.1 | [Progressive system-wide TypeScript conversion](milestones/M04.1/README.md), starting with the inventory and migration plan | M04 integrated. Proceed one module at a time | Reviewed disposition of every first-party script, strict checks, compatible builds and interfaces, preserved behavior and recovery evidence. Any remaining JS exception requires an explicit decision. Owner review |
| M04.2 | Complete three-language localization of existing workflows, reports and exports | M04.1 accepted and localization work authorized | Verified message coverage, direction and language matrix, unchanged research text, approved exceptions and owner review |
| M05 | Complete qualitative research per Prompt 3.1 | Local Q0–Q5 workflows ready for owner review. Confirm scientific fit and remaining verification before acceptance | Stages 0–5 meet their evidence and approval requirements. Test methodology adaptation, versioning and dependent revalidation |
| M06 | Validate quantitative research | M05 approved | Existing calculations independently checked; scoring, missing data, assumptions and reports preserved and documented; corrections separately reviewed |
| M07 | Existing AI integration, security and reliability | M06 approved | Authenticated MCP/AI flows, consent, project isolation, idempotency, failure handling and recovery verified; no speculative providers |
| M08 | Production readiness | M07 approved | Rehearsed backup/restore and rollback, permission/accessibility/performance checks, preview evidence and explicit release approval |

There are no invented dates, effort commitments or completion percentages. Security, integrity and preservation checks apply throughout, even though M07 has a dedicated review.

### Synchronization

RT0 is a preservation step for the existing web and MCP workflows. The owner reported one test study visible in the website, ChatGPT and Claude through revision 4. A fresh read returned the saved changes. At the RT0 baseline the test site loaded the workspace at startup and after its own actions. An external write had no general notification path to an open tab.

The owner approved RT0 through RT3 in separate steps. RT4–RT7 are proposals for separate review. Keep them local or confined to the designated test environment if explicitly authorized. Each step must protect account boundaries, approved content and drafts. No new paid service is planned.

| Step | Scope | Evidence for review |
| --- | --- | --- |
| RT0 · merged | Preserve the GitHub baseline, email link, password recovery and both MCP clients. Record test packaging separately. | [Verification and recovery](RT0.md), local tests, matching build outputs and a restorable source archive. |
| RT1 · merged | [Read-only detection](RT1.md) pairs a scoped snapshot with its version. A separate GET rechecks identity, membership, page scope and RLS before reading only the version. | [Checks](RT1.md#verification) cover denied, expired and switched accounts, both MCP clients and saves without a new revision. The response omits the revision embedded in the full state. No deployment. |
| RT2 · merged via #39 | [Background checks](RT2.md) every 30 seconds while visible and online, plus focus and recovery. One active sequence per tab. Hold the changed copy separately. | [Verification](RT2.md#verification) covers traffic, timeouts, overlapping saves, older replies, revocation, account changes and an unsaved edit. No rendering or deployment. |
| RT3 · merged via #40 | [Refresh idle views](RT3.md) on the authorized test and primary origins. Preserve language, theme, focus, scroll, filters, study and tab selection. | [Verification](RT3.md#verification) covers changes without reloading, deferred edits and saves, account isolation and revalidation. See [primary release](PRIMARY-RELEASE.md). |
| RT4 · proposed | Protect local and server drafts and conditional saves during concurrent edits. | Independent field edits survive. A conflict in the same field needs review. Test older clients and out-of-order replies. |
| RT5 · proposed | Coordinate tabs on a separate channel and revalidate after suspension or network loss on each device. | No research content in tab messages. Test leader exit, offline recovery, sign-out and account switches. |
| RT6 · optional | Evaluate private Supabase Realtime notifications only if measured latency warrants it. | Review authorization, revocation, RLS, load and cost first. Keep private data out of events. Any schema or platform change requires separate approval. |
| RT7 · proposed | Verify with synthetic studies and two isolated accounts across browsers and both clients. | Record isolation, draft retention, concurrent saves, reconnection, latency and resource use. A release requires its own decision. |

The current storage version can change without a higher `snapshot_revision`. Treat the opaque value as an equality check. Never order UUIDs or accept older snapshots solely because an event arrived later. Keep the server authoritative and check permission again before loading any data.

### M04.2 acceptance before Q0 expansion

Inventory controlled labels, dynamic strings, validation, server errors, dialogs, accessible names, notifications, chart and table labels, dates, numbers, statistical output and Word templates. Type the shared message keys and substitutions. Detect missing translations automatically. Reproduce and close the Q0 error fallback and Hebrew-only statistical DOCX cases documented in the [mapping](milestones/M04.1/README.md#localization-handoff).

Test Hebrew and Arabic RTL and English LTR in light and dark Aurora, on desktop and narrow layouts. Verify keyboard/focus, mixed identifiers, language changes during editing, persistence after reload and no lost drafts. Select output language independently of UI and source language. Inspect DOCX content, paragraph, run and table direction. Preserve original quotations, names, stored enums, raw numbers and scientific results. Document exceptions and obtain separate approval before expanding beyond the authorized local Q0–Q3 work.

### M04.2 delivery and review

1. **First localization delivery.** Localized Q0 feedback, fixed visible labels and added independent language selection for statistical Word and Excel reports and writing Word exports. The candidate passed 149 tests on each of Node 22 and 24, plus 168 synthetic browser screen checks and 18 exported files. [Verification record](milestones/M04.2/README.md)
2. **GitHub integration.** The first delivery was merged into `main` after Windows and Ubuntu verification. [PR #30](https://github.com/nadeemjabour/merhav-mahkar/pull/30) · [Verification](https://github.com/nadeemjabour/merhav-mahkar/actions/runs/49026427905)
3. **Review the M04.2 follow-up.** Local revision `b4fad32` covers recovery and dynamic messages, statistical guidance, print, HTML and Office layout. Both local Node versions passed 160 tests. Review the [evidence and limitations](milestones/M04.2/README.md#follow-up-results), native Office display and GitHub checks before owner acceptance.
4. **Review Q0 evidence.** The [first Q0 change](Q0-REVIEW.md) separates planned and available evidence and preserves prior approvals and incomplete drafts.
5. **Review Q0 methodology.** The [second local change](Q0-METHODOLOGY.md) adds guidance for eight method options, explained exceptions to approach and depth, and a review of missing context.
6. **Review Q0 approvals and changes.** [Approval records](Q0-APPROVAL.md) identify the researcher, link each item to its analysis route and record the review of changes against the previous approval. Review older approvals and how the interview workspace handles changes.
7. **Review Q1 interviews.** The [local interview workflow](Q1-INTERVIEWS.md) supports authorized manual transcription with local playback, text import, segment corrections and translations, full-interview review and version-specific readiness. The researcher decides whether a transcript is ready for coding.
8. **Review Q2 coding.** The [local coding workflow](Q2-CODING.md) records exact evidence, code definitions, context, exceptions, segment coverage and an attributed review decision. New source versions require revalidation. All interviews must be ready before the approved coding can be used in Q3.
9. **Review Q3 categorization.** The [category map and participant matrix](Q3-CATEGORIES.md) show the reasoning behind groups, their boundaries, overlapping or unplaced codes and the supporting and contradictory evidence. Only current, approved groupings can be used in Q4.
10. **Review Q4 themes and findings.** The [thematic map](Q4-THEMES.md) links interpretations to categories and original passages. Check justified parent links, minority and contradictory evidence, coverage of all interviews and version-specific decisions with the owner.
11. **Review Q5 interpretation and reporting.** Review the [report and evidence audit](Q5-REPORTS.md) for a supported answer, a partial answer and an evidence gap. Check a changed reference, a returned version and privacy clearance for a separate publication edition. Native Windows, M04.2 Office review, GitHub checks and release remain open. M06 requires separate approval.

## 5. Six qualitative stages

Research stages Q0–Q5 are distinct from engineering milestones M00–M08. Q0–Q5 retain the prompt's numbering 0–5.

| Stage | Exact source title | Required approval/output |
| --- | --- | --- |
| Q0 | Research configuration and methodological classification | Original question/objective matrix, qualitative/quantitative/mixed/undetermined classification, evidence scope, justified method per applicable item, researcher approval and review of changes |
| Q1 | Audio transcription and familiarization | Authorized source inventory, stable IDs, faithful versioned transcripts, uncertainty/correction records and familiarization memos |
| Q2 | Systematic qualitative coding | Exact quotations tied to approved transcript versions and segments; coding record, method-appropriate codebook and coverage |
| Q3 | Categorization | Method-appropriate groupings, category–code relations, participant/evidence matrix and contradictions |
| Q4 | Theme development and refinement | Evidence-supported themes or method-equivalent findings, thematic map, negative cases and revision history |
| Q5 | Interpretation, research alignment and report generation | Supported answers, objectives assessment, verified literature, conclusions/recommendations, evidence audit and editable Word/report-ready output |

[QUALITATIVE_REQUIREMENTS.md](QUALITATIVE_REQUIREMENTS.md) defines the detailed traceability and acceptance matrix. Every stage requires researcher approval before advancement; revisions preserve earlier versions and invalidate affected dependent outputs. AI may suggest but may not approve findings.

## 6. Progressive TypeScript strategy

The [M04.1 plan](milestones/M04.1/README.md) assigns each first-party JavaScript source, test and tool a proposed conversion order, risk and verification. Track actual conversion separately from checking JavaScript with JSDoc. Preserve third-party bundles, data formats, entry points and build consumers. Keep the original files available until evidence supports a separately reviewed retirement.

1. Reconcile current main with local prior work and document the actual runtime/build boundaries.
2. Define types and runtime validation for an approved, existing feature boundary, preserving stored shapes and APIs.
3. Introduce strict TypeScript alongside JavaScript; keep working scientific routines behind compatibility boundaries.
4. Migrate one reviewed module at a time with behavior/permission/serialization checks.
5. Move frontend or persistence only when the audit demonstrates benefit and parity; retain a rollback path.
6. Retire legacy code only through a separately reviewed change with preservation evidence.

Next.js, Tailwind/shadcn, Zod, Vitest, Python services, queues and physical database restructuring are **conditional technology choices**, not mandatory purchases/installations or approved M00 changes. Existing local implementations are evidence to evaluate. No scientific formula correction may be hidden inside a type migration.

## 7. Milestone lifecycle and acceptance

For each authorized slice: establish baseline → define bounded requirements → implement → verify → document → review/approve. Deployment is a separate recorded action.

A milestone is complete only with changed paths, pinned commit, meaningful test results, known limitations, design/localization evidence where relevant, scientific/data/security impact and reviewer decision. Use distinct states: planned, implemented, tested, approved, deployed. A successful local test does not imply production readiness.

For data-affecting work, record verified backup, compatibility strategy, isolated rehearsal, count/ID/relationship/file-integrity comparisons and rollback before any cutover. For research-affecting work, trace results to the source version and selected method. Synthetic examples must remain labeled.

## 8. Governance and immediate next action

Use the versioned repository plan as the durable reference. Update status and decision records with actual evidence, not model claims.

M00–M04, including the [preservation fixes](PRESERVATION_FIXES.md), [Aurora](M03-AURORA.md) and [management workflows](M04-RESEARCH-MANAGEMENT.md), were integrated in PR #27. The [Wave 1](milestones/M04.1/WAVE-1.md), [Wave 2](milestones/M04.1/WAVE-2.md), [Wave 3](milestones/M04.1/WAVE-3.md), [Wave 4](milestones/M04.1/WAVE-4.md), [Wave 5](milestones/M04.1/WAVE-5.md), [Wave 6](milestones/M04.1/WAVE-6.md), [Wave 7](milestones/M04.1/WAVE-7.md), [Wave 8](milestones/M04.1/WAVE-8.md) and [Wave 9](milestones/M04.1/WAVE-9.md) records document the completed TypeScript migration and verification. The Q0–Q5 implementation is on main. Scientific acceptance and M06 remain separate. Review [RT3 results and limits](RT3.md#verification) before considering RT4. Publication, schema changes, merges and deployments require explicit approval. Automatic deployments from `main` stay disabled until the owner re-enables them. See [status](PROJECT_STATUS.md), the [index](../PLAN-START-HERE.md) and [approvals](../APPROVALS.md).
