# Project status · M04.1 system mapping

**12 December 2026 · [Master Plan v1.1](MASTER_PLAN.md)**

- Integrated through M04 at [PR #27](https://github.com/nadeemjabour/merhav-mahkar/pull/27), commit `9bdcc8a7d56b983ee8fda9afe1eafb7543fda32b`. Deployment from main remains disabled in the repository configuration.
- [ADR-016](DECISION_REGISTER.md#adr-016) records M04.1 → M04.2 → M05 before the remaining milestones. The order and the first mapping task are approved. The technical waves are proposed.
- Delivered the [system map and conversion plan](milestones/M04.1/README.md), [234 baseline paths](milestones/M04.1/files.csv) and [dependency register](milestones/M04.1/dependencies.csv). Of 134 first-party JS files, 2 are JS checked by TypeScript and 132 are outside its current project. The 3 existing TS files are contracts and a type test. No runtime file has been converted in this step.
- Fresh isolated Linux baseline with Node 24.22.3 and npm 11.19.1 passed a locked install, `npm run verify` with 118 passes, no skips or failures, and an in-memory assembly-order check. The [PR verification](https://github.com/nadeemjabour/merhav-mahkar/actions/runs/48942745202) passed on Ubuntu and Windows. This planning step used synthetic fixtures only.
- Remaining risks include classic script bindings, literal source assembly, three storage paths, private transcript handling, statistical parity, language gaps and the unresolved F06 hosted schema prerequisites. See the [verification limits](milestones/M04.1/README.md#evidence-for-this-inventory).
- **Next** · Review the [read-only pilot](milestones/M04.1/README.md#first-pilot-for-review). Conversion, M04.2 localization work, M05, publication, deployment and data migration have not begun in this step.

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
