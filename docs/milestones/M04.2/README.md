# M04.2 · Hebrew, Arabic and English

12 December 2026 · The owner approved starting localization after the verified M04.1 integration at `7e62929`. The [master plan](../../MASTER_PLAN.md#m042-acceptance-before-q0-expansion) sets the full acceptance scope.

## First slice

1. Localize the existing Q0 approval and save feedback. Keep the server's message text, HTTP behavior, validation rules, and draft, version and project data intact. Check that the browser has an English and Arabic translation for each domain message and that Hebrew retains the original.
2. Add a language choice to the existing statistical Word export. Verify Hebrew and Arabic paragraph, document and table direction and English left-to-right layout. Translate system headings, labels, date and generated prose. Preserve titles, quotes, edited paragraphs, input records and statistical values. Compare the default Hebrew XML with the preserved historical fixture. Exercise the browser request and the hosted adapter with synthetic data.
3. Inventory missing translations in other workflows and check actual screens and outputs against the full Hebrew, Arabic and English matrix.

This work uses the existing locale catalogs, generated JavaScript entry points and document libraries. The qualitative research workflow and release remain separately approved.

## Implemented and verified locally

| Revision | Changes |
| --- | --- |
| `8e2b6af` | Localized all 15 qualitative setup feedback messages. The nine server-side fallbacks reproduced in the baseline now resolve in Arabic and English. The six approval messages keep their existing wording and translations. |
| `d15bb8d` | Added an independent language choice for statistical Word reports. The server localizes headings, tables, generated prose and dates. User-edited paragraphs and original names and quotations are emitted as supplied. |
| `fe7265f` | Translated dashboard, files, tasks, mobile navigation and existing interview messages. Added a check for missing literal interface labels and marked accessibility text. File categories display translated labels and submit the existing stored values. |
| `30bf45e` | Added independent language selection for chapter and end-of-session Word exports and statistical Excel exports. Chapter exports default to the study's writing language. The statistical export selector defaults to the interface language until the researcher chooses a language. |

## Evidence

- Fresh Linux checkouts of `30bf45e` with Node 22.17.0 and 24.22.3 passed `npm ci --offline --ignore-scripts`, `npm run typecheck`, `node scripts/compile.cjs` and `npm run verify`. Each run passed 149 tests with zero failures or skips. The Node 22 checkout enabled Git CRLF conversion to exercise the earlier Windows checkout issue.
- A Chromium run against the isolated synthetic Worker preview covered all 12 combinations of Hebrew, Arabic and English, light and dark Aurora, and 1280 px and 390 px viewports. It rendered 14 screens per combination. Checks covered right-to-left and left-to-right direction, keyboard entry, preference persistence after reload and keeping a draft intact while switching languages. It downloaded six statistical Word reports, six Excel workbooks and six chapter Word documents with an independent output choice. It also checked cancellation in the chapter export dialog.
- The literal scan found catalog entries for all 918 distinct Hebrew strings passed directly to `uiText`. The automated regression check exercises active script output and marked accessibility labels against the actual Arabic and English lookup. The static scan also found 175 calls with computed arguments. That count is an inventory of call sites and does not establish whether every possible runtime value is translated.
- Node and bundled Worker tests inspect DOCX and XLSX XML for translated labels, direction and preserved numeric values. The original Hebrew statistical fixture retains identical document XML. The Worker tests verify original CSV bytes, source and output associations, and the study's saved language. An unsupported statistical report language returns an error before writing a file.

## GitHub review

Review `codex/m04-2-localization` against `main` at `7e62929`. The first delivery and updated master plan belong in the same pull request. Verify both GitHub Actions jobs for the proposed revision before merging. Vercel Git deployment is disabled for both the review branch and `main`. The full localization acceptance review continues after this delivery.

## Remaining review and recovery

The candidate is local on `codex/m04-2-localization`. Final Windows CI, Office display review and owner acceptance are pending. The browser exercise uses synthetic data and covers representative workflow states. Finish checking uncommon server and recovery messages, dynamically composed strings and print and older HTML report paths before closing the milestone. Preserve historical free-text and researcher-authored material during that review.

For comparison or code recovery, use a separate checkout of `7e62929`. These changes require no storage migration or replacement of research data. M05 remains a separately approved stage.

## 14 December follow-up acceptance

Start from `97d2a92`. Translate application-owned failure and recovery messages on display, including messages combined with filenames, counts and timestamps. Preserve original research, server responses, stored choices, existing numbers and edited report text. Test unsupported inputs and retries with synthetic data. Use the selected export language for printed consolidation and the existing HTML report. Check direction, numeric columns and mixed-script content independently of the interface language. Exercise the three languages in both themes on desktop and mobile and inspect rendered Word and Excel exports. Document the viewer used for display review and any outstanding checks before owner acceptance.
