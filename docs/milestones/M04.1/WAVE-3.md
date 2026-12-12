# M04.1 · Wave 3 · Existing browser workflows

12 December 2026 · [Wave 2](WAVE-2.md) at `738b619` → `0c0799c` · [ADR-019](../../DECISION_REGISTER.md#adr-019)

All 35 Wave 3 slots use strict TypeScript. The compiler writes the original paths under `app/`. Replacing `app/` with `compat/` and `.ts` with `.js` gives the byte-preserved M04 source for each row. Slot numbers follow the [baseline register](files.csv). The local total is 46 of 134 baseline files, with 88 awaiting conversion. Generated files, preserved copies and added tests are separate from this count.

| Slot | Source | First switch |
| --- | --- | --- |
| 5 | [app/workspace-core.ts](../../../app/workspace-core.ts) | `53ca940` |
| 6 | [app/materials-library.ts](../../../app/materials-library.ts) | `43329fc` |
| 7 | [app/aurora-studio.ts](../../../app/aurora-studio.ts) | `84c195b` |
| 10 | [app/workspace-page.ts](../../../app/workspace-page.ts) | `eaef314` |
| 11 | [app/research-gallery.ts](../../../app/research-gallery.ts) | `2b66507` |
| 12 | [app/research-chat-ui.ts](../../../app/research-chat-ui.ts) | `dd31d34` |
| 13 | [app/dashboard-desk.ts](../../../app/dashboard-desk.ts) | `259ee6b` |
| 17 | [app/task-priority.ts](../../../app/task-priority.ts) | `0a4ab21` |
| 18 | [app/task-workbench.ts](../../../app/task-workbench.ts) | `4cdb372` |
| 19 | [app/research-gantt.ts](../../../app/research-gantt.ts) | `632f68c` |
| 20 | [app/research-sections.ts](../../../app/research-sections.ts) | `aa02be1` |
| 21 | [app/workspace-views.ts](../../../app/workspace-views.ts) | `31bb71f` |
| 22 | [app/views/dashboard.ts](../../../app/views/dashboard.ts) | `1e1267c` |
| 23 | [app/views/papers.ts](../../../app/views/papers.ts) | `1b612e8` |
| 24 | [app/views/tasks.ts](../../../app/views/tasks.ts) | `24a317c` |
| 26 | [app/views/activity.ts](../../../app/views/activity.ts) | `d271e41` |
| 27 | [app/views/settings.ts](../../../app/views/settings.ts) | `ad68298` |
| 28 | [app/views/chat.ts](../../../app/views/chat.ts) | `6a16748` |
| 29 | [app/views/opportunities.ts](../../../app/views/opportunities.ts) | `16ec957` |
| 30 | [app/views/sources.ts](../../../app/views/sources.ts) | `624d748` |
| 31 | [app/workspace-workflows.ts](../../../app/workspace-workflows.ts) | `248a511` |
| 32 | [app/publication-opportunities.ts](../../../app/publication-opportunities.ts) | `1b9de3a` |
| 33 | [app/chapter-workflow.ts](../../../app/chapter-workflow.ts) | `b6c7ac0` |
| 34 | [app/chapter-writing-view.ts](../../../app/chapter-writing-view.ts) | `64a06cd` |
| 35 | [app/chapter-writing.ts](../../../app/chapter-writing.ts) | `0b70242` |
| 36 | [app/dashboard-workflow.ts](../../../app/dashboard-workflow.ts) | `7c3bb91` |
| 37 | [app/task-workflow.ts](../../../app/task-workflow.ts) | `f61cb46` |
| 39 | [app/activity-calendar.ts](../../../app/activity-calendar.ts) | `f183f8f` |
| 40 | [app/research-chat-voice.ts](../../../app/research-chat-voice.ts) | `cc1ff4d` |
| 42 | [app/research-voice-playback.ts](../../../app/research-voice-playback.ts) | `3cf4263` |
| 43 | [app/research-planner.ts](../../../app/research-planner.ts) | `55fe26d` |
| 44 | [app/analysis-planner-page.ts](../../../app/analysis-planner-page.ts) | `917bccd` |
| 45 | [app/questionnaire-workflow.ts](../../../app/questionnaire-workflow.ts) | `2a72f24` |
| 54 | [app/instrument-registry.ts](../../../app/instrument-registry.ts) | `668b692` |
| 55 | [app/workspace-startup.ts](../../../app/workspace-startup.ts) | `8bf6f4d` |

## Evidence and limits

- Each switch compiled the strict browser project and ran `node --test app/test-ui.cjs tests/view-migration.test.cjs`. [Shared types](../../../contracts/browser/state.d.ts) describe records, draft values, editor fields and controls. Later script bindings keep the existing order. The one internal toolbar helper and its only caller now use `workspaceToolbar` to avoid a DOM global collision. The existing last-message lookup uses the ES2023 array declarations. Output still targets ES2022.
- [Comparison tests](../../../tests/view-migration.test.cjs) substitute the preserved scripts before composing the page. Synthetic cases cover project scope, prerequisites, progress, library privacy, draft conflicts, questionnaire matching, saved analysis plans, task layout and nested routes. A separate parser comparison found two changed inline dialog actions during development. Both were corrected. All converted classic scripts then matched their prior string, template and regular-expression literals in order. All 35 original files matched Git at `9bdcc8a`.
- The [Worker builder](../../../build.cjs) now verifies a single desktop launcher at the end of the core slot and rejects a leftover desktop endpoint. The local application still uses that endpoint. This check covers both original and multiline function bodies.
- Fresh Git archives on Linux with Node 22.17.0 and 24.22.3, npm 11.19.1 and TypeScript 7.0.2 ran `npm ci --offline --ignore-scripts --no-audit --no-fund`, `npm run compile` and `npm run verify`. The app tree reproduced exactly. Both runs passed syntax checks for 184 JavaScript files and four rendered scripts, both builds and all 132 tests with zero failures, cancellations or skips. Both Worker SHA-256 values were `1f610eff01b026c8a6f577836b8b6311e800e4f37ecf1bd6fa8e637bb8545c77`.
- For recovery use a separate clean checkout at `738b619` for the whole script set, compiler and builder. The Node 22 rehearsal passed its 129 tests and reproduced Worker SHA-256 `2a5eddff9c719bd2c6c7253af45cf75f45f6b68f4fd0ac502b9891c8b5bb3f4b`. Keep current research data in place.
- Windows and GitHub integration remain pending. The Linux VM tests do not measure browser layout on real hardware, microphone or speech support, accessibility with assistive technology, or production storage. No private research, schema changes, real external requests or deployment were used to test workflows. The next authorized slice is the storage contract and helper comparisons in Wave 4.
