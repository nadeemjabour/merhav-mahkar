# M01 — Audit conclusions

Status: M01 approved by the user; the bounded M02 scope was subsequently authorized. Date: 2026-12-11. The audit findings below retain their original baseline; see [M02 delivery](../../M02-ENGINEERING.md) for current engineering progress.
Source: GitHub main `0abf419fd2635a4e5cc03dee6b4e5a2b786b2c44`. No product implementation was undertaken.

## Outcome

Current main builds successfully and its configured Vercel/MCP suite passes all 70 tests. It is a modular JavaScript/CommonJS application with a classic browser script bundle, Vercel authentication adapter, Supabase runtime document storage and a separate OAuth MCP adapter. The pre-existing local Next.js/TypeScript branch is a different implementation and must not replace main wholesale.

The baseline is useful for controlled M02 work, but is not uniformly green from a clean install: two old app test entries initially fail, a third integration entry cannot resolve its dependencies, and the original migration fixture is missing. The dependency bridge and omissions are recorded in [TEST_BASELINE.md](TEST_BASELINE.md).

## Material findings

1. **Worker restore can partially commit and lose conversation availability after a write failure.** A synthetic fault after state restoration returned HTTP 400; restored records were committed, the previous conversation had been deleted, and the safety snapshot did not include conversations. See F01.
2. **Article-scoped backup omits two supported source relationship forms.** Source records linked by singular paperId or chapterId were omitted, while paperIds records were included. The UI supports all three. See F02.
3. **Generic full-state save accepts orphan record relationships.** A chapter referencing a nonexistent study was persisted with HTTP 200. Dedicated record/MCP validators do not eliminate this alternative path. See F03.

These are confirmed source-baseline defects, reproduced only in synthetic storage. They are not claims about whether any live user has experienced them. They were left unchanged as requested.

## Audit coverage

| Area | Evidence and result |
| --- | --- |
| Source/build | 177 tracked files; no TS/TSX or workflow files on pinned main; build produced a 3,044,211-byte Worker |
| Frontend | Source inventory plus existing VM rendering tests; five main browser navigation paths worked |
| REST and actions | Worker, Vercel/auth, local server and nine workspace action branches mapped |
| MCP | Runtime TOOLS inventory: 31 tools, 15 reads and 16 writes |
| Storage | R2/Sites, Supabase runtime documents/private objects and local SQLite modes distinguished |
| Qualitative | Q0/Q1 partially implemented; Q2–Q5 and full provenance/revalidation contract remain incomplete |
| Quantitative | Existing routines and hosted workbench inventoried; eight numerical assertions passed; full scientific validation reserved for M06 |
| Security | Existing mocked auth, role, OAuth, CSRF, concurrency and scope tests passed; hosted policies not tested |
| Dependencies | Locked install: 14 packages; npm audit reported zero known advisories for the installed dependency graph |
| Localization/design | All six dashboard language/theme combinations verified; HE/AR RTL and EN LTR; narrow Q1 layout had no horizontal overflow |
| Preservation | Before/after byte fingerprints match for 110 existing tracked files and seven app/data files (160,625 bytes); original Git tree clean |
| Documentation | Drift, missing bootstrap schema and legacy test prerequisites identified; existing documents preserved |

## Reconciliation decision

A direct file-tree comparison found 19 identical files, 29 changed, 129 main-only and 62 local-only. Main-only work includes qualitative, Vercel/OAuth/MCP and newer screen modules; local-only work includes Next.js/TypeScript, record-oriented adapters and jobs. Similar names do not establish safe merge compatibility.

The recommended starting point is current main. Reuse individual local concepts only after contract and behavior comparison. No framework or database replacement is justified solely by the existence of that branch.

## Gate disposition

M00 and M01 approval are recorded. The user subsequently authorized the bounded M02 proposal; its [implementation and tests](../../M02-ENGINEERING.md) are delivered for review. This does not resolve the preserved M01 defect register or authorize production release.

Before data-affecting modernization, resolve or explicitly sequence F01–F03 with preservation tests. Fresh cloud deployment also needs the missing prerequisite schema and hosted verification. [M02_PROPOSAL.md](M02_PROPOSAL.md) describes a small engineering slice without a runtime or storage migration.
