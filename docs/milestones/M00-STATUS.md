# Local milestone status before repository integration

Historical record, 11 December 2026. For the current delivery refer to [project status](../PROJECT_STATUS.md) and [approvals](../../APPROVALS.md).

## M00 — Approved

The user approved Master Plan v1.0 and supporting governance in this chat, and authorized full M01 audit/baseline tests. See [approval record](../../APPROVALS.md). Repository adoption remains pending; no GitHub commit, PR, merge or deployment was made.

## M01 — Approved (historical audit baseline)

The [full M01 package](M01/README.md) supersedes the earlier read-only preliminary inventory. The user approved M01 and authorized its bounded M02 proposal. The table below retains M01's original audit results; M02 results are recorded separately.

| Check | Result |
| --- | --- |
| Pinned main | 0abf419fd2635a4e5cc03dee6b4e5a2b786b2c44, checked at start and end |
| Isolated source | Separate clone M01-Baseline-2026-12-11; 177 files; no tracked source changes |
| Build | PASS; Worker 3,044,211 bytes and Vercel output |
| Configured Vercel/MCP suite | PASS, 70/70 tests |
| Other Worker/MCP tests | PASS, three file-level tests with embedded assertions |
| Old app unit entries | Four pass, two initial failures: developer-specific docx resolution and missing legacy fixtures |
| Local export/integration with audit-only dependency bridge | PASS; existing source unchanged; clean dependency portability remains a finding |
| Migration fixture | Original test blocked: legacy/seed.js and legacy/app.js not tracked; small synthetic supplemental import check passed |
| Syntax | PASS, 119 non-vendor JS/CJS/MJS files plus four rendered scripts |
| Numerical baseline | Eight reference/closed-form assertions passed; not full M06 validation |
| Browser smoke | Six language/theme states, five navigation paths, Q0/Q1 and narrow Q1 layout; no console errors/warnings observed |
| Dependencies | npm audit reports zero advisories for installed graph; vendor bundles excluded |
| Original preservation | 110 tracked files and seven app/data files (160,625 bytes) have matching before/after SHA-256 fingerprints; Git tree clean at 91c22b0 |
| Production/cloud | No writes, deployments or configuration changes; hosted identity/SQL/storage not tested |

## Verified defects and blockers

The full [finding register](M01/TECHNICAL_DEBT.md) contains sources, priority, reproduction and acceptance criteria.

- F01: Worker restore can commit records then lose conversation availability on a later chat-write failure; safety state omits chats.
- F02: Scoped backup omits sources linked via singular paperId or chapterId, despite UI support.
- F03: Generic state save accepts orphan relationships.
- F04/F05: Local test dependency paths are not reproducible from clean install; original migration fixtures are missing.
- F06: Tracked cloud migrations require a base schema/policies not included in main; real hosted enforcement remains unverified.
- F08/F11: Full qualitative stages and full screen/export localization/accessibility remain completion work.
- F09: Main and local Aurora still differ materially: 19 identical, 29 changed, 129 main-only, 62 local-only files.

Earlier source-access blocker is resolved: Master Prompt 3.1 was read in its original rendered viewer. The earlier historical GitHub write denial was not reproduced, and no mutation was attempted. Document adoption remains separate from M00 approval.

## M02 — Accepted; preservation follow-up delivered

The [M02 delivery](../M02-ENGINEERING.md) is committed locally at c6251a654e52d54a5e552a14bd56ed367ffcc814 on codex/m02-engineering-foundation, based on rechecked main 0abf419.

- Portable local document libraries, synthetic migration fixtures, isolated test commands and the scoped TypeScript read contract are implemented.
- Clean install, strict typecheck, syntax/build and all 86 tests passed. npm reported no advisories in the locked graph.
- Original source/data fingerprints matched. No runtime dependency version, scientific/auth/storage/recovery source area, production data or deployment changed.
- M01's original missing-fixture test is replaced by documented synthetic coverage; its prior failure evidence is retained. The author's private legacy backup was not tested.
- F01–F03 were subsequently authorized and are implemented/tested in the separate preservation branch. The original M01 findings above remain historical evidence. Cloud schema prerequisites remain open. CI is defined but remote/Linux execution is not claimed.

The user's subsequent “ok” was acknowledged as M02 acceptance and authorization
of the proposed three preservation fixes; see [approval context](../../APPROVALS.md).

## Preservation follow-up — Explicitly approved

[Delivery and evidence](../PRESERVATION_FIXES.md), commit
70317d60339d86cc0e481c7e5e4fe06131febc8e on codex/data-preservation-fixes.

- F01: immutable chat staging, consistent conditional publication, complete safety
  snapshots and tested local transaction rollback/scoped clearing.
- F02: direct, plural and chapter source links included; shared content preserved.
- F03: new orphan study links rejected at persistence boundaries; unchanged legacy
  invalid references and unknown fields preserved.
- Full suite: 110/110 passed, zero failures/skips; strict typecheck, syntax and build
  passed. Dependencies remain identical to M02.
- Original 110 tracked files and seven app/data files have matching before/after
  fingerprints. Prior M02 and M01 tracked work remains unchanged.
- Main rechecked at 0abf419; no remote push, PR, merge, migration or deployment.
- Hosted rehearsal/F06 and remote/Linux CI remain pending. Chat generations are
  retained; code rollback must retain/convert their reader before release.

The user explicitly approved this preservation implementation and authorized
M03 Aurora on 2026-12-11. See [the approval record](../../APPROVALS.md).

## M03 Aurora — Implemented and locally verified; owner review pending

[M03 delivery and evidence](../M03-AURORA.md), on the separate
codex/m03-aurora branch based on approved preservation commit 70317d6.

- Typed complete light/dark semantic colors and legacy component aliases;
  shared Aurora navigation, forms, dialogs, manuscript/evidence and feedback styles.
- Translated skip-to-content and dirty-form confirmation; centralized focus and
  reduced-motion guards. Existing code/data and product scope remain preserved.
- Final complete regression: 114 passes, zero failures/skips; strict type/syntax
  and build checks passed. Earlier timed-out and interrupted runs are retained.
- Browser matrix: 17 routes × six language/theme profiles × desktop/narrow = 204
  cases, with zero overflow or sampled solid-background text warnings in latest rows.
- Dark heading/button/badge conflicts and narrow enlarged-library wrapping were
  corrected and rechecked. Eight layouts pass at 200% text size and 390px width.
- Keyboard/focus, mobile drawer/Escape, dialogs, manual motion and synthetic
  edit/save continuity through preference changes were verified after browser
  control recovery. Temporary viewport and text-size overrides were reset.
- OS reduced-motion emulation is unavailable in this browser; source guards were
  checked. Screen-reader, hosted and Linux/remote CI validation remain unverified.
- Main rechecked unchanged at 0abf419. Original source/data fingerprints match.
  No remote push, PR, merge, schema change or deployment.

The owner approved this M03 delivery and authorized M04 on 2026-12-11.

## M04 existing research management

The [M04 review bundle](../M04-RESEARCH-MANAGEMENT.md) records implementation, scope, regression evidence and preview details.
