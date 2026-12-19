# Aurora · Extending the task calendar design

19 December 2026 · [Decision](DECISION_REGISTER.md#adr-045) · [Approval](../APPROVALS.md) · [Plan](MASTER_PLAN.md)

**Review branch `codex/rt3-aurora-workspace`.** The starting point is the verified [RT3](RT3.md) source tree `b226e7c9b1d97b3c50748f80cf172542b5583536`, built on the RT2 tree at [21917f2](https://github.com/nadeemjabour/merhav-mahkar/commit/21917f22eb4407b2fa8f74275e24e1ef0bba42ce). The review branch includes the local test implementation and a branch-specific deployment exclusion. Opening an existing hosted link will still show the previously released UI.

## Review walkthrough

- Open Sources and reading. Browse the two-line entries, search by title or author and open the selected source. Its full title, credit, reading status and actions share a compact header. Try the notes and quotation tabs. On a narrow display, return to the previous selection in the list.
- Switch to Files and versions and Research instruments. The list, selected item and record header follow the same pattern. The icons and pause controls keep their original behavior.
- In the research desk, check the project index, progress and chapter actions. Compare the overview, chapter editor, study and date filters in Tasks, analysis stages, chat, publication, activity and backup screens.
- Try Hebrew, Arabic and English in either theme. Research text keeps its own direction. Use the pin to change the default desktop navigation. On small screens, open the menu, then use Escape to return.

## Implementation boundary

[The build](../build-vercel.cts) collects [shared tokens and controls](../app/agenda-studio.css), [library](../app/agenda-library.css) and [research](../app/agenda-research.css) styles into a named export of the web worker. The authenticated [page handler](../api/workspace.mts) embeds the styles once, for screen media on the test home page. It uses the existing [origin and project checks](../server/email-link.mts) on every request. The origin and application URL must match Nadeem’s test host, the provider must be the designated test project and the Vercel project ID must match when supplied. The local authorization-only path is excluded. The [login template](../server/auth-page.mts) uses a small separate set of colors at the same boundary. The installed desktop renderer retains its existing presentation.

[The navigation controller](../app/studio-visuals.ts) opens the rail by default from 1280 CSS pixels on the marked page. Tasks retains its existing 1031-pixel threshold. Manual pin settings take priority. Hover, keyboard access, mobile navigation, reduced motion, saved preferences, print styles and record actions use the existing mechanisms.

No added service, third-party request, dependency, database change, permission change, extra version check or change to OAuth, MCP or study calculations. Only synthetic content was used. RT4 was not started.

## Verification

Local Linux checks ran on Node 24.22.3 and Node 22.17.0. The second checkout used Git's Windows line-ending conversion with the repository attributes. This covers line-ending compatibility. Native Windows and mobile hardware were not tested.

| Check | Result per runtime |
| --- | --- |
| Generated compatibility files, `node scripts/compile.cjs`, `npm run typecheck` and web build | Passed |
| `npm run verify` | 280 passed |
| `npm run test:vercel` | 114 passed within the broader suite, including [test-only style delivery](../test-state-version.mts) |
| [Email link browser suite](../tests/browser/email-link.mts) | 12 passed |
| [RT3 browser suite](../tests/browser/state-version.mts) | 9 scenarios passed, including delayed reads, two accounts, pending drafts and application of an external edit |
| [Design browser suite](../tests/browser/agenda-design.mts) | 240 view checks plus interaction assertions passed |

The browser suites run after `npm run build` with Playwright available outside the application dependencies. Use `node --experimental-strip-types --test tests/browser/agenda-design.mts`, and repeat for the two other browser files. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to a compatible installed Chromium if the default binary is unavailable. The browser routes and provider requests are handled in memory. A separate type check of the optional browser tests also passed on Node 24.

The design suite checks visible views and document width at 1440 × 900 and 390 × 844, in all six language and theme combinations. The 20 views include the research desk, calendar, overview, chapters, editor, files, tools, quantitative analysis and statistics, Q0–Q5, publication, activity, chat, backup and sources. The interaction checks exercise mixed-direction titles, keyboard selection, search, focus restoration, pinning, Escape, reduced motion, pause and resume, date and study selection and an unsaved form after resizing. Additional spot checks included 1222-pixel Hebrew and 320-pixel English layouts. The tests use sample records and do not establish real email delivery, hosted synchronization, real account permissions or full accessibility conformance.

## Recovery and next step

The private code archive includes the complete local source and the change from the RT3 tree in `recovery/Design.patch`. The source already includes the patch. Verify checksums and use a fresh directory to reproduce the build. For the earlier design, use the preserved RT3 source archive or reverse the design patch against a clean copy and verify the RT3 tree above. Never reverse it against a working folder containing unrelated changes.

Review the local captures before deciding on merge or deployment. Any hosted verification needs separate authorization and the designated test project. No production rollout is included.
