# Q3 categorization and participant matrix

14 December 2026 · Local scope on top of `8b42bd8` following [ADR-031](DECISION_REGISTER.md#adr-031), [Q2](Q2-CODING.md) and [Master Prompt 3.1](QUALITATIVE_REQUIREMENTS.md).

## Acceptance checks

1. Enable categorization only against the current approved coding register with all Q0 and Q1 dependencies ready. Preserve prior versions, reject concurrent edits and mark affected decisions for revalidation when the sources change.
2. Support conceptual groups with a definition, inclusion and exclusion boundaries, rationale and adaptation to the approved method. Track overlapping codes and explain codes left ungrouped or ambiguous. Distinguish eligible questions, objectives, mixed components and emergent observations.
3. Present a map from groups to codes and exact supporting or contradictory passages. Resolve every link from its approved assignment. Reject invented evidence, wrong studies, duplicate or broken links and altered counts. Preserve original text, participant and source links.
4. Count distinct participant codes separately from distinct source passages. Keep unreviewed cells open. Distinguish linked evidence, explicit absence after review and topics never elicited. Preserve negative cases. Keep frequency descriptive and the scientific interpretation with the researcher.
5. Freeze submission for attributed approval or reasoned return. Test study isolation, private responses, ordinary saves, restoration, multilingual editing, keyboard use, responsive layouts and both Aurora themes with synthetic data. Exclude Q4, publication, deployments and data migrations.

## Researcher workflow

1. Open **Data and analysis → Qualitative analysis → Categorization** for a study. The approved Q2 coding screen also links directly to this stage. Complete all interview reviews and resolve pending setup changes first.
2. Open the method guidance and explain how the categories fit the approved approach. The eight method options have distinct prompts. Choose **New category**. Describe its meaning, what belongs, what stays outside and why the codes belong together. Link relevant questions or objectives, or mark an emergent insight. A mixed question shows its qualitative component.
3. Search the code list, choose codes and inspect their exact quotations in context. For each relevant quotation select its role in this category. Supporting and contradictory roles are explicit researcher judgments. A Q2 minority or contradictory observation remains visible alongside this judgment. The approved source opens at the original segment in a separate tab.
4. Review the map. Expand a code to see the linked passages. A code can appear in multiple groups. In **Unplaced codes**, identify ambiguous and ungrouped codes and explain each choice. These decisions apply only to this version and leave the original coding unchanged.
5. Open **Participant matrix**. Each row represents one exact participant code across the included interviews. Select a cell to inspect the evidence and the linked interview versions. Use **Next cell to review** to reach open decisions. Enter a reason when marking a cell as reviewed without evidence or as a topic that was never elicited.
6. **Save category draft** preserves unfinished work. **Submit for review** freezes the version. Check the definitions, boundaries, unplaced codes, original quotations and matrix before confirming review. The researcher may approve or return the version for revision with a reason. Open a new version to edit after a decision. Earlier versions remain available from the version selector.

## Reading the matrix

| Cell | Interpretation |
| --- | --- |
| Evidence linked | The category has at least one linked quotation for this participant. A contradiction counts as evidence and is explicitly labeled. |
| Reviewed, no evidence | The researcher reviewed the topic and recorded a reason for finding no evidence for the category. |
| Not elicited | The researcher recorded that the topic was never raised or explored and supplied a reason. |
| Unreviewed | No evidence or explicit disposition has been supplied. The cell remains open. An empty explanation also keeps a disposition pending. |

Participant totals count distinct participant codes with linked evidence. Occurrences count distinct interview, transcript version, segment and start/end positions within a category. Two codes on one exact quotation count once. Identical words at a different position or in another interview count separately. Reuse of the same code for different people or different codes for one person will affect totals. Check the participant identifiers in Q1. Counts alone cannot establish importance, strength of agreement, prevalence or causation.

## Implementation and recovery

- `345afa2` adds the [contract](../contracts/qualitative-categories.ts), [validation and history](../app/qualitative-categories.cts), [shared matrix calculation](../app/category-matrix.cts), private study route, backup checks and isolated tests. `a562572` connects the [Aurora interface](../app/qualitative-categories.ts), source links and per-study navigation.
- The private `/api/qualitative-categories` route on the [desktop server](../app/server.cts) and [Worker](../worker.mts) resolves the exact Q2 version. It accepts assignment IDs and roles. Quotes, counts and attribution cannot be supplied by the editor as replacements. Each category needs supporting evidence and each grouped code needs an evidence link. Definitions and reasons receive structural validation. The researcher assesses scientific fit.
- Generic state responses exclude the register. Generic state saves preserve it. Approval uses the trusted workspace account reference where available. In local mode the name or initials are self-reported. The review declaration cannot independently prove who read the evidence.
- A pending interview, changed setup, revised transcript or replacement coding blocks downstream readiness. A new coding version requires a fresh category draft. Historical registers resolve against their own approved coding. A conflicting revision is rejected. Reopen the latest version before retrying.
- Use isolated checkouts and synthetic data for software review. Full and study-specific data backups contain private research, including the category register. Maintain a separate private backup before upgrading. Keep older builds isolated from Q3 data because they lack its filtering and recovery logic. This code checkpoint contains no live study backup.

## Verification

Tested code `a56257226c6ad11aeeed3674feaa648f2e65fd38` on Linux. The integration baseline was GitHub main at `97d2a92`. All tests used isolated synthetic data.

| Environment | Evidence |
| --- | --- |
| Node 24.22.3 | `npm run compile`, `npm run build`, `npm run typecheck` and `npm run verify` passed. All 192 tests passed with zero skipped. |
| Clean Node 22.17.0 checkout | `core.autocrlf=true` produced 417 CRLF files. Offline `npm ci`, `npm run typecheck`, `node scripts/compile.cjs` and `npm run verify` passed. All 192 tests passed with zero skipped. The checkout remained clean. |
| Local Chromium and in-memory Worker | Used `node scripts/preview-m04.cjs --port=0` and a temporary Playwright harness. All 12 combinations of Hebrew and Arabic RTL, English LTR, light and dark Aurora, and 390 and 1280 px passed. |

The [seven Q3 tests](../tests/qualitative-categories.test.cts) use a [shared synthetic fixture](../tests/helpers/qualitative.cts) to exercise repeated interviews, multiple codes at the same position, contradictions, ambiguous codes, overlapping groups, mixed and emergent scope, all eight methods, incomplete drafts, stale revisions, prior decisions, forged fields, cross-study references and altered backups. [Local HTTP](../app/test.cts), [Worker](../test-cloud.cts), [mocked membership](../test-vercel.mts) and [preservation](../tests/preservation.test.cts) checks cover generic saves and redaction, access, attribution, study links, scoped backup, restore and restart.

Each browser profile started before Q2 approval, created four synthetic interviews, opened Q3 from approved coding, grouped two codes, linked supporting and contradictory quotations, explained a third ambiguous code, classified remaining cells and saved a draft. The run checked keyboard focus, cancelling navigation, changing language while editing, reload, submission, return for revision and a subsequent approval. It checked page overflow, mixed-script text and literal markup, and detected no external requests. The wide light profiles opened the approved interview from a cell without a linked quotation. The narrow light profiles checked four categories, matrix column navigation and cancelling evidence removal. The wide English light profile also verified source replacement, blank restart and historical access.

## Remaining review

The owner still needs to assess the workflow and its methodological suitability. Native Windows, remote Windows and Ubuntu CI, live hosted storage, screen-reader use and large real-study performance remain unverified. No real project was read or altered. No GitHub write, deployment, schema migration, automated grouping, Q4 implementation or approval of actual research occurred.
