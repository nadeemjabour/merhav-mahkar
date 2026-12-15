# Q0 approval and review of changes

14 December 2026 · Local work on top of `48d1aec`. See [ADR-028](DECISION_REGISTER.md#adr-028) and [Prompt 3.1](QUALITATIVE_REQUIREMENTS.md). GitHub updates, deployment, real research data and Q1–Q5 implementation remain outside this work.

## Acceptance checks

1. Record an approver on each new approval, together with its existing server timestamp and version. Use the authenticated account when available. Ignore client claims to a verified identity. Require a clearly labeled, self-reported name or initials otherwise. Preserve viewer restrictions. Drafts require no identity. Earlier versions must never acquire an invented approver.
2. Automatically associate every item ID with its analysis route and the chosen method in that version. Show the qualitative part and separate quantitative work for mixed questions. Preserve unresolved items and avoid inventing a quantitative test. Accept changes only through the existing validated setup action.
3. Compare the current study, draft and last approval. Identify changed or removed items and changes to evidence, method or context. Alert the researcher to affected work and withhold readiness on stale wording or pending changes. Require an explicit review tied to the previous version before approving a changed setup. Preserve the original approval and transcript versions and prevent stale or cross-study saves.
4. Verify the shared rules, hosted and local requests, backup and restore, and the browser in three languages, two themes and both layout directions. Use isolated synthetic data.

## Implementation

- **Approver** · `4dfd35d` uses a stable, workspace-specific reference derived from the authenticated user ID by the [hosted API](../api/workspace.mts). The [local service](../app/server.cts) uses the same reference when authentication is enabled. The approval stores the full reference and shows a short prefix. Email addresses and login credentials are excluded from the record. Without a verified account the researcher enters a name or initials at approval and the record explicitly labels this as self-reported. A typed name does not establish identity. Earlier approvals can show that attribution was unavailable.
- **Analysis links** · `9c500c2` stores each question or objective ID, classification and applicable method with the approved [version](../contracts/qualitative.ts). A single qualitative method applies to qualitative items and the qualitative part of mixed items. Quantitative work remains separate. Unresolved items retain their status. The [editor](../app/qualitative-workspace.ts) previews the links as decisions change. The [shared validator](../app/qualitative-setup.cts) constructs the final links itself. Older approvals without links remain identifiable.
- **Changes since approval** · `0585945` compares the latest approval in the same study with current wording, design, language, context, classifications, evidence, scope and method decisions. The researcher can save an incomplete draft. To approve a changed version they must first synchronize stale project fields and confirm review against the correct previous version. The server checks the revision and saves the reasons, affected IDs and removed IDs with the new approval. The [interview inventory and editor](../app/qualitative-interviews.ts) flag pending changes and preserve access to transcripts.

For example, after an approved question is replaced, synchronization keeps IDs for unchanged questions. The new question receives a fresh ID. The researcher can read the removed text in the review and consult the earlier approval in history. Reapproval records that the researcher reviewed the impact. It makes no scientific determination about downstream work.

## Compatibility and recovery

A previous approval may lack a snapshot of the study design or language. When the project has such a value, synchronization and review may be required once. The editor preserves custom context entries and only refreshes values inherited from a known source. Existing accounts, names and method links are never assigned retroactively.

There is no schema migration. Preserve the full backup and compare with `48d1aec` in a separate checkout for recovery. The older client cannot enforce the new checks. Keep any new records with their version history and use the matching client when editing them.

## Local verification

14 December 2026 · `codex/m05-q0-review` at `058594547c4f4a8db827bc62a2d9c60f8c88fd94`. The GitHub base was `97d2a92`. Tests used isolated synthetic data.

| Environment | Result |
| --- | --- |
| Linux, Node 24.22.3 | `npm run compile`, `npm run build`, `npm run typecheck` and `npm run verify` passed. All 170 tests passed with no skips. |
| Fresh Linux checkout, Node 22.17.0 | Used `core.autocrlf=true` with 402 CRLF files, offline `npm ci`, `npm run typecheck`, `node scripts/compile.cjs` and `npm run verify`. All 170 tests passed with no skips and the checkout stayed clean. |
| Local Chromium, in-memory Worker | Ran `node scripts/preview-m04.cjs --port=0` with Playwright. All 12 profiles passed across Hebrew and Arabic RTL, English LTR, light and dark Aurora, 1280 and 390 px. |

[Shared and browser tests](../tests/view-migration.test.cts) cover the approval record, escaping, translated messages, legacy records, mixed methods, source changes, custom context and unchanged transcripts. [Local HTTP](../app/test.cts), [hosted route](../test-vercel.mts) and [Worker](../test-cloud.cts) tests cover backup, restore, restart, trusted attribution, rejected approvals, immutable history and readiness after review.

Each browser profile exercised method selection, draft reload, required fields, keyboard focus, local attribution, per-item links, changes after approval, the interview warning, reapproval, question replacement and history. These checks included language switching and horizontal overflow.

## Remaining review

The owner can review the three changes together with the [evidence](Q0-REVIEW.md) and [methodology](Q0-METHODOLOGY.md) work. Review the self-reported path, older approvals, the meaning of a mixed question and changes to an approved study. Scientific adequacy remains the researcher's decision.

The Q0 warning mentions possible effects on codes, categories, themes and conclusions. Those later workflows still need their own version links and revalidation when implemented. The [subsequent Q1 work](Q1-INTERVIEWS.md) covers authorized interview material, transcript versions, corrections and familiarization.

Native Windows, GitHub CI on Windows and Ubuntu, and the separate M04.2 Microsoft Office review remain pending. No GitHub upload, deployment or real research data access took place.
