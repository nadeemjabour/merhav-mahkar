# Evidence and provenance — M01

Raw logs and machine-specific preservation manifests are held in the local audit bundle. The report records the baseline observations and their limits.

Date: 2026-12-11, Asia/Jerusalem. Main: `0abf419fd2635a4e5cc03dee6b4e5a2b786b2c44`.

## Authorization and source control

The user approved M00 and requested the full M01 audit and baseline tests while preserving code/data and forbidding deployment. See [approval record](../../../APPROVALS.md).

GitHub main was read through the connector at the start and again near completion; both returned the pinned SHA, tree `f87177955de5f903dd0d42e8b456e5316375c514` and protected=false. The check-runs endpoint returned total_count=0. These facts do not establish deployed code or all repository rules. Main did not move during this audit.

A new independent Git clone was created under M01-Baseline-2026-12-11. Its HEAD matches main. No fetch/reset/checkout/merge occurred in the existing merhav-mahkar repository. No root or scoped AGENTS.md was found in the pinned main tree; approved M00 governance was followed. The existing local scoped instructions were preserved.

## Evidence map

| Evidence | Purpose |
| --- | --- |
| source-inventory.json | All 177 paths/blob IDs/sizes; route anchors, 31 tool flags/required fields and exact local/main comparison |
| build.log / metadata | Build command, time, Node and exit status |
| vercel-tests.log / metadata | 70 configured tests and individual names/results |
| worker-tests.log | Additional Worker/MCP/qualitative/version/backup assertions |
| app-unit-tests.log | Original app-unit passes and two failures |
| local-integration-unmodified.log | Clean-environment dependency failure |
| chapter-export-vendor-fixed.log | Export tests with audit-only vendored dependency bridge |
| local-integration-isolated.log | Synthetic SQLite/file/backup/restart integration |
| syntax-check.log | 119 non-vendor JS files and four rendered scripts parsed |
| integrity-probes-final.log | F01–F03 reproductions, eight numeric assertions and synthetic migration supplement |
| dependency-audit.log | npm registry advisory result for locked graph |
| browser-observations.json | CUA language/theme/navigation/narrow-layout observations |
| browser-requests.ndjson | Loopback fixture request methods/paths/statuses, no payloads |
| preservation-before.json / after | Existing branch, clean status, code/data counts and aggregate SHA-256 fingerprints |

Failed install/bridge/loopback attempts also remain in evidence. They were not erased or presented as successful baseline runs. All application tests use synthetic data or mocks; no real Research Workspace connector records were queried.

## Source coverage and limitations

The audit mapped every tracked path and parsed all non-vendor executable JS files. Semantic inspection focused on runtime adapters, persistence/recovery, record/MCP validation, qualitative modules, scientific boundaries, renderer/localization and existing tests. Static assets and bundled libraries were inventoried, not independently audited line by line.

Real hosted OAuth, SQL/RLS/Storage, cloud backup and deployment identities remain external verification dependencies. No production request, database migration or publication was performed. The source-level schema gap is documented rather than filled with a guessed migration.

## Isolation and reproducibility

run-baseline.cjs launches commands from the separate clone with OS path variables only, CI=1 and isolated POSTDOC_DATA. Application credentials and RESEARCH_MCP_SNAPSHOT are omitted. Locked install uses --ignore-scripts. No new product dependency is selected.

The old local export/server tests need an audit-only NODE_PATH/CODEX_PACKAGES bridge to already committed vendor code; clean dependency portability remains F04. The in-app browser used a temporary loopback Worker fixture backed solely by an in-memory map and three synthetic studies. Its process was stopped after inspection.

Existing source/data were fingerprinted before and after. All 110 tracked file bytes and seven app/data file byte hashes matched (160,625 data bytes); HEAD remained 91c22b0 and status stayed clean. The audit clone has no tracked changes; only its synthetic app/test-results directory is untracked, alongside ignored build/install artifacts. No records or file contents from the original data folder appear in evidence.
