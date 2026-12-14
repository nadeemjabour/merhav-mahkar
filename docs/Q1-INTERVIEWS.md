# Q1 interviews, transcripts and familiarization

14 December 2026 · Local work on top of `6119fc0` following [ADR-029](DECISION_REGISTER.md#adr-029) and [Prompt 3.1](QUALITATIVE_REQUIREMENTS.md). The [baseline audit](milestones/M01/QUALITATIVE_GAPS.md) identifies the existing private interview route, text import, version history and review flags.

## Acceptance checks

1. Identify the source of authorized study material and record permission, participant code, language, optional date and use restrictions. For a recording, accept a pseudonymous reference and optional duration. Provide browser-only playback for manual transcription. No automatic transcription, uploaded recording, saved filename or AI service.
2. Preserve the original and stable segment IDs. Keep corrections, speaker roles, optional known times, language or dialect notes, and labeled translations associated with the correct segments. Reject invalid times and incomplete translations on approval. Preserve incomplete drafts and earlier approvals.
3. Keep uncertainty visible. Require the researcher to resolve review flags, explain changes or unclear passages, supply a summary and reading memo, and confirm a full review. Record attribution with each new approval. Show pending versus ready counts without claiming coding has taken place.
4. Tie readiness to the current approved Q0 version. Preserve access before Q0 approval. Reject stale decisions and cross-study writes. Verify the private route, summary omissions, backup and restore, compatibility with prior records, and both Aurora themes in three languages with isolated examples.

## Researcher workflow

1. In the selected study, open **Interviews and transcripts** and choose **Add transcript**. Use a participant code. Enter the interview language, optional date and any use restrictions. Confirm permission to store and work with the text.
2. Paste text or import one UTF-8 TXT file. For a recording, choose **Local recording**, add a coded reference and optionally enter the duration. The separate player asks for permission before opening a local audio file. Type the transcript or supply an existing one. The audio and filename stay on the device. Reopening the study requires selecting the audio again.
3. Check each segment against the original. Each non-empty source line maps to one stable ID. Keep language switches, dialect and meaningful uncertainty. Label the speaker or choose **Unknown speaker**. Enter a timestamp only if known. Supply the target language with any translation. Corrections and uncertain passages need a review note. Use **Flag for review** for unfinished work.
4. Save a draft whenever more work is needed. For approval, write a summary of the whole interview and a separate familiarization memo. Review all segments and confirm the review. The service uses the verified workspace account where available, otherwise it records a self-reported name or initials. Substantive edits reset the confirmation.
5. The inventory shows how many current transcripts are ready and how many are pending. A researcher can review a transcript before approving the study setup. That transcript remains pending for coding until a new version is reviewed against a current approved setup. Reopen an approved transcript with **Start a new version**. Previous versions and segment links remain available.

## Implementation and limits

- `cf7f671` adds coded sources, permission details and local playback to the [existing interview screen](../app/qualitative-interviews.ts). Restrictions are recorded for the researcher to follow. They do not independently enforce a consent policy. Use a browser-supported audio format. Playback is optional and manual transcription is supported. There is no speech recognition or external service.
- `9bdf403` shares [segment rules](../app/transcript-review.cts) across the browser, local service and Worker. A source can contain up to 160,000 characters and 2,000 non-empty lines. The original is retained separately from edited text. A line provides a reference for review. Scientific coding units remain a later decision. Start times use hours, minutes and seconds in nondecreasing order, bounded by the duration when supplied. Unknown times remain empty. Flag detection covers common bracketed uncertainty markers in English, Hebrew and Arabic. The researcher checks other markers manually.
- `cfaf9b2` binds the [approval](../app/qualitative-interviews.cts) to the specific study setup when eligible and keeps a new identity and confirmation for each approval. The [contract](../contracts/qualitative.ts) preserves earlier records. A missing or superseded approval link prevents coding readiness. A historical detail view cannot inherit readiness from the latest version. The inventory omits source text, restrictions, translations, notes, summaries and approval identities. General workspace responses omit interview records.
- The software validates completeness and consistency. Only the researcher can determine the accuracy of a recording reference, timing, permission, translation or summary. No conclusions about study coverage or participant identity are inferred from the inventory. Q2 coding, dependent code revalidation and subsequent stages remain separate.

## Preservation and recovery

There is no database migration. Earlier approvals remain readable. Missing attribution, source details, timestamps or summaries are never invented. Review a fresh version when a prior approval lacks the current review or setup link. Retain original audio separately in authorized storage. A project or full workspace backup includes confidential transcript text and annotations. Keep it private and separate from the code archive.

For recovery, keep a full backup and use a separate checkout at `6119fc0` for comparison. The older client cannot enforce the latest review rules and may omit annotations when writing a version. Use the matching client to edit new records.

## Local verification

14 December 2026 · `codex/m05-q1-interviews` at `cfaf9b23537946a3975b713e8178a63bb0edb97a`. The checked GitHub main revision was `97d2a92`. All checks used isolated synthetic material.

| Environment | Result |
| --- | --- |
| Linux and Node 24.22.3 | `npm run compile`, `npm run build`, `npm run typecheck` and `npm run verify` passed. All 177 tests passed with no skips. |
| Clean Linux checkout and Node 22.17.0 | Used `core.autocrlf=true` with 405 CRLF files, offline `npm ci`, `npm run typecheck`, `node scripts/compile.cjs` and `npm run verify`. All 177 tests passed with no skips. The checkout stayed clean. |
| Chromium and in-memory Worker | Used `node scripts/preview-m04.cjs --port=0` and a local Playwright run. All 12 combinations of Hebrew and Arabic RTL, English LTR, light and dark Aurora, 1280 and 390 px passed. |

[Q1 tests](../tests/qualitative-interviews.test.cts) cover consent and scope, duplicate imports, unknown times, repeated lines, translation and review errors, attribution, legacy records, stale decisions, changes to Q0 and historical versions. [Local HTTP checks](../app/test.cts) include private responses, unauthorized access, scoped backup, full restore and restart. [Worker checks](../test-cloud.cts) and [mocked membership checks](../test-vercel.mts) cover private details and trusted attribution. The [renderer check](../tests/entry-migration.test.cts) requires the shared review module and compares the rest of the desktop composition with the preserved baseline.

Each browser profile exercised a generated one-second WAV, revocation of local playback permission, consent, a mixed-language transcript, a time beyond the supplied duration, keyboard focus on errors, filtered segments, a corrected passage, a translation, a language change while editing, draft reload, approval, a new draft and return to history. Request inspection showed no audio, filename or external request during the check. The three narrow light profiles also tested an imported UTF-8 TXT file with 13 segments, navigation to the error on the second page, returning without losing edits, and cancelling navigation to another stage.

## Remaining review

Review real-world suitability with the owner using authorized examples. Native Windows, remote CI on Windows and Ubuntu, broader audio format compatibility and the separate M04.2 Microsoft Office review remain pending. No GitHub upload, deployment or use of real research data occurred. The next stage to scope is Q2, with exact evidence references, participant and interviewer distinctions and checks against stale or misattributed segments.
