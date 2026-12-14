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

## First delivery on main

[PR #30](https://github.com/nadeemjabour/merhav-mahkar/pull/30) merged the first delivery at `46d03f3`. [GitHub Actions](https://github.com/nadeemjabour/merhav-mahkar/actions/runs/49026427905) completed on Windows and Ubuntu for that delivery. The follow-up starts after the dashboard, startup and sidebar integrations.

## 14 December follow-up acceptance

Start from `97d2a92`. Translate application-owned failure and recovery messages on display, including messages combined with filenames, counts and timestamps. Preserve original research, server responses, stored choices, existing numbers and edited report text. Test unsupported inputs and retries with synthetic data. Use the selected export language for printed consolidation and the existing HTML report. Check direction, numeric columns and mixed-script content independently of the interface language. Exercise the three languages in both themes on desktop and mobile and inspect rendered Word and Excel exports. Document the viewer used for display review and any outstanding checks before owner acceptance.

## Follow-up results

The local changes on `codex/m04-2-localization-review` at `b4fad32` use the same studies, file references, server payloads and stored choice values as `97d2a92`. No database changes or new dependencies are required.

- [Workspace messages](../../../app/workspace-messages.ts) handles known server responses, dynamic text and retry feedback. Typed substitutions keep filenames, literal dollar signs and braces intact. Conflict responses can arrive before a draft is saved. The editor reports browser recovery only after the write succeeds. If both writes fail, it keeps the editor open and tells the researcher to retry.
- The dashboard, timeline and calendar translate recognized file activity only when the study and filename still match. Manual activity, unrecognized historical messages, names, source text and quotations stay in their original language. Unknown third-party messages may remain in their source language.
- The [planner](../../../app/research-planner.ts) and guided statistics screens translate generated method guidance, mapping controls, validation and draft prose. Existing decisions and scientific calculations are unchanged.
- The [workbench](../../../app/analysis-workbench.ts) uses the output language for HTML, print and Excel independently of the active interface. The existing HTML template was missing a variance cell in the item and summary rows. The cells now display the already calculated values between standard deviation and median. Print creates a temporary output table and removes it after printing. The workbook uses the selected direction and prints one page wide.
- [Statistical Word](../../../app/analysis-report.cts) reports with a chosen language use a landscape layout for wide tables. [Chapters](../../../app/word.cts) and reports use logical start alignment for RTL. An Arabic word appeared as dots in a Hebrew heading in the test viewer. A font fallback for Arabic in Hebrew reports restored the visible text. The legacy fixture without an explicit report language retains its original document XML.

### Verification on 14 December 2026

| Environment | Reproduction and result |
| --- | --- |
| Linux, Node 24.22.3 | Installed locked dependencies with scripts disabled. Ran `npm run compile`, `npm run typecheck`, `node scripts/compile.cjs`, `npm run build` and `npm run verify`. 160 passed, zero failures or skips. |
| Fresh Linux checkout, Node 22.17.0 | Fetched public main, verified and imported the Git bundle with `core.autocrlf=true`. Git applied CRLF to 399 files and retained LF where specified. Ran an offline locked install, type checks, emitted-file comparison and verification. 160 passed, zero failures or skips. |
| Automated regression coverage | [View tests](../../../tests/view-migration.test.cts) exercised 963 distinct literal interface and marked labels, 137 literal server errors, timeout, malformed response, failed and retried saves, filenames and manual notes. [Statistical tests](../../../tests/statistical-migration.test.cts) checked Word XML, worksheet direction, numeric cells, page setup and preservation of calculations. These counts describe the exercised labels, not all possible inputs. |
| Chromium on Linux | A separate Playwright exercise used `node scripts/preview-m04.cjs --port=0` with isolated sample data. All 12 combinations of HE, AR and EN, light and dark, and 1280 px and 390 px passed. Each covered 14 views, giving 168 screen checks. Checked keyboard entry, direction, the draft during language changes, reload persistence, restore rejection, simulated save conflicts and blocked browser storage. |
| Output sample | Six light-mode profiles used a different export language from the UI. Each checked a statistical DOCX, chapter DOCX, XLSX, HTML and print preview. Checked all 10 HTML columns and all 16 print columns, item and summary variance, reverse scoring, escaped markup, edited text, source language and print cleanup. Chapter export cancellation left the file count unchanged. |
| Visual review | Rendered the three desktop print samples with Chromium and nine desktop DOCX/XLSX files via LibreOfficeDev 26.8 on Linux. Inspected the resulting pages and repeated the mixed-script heading case. Each short workbook sample now fits all 16 columns on one page. Long datasets may span multiple pages vertically. |

### Owner review and recovery

1. Open a draft PR against `main`. Check Windows and Ubuntu on the proposed revision. A Linux checkout with CRLF does not establish a Windows CI result.
2. Inspect representative Hebrew, Arabic and English samples in Microsoft Word and Excel, including the mixed-script heading, direction and column widths. Microsoft Office was unavailable here. Visual checks used LibreOffice. Browser tests used synthetic records and sampled states.
3. Record the owner's localization acceptance. The [first local Q0 change](../../Q0-REVIEW.md) is on a separate branch based on this work. This M04.2 branch contains only the localization follow-up and documentation.

For recovery, close the draft PR before merge or revert the reviewed change if merged. Compare to `97d2a92` in a separate checkout and rerun verification. The review branch and `main` disable automatic Vercel deployment. No production data or deployment was involved.
