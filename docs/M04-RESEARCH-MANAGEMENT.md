# M04 existing research management

M04 builds on the approved Aurora revision `402b9b4`. The M02, preservation, M03 and M04 commits all descend from the audited main baseline `0abf419`. The M04 implementation is `dfe337c`.

| Existing workflow | M04 outcome and verification |
| --- | --- |
| Projects and record forms | Server acceptance controls when the workspace shows a saved edit. A failed request keeps the form open, and retrying uses the same ID. A stale edit to a removed record retains the recovery draft. |
| Form drafts | A new project-scoped draft has its own key. Reopening a draft restores edits while retaining updates to untouched fields. If both sides changed the same field, the researcher can choose the version to use. Previously stored drafts use their original format. Old workspace-wide creation drafts remain reachable from the workspace-wide form. |
| Writing and sources | The project overview includes chapter-linked sources and attachments. The writing view checks project membership when resolving chapter evidence. Regression checks cover original multilingual text, independent field edits, same-field conflicts, Markdown download and Word document contents. |
| Tasks and Gantt | The save path checks dates and prerequisites after merging edits with the saved task. Regression tests cover a concurrent cycle, completion with an unfinished prerequisite, a reversed date range, a successful completion and existing task views. |
| File library and versions | Chapter-only files appear under the owning study. Project scope uses the existing explicit assignment when present. Download tests compare the bytes of two attachment versions. |
| Notes, instruments, requirements, submissions, opportunities and activity | The compiled Worker scenario creates linked records using the existing save actions and checks the submission and source links in a project ZIP. |
| Backup and recovery | A local ZIP carries ordinary recycled attachment bytes as well as versioned attachments. Restoring a project reconciles the active and recycled lists by file ID. Tests recover original bytes after the original fixture is moved aside and preserve another project's later edit. |

## Verification

The local M04 verification passed 118 tests with no failures or skips, together with scoped TypeScript, syntax and production-bundle build checks. Tests used synthetic storage. The original local checkout matched its recorded fingerprints for all 110 tracked files and seven research data files.

The [management workflow regressions](../tests/management-workflows.test.cjs) cover record, dependency and backup behavior. The [local preservation tests](../tests/local-preservation.test.cjs) and [form tests](../app/test-ui.cjs) cover recovery and user-facing edits. Earlier archives can only recover file bytes that the archive or original storage contains. Hosted authentication and storage checks remain a separate release activity.

## Open the sample project

For a read-only review, download [the offline sample](milestones/M04-preview.html) and open the HTML file in a browser. It contains Chrome captures of the overview, chapters and tasks, plus the linked sample CSV. All records are fictional.

For the interactive sample, run these commands from the repository root with Node.js 22 or newer installed.

```sh
npm ci --ignore-scripts
npm run build
node scripts/preview-m04.cjs
```

Open the loopback address printed by the launcher. On Windows, add `--open` to open Google Chrome. Closing the server ends the sample session and discards its in-memory edits.
