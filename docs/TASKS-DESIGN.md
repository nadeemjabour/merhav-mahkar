# Tasks design review

Local work on `codex/task-design` following `f119d2e`. The public baseline checked on 15 December 2026 was `4df564b`. The private account changes remain separate from this design decision.

## Acceptance criteria

- Show task records on arrival without an extra reveal. Make the study, deadline, priority, assignee and status easy to scan. Keep existing status, prerequisite and completion rules.
- Preserve opening, adding, editing, search, filters, clearing, sorting, board moves, deck selection, focus navigation and timeline access. Keep per-study views scoped and every task field available.
- Use readable Aurora colors and sizes in light and dark mode. Exercise desktop and narrow screens in Hebrew, Arabic and English with keyboard navigation, mixed text, long records, empty results and reduced motion.
- Exercise changes on synthetic data. Record what was tested, what still needs review and the difference between local and hosted results.

## Earlier list revision on 15 December 2026

Implementation `05271b0` follows [ADR-035](DECISION_REGISTER.md#adr-035). The general Tasks page opens in List. Each row places the study under the task and shows the assignee, dates, priority and editable status. The four counts filter the results. Select a title to edit it. A study opens its own task cards. The Board keeps its four status lanes and existing drag behavior. The standalone Cards view retains the deck, with a grid for narrow screens. Focus and Timeline remain available.

- [Views](../app/views/tasks.ts), [workbench](../app/task-workbench.ts) and [styles](../app/task-workbench.css) share controls and localized text. The historical mode key `cards` continues to mean List on the global page and study cards inside a study.
- [Navigation](../app/workspace-core.ts), [filters and status controls](../app/task-workflow.ts) and [editor](../app/workspace-views.ts) retain the existing save and prerequisite checks. At ordinary sizes the editor scrolls its fields separately from the buttons. On very short screens or with enlarged text on phones the whole dialog scrolls.
- [Regression tests](../tests/view-migration.test.cts) compare study action IDs, order and available modes to the earlier interface. They check escaping, translations, empty results, filters, ordering and date labels. This revision changes no persisted record formats or access policies.

## Checks on the implementation commit

| Environment | Checks | Result |
| --- | --- | --- |
| Debian 13, Node 24.22.3 | `npm run build`, `npm run typecheck`, `node scripts/compile.cjs`, `npm run verify` | All passed, 225 tests |
| Clean Linux checkout, Node 22.17.0, `core.autocrlf=true` with repository attributes | Offline clean install, same four checks | All passed, 225 tests |
| Chromium 156, synthetic data and simulated save responses | Hebrew, Arabic and English in both themes at 1366 × 830 and 390 × 844 | 12 scenarios passed |
| Chromium 156, mixed-direction text and long unbroken titles | Three languages at widths of 320 and 820 px, 390 px with 130% type, 1440 px with 150% type and 360 px with 200% type | 15 scenarios passed |

The temporary offline browser checks used three studies and nine tasks. They covered empty and filtered results, changing and clearing filters, sorting, keyboard access, returning focus after a status change, blocked completion, completion after its prerequisite, desktop board moves, editing, adding within one study, opening and collapsing Cards, navigating Focus and switching to Timeline. The narrow layout checks exercise each view with reduced motion. The timeline itself scrolls horizontally within its chart. Text enlargement initially pushed content past the page edge. After layout changes the same cases passed.

The browser runs used simulated storage. There was no live account, research archive, database migration, GitHub upload or deployment. Windows CI, real touch devices, Safari, Firefox and owner design review remain open. This branch builds on the private workspace changes at `f119d2e`. Review those prerequisites separately before any hosted rollout.

## Project calendar acceptance criteria

Combine concepts B and C. Select a study, switch days and weeks, jump to a date and return to today. Verify the calendar indicators, progress and task cards use the selected study. Preserve unassigned tasks in All studies and show undated records separately. Verify new tasks inherit the study and a selected day, with all editor fields still editable. Verify the other modes, study tabs, task status rules and dashboard shortcuts. Test with synthetic data in all three languages, both themes and narrow layouts.

Use a soft blue and lavender study selector in place of the dark green background. Coordinate the main action, progress bar, calendar and first book cover with it. Verify that selected studies have a visible shape and border, text remains legible in both themes, and keyboard focus remains visible. Keep the other task views and the existing meaning of completion status colors.

## Project calendar results

[ADR-036](DECISION_REGISTER.md#adr-036) supersedes the earlier default List decision for the general Tasks page. On `codex/task-design`, `baa86a5` adds [the calendar](../app/task-agenda.ts) and [its styles](../app/task-agenda.css). `ceed786` adjusts keyboard focus on the weekly ribbon. The study picker uses a pale blue and lavender surface in light mode and blue-violet in dark mode. The selected study has a border and distinct background. The selected day has its own tile, and today has an underline.

Select a study and a day in **By date**. The study’s progress counts all tasks in that study. The dots and cards use due dates. Changing studies keeps the selected day. Week, All dates and No due date work within the selected study. All studies includes tasks without a study. Add task fills in the selected study and, in day view, the due date. Both remain editable. The study tab retains its own scope. Filtered dashboard links still open the list.

- [View tests](../tests/view-migration.test.cts) cover study isolation within the task view, dates shared by multiple studies, leap days, week and year boundaries, missing dates, localization, escaped text and unchanged records. [Renderer tests](../tests/entry-migration.test.cts) check the calendar script and stylesheet in each desktop variant.
- On Debian 13 at `baa86a5`, `npm run build`, `npm run typecheck`, `node scripts/compile.cjs` and `npm run verify` passed on Node 24.22.3 and on a clean Node 22.17.0 checkout with `core.autocrlf=true` and repository attributes. All 227 tests passed in each environment.
- Temporary, offline Chromium 156 checks used synthetic data and simulated saves. The 27 calendar cases covered Hebrew, Arabic and English, both themes, 320–1440 px widths, enlarged type, 24 studies, mixed scripts, project switching, adding and editing, blocked completion, empty states and navigation. Another 12 cases exercised existing task views. The standalone example passed 24 layout checks and interactive editing without network requests.
- The first keyboard check found that the general focus color had too little contrast on the dark week strip. At `ceed786`, pressing Tab, Enter and Space retained visible focus across study, day and period selections in all six language and theme combinations. The Node 24 build and all 227 tests passed again after the focus change. The new border against the light study background measures at least 3.3 to 1 with the specified colors.

These results cover local builds with synthetic records. Windows CI, other browsers, physical touch devices and owner design review remain open. There were no changes to saved research, access policies, the hosted site or GitHub.

## Motion in the study calendar

Preserve the existing card spread, collapse, background motion and Focus navigation. Let the researcher open the same deck within By date for the selected study and dates. Keep ordinary date cards visible by default. Match the existing background and card timings to the blue and lavender design, keep controls stationary, and respect the pause button and the operating system's reduced-motion setting.

Acceptance requires the same task IDs in the spread and regular calendar for a day, week, all dates and undated records. Check study tabs, keyboard access, editing, empty selections, pause and resume through redraws, both text directions, narrow screens and the original Cards and Focus modes. Use synthetic data only.

### Local results for motion

Implementation `8680fd0` on `codex/task-design` follows the acceptance criteria in `4696f85`. [By date](../app/task-agenda.ts) passes only the displayed groups to the [existing card deck](../app/task-workbench.ts). The calendar keeps its own spread or stack choice in memory. Use **Spread cards** to change the layout, the center control to collapse or reopen the deck, and **Back to tasks** to restore the date cards. The same pause control stops the repeating background effects in the calendar and standalone deck. The original Focus interaction and timing remain in place. Narrow layouts use a stacked grid. Reduced motion removes decorative animations and the spread transition.

The build, type checks, generated file comparison and all 228 tests passed on Debian 13 with Node 24.22.3 using `npm run build`, `npm run typecheck`, `node scripts/compile.cjs` and `npm run verify`. [Calendar tests](../tests/view-migration.test.cts) compare the two layouts by task ID, including undated records, and check that browsing leaves task records unchanged.

Temporary Chromium 156 checks used synthetic records and simulated storage. Across Hebrew, Arabic and English in light and dark themes, 18 motion cases passed, including pause, resume, reduced motion, card editing, study scope, background timing, standalone Cards and Focus. The 27 calendar and 12 existing view cases also passed. An initial check counted a finished entrance effect as active. The entrance now releases its animation after 250 ms. A second check used the count from a fixture that added a task. Comparing actual fixture IDs resolved that mismatch.

The first layout placed some cards below the window. Opening or reopening the deck now brings it into view only when needed. Six window sizes passed the subsequent positioning check, six keyboard cases passed, and the offline example passed 24 layout checks without making network requests. These checks do not cover native Windows, physical touch devices or other browsers. No data migration, hosted change or GitHub update was performed.

## Navigation in the integrated workspace

Open the existing sidebar on the main Tasks page at 1031 CSS pixels and above. Check manual pin and unpin across view changes, resizing, hover without content movement, mobile open and Escape, and the direction of navigation in all three languages. A hosted storage update must leave More, Sign out and Pin accessible. The active study should match the task filter, including All studies. Retain full study navigation, task editing, motion controls and reduced motion. Use the application renderer with synthetic records and verify the review bundle against the current public main without publishing.

### Integrated navigation results

Implementation `3bc85e2` follows [ADR-037](DECISION_REGISTER.md#adr-037). The [sidebar](../app/studio-visuals.ts) and [layout](../app/spectral-sidebar.css) keep their compact and mobile behavior. Manual pinning reserves space even at tablet widths. The choice lasts until reload. The [workspace renderer](../app/workspace-core.ts) synchronizes the [study shortcut](../app/workspace-views.ts) when the task selection changes. Selecting a different study in that shortcut still opens the full study. The global timeline represents all studies. [Hosted status](../app/workspace-workflows.ts) writes to the status element, leaving footer controls in place.

On Debian 13 and Node 24.22.3 the build, type checks, generated output check and 231 tests passed with `npm run build`, `npm run typecheck`, `node scripts/compile.cjs` and `npm run verify`. Regression tests cover [pinning](../tests/browser-compat.test.cts), [storage status and study selection](../tests/view-migration.test.cts). The isolated `node scripts/check-private-workspaces.cjs` run also passed on PostgreSQL 17.12 using synthetic identities.

Temporary Chromium 156 checks against the application renderer passed 27 calendar, 18 motion, 12 existing task view, six keyboard, six deck positioning and six navigation cases. The navigation checks used a simulated hosted origin, synthetic account markup and fixture data in Hebrew, Arabic and English with light and dark themes. They checked the study shortcut, desktop hover bounds, pinning, resizing, mobile keyboard dismissal and navigation. A first test waited for a visible mobile menu item after the menu closed. The corrected check verifies the active page and closed menu independently.

The public main revision `6925131` includes PR #35. Its file tree matches `f119d2e`, the common ancestor of these task changes. The task branch changes no database schema or identity checks. Native Windows, real devices and live provider sessions remain untested in this local run. The review package is for a pull request. Wait for both GitHub jobs before merging. Deployment is a separate decision.
