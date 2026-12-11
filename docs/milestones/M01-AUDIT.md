# M01 — Architecture audit and feature inventory

Historical M00 preliminary baseline, 2026-12-11. M00 is now approved and the full M01 audit/tests were authorized. The completed audit package and current findings supersede this preliminary status: [M01 audit](M01/README.md).
This file records the allowed inspection and a bounded completion checklist; it authorizes no feature implementation.

## Objective

Establish what currently works, what is incomplete, where data and permissions are enforced, and how to evolve safely. Base findings on latest main, preserve local prior work, and distinguish documentation claims from tested behavior.

## Work completed

- Verified remote main SHA and recursive tracked tree.
- Read main README, ARCHITECTURE, VERCEL, MCP_README and both MCP integration guides.
- Inspected selected qualitative, preferences, renderer, Vercel/MCP adapters and package/config files.
- Read the local Aurora README, architecture addendum, scoped AGENTS, scripts and type configuration.
- Identified separate runtime/storage/build paths and documentation drift.
- Ran local scientific preservation check only.
- Prepared preliminary [feature inventory](../FEATURE_INVENTORY.md), [architecture baseline](../ARCHITECTURE_BASELINE.md) and [evidence register](../EVIDENCE_REGISTER.md).

## Remaining bounded audit work

| Work | Required artifact / exit evidence |
| --- | --- |
| Isolated current-main baseline | Exact SHA, dependency/build commands, synthetic storage isolation, test output and failures |
| Complete frontend inventory | Existing screens/actions, relevant files, navigation and behavior coverage |
| REST/MCP inventory | Every endpoint/tool, role/project boundary, validation, side effects and current test coverage |
| Storage model | Runtime objects versus import tables, files/conversations, revisions and relationship ownership; no real-data dump |
| Qualitative gap analysis | Q0–Q5 requirements mapped to actual validators/UI/routes and negative tests |
| Quantitative baseline | Existing methods/input/scoring/report paths and scientific validation gaps |
| Security review | Auth/access/CSRF/OAuth/privacy boundaries and gaps with source evidence |
| Design/localization | Actual effective Aurora components, translations, RTL/LTR and light/dark coverage |
| Reconciliation plan | How to preserve newer main and useful local Aurora work; no automatic merge |
| Prioritized technical debt | Verified impact, scope, milestone and acceptance criteria; no speculative features |

## Test execution boundary

Do not run main commands in the unrelated local branch and label them main results. Inspect scripts before execution; isolate any writes in temporary synthetic storage. Never start the existing application against user data merely to obtain a baseline.

Local `scripts/typecheck.cjs` generates route declarations; local build/dev can produce artifacts and initialization. They were inspected but not run in this read-only baseline. Full-suite and browser runs remain explicit omissions, not passing tests.

## Exit criteria

Pinned current-main build/test evidence; complete enough screen/API/storage map to bound M02; verified gap register; preservation/security risks; proposed small migration slice with compatibility and rollback; owner review. No code generation alone satisfies M01.
