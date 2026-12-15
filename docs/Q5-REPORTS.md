# Q5 interpretation and qualitative reporting

15 December 2026 · Local work from `84e6e7d` under [ADR-033](DECISION_REGISTER.md#adr-033) and [Master Prompt 3.1](QUALITATIVE_REQUIREMENTS.md#q5-report-structure-source-57).

## Acceptance checks

1. Begin from current approved Q4 evidence. Preserve the exact original Q0 items. Address qualitative and mixed components separately, show exclusions and document gaps. Prevent a complete claim on mixed or partial scope and require traceable evidence for findings, interpretation, conclusions and recommendations.
2. Let researchers check study-linked literature and explain its relationship to findings. Keep suggestions and AI notes separate. Require an explicit statement of limits when literature is unavailable. Preserve version decisions and suspend readiness after relevant changes.
3. Present a reviewable evidence chain through Q4, Q3 and Q2 to the correct Q1 version. Include contrary evidence, participant matrices, interview memos and translations with clear scope. Never manufacture evidence or infer saturation.
4. Generate editable Word reports covering the 17 required sections with independent language selection. Clearly distinguish confidential, provisional and approved outputs. Allow an anonymized edition only after specific human review. Withhold private fields from it.
5. Verify the desktop and Worker routes, scope and access, generic state redaction, isolated restore, multilingual Aurora layout, keyboard use and actual DOCX content. Use synthetic data only. No live upload, release or data migration.

## Researcher workflow

Open **Data and analysis → Qualitative analysis → Interpretation and report**. Choose a study with current approvals through Q4. The Q4 screen also links to the report.

1. **Questions and objectives** keeps the original wording and lists exclusions. Assess only the qualitative scope. Expand an eligible theme to check passages and contrary cases against the interview. Separate findings, interpretation, conclusions and recommendations. Explain partial answers. If evidence is insufficient, record only the gap.
2. **Summary and method** describes what was actually done. The confidential report draws its interview, coding and theme records from the approved versions.
3. **Discussion and sources** connects the discussion to study references checked by the researcher. Distinguish unverified suggestions. Explain limits when no verified literature is available. A changed library record needs another check.
4. **Quality and ethics** records limitations, reflexivity, safeguards and the use of AI. Report any restricted appendix material only when authorized.
5. **Prepare for publication** is optional. Write separate anonymized text and release only independently checked citations. Check combinations of details, uncommon events and identifying text in references. The software cannot certify anonymity.
6. **Review and export** saves a draft or submits a frozen version for human review. Return it with reasons or approve it. A publication edition also requires explicit privacy clearance for that version. Select a report language independently of the interface. Language selection changes labels and preserves the author's wording. A translation linked to a passage covers the full source segment.

## Implementation and limits

- `0ef2a90` adds the [contract](../contracts/qualitative-reports.ts), [coverage rules](../app/report-model.cts), [versioned register](../app/qualitative-reports.cts) and [Word generator](../app/qualitative-word.cts). `53b2404` connects the [Aurora interface](../app/qualitative-reports.ts), evidence links and report layout.
- The desktop server and Worker restrict `/api/qualitative-reports` to the selected study and check expected revisions. A replaced Q4 version starts a blank draft. Past decisions and source snapshots stay readable. Approval uses the scoped account reference where available or a self-reported local name. Checks enforce structure and provenance. Researchers evaluate methods, claims and references themselves.
- The confidential Word download includes the evidence trail and marks historical or draft output as provisional. The publication edition uses separate reviewed text, ordinal aliases, scope information and specifically cleared verified citations. It omits private source passages, review identities, internal IDs, memos and the confidential appendix. Both downloads are on demand with private, no-store responses. No copy is added to the general file library. Downloading a report publishes nothing.
- Generic reads omit the register and generic saves preserve it. Full and study-specific backups contain sensitive material. Keep private backups and documents separate from public code. Test restores using compatible software and isolated storage.

## Verification

Tested `53b2404864e67d7b6b02797309427635396bb856` on Linux with isolated synthetic data. GitHub main was `97d2a92`.

| Environment | Result |
| --- | --- |
| Node 24.22.3 | `npm run compile`, `npm run build`, `npm run typecheck` and `npm run verify` passed. All 212 tests passed with zero skipped. |
| Node 22.17.0, fresh local clone | `core.autocrlf=true` produced 433 CRLF files. Offline `npm ci`, `npm run typecheck`, `node scripts/compile.cjs` and `npm run verify` passed. All 212 tests passed with zero skipped. The checkout stayed clean. |
| Chromium, in-memory Worker | `node scripts/preview-m04.cjs --port=0` and a temporary Playwright harness passed 12 profiles across Hebrew, Arabic, English, light and dark Aurora, 390 and 1280 px. |
| Word file inspection | Checked the XML of 24 downloads for section coverage and privacy. Rendered the confidential HE, AR and EN samples and a Hebrew publication sample with LibreOffice. Reviewed 20 pages after adjusting table breaks. |

The [ten Q5 tests](../tests/qualitative-reports.test.cts) cover prerequisites, original wording, overclaims, unsupported links, literature, changed inputs, privacy, review history, export and backup validation. [Desktop](../app/test.cts), [Worker](../test-cloud.cts), [mocked membership](../test-vercel.mts) and [preservation](../tests/preservation.test.cts) tests cover integration and persistence.

Each browser profile used four sample interviews. Checks included exclusions, keyboard focus on missing information, cancellation, language switching, mixed scripts, literal markup, reloading, return, revision, approval and both downloads. A unique synthetic question replaced an ambiguous test marker that also matched an English column heading. The confidential edition included the question and the publication edition omitted it. No external page requests or horizontal overflow were observed. Wide light profiles opened the original segment. The wide English light profile also replaced Q4 and checked a fresh draft and historical access.

## Remaining review

Owner review of methodological fit, native Windows, Microsoft Word, the M04.2 Office review, remote CI, live hosted storage, screen readers and large-study performance remain open. No real study was accessed or approved. No GitHub write, deployment, database migration or M06 implementation took place.
