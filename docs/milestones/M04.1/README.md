# M04.1 · System map and TypeScript conversion plan

12 December 2026 · [Master Plan v1.1](../../MASTER_PLAN.md) · [ADR-016](../../DECISION_REGISTER.md#adr-016) · [Approvals](../../../APPROVALS.md)

**Planning baseline** · [9bdcc8a7d56b983ee8fda9afe1eafb7543fda32b](https://github.com/nadeemjabour/merhav-mahkar/tree/9bdcc8a7d56b983ee8fda9afe1eafb7543fda32b), the M04 merge on GitHub main. Mapping and planning are complete for this revision. The following plan describes the baseline. See [Wave 1](WAVE-1.md), [Wave 2](WAVE-2.md), [Wave 3](WAVE-3.md), [Wave 4](WAVE-4.md), [Wave 5](WAVE-5.md), [Wave 6](WAVE-6.md), [Wave 7](WAVE-7.md), [Wave 8](WAVE-8.md) and [Wave 9](WAVE-9.md) for the current implementation, artifacts and review status.

**Current review** · The [conversion register](conversion.csv) records TypeScript sources for all 134 original first-party scripts and eight additions. The historical plan below documents the sequence and risks. All nine waves passed local Linux verification. GitHub integration, Windows verification and owner acceptance are pending.

## Scope and registers

| Baseline category | Files | Treatment |
| --- | ---: | --- |
| First-party CommonJS | 60 | Preserve require paths, export shape and entry signatures |
| First-party ES modules | 17 | Preserve named/default imports and Node ESM resolution |
| Browser JS | 56 | 53 renderer inputs, one hosted addition, two with unconfirmed use |
| Worker entry | 1 | Embedded source with ESM export and build-provided bindings |
| TypeScript | 3 | Two contracts and one compile-time test |
| Vendor JS | 2 | Keep the committed docx and JSZip bundles byte-for-byte |
| Styles and app template | 33 | Preserve markers, asset substitutions and cascade |
| Media | 7 | Preserve embedded resources and HTTP paths |
| Configuration | 8 | Package, lock, compiler, verification, hosting and environment controls |
| SQL and synthetic fixture | 3 | Preserve two migrations and the legacy JSON sample |
| Documentation and link | 44 | Includes historic audits, review examples and the root link |
| **Total at the M04 merge** | **234** | The inventory excludes subsequent documentation, generated outputs, ignored files and private storage |

- [File register](files.csv) · One row per tracked baseline path. Sort by `wave`, then `area`. Each of the **134 first-party JS files** has one proposed wave, target, risk and verification task. That count includes tests and tooling. The risk split is 2 low, 54 medium, 42 high and 36 critical. Low indicates a pure, already checked projection. Medium covers bounded rendering or test changes. High covers integration, user edits or unconfirmed behavior. Critical indicates persistence, access, privacy or scientific consequences. These are planning judgments.
- [Dependency register](dependencies.csv) · Filter `dependency` for callers and `consumer` for inputs. Of 573 rows, 313 are explicit import, composition, tooling, configuration or selected file-read relationships. **240 candidate** and **20 handler** rows are static browser hints. Multiple kinds can connect the same pair. Inspect the symbols in `detail` before moving a boundary.
- `git_blob` and `bytes` identify the pinned Git object and size. `lines` counts first-party JS lines through the last non-whitespace character. `in_tsc` identifies the current compiler inputs. Blank order values mean no slot in the listed sequence. `platform_imports` lists literal platform/package references. `route_literals` records selected URL path prefixes in source, including tests. A literal alone cannot establish endpoint availability, authorization, use or method.
- `verification` names a starting test or a proposed check. Validate coverage explicitly. A test associated with an area can miss a particular function. Recheck Git objects and add new files before the first pilot and after every wave. Keep the baseline immutable. Record each later change by old path/blob, new source, emitted path, consumers, parity evidence, rollback result, exception and reviewer.

### How the map was established

Enumerate with `git ls-tree -rlz 9bdcc8a`, retaining every path and blob. Parse first-party JS with Acorn 8.18.0 bundled with Node 24.22.3. Resolve literal require/import calls, including Worker-relative names against its virtual module table. Cross-check type imports, generated imports, package scripts, launchers, test discovery, routes and asset reads against their source. No added project dependency.

For classic scripts, match free identifiers and window member names to unique top-level declarations or window assignments. Include the two generated bindings. Search for literal inline handler calls separately. These are possible links. Dynamic strings, implicit DOM state, shared dictionary extensions such as `MerhavMessages`, runtime callbacks, nested scopes and name collisions need manual review. The register inventories all tracked paths, with no claim of exhaustive runtime call coverage.

`browser_order` counts source insertion positions, including the three preference scripts, the two wrapped CommonJS modules and the hosted-only final slot. `worker_order` counts the 16 app modules, five additional module entries, MCP dispatcher and Worker entry, excluding vendor prelude and HTML. Verify the positions against assembled output, placing the marker for `workspace-views.js` **after** its leading studio placeholder. In-memory source markers confirmed both orders and 31 injected CSS files. Removing the markers reproduced the uninstrumented Worker byte-for-byte.

## Runtime and data boundaries

```mermaid
flowchart TD
  Shell["index.html + render-workspace.cjs"] --> UI["Classic browser scripts"]
  UI --> Local["app/server.cjs · loopback / optional authorization"]
  Local --> Disk["SQLite state and chats + files"]
  UI --> Gate["api/workspace.mjs · session and membership"]
  Gate --> Worker["Worker assembled by build.cjs"]
  Sites["Retained private Sites entry"] --> Worker
  Worker --> Objects["SupabaseBucket or Sites bucket"]
  Client["MCP client"] --> OAuth["api/mcp.mjs · token and current role"]
  OAuth --> DB["Restricted PostgreSQL functions"]
  OAuth --> MCP["mcp-tasks.cjs and study modules"]
  Worker --> MCP
  DB --> State["Workspace state with version comparison"]
  Objects --> State
  Objects --> Private["Private files, chats and safety snapshots"]
```

| Surface | Concrete coupling | Preserve during conversion |
| --- | --- | --- |
| Browser | [Renderer](../../../app/render-workspace.cjs) assembles preferences, Q0 wrapper, features, 14 studio scripts inside the views marker, statistics wrapper, instruments and startup. [Build](../../../build.cjs) adds the hosted workbench. | Inline handlers, shared `S`, `menus`, `uiText`, mutation queue, deep links and initialization order. 48 distinct source files have possible references to `workspace-core.js`. Keep this dispatcher until its consumers have parity. |
| Local | [Server](../../../app/server.cjs) uses loopback, local session/origin checks, optional authorization through the workspace adapter, SQLite, local attachments, native window and speech paths. | Keep working directory and data root explicit. Windows-only features require real Windows evidence. Keep manual imports out of tests. |
| Worker | [Worker source](../../../worker.js) consumes injected HTML, MCP, Buffer, crypto/path shims and a custom require table. The bundle replaces document-library calls and a browser function via exact string matches. | No unbound `exports`, transpiler helpers, Node-only imports or altered replacement strings. Run the compiled fetch path. Compare both build outputs. |
| Vercel and Sites | [Vercel build](../../../build-vercel.cjs) copies the Worker to `dist/server/workspace.mjs` and stages public media. [Workspace adapter](../../../api/workspace.mjs) enforces identity and roles before dispatch. Sites relies on its own private hosting boundary. | Preserve route filtering, private responses, cookie behavior, conditional writes and membership checks. Auth-page animations are serialized with `Function.toString()`. Check the resulting browser code in isolation. |
| MCP | [Dispatcher](../../../mcp-tasks.cjs), selected study operations and two transports. Direct enumeration found 31 tools, 15 marked read-only and 16 writes. | Protect owner-only Sites behavior and separate OAuth client/token, current role, project scope, retries and idempotency receipts. Preserve names, schemas and returned fields. |
| Scientific and document paths | Both statistics views use the engine. The hosted workbench adds its own calculations and saved results. Local writing uses chapter exports. The Worker also generates analysis reports. | Preserve parsing, ordering, scoring, rounding, missing values, report relationships and original text. Compare semantic document XML and attachment bytes separately. No formula changes in M04.1. |

Use the [M01 endpoint and MCP table](../M01/API_REFERENCE.md) for historical method detail. Current local and hosted routes differ. Worker-only paths include analysis persistence/reporting and migration endpoints, with migration blocked by the Vercel wrapper. Local-only paths include speech and opening a native window. [F01–F03](../../PRESERVATION_FIXES.md) and [M04](../../M04-RESEARCH-MANAGEMENT.md) supersede the early recovery findings. The earlier independent Aurora/Next.js checkout is outside this tree.

### Contracts to preserve

| Boundary | Invariants and negative cases to capture before switching readers |
| --- | --- |
| Project state | Preserve rev, IDs, unknown JSON extensions, omitted versus null fields, original strings and permissions. Cover papers, chapters and parent links, tasks and prerequisites, notes, requirements, submissions, analyses, drafts, activity and legacy snapshots. Reject stale edits, new orphans and cycles without deleting drafts. |
| Shared resources | Sources, tools and opportunities use singular, plural and chapter links. Keep legitimate shared references through scoped backup and restore. Verify another study's concurrent edit survives. |
| Attachments | Preserve files, deletedFiles, version groups, latest flags, cloud keys, local paths and lengths. Compare byte hashes before/after including chapter-only and recycled versions. Reject foreign IDs or missing bytes. |
| Qualitative | Preserve embedded qualitativeSetup source, revision, current/history, classifications and approval timestamps. Preserve private qualitativeInterviews source, consent, pseudonyms, versions, segments, warnings and memos. Verify absence from generic reads. Never manufacture a missing approval. |
| Chats and writes | Keep research chat content separate from general state, legacy keys readable, conversationObjectKeys server-owned, safety snapshots intact and conditional publication atomic. Keep mcpTaskCreates and mcpResearchWrites replay behavior. Simulate pre-publication failure, stale writes and lost acknowledgement. |
| Storage and transport | Narrow unknown input at each existing request, backup and persistence boundary. Compare fields before serialization and after reload. Keep validators, workspace roles and study filters in effect. A type assertion cannot authorize access. |

## Conversion sequence

Waves group related work for review. Split each into small parallel-source comparisons, switching one consumer boundary at a time. Establish the relevant tests **before** touching a module. Keep existing test sources as independent references until wave 9. Dependencies may cross waves through unchanged JS facades.

| Wave | JS files | Order and prerequisite | Required comparison and recovery point |
| ---|---:|---|---|
| 1 | 2 | Prove the isolated build with the research read model first. Review it before the Aurora palette. | Compare direct and bundled reads, then generated CSS and contrast. Switch back to the corresponding original CJS file on any difference. |
| 2 | 9 | With emission proven, type the CSS utility, catalog shapes, visual components and preference boundary. | Compare keys, interpolation, direction, storage preferences and mixed text. Reinsert the original script in the same slot on failure. |
| 3 | 35 | Define read-only shared state and UI event types. Move feature views by area, then shared forms, mutations, dispatcher and startup. | Exercise project switching, editing, retry, chapter evidence, Gantt, instruments, chat and keyboard navigation. Restore the prior slot set together if mutually dependent globals fail. |
| 4 | 19 | First define storage and attachment contracts. Compare link and version helpers before changes to record actions, document adapters, scoped recovery and chat publication. | Fault-inject generic, record and archive paths on synthetic storage. Restore compatible readers and writers as a pair. Keep all staged data until reconciliation. |
| 5 | 4 | After protected storage checks, move Q0 domain, Q1 domain, then the corresponding existing views. | Run the same Q0 wrapper in browser, Node and Worker. Check consent, stale versions, uncertainty and private responses. Restore both domain and matching view as needed. M05 additions stay deferred. |
| 6 | 7 | Freeze numeric fixtures before engine, guided flow, local views, hosted workbench and report generation. | Compare finite and missing cases, ranks with ties, scoring, reverse items, Welch, ANOVA, correlations, regression, reliability and DOCX cells. Restore prior engine and consumers on drift. M06 owns independent scientific validation. |
| 7 | 19 | Freeze tool schemas and role fixtures. Convert operation helpers before dispatcher, then consent, auth UI, storage and API adapters. | Compare all tool contracts, read-only denial, foreign study handling, token and role changes, replay and conditional writes. Revert the whole affected adapter chain on a mismatch. |
| 8 | 7 | Once consumers pass, convert platform helpers, local server, renderer, Worker entry, then both builders. | Run clean local startup, both compiled routes, HTTP and backup tests plus Windows-specific checks. Rebuild with previous entries and builder. Never change hosting to test this. |
| 9 | 32 | Reconcile 23 runtime test files, isolation helper, four scripts, two manual tools and two browser scripts of uncertain use. | Match the test manifest, assertions, skips, isolation and build ordering. Keep the old runner available until parity. Any retained JS needs a documented reason and review. |
| **Total** | **134** | **Each file appears once in [files.csv](files.csv)** | **No source was converted in this mapping step.** |

Review `app/next-update.js`, `app/next-update.css` and `app/statistics-guided-ui.js` for older consumers. The current assembly does not reference them. Preserve them and do not activate them merely to demonstrate coverage. `app/import-existing.cjs` refers to a historical personal path. `app/start-folder-qa.cjs` starts a server and writes files. Inspect both statically until an isolated synthetic harness is available.

## First pilot for review

**Proposed scope** · Only `listProjects` and `taskRecord`. No state changes, new responses, dependencies, framework, translations or permission changes.

1. Record SHA, working tree and consumers. Reuse [read contracts](../../../contracts/research-read.ts), [type assertions](../../../tests/types/research-read.test.ts) and [immutable projection tests](../../../tests/research-read.test.cjs). Freeze cases for missing projects, unknown legacy fields, empty values, optional dates, note fallback, Unicode direction and missing IDs at the validator boundary.
2. Add a separate strict NodeNext emit configuration for a parallel source such as `src/app/research-read.cts`. Use the pinned compiler, an isolated output directory and type-only imports. Keep the current `noEmit` check and original JS in place. Avoid same-stem resolution collisions. Use a CommonJS export assignment compatible with the Worker wrapper. Confirm emitted code works without a free `exports` binding.
3. Run original and candidate on identical frozen fixtures. Deep-compare values, response keys, nullability, order, errors and non-mutation. Run the compile-time negative cases against both surfaces. Compare the direct Node MCP route and a disposable Worker build that substitutes the candidate **under the original virtual key** `./app/research-read.cjs`. Compare project/task reads, invalid arguments and foreign project rejection. No production path switches during the comparison.
4. After parity review, make the selection explicit for both direct and bundled consumers. Check clean install, build, test and documented entry commands from an empty output directory. A missing or stale candidate must fail the build. Rehearse rollback by selecting the original on both paths and running the same checks. Keep the prior source available.
5. Record diff, baseline/candidate results, generated artifact identities and reviewer decision before counting the pilot as converted. Then repeat for `themes` and `themeCSS` using identical declarations, CSS order and computed contrast.

### Proposed compiler and build boundaries

- Use .cts → .cjs for CommonJS, .mts → .mjs for ESM where compatible. Keep NodeNext imports with runtime extensions. Preserve default interop, command entry points, relative paths and locations derived from `__dirname` or `import.meta.url`. Keep generated artifacts outside source discovery. Test development startup as well as build scripts.
- Use a separate strict DOM target for classic scripts and explicit shared declarations during transition. Keep type helpers out of the global runtime. Test emitted scripts together, matching the existing script tags and event handlers. A module wrapper or an emitted `export {}` can break those bindings.
- Model the Worker as a separate composition target. Declare its injected bindings, keep its final ESM default export and ensure only supported virtual module names are used. Compare wrapper code, vendor substitutions, exact path lookup and the window-launch override before any build change.
- Check all entry points on a clean machine. The current build reads text directly. Renaming files, adding JS type annotations alone, or making one path import a compiled artifact does not complete a conversion. Keep the current test selection running until the replacement discovers every corresponding test, including separate type cases.

## Acceptance, evidence and rollback

For each proposed change, record the source and emitted files, exact commands and environment, old and new behavior on the same synthetic inputs, unexplained differences, limitations, rollback rehearsal and review. Run the full verification after every coherent batch. Preserve all baseline assertions and record additions. Compare Windows and Ubuntu with Node 22 as in [CI](../../../.github/workflows/verify.yml) before accepting platform parity. No CI trigger, publication or deployment is implied here.

- Use separate disposable directories and in-memory buckets. Strip secrets and snapshot paths. Test missing/extra fields and rejected writes as well as success. Compare collection counts, IDs, relationships, approved history, private-field omissions, files and chat contents before and after. Retain previous readers for immutable conversation pointers. Never restore an older database over concurrent edits as a code rollback.
- Require exact output parity for deterministic projections and scientific outputs on the same runtime. Normalize only documented nondeterministic values such as generated times or ZIP metadata. Retain original bytes for attachments. Stop promotion on an unexplained difference and reproduce against the original. Keep pre-existing defects visible for their own review.
- Before any separately authorized real-data cutover, require verified backup and isolated restore rehearsal. F06 remains open for hosted reproducibility. The two SQL files depend on external schema and storage policy prerequisites. Mocks do not verify those policies. No migration is proposed.
- Finish M04.1 when each baseline file and subsequent addition has a reviewed disposition, converted first-party execution paths use strict TS source with repeatable builds, and all remaining JS exceptions have explicit rationale, risk, owner decision and follow-up. Report converted, JS-checked, pending and excepted counts separately. Retire superseded code only through a separate preservation review.

## Localization handoff

Carry forward ADR-005 and ADR-006 in every UI comparison. At baseline the translation lookup returns the source string on a missing key. While editing it can defer rerendering. The prior synthetic check found all nine tested Q0 server error strings unchanged in both English and Arabic. The statistical report writer sets Hebrew labels, `he-IL` and RTL directions even when given other language preferences. See [preferences](../../../app/studio-preferences.js), [setup](../../../app/qualitative-setup.cjs) and [report](../../../app/analysis-report.cjs).

Keep language changes and scientific changes separately reviewable. For M04.2 use those cases as regression fixtures alongside the [language and report matrix](../../MASTER_PLAN.md#m042-acceptance-before-q0-expansion). Confirm original study text survives all UI and report language switches. Seek acceptance before opening M05.

## Evidence for this inventory

12 December 2026 · isolated Linux test directory from a clean Git archive of `9bdcc8a` · Node 24.22.3 · npm 11.19.1 · TypeScript 7.0.2.

| Check | Result |
| --- | --- |
| Git identity and drift | GitHub main and clean working HEAD matched the pinned SHA before planning |
| Locked install | `npm ci --ignore-scripts --no-audit --no-fund --prefer-offline` passed |
| Baseline `npm run verify` | Scoped strict checking, syntax of 134 JS files and four rendered scripts, Worker/Vercel build and 118 tests passed. Zero failures, cancellations or skips |
| Compiler scope | `tsc --listFilesOnly -p tsconfig.json` filtered to project paths matched the three TS files and two JS files in the register |
| Assembly probe | 55 browser positions, 56 with the hosted addition, 23 Worker positions. Original output reproduced after stripping in-memory markers |
| Register and preservation checks | All 234 baseline blob IDs and sizes matched Git. Each first-party script has one wave. All 573 relation rows point to baseline paths. The six revised original files are Markdown. The other 228 baseline files matched their Git blobs byte-for-byte. |
| Repeat verification | A second isolated install from the offline npm cache and `npm run verify` with the documentation changes passed all 118 tests. Both Worker artifacts matched the baseline SHA-256 `2a82e6b01e24bfa2e45e950b77dcade480f20458a8dc549b625da79f84b95a85`. The generated public tree also matched. |
| Limits | Synthetic storage only. No live participant data, independent validation of formulas, new Windows run, actual hosted authentication, storage policy exercise or production release |

Recheck before implementation. No conversion, live service validation or deployment follows from the baseline results.
