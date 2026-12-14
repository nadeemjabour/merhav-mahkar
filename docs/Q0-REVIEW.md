# Q0 review and first local implementation

14 December 2026 · The owner requested continued local work before GitHub integration. M04.2 acceptance remains open. This review used the existing [setup logic](../app/qualitative-setup.cts) at `97d2a92` and the [Prompt 3.1 requirements](QUALITATIVE_REQUIREMENTS.md). The localization work leaves that logic unchanged.

## What the existing workflow does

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

A subsequent Q0 decision should cover method-specific approach, depth, adaptation and context gaps. Some choices may be inapplicable to a method and need an explanation. Do not require the same coding model for every methodology. Q1–Q5 remain separate.
