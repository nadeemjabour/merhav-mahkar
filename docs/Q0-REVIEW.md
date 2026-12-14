# Q0 review and first local implementation

14 December 2026 · The owner requested continued local work before GitHub integration. M04.2 acceptance remains open. This review used the existing [setup logic](../app/qualitative-setup.cts) at `97d2a92` and the [Prompt 3.1 requirements](QUALITATIVE_REQUIREMENTS.md). The localization work leaves that logic unchanged.

## Baseline at `97d2a92`

The setup imports objectives and research questions into a matrix. It tracks item IDs, original wording, classification, rationale, evidence, scope, mixed components and the selected method. The [editor](../app/qualitative-workspace.ts) exposes additional study context, an approach, depth and adaptation notes.

I exercised `createDraft` and `save` with a synthetic study, one objective and one question, entirely in memory. The entries had a qualitative classification, rationale, an interview evidence requirement, full scope, a named method and method justification unless the case changed a field.

| Case | Observed behavior |
| --- | --- |
| Edited project wording, altered imported objective or stale revision | Rejected. |
| Missing rationale, missing required evidence, unassessed qualitative scope, a mixed entry without separate components or missing method justification | Rejected. |
| New draft after approval | Version 2 retained the original approved version in history. |
| Full scope with blank available evidence | Accepted even when no available evidence was described. |
| A named qualitative method with a justification and available evidence, but no approach, depth or adaptation decision | Accepted. |
| Undetermined classification with an explanation | Accepted. This remains a legitimate unresolved state. |

## Scope of the first local change

Limit the first Q0 change to the distinction between planned evidence and supported coverage. A researcher must be able to plan before collecting material. Keep incomplete drafts editable. Show the item, missing information and next action in the selected interface language.

1. Preserve the original objective or question, ID and available evidence exactly. Keep the existing qualitative, quantitative, mixed and undetermined choices.
2. Require a description of available evidence when approving full or partial coverage for a qualitative item or a mixed item's qualitative component. A planned interview alone cannot support a claim of achieved coverage. Keep a route for insufficient evidence and unresolved items. The researcher judges the substance of evidence.
3. Keep quantitative components explicitly separate. A qualitative approval must never mark them answered.
4. Retain prior approvals and revision checks. When wording or evidence changes, flag affected work for revalidation without overwriting a previously approved record.

## Acceptance checks

- Save an incomplete draft, reopen it and confirm the source wording and IDs are unchanged. Reject an unsupported coverage approval in both browser and server paths without writing partial changes.
- Accept a supported qualitative scope. Keep an insufficient-evidence item visible and excluded from answered items. Preserve both components of a mixed item and show the unresolved quantitative part.
- Block stale saves and unauthorized cross-study changes. Reopen a previous approval after editing a newer version. Confirm that the previous approval is unchanged.
- Exercise the approved scope in Hebrew, Arabic and English, both directions and both Aurora themes using synthetic records. Check the full regression suite.

## Local results

**14 December 2026 · `d401906` · `codex/m05-q0-evidence`** builds on the M04.2 review at `f8b6267`. See [ADR-026](DECISION_REGISTER.md#adr-026). The [editor](../app/qualitative-workspace.ts), [shared validation](../app/qualitative-setup.cts) and [interview readiness check](../app/qualitative-interviews.cts) use the same definition of a coverage claim.

| Researcher's choice | Effect |
| --- | --- |
| Save a draft | Preserve incomplete fields and wording. Confirmation belongs to an approval, so a reopened draft needs a fresh confirmation. |
| Full or partial qualitative coverage | Require a nonblank description of material already available and an explicit confirmation for that item. The editor points to the first incomplete field. The server rejects incomplete approvals without saving. |
| Mixed methods | Retain both components. Coverage applies only to the qualitative component. The quantitative component stays open for separate review. |
| Insufficient evidence or unresolved classification | Keep the item visible and outside supported coverage. The usual wording, classification and method rules still apply. |
| Quantitative item | Exclude it from qualitative coverage even if a previous classification had a scope selection. |
| Revisit an earlier approval | Keep the original version read-only. If the current approval lacks evidence or confirmation, request a new review. Interview access remains available while readiness is pending. |

The [data contract](../contracts/qualitative.ts) adds a study ID to newly saved drafts and an array of confirmed item IDs to approved versions. Older records are read in place. Opening an older draft in the current editor supplies its study ID. A stale client that submits an unbound draft must reload the editor after preserving any unsaved text. Repeated source lines retain independent IDs. Replacing those IDs, copying a saved item into another study, submitting an obsolete revision or changing imported wording outside the study editor fails before a write.

The researcher assesses whether the evidence exists and supports the claim. The application checks the description and confirmation. It performs no automatic assessment of the content and does not send it to an AI service. Support for a qualitative scope does not establish a research finding or mark the study complete.

### Verification

All data was synthetic. No production access, database migration, deployment or GitHub write took place.

| Environment | Checks and results |
| --- | --- |
| Linux with Node 24.22.3 | Ran `npm run compile`, `npm run build`, `npm run typecheck` and `npm run verify`. All 163 tests passed with no skips. |
| Fresh Linux checkout with Node 22.17.0 | Checked out `d401906` with `core.autocrlf=true` and 400 CRLF files. Ran an offline locked install, `npm run typecheck`, `node scripts/compile.cjs` and `npm run verify`. All 163 tests passed with no skips and a clean working tree. |
| Local Chromium and in-memory Worker | Ran `node scripts/preview-m04.cjs --port=0` and exercised 12 profiles in Playwright. Hebrew and Arabic RTL and English LTR each passed light and dark at 1280 and 390 px. The exercise covered reload, original text, mixed components, insufficient evidence, blocked submissions, keyboard focus, checkbox reset, language changes, prior approvals, readiness, history and horizontal overflow. |

Regression cases cover [browser validation and language](../tests/browser-compat.test.cts), [IDs, scope and legacy approvals](../tests/view-migration.test.cts), [local HTTP, backup, restore and restart](../app/test.cts) and [Worker requests](../test-cloud.cts). Windows and Ubuntu CI remain pending. The CRLF exercise ran on Linux. Native Microsoft Office review still belongs to M04.2.

### Review and recovery

Compare this change with `f8b6267` in a separate checkout. Keep the M04.2 review branch intact. Before future integration, rerun the checks on the proposed GitHub revision and verify preservation using a synthetic backup. A code rollback can return to the earlier branch. Its older approval rules lack the evidence checks, so avoid approving research with that version. Retain newer backups and version history.

## Next Q0 decision

Review which approach, depth and adaptation choices apply to each method and which study context gaps affect interpretation. Permit a justified explanation when a choice does not apply. Test at least two contrasting methods, an incomplete draft, a missing justification, a valid adaptation and an edited approval that keeps its predecessor. Q1–Q5 remain separate.
