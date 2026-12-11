# Research Workspace 4.0 — Master Plan v1.0

Version 1.0 · 11 December 2026 · The owner authorized GitHub integration of the completed M00–M04 work.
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

| Baseline | Evidence | Consequence |
| --- | --- | --- |
| Remote main | `0abf419`, rechecked on 2026-12-11 | Primary source for next repository work |
| Existing local Aurora branch | `91c22b0`, clean before inspection | Preserve as separate prior work; do not replace main with it |
| Remote architecture | Modular JS/CommonJS browser app, Vercel adapter, Supabase runtime state/private storage; retained Sites/Worker path | The project is not a blank Next.js application |
| Local architecture | Next.js/TypeScript, record-oriented adapters and preserved scientific boundary | Candidate work requiring reconciliation, not proof of an approved or deployed target |
| Qualitative functionality | Setup and text interview/transcript modules on main | Validate and complete; do not duplicate |
| Localization/theme | HE/AR/EN and theme preference code on main | Preserve behavior during any later UI migration |

Detailed reconciliation: [ARCHITECTURE_BASELINE.md](ARCHITECTURE_BASELINE.md). Source presence does not establish end-to-end correctness or deployment.

## 4. Canonical milestone sequence

The names/order below come from the final conversation plan. Acceptance criteria operationalize those decisions for review; they do not authorize additional scope.

| ID | Objective and bounded outputs | Entry condition | Exit evidence |
| --- | --- | --- | --- |
| M00 | Canonical plan, decisions, design rules, inventory, agent rules, security, status and backlog | Current authorization | Traceable documents, source reconciliation and owner review of v1.0 |
| M01 | Architecture audit and feature inventory: screens, APIs/MCP, storage, tests, debt and gaps | M00 approved; read-only baseline allowed now | Pinned main, isolated baseline test/build results, current data-flow and access inventory, prioritized verified gaps, review |
| M02 | TypeScript and engineering foundation | M01 approved; exact slice selected | Strict new modules, runtime validation, JS interoperability, existing build and behavior preserved; CI/type/lint/test evidence |
| M03 | Unified Aurora design system | M02 approved | Reconciled tokens/components; existing screens remain functional; HE/AR/EN × light/dark and RTL/LTR, keyboard, reduced-motion and responsive evidence |
| M04 | Complete existing research management | M03 approved | Inventory gaps resolved for existing project/writing/source/task/file/workflow functions; save/conflict/export/recovery regression evidence |
| M05 | Complete qualitative research per Prompt 3.1 | M04 approved; each qualitative slice explicitly bounded | Stages 0–5 meet their evidence/approval contracts; methodology adaptation, versioning and dependent revalidation tested |
| M06 | Validate quantitative research | M05 approved | Existing calculations independently checked; scoring, missing data, assumptions and reports preserved and documented; corrections separately reviewed |
| M07 | Existing AI integration, security and reliability | M06 approved | Authenticated MCP/AI flows, consent, project isolation, idempotency, failure handling and recovery verified; no speculative providers |
| M08 | Production readiness | M07 approved | Rehearsed backup/restore and rollback, permission/accessibility/performance checks, preview evidence and explicit release approval |

There are no invented dates, effort commitments or completion percentages. Security, integrity and preservation checks apply throughout, even though M07 has a dedicated review.

## 5. Six qualitative stages

Research stages Q0–Q5 are distinct from engineering milestones M00–M08. Q0–Q5 retain the prompt's numbering 0–5.

| Stage | Exact source title | Required approval/output |
| --- | --- | --- |
| Q0 | Research configuration and methodological classification | Original question/objective matrix, qualitative/quantitative/mixed/undetermined classification, evidence scope and justified method |
| Q1 | Audio transcription and familiarization | Authorized source inventory, stable IDs, faithful versioned transcripts, uncertainty/correction records and familiarization memos |
| Q2 | Systematic qualitative coding | Exact quotations tied to approved transcript versions and segments; coding record, method-appropriate codebook and coverage |
| Q3 | Categorization | Method-appropriate groupings, category–code relations, participant/evidence matrix and contradictions |
| Q4 | Theme development and refinement | Evidence-supported themes or method-equivalent findings, thematic map, negative cases and revision history |
| Q5 | Interpretation, research alignment and report generation | Supported answers, objectives assessment, verified literature, conclusions/recommendations, evidence audit and editable Word/report-ready output |

[QUALITATIVE_REQUIREMENTS.md](QUALITATIVE_REQUIREMENTS.md) defines the detailed traceability and acceptance matrix. Every stage requires researcher approval before advancement; revisions preserve earlier versions and invalidate affected dependent outputs. AI may suggest but may not approve findings.

## 6. Progressive TypeScript strategy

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

Current deliverables: approved M00 v1.0 documentation, approved M01 audit, accepted M02 engineering foundation and explicitly approved [F01–F03 preservation fixes](PRESERVATION_FIXES.md). The user approved the [M03 Aurora delivery](M03-AURORA.md) and authorized [M04 existing research management](M04-RESEARCH-MANAGEMENT.md). The approved Master Plan v1.0 feature scope is unchanged. See the [whole-plan index](../PLAN-START-HERE.md) and [approval record](../APPROVALS.md).
