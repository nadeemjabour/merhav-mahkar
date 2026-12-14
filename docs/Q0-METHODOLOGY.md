# Q0 method selection and interpretation

14 December 2026 · Local continuation of the [evidence checks](Q0-REVIEW.md) from `d5d8dfa`. The [Prompt 3.1 requirements](QUALITATIVE_REQUIREMENTS.md) and [ADR-027](DECISION_REGISTER.md#adr-027) guide this change.

## Acceptance criteria

1. Keep the current eight method options. Show guidance suited to each one. When choosing another method, also name it. Never preselect a researcher's approach or depth.
2. For qualitative or mixed work, require a method rationale, an approach decision, a depth decision and an account of the planned use or adaptations. A researcher can explain separately why either choice does not fit the method. Preserve the original language and spacing.
3. Identify missing problem, rationale, design, sampling, collection protocol or instruments, analysis and reporting languages, and ethics information. For framework analysis or deductive or hybrid approaches, also flag a missing theoretical or conceptual basis. Complete the context or describe the gaps and their implications in the existing open issues field. Hypotheses and literature remain optional. Researchers assess the substance of explanations.
4. Keep unfinished drafts usable. Validate in the browser and on both servers. Show the relevant field and an actionable message, including when the research context panel is closed. Preserve the original coverage, independent quantitative work and unresolved items.
5. Preserve approved versions. Flag incomplete earlier approvals for review, retain their text and interview access, and withhold readiness until a current version passes both the evidence and method checks. Reject unsupported saves without changing the study or activity history.
6. Exercise all method options and contrasting examples, older approvals, backup and restore, and Hebrew, Arabic and English in both themes and directions at desktop and narrow widths. Run the regression suite in isolation.

Q1–Q5, approval actor identity, external AI processing, production data, integration and deployment remain outside this change.

## Researcher workflow

Choose a method in the existing research setup screen. Give the reason for the method, approach and interpretation, then describe how it will be used. The prompts ask about planned work. They never report that a research procedure took place.

| Choice | Guidance |
| --- | --- |
| Reflexive thematic analysis | Describe the researcher's perspective and the development of patterns of meaning. |
| Codebook thematic analysis | Define codes and explain how boundaries and revisions will be recorded. |
| Framework analysis | Compare cases in a matrix while retaining the context of each case. |
| Qualitative content analysis | Identify the unit of analysis and criteria for including or excluding material. |
| Grounded theory | Explain how comparisons and analytic memos will inform concepts. |
| Narrative analysis | Preserve sequence, turning points and the narrator's voice. |
| Phenomenological analysis | Distinguish accounts of lived experience from the researcher's interpretation. |
| Other | Name the method and connect its steps to the source material and interpretation. |

The researcher may select an inductive, deductive or hybrid approach and a semantic, latent or combined depth. Each list also allows a separate explanation of why the options do not apply. The system never requires inter-rater agreement, saturation or a universal coding hierarchy.

The context review lists gaps even after a note is added. The note records the researcher's assessment. It does not prove that a gap has been resolved or provide consent to use an interview. Interview permissions and the separate consent requirement remain in force.

## Compatibility and recovery

The [shared validator](../app/qualitative-setup.cts) checks decisions before approval in the browser, local service and Worker. The [editor](../app/qualitative-workspace.ts) presents localized guidance and opens the context panel on a missing explanation. The [interview workspace](../app/qualitative-interviews.cts) checks current method and evidence readiness without rewriting older approvals or restricting transcript access.

The [method contract](../contracts/qualitative.ts) accepts optional `otherName`, `approachReason` and `depthReason` text and the `not-applicable` choice. Drafts keep alternative explanations while the researcher is editing. Approval retains only the explanations for active choices. The previous version remains unchanged. There is no database migration. The earlier client cannot interpret the new choice reliably. For recovery, retain a full backup and compare with `d5d8dfa` in a separate checkout. Avoid editing new records with the earlier client.

## Verification

14 December 2026 · Local revision `db6b1e2` on `codex/m05-q0-methodology` follows the previous local checkpoint `d5d8dfa`. GitHub main was checked at `97d2a92`. All exercises used synthetic records in isolation.

| Environment | Result |
| --- | --- |
| Linux, Node 24.22.3 | `npm run compile`, `npm run build`, `npm run typecheck` and `npm run verify` passed. The suite ran 167 tests with no failures or skips. |
| Fresh Linux checkout, Node 22.17.0 | Used `core.autocrlf=true` with 401 CRLF files, offline `npm ci`, `npm run typecheck`, `node scripts/compile.cjs` and `npm run verify`. All 167 tests passed with no skips and a clean checkout. |
| Local Chromium and in-memory Worker | Used `node scripts/preview-m04.cjs --port=0` with Playwright. All 12 combinations of Hebrew and Arabic RTL, English LTR, light and dark, 1280 and 390 px passed. |

Each browser profile exercised the eight method prompts, an incomplete custom method draft, reload, an explained narrative exception, a switch to framework analysis and recovery of the earlier approval. Tests checked keyboard focus, field messages, language switching, context navigation, the distinction between a gap note and complete context, approval readiness, immutable history and horizontal overflow.

The [shared and browser tests](../tests/view-migration.test.cts) cover all choices, independently explained exceptions, invalid fields, contextual gaps, legacy readiness, history and escaping. [Local HTTP tests](../app/test.cts) cover blocked writes, exact multilingual text and backup, restore and restart. [Worker tests](../test-cloud.cts) cover rejected approvals and retention of the previous approval.

## Remaining review

M04.2 and Q0 await owner review. Native Windows, GitHub CI on Windows and Ubuntu, and native Microsoft Office review are pending. No GitHub upload, deployment or use of real research data took place.

Review the coverage and method decisions together against the approved prompt. The system checks that the researcher provided information. It cannot establish that the selected methodology is appropriate or that the evidence merits the conclusion. The [next local change](Q0-APPROVAL.md) addresses the [baseline audit](milestones/M01/QUALITATIVE_GAPS.md) findings on approval provenance, per-item traceability and review of changes in Q0. Revalidation of individual later outputs remains with their respective stages. See [remaining review](Q0-APPROVAL.md#remaining-review) before Q1.
