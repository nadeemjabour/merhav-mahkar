# M01 — Architecture audit and baseline

Completed audit package, 11 December 2026 (Asia/Jerusalem). M00 and M01 were approved by the user. The bounded M02 proposal was subsequently authorized; see [M02 delivery](../../M02-ENGINEERING.md). The audit facts below retain their original pinned baseline.

Start with [audit conclusions](REPORT.md), [test results](TEST_BASELINE.md) and [prioritized findings](TECHNICAL_DEBT.md). Supporting references: [architecture and data](ARCHITECTURE_AND_DATA.md), [API/MCP inventory](API_REFERENCE.md), [features](FEATURE_INVENTORY.md), [qualitative gaps](QUALITATIVE_GAPS.md), [security](SECURITY_REVIEW.md), [design/localization](DESIGN_LOCALIZATION.md) and [bounded M02 proposal](M02_PROPOSAL.md).

**Pinned main:** `0abf419fd2635a4e5cc03dee6b4e5a2b786b2c44`, confirmed at start and end. Tests used the separate sibling `M01-Baseline-2026-12-11`; existing `merhav-mahkar` remained on `work/aurora-local` at `91c22b0`.

The build and 70 configured Vercel/MCP tests passed. Additional Worker tests passed. Legacy local export/integration tests passed with an explicitly documented audit-only dependency bridge. The original migration test is blocked by missing fixtures. Three preservation defects were reproduced with synthetic data and are documented, not fixed.

No application source, existing research data, GitHub content, cloud configuration or deployments were changed. Audit tools, synthetic artifacts and evidence are new local files.

Evidence lives in evidence/; reproducible audit harnesses live in tools/. The browser fixture was stopped after testing. This package contains no participant material or credentials.
