# Project status — M02 and preservation follow-up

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
  passed, with zero failures/skips. Hosted validation and review remain pending.
- Cloud schema prerequisites (F06): remain open.
- GitHub CI is defined; remote runs and Linux execution have not been performed.
- No database migration, deployment or new product feature is part of this change.

Next action: review the preservation follow-up, then scope M03 Aurora work under
the existing freeze. M03 implementation is not authorized by this status.
