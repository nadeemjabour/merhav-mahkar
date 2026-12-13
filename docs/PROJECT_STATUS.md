# Project status · M04.2 localization

**13 December 2026 · [Master Plan v1.1](MASTER_PLAN.md)**

- Integrated through M04 at [PR #27](https://github.com/nadeemjabour/merhav-mahkar/pull/27), commit `9bdcc8a7d56b983ee8fda9afe1eafb7543fda32b`. Deployment from main remains disabled in the repository configuration.
- [Wave 1 results](milestones/M04.1/WAVE-1.md) cover research reads (`7e26598`) followed by Aurora (`ea9128a`). Both are implemented and tested. The owner authorized integration of this wave. Git-triggered Vercel builds are disabled for the integration branch and main. See [ADR-017](DECISION_REGISTER.md#adr-017).
- [Wave 2](milestones/M04.1/WAVE-2.md) includes the font helper, both catalogs, five visual scripts and preferences.
- [Wave 3](milestones/M04.1/WAVE-3.md) completed local conversion of 35 browser workflows at `0c0799c`. That brings the total to 46 of 134 baseline files.
- [Wave 4](milestones/M04.1/WAVE-4.md) converted 19 modules at `8512d12` for storage, attachments and recovery. 65 of the 134 baseline modules have been converted. 69 remain.
- [Wave 5](milestones/M04.1/WAVE-5.md) converted 4 modules at `1f7c7b6` for existing qualitative setup and interviews. 69 of the 134 baseline modules have been converted. 65 remain.
- [Wave 6](milestones/M04.1/WAVE-6.md) converted 7 modules at `ef9a188` for statistical analysis and reporting. 76 of the 134 baseline modules have been converted. 58 remain.
- [Wave 7](milestones/M04.1/WAVE-7.md) converted 19 modules at `cf2b460` for mcp, identity, storage and hosted routes. 95 of the 134 baseline modules have been converted. 39 remain.
- [Wave 8](milestones/M04.1/WAVE-8.md) converted 7 modules at `61e7270` for server, worker and build entry points. 102 of the 134 baseline modules have been converted. 32 remain.
- [Wave 9](milestones/M04.1/WAVE-9.md) converted 32 modules at `c996609` for tests, tools and dormant browser scripts. All 134 baseline files and eight additions now have TypeScript sources. See the [conversion register](milestones/M04.1/conversion.csv).
- M04.1 was merged in [the TypeScript migration PR](https://github.com/nadeemjabour/merhav-mahkar/pull/28). The Windows checkout fix is on main at `7e62929`. [GitHub verification](https://github.com/nadeemjabour/merhav-mahkar/actions/runs/48967890496) passed all 144 tests on Windows and Ubuntu.
- The first M04.2 delivery localizes qualitative setup feedback and adds independent language selection to statistical Word, writing Word and Excel exports. It was merged into `main` at `46d03f3` after 149 tests passed on Windows and Ubuntu. Full milestone review is pending. [Delivery record](milestones/M04.2/README.md) · [PR #30](https://github.com/nadeemjabour/merhav-mahkar/pull/30) · [Verification](https://github.com/nadeemjabour/merhav-mahkar/actions/runs/49026427905)
- The research desk dashboard update is prepared for review on `codex/research-progress-dashboard`. It preserves the overall percentage and shows separate task, chapter, collection and analysis indicators for the selected study. Verification passed 156 tests on both Linux Node versions and 18 synthetic Chromium profiles. [Dashboard review record](RESEARCH-PROGRESS-DASHBOARD.md)
- Remaining risks include classic script bindings, literal source assembly, three storage paths, private transcript handling, statistical parity, language gaps and the unresolved F06 hosted schema prerequisites. See the [verification limits](milestones/M04.1/README.md#evidence-for-this-inventory).
- The local `codex/workspace-startup-performance` branch displays sign-in immediately and makes the introductory film optional. The hosted startup path reads the full workspace record once instead of three times. [Startup performance review](WORKSPACE-STARTUP-PERFORMANCE.md)
- The [sidebar stability fix](../app/spectral-sidebar.css) is on `codex/sidebar-layout-stability`, based on `main` at `84d2afc`. Hover and keyboard focus reveal the desktop rail over a stable research area. Pinning reserves space for the rail at 1031 px and above. Chromium measured zero additional layout shift during repeated mouse passes in 14 desktop profiles with synthetic data. Keyboard focus, pinning, the More menu and six mobile drawer profiles passed. The review branch has automatic Vercel deployment disabled.
- **Next** · Finish localization coverage for dynamic errors and less common output cases. Review the complete M04.2 matrix before implementing M05.

## Historical delivery records

The dates, branch names, pending checks and approval statements below describe earlier snapshots. Use the current record above and [approvals](../APPROVALS.md) for current scope.

Date: 2026-12-11. Base main: 0abf419fd2635a4e5cc03dee6b4e5a2b786b2c44.

M00 and M01 were explicitly approved by the user. The user authorized the proposed
M02 engineering/TypeScript slice while preserving existing code/data, freezing
features and prohibiting deployment.

M02 is implemented and locally verified on branch
`codex/m02-engineering-foundation`, in a separate worktree. The user's subsequent
“ok” to the proposed preservation follow-up was acknowledged as M02 acceptance
and authorization of F01–F03 fixes.
See [scope, commands and results](M02-ENGINEERING.md).

- Clean locked install: passed.
- Scoped strict TypeScript and JavaScript/browser syntax checks: passed.
- Vercel/Worker build and 86 tests: passed, zero failures/skips.
- Existing scientific, auth, storage and recovery source areas: unchanged.
- M01 F04/F05/F07 engineering gaps: addressed within this slice.
- M01 F01/F02/F03: implemented and locally tested in the separate
  `codex/data-preservation-fixes` branch. See [scope and recovery limits](PRESERVATION_FIXES.md).
- Preservation follow-up: clean install, type/syntax/build checks and 110 tests
  passed, with zero failures/skips. Hosted validation remains pending.
- Cloud schema prerequisites (F06): remain open.
- GitHub CI is defined; remote runs and Linux execution have not been performed.
- No database migration, deployment or new product feature is part of this change.

The user explicitly approved the preservation fixes and authorized M03 Aurora
on 2026-12-11, retaining the freeze, original preservation and no-deployment rule.

## M03 — Implemented and locally verified; owner review pending

Branch `codex/m03-aurora`, based on accepted preservation commit 70317d6.
The [implementation notes](M03-AURORA.md) describe typed light/dark tokens,
component compatibility, manuscript/evidence styling, focus and locale changes.

The final complete suite passed 114 tests with zero failures/skips; strict type,
syntax and build checks passed. The sibling M03 review bundle records exact
scope, patch hashes, unchanged original bytes and 204 browser smoke cases across
17 routes, six language/theme profiles and desktop/narrow widths. Enlarged text,
keyboard/drawer/focus, dialogs, manual motion and synthetic edit/save continuity
were checked. OS reduced-motion emulation is unavailable; hosted readiness,
screen-reader review and Linux/remote CI remain unverified. No accessibility
certification or M03 acceptance is inferred.

The owner approved M03 and authorized M04 for existing research management on 2026-12-11.

## M04 existing research management

The local M04 branch addresses editor conflicts and draft recovery, task dependencies and dates, chapter-linked materials, and scoped file recovery. See the sibling M04 review bundle for the tested workflows and preview.

## M00–M04 GitHub integration

On 11 December 2026 the owner authorized the completed milestone chain for GitHub integration. The [master plan](MASTER_PLAN.md), [M01 audit](milestones/M01/README.md), [M04 workflow record](M04-RESEARCH-MANAGEMENT.md) and [approvals](../APPROVALS.md) accompany the implementation. M05–M08 retain their separate approval gates.
