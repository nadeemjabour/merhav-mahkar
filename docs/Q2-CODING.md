# Q2 systematic qualitative coding

14 December 2026 · Local development on `cda149c` following [ADR-030](DECISION_REGISTER.md#adr-030), [Q1](Q1-INTERVIEWS.md) and [Master Prompt 3.1](QUALITATIVE_REQUIREMENTS.md).

## Acceptance checks

1. Open a study from the qualitative workspace. Read approved interviews in context, including interviewer questions. Permit coding only on a current approved participant segment tied to the approved setup. Preserve separate access to original and translated text.
2. Validate exact quotation offsets, source version, segment, participant, optional speaker code and known time on the server. Reject altered text, fabricated timing, interviewer or unknown speech, foreign records, duplicate assignments and stale saves.
3. Maintain reusable named codes with definitions. Adapt codebook rules to the chosen method. Support overlapping assignments with separate rationales, context, alternatives, notes, minority or contradictory observations, multiple qualitative question or objective links and emergent observations.
4. Report participant segment coverage separately from assignment counts. Require explicit reasons for leaving a participant segment uncoded. Track pending interviews separately. Submit a complete version for review. Require an attributed human decision. Preserve frozen versions and make changed dependencies visible before further use.
5. Keep coding private on both runtimes and out of ordinary state responses and saves. Verify isolation, history, backup and restoration, revision conflicts, multilingual content, keyboard use and narrow and wide layouts in both Aurora themes. Use only synthetic fixtures.

## Researcher workflow

1. Choose the study under **Qualitative coding**. Start with an approved Q0 setup and at least one Q1 interview with participant speech reviewed against that setup. Check the selected method and adaptations, source restrictions, interview summary and familiarization memo.
2. In **Transcript and coding**, read the surrounding conversation. Choose a participant passage. Select words in the approved text or keep the entire passage. Review the quotation preview. The original imported line, correction note and separate translation remain available when present.
3. Select a code or define one. Add context and explain the assignment. Link one or more eligible questions or objectives or mark an emergent insight. Mixed items display their qualitative component. Record alternatives and notes where useful. Flag minority accounts or contradictions explicitly. A different code may overlap the same text with its own rationale.
4. Add the assignment to the draft. If a passage warrants no code, record a reason. Use **Next pending segment** to locate uncovered participant speech. **Save coding draft** preserves the register and memo. Finish or cancel an open edit before changing views. Unsaved form contents are temporary.
5. Review **Code definitions** and the **Coding register**. For codebook thematic analysis, **Codebook** also requires inclusion and exclusion criteria for each code at submission. Other methods allow evolving definitions. No predefined hierarchy, score, inter-rater agreement or analytic conclusion is imposed.
6. **Submit for review** freezes all assignments, definitions and coverage decisions together. Check the register against the original evidence. Confirm the review and approve or return it with a reason. A revision starts a new version. A version selector preserves access to earlier decisions.

## Evidence and storage

- `0fafbb1` adds the [coding contract](../contracts/qualitative-coding.ts), [validation](../app/qualitative-coding.cts), private routes on the [local server](../app/server.cts) and [Worker](../worker.mts), account attribution and backup checks. `a542a25` connects the [researcher interface](../app/qualitative-coding.ts) to the qualitative workspace.
- Each assignment links to its definition and status within the coding version. It records stable IDs, the participant code, optional speaker code and time, and an exact half-open UTF-16 range in the approved segment. Repeated text can be distinguished by position. The server checks the supplied quote against that range. The original source link includes the study, interview, transcript version and segment.
- Coverage is the count of distinct participant segments with assignments or explicit reasons, divided by eligible participant segments in the included interviews. It measures review progress. It cannot establish prevalence, evidentiary strength or saturation. A submission needs complete coverage and at least one assignment. Pending interviews are shown separately and block readiness for categorization.
- Revalidation is derived from the Q0 version and the set of eligible Q1 version IDs. A replacement draft may reuse definitions. It carries forward assignments and uncoded reasons only where both the setup and the individual source version are unchanged. Historical decisions retain their own evidence and remain read-only. A conflicting save requires reopening the current revision.
- The ordinary workspace state omits interviews and coding. The authenticated study route retrieves the register. A signed-in decision uses a workspace-scoped account reference. With no connected account the entered name is a self-report. The confirmation records the researcher's declaration. It cannot verify the quality of a reading or independently authenticate a self-reported name.
- Full and study-specific data backups contain sensitive material. Keep them separate from source archives. Preserve a private data backup before changing application versions. Older builds can omit Q2 from scoped backup or state filtering, so keep pre-Q2 code isolated from data containing Q2 records. Use a separate checkout and synthetic data for review.

## Verification

Tested implementation `7aa41f39a1e2cdce8f388e899dfb9345cf8ec2da` on Linux with synthetic data only. The local branch includes the earlier M04.2, Q0 and Q1 checkpoints. GitHub main was checked at `97d2a92`.

| Environment | Result |
| --- | --- |
| Node 24.22.3 | `npm run compile`, `npm run build`, `npm run typecheck` and `npm run verify` passed. All 185 tests passed, zero skipped. |
| Clean Node 22.17.0 checkout | `core.autocrlf=true` produced 410 CRLF files. Offline `npm ci`, `npm run typecheck`, `node scripts/compile.cjs` and `npm run verify` passed. All 185 tests passed, zero skipped. The checkout stayed clean. |
| Local Chromium and in-memory Worker | Used `node scripts/preview-m04.cjs --port=0` with a temporary Playwright harness. All 12 profiles passed with Hebrew and Arabic RTL and English LTR, both Aurora themes, and 390 and 1280 px viewports. |

The [eight coding tests](../tests/qualitative-coding.test.cts) exercise repeated and altered quotations, Unicode boundaries, respondent identity, invented times, overlapping codes, coverage, all eight method options, study isolation, version conflicts, pending interviews, changed Q0 and Q1 approvals and backup tampering. [Local HTTP](../app/test.cts), [Worker](../test-cloud.cts) and [mocked adapter](../test-vercel.mts) checks exercise the private state boundary, authenticated attribution and recovery paths.

Each browser profile used a bilingual participant passage with a repeated word. The run selected the second occurrence, assigned two codes, checked duplicate rejection, revised the code and rationale, recorded an uncoded reason, saved and reloaded a draft, returned a submission for revision and approved a subsequent synthetic version. It checked keyboard interaction, cancelling navigation, the unload guard, language changes during editing, layout overflow and absence of external requests. The wide English light profile also tested a new Q1 version, stale evidence, historical access, quotation highlighting and pagination of a 13-code register.

The first unload warning at `9dc87a6` registered on startup and failed seven tests with minimal window objects. At `7aa41f3` the handler is attached only while there are unsaved coding changes. The clean runs above include that correction. A browser may suppress exit prompts. Save the draft explicitly before closing the page.

## Remaining review

The owner still needs to assess the workflow and method fit. Native Windows, remote Ubuntu and Windows CI, live hosted storage, broader accessibility testing and performance on large real studies remain unverified. No real study was processed or approved. There was no GitHub write, deployment, database migration, automatic coding or change to Q3–Q5. Q3 categorization is the next stage for separate approval.
