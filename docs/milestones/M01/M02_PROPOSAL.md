# M02 — Proposed bounded engineering slice

Status: approved by the user on 2026-12-11 following M01 approval. The original proposed scope below is retained; [M02 implementation and evidence](../../M02-ENGINEERING.md) are now delivered for acceptance.

## Recommended first slice

Work from current main and establish a reproducible engineering baseline:

1. Standardize the existing test/build commands and resolve the author-machine dependency lookup for supported local/export tests.
2. Provide authorized synthetic migration fixtures and retain the original failure evidence until replaced by a reviewed fixture.
3. Add JS-compatible TypeScript configuration and a small shared contract for the existing read-only research project/task boundary. Preserve stored JSON, extra legacy fields and API names.
4. Add type/check/test automation without changing framework, hosting, database, storage or scientific algorithms.

This advances the approved TypeScript direction without requiring the local Next.js branch or new product capabilities. Choose exact tooling/dependencies in the reviewed M02 change; this document does not approve a speculative stack.

## Acceptance

A fresh isolated install builds and runs the supported baseline without developer-specific paths. Current Vercel/MCP and Worker tests stay green. Existing stored shapes/IDs/permissions and unknown legacy fields survive the typed boundary. No production-data initialization occurs during tests. Review shows no feature, schema or deployment change.

F01–F03 require separately bounded preservation fixes with failure and round-trip tests before related data mutation or release. Do not hide those behavior corrections inside a type-only conversion.

## Rollback and review

Use a small branch from rechecked main, keep changes additive and document the exact SHA and tests. Preserve the old local Aurora branch independently. M01 acceptance and the exact M02 scope must be recorded before implementation.
