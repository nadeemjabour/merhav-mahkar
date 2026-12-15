# Q4 theme development and refinement

14 December 2026 · Local implementation on `3545ef7` following [ADR-032](DECISION_REGISTER.md#adr-032), [Q3](Q3-CATEGORIES.md) and [Master Prompt 3.1](QUALITATIVE_REQUIREMENTS.md).

## Acceptance checks

1. Start only from current, approved Q3 categories and ready Q0–Q2 inputs. Preserve historical evidence when a source or decision changes. Reject stale revisions, unsupported evidence, cross-study links and replacement of a frozen submission.
2. Support themes or method-equivalent findings, meaningful names, organizing concepts, analytic meaning and boundaries. Require an explanation for each subtheme. Reject ambiguous identities, missing parents and cycles. Link relevant questions, objectives, qualitative components of mixed items or emergent findings.
3. Present a thematic map. Trace categories to codes, original participant passages and interviews. Distinguish supporting and contrary evidence. Bring minority accounts and contradictory cases to the researcher's attention. Derive represented participants and distinct passages from the selected evidence.
4. Require review of extracts, coherence, distinctiveness, negative cases, alternatives, limitations, the full dataset and refinement. Preserve version history and freeze submissions for attributed human approval or reasoned return. Never infer saturation, scientific fit or theme significance from counts.
5. Verify privacy, backup, restoration and previous stage behavior on both runtimes. Exercise keyboard use, draft recovery, narrow and desktop layouts and Hebrew, Arabic and English in both Aurora themes with isolated synthetic data. Keep Q5, deployment and public repository updates outside this work.

## Researcher workflow

From **Data and analysis → Qualitative analysis → Develop themes**, select a study with current Q0–Q3 approvals. You can also start at the end of Q3. A pending interview or outstanding change in the research setup must be reviewed first.

1. **Thematic map** shows each theme or finding with its organizing concept, meaning, category links and represented participants. Name each entry. Add a parent only when justified by the method. A parent with children must be unlinked from those children before removal.
2. **Definition and review** records boundaries, relevance to the original questions or objectives, coherence, distinctiveness, rival interpretations and limitations. Mixed items show their qualitative component. An emergent finding can be recorded independently.
3. **Categories and evidence** shows the exact Q3 role and Q2 code for each passage. Use the source link to inspect the approved interview segment. Choose supporting, contradictory or set aside for the current interpretation. Explain changes in role and exclusions. The next evidence button focuses an outstanding decision or its missing reason. Each linked category must contribute evidence and each theme needs support.
4. **Full dataset review** links every interview version and lists categories outside the map and codes left ungrouped or ambiguous. Review each interview, including uncoded material. Record how the map fits the full dataset and explain what changed or stayed the same.
5. Save drafts during editing. Submit a frozen version for review. The reviewer can approve it or return it with reasons. A new version keeps the previous decision available. A changed Q3 version starts with an empty draft so old evidence choices cannot be silently transferred.

## Implementation and safeguards

- `ba40ee6` adds the [contract](../contracts/qualitative-themes.ts), [validation and history](../app/qualitative-themes.cts), private route and preservation checks. `f5e1aac` adds the [Aurora interface](../app/qualitative-themes.ts) and [evidence navigation](../app/theme-evidence.cts).
- The [desktop server](../app/server.cts) and [Worker](../worker.mts) expose `/api/qualitative-themes` for the selected study. Each version references an exact Q3 version. Each evidence link pairs a category and coding assignment. Participant counts use participant codes. Passage counts use the interview, version, segment and original text offsets. Links can repeat across categories. A repeated passage counts once within the theme.
- Submission requires an explicit choice for each Q3 contradiction and Q2 minority or contrary account in the linked categories. Ordinary extracts can remain unlinked. Counts do not establish importance, causality or saturation. Structural checks cannot verify the quality of an interpretation or establish that the reviewer read the entire dataset.
- The review uses a verified account reference when available or a self-reported name locally. Stale revisions are rejected. The old version and its evidence remain readable if Q0–Q3 changes. Only a current, approved version can be marked ready for interpretation.
- Generic responses omit the register and generic saves preserve it. Full and study-specific backups contain private research. Keep those backups separate from public code and keep older software isolated from Q4 data. The code checkpoint includes no live study backup.

## Verification

Tested `f5e1aacb7612a1db898c6d88e570f481b8bc8aa7` on Linux using isolated synthetic data. The integration baseline was GitHub main at `97d2a92`.

| Environment | Result |
| --- | --- |
| Node 24.22.3 | `npm run compile`, `npm run build`, `npm run typecheck` and `npm run verify` passed. All 202 tests passed with zero skipped. |
| Node 22.17.0, clean local clone | `core.autocrlf=true` produced 424 CRLF files. Offline `npm ci`, `npm run typecheck`, `node scripts/compile.cjs` and `npm run verify` passed. All 202 tests passed with zero skipped and the checkout stayed clean. |
| Chromium with an in-memory Worker | `node scripts/preview-m04.cjs --port=0` and a temporary Playwright harness passed all 12 combinations of Hebrew and Arabic RTL, English LTR, light and dark Aurora, and 390 and 1280 px. |

The [ten Q4 tests](../tests/qualitative-themes.test.cts) cover repeated passages, overlapping categories, role changes, minority and contrary accounts, all eight method options, unsupported or forged links, hierarchy cycles, incomplete reviews, version conflicts, stale sources, historical reads, human attribution and restore validation. The [local HTTP](../app/test.cts), [Worker](../test-cloud.cts), [mocked membership](../test-vercel.mts) and [preservation](../tests/preservation.test.cts) checks cover study access, generic reads and writes, scoped backup, restore and restart.

Each browser profile started before upstream approval, created four synthetic interviews and opened Q4 from Q3. It tested a theme and a linked finding, keyboard focus on unresolved evidence and reasons, mixed scripts and literal markup, cancellation of link removal and navigation, language changes during editing, saving, reloading, submission, return and approval. The harness checked for horizontal overflow and observed no external page requests. Wide light profiles opened the exact interview segment. The wide English light profile also replaced Q3, checked a blank restart and reopened the prior read-only map.

## Remaining review

Owner review of the workflow and methodological fit remains open. Native Windows, remote CI, live hosted storage, screen readers and large real-study performance remain unverified. The work did not access live research, publish code, deploy, migrate a database, approve any real study or implement Q5.
