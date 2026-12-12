# Existing feature inventory — M01

Evidence labels: **S** source reviewed/inventoried; **T** existing automated baseline passed; **B** synthetic browser smoke. These are not full-feature completion claims.

| Area | Main files | Evidence / actual boundary |
| --- | --- | --- |
| Research desk/projects | views/dashboard, dashboard-desk/orbit, research-gallery, views/papers | S/T/B; shared desk, project selection, progress and record editing; no live data tested |
| Writing | chapter-writing, chapter-writing-view, chapter-workflow, chapter-structure/exports | S/T; original text, nested chapters, drafts, conflicts, individual/full Word/Markdown exports; export tests need audit bridge locally |
| Tasks/Gantt/calendar | task-workbench/priority/workflow, research-gantt, activity-calendar | S/T/B; filter/list/board/focus/timeline paths; existing tests check prerequisites and title safety |
| Research library | views/sources, materials-library | S/T/B; UI supports paperIds, paperId and chapterId; scoped backup lacks parity (F02) |
| Files and versions | file-cabinet/workflow/versions, folder-upload | S/T; source and generated files, reassignments, version families, recycle bin and path checks |
| Instruments/questionnaires | instrument-registry/match, questionnaire-workflow | S/T; closed-catalog matching and selection; optional external API not called |
| Notes/decisions | record-saving, paper views, mcp-study-work | S/T; study-linked text; analytical rigor is not implied by a saved note |
| Opportunities/submissions | publication-opportunities, views/opportunities, shared records | S/T; stored metadata/deadlines; no journal facts verified |
| Activity | views/activity, activity-log, calendar | S/T; workflow-generated and manually entered milestones |
| Settings/backup/archive | views/settings, backup-center, paper-backup, Worker/server | S/T; happy paths pass; preservation failures F01/F02 remain |
| Qualitative Q0 | qualitative-workspace + qualitative-setup | S/T/B; wording, classification, rationale/scope, method, revision and history |
| Qualitative Q1 | qualitative-interviews CJS/JS/CSS | S/T/B; TXT/pasted transcript, consent assertion, stable segments, manual corrections/memo, versions, private reads and coding-readiness display |
| Qualitative Q2–Q5 | Prompt 3.1 required scope | No integrated dedicated coding/category/theme/report implementation established; no substitute inferred from generic notes/exports |
| Quantitative planner | analysis-planner-page, research-planner, mcp-analysis | S/T/B; saved variables/scales/method plans; calculations not run by MCP plan tools |
| Quantitative workbench | analysis-workbench, statistics-workspace/guided-analysis, statistics-engine | S/T; CSV mapping, measures, missing data, descriptive/inferential output, reliability and reports; full method validation remains M06 |
| Research chat/voice | research-chat CJS, language/UI/voice/playback modules | S/T/B; record-based deterministic answers, supported language shortcuts and browser/local speech; no transcript-content LLM research analysis established |
| REST/authentication | Worker, api/workspace, app/server | S/T; per-mode authentication differs; generic state relation hole remains |
| MCP | mcp-tasks, mcp-analysis, mcp-study-work, mcp-chapter-actions, mcp-research-resources | S/T; 31 tools; current-source OAuth and role tests use mocks |
| Languages/themes | studio-core/module-locales, studio-preferences, effective CSS cascade | S/B; six dashboard combinations passed; full screen/export parity unverified |

## Navigation and grouping

The current visible primary navigation has five entries: desk, tasks, research library, data/analysis and chat. More exposes opportunities, activity and save/backup. Legacy renderer routes still support additional project tabs and screens. Existing VM tests render 13 routes, seven paper tabs and eight editors. These are different representations of the same existing product surface, not authorization to create duplicate screens.

## Completion classification

Q0 and Q1 are partial relative to Prompt 3.1; preserved text intake is operational but is not automatic audio transcription. Current Word export is general writing/statistical output and is not the Q5 evidence-aligned report.

M04 should address verified preservation and workflow gaps in existing management. M05 should complete the already approved qualitative workflow. M06 should verify current scientific methods. Source presence and mocked tests must not be labeled deployed or scientifically validated.
