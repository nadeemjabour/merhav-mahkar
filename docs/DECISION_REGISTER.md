# Decision register — v1.2

### Private enrollment and integrated assistant checks

Create a new UUID and named workspace only for an explicitly approved Auth UUID. Require a restricted administrator and a known site. Reject legacy membership and disabled assignments. Replays with identical permissions must return the original workspace without rewriting it. Keep hosted activation separate. Verify actual Chrome clicks against the production handlers and disposable PostgreSQL with synthetic identities and isolated provider navigation.

### Assistant panel refresh ordering

A background status refresh must allow an immediate user gesture to open the selected provider. Keep writes serialized and ignore superseded reads, including late errors. Verify both providers with delayed status responses before release.

[RT0](RT0.md) preserves [the additional callback](#adr-039) and [email sign-in](#adr-040) under the [local consolidation decision](#adr-041). [RT1](RT1.md) adds the [read-only version check](#adr-042). [RT2](RT2.md) schedules [background checks](#adr-043) for the designated test site. [RT3](RT3.md) uses those checks for [idle view updates](#adr-044).

M00–M04 integrated in `9bdcc8a`. M04.1 was integrated through PRs #28 and #29. The [M04.2 follow-up](milestones/M04.2/README.md#follow-up-results) awaits review. See [approval record](../APPROVALS.md) and [ADR-016](#adr-016).
Sources: E00 current request; E01 conversation; E02 recovered governance; E03 original Prompt 3.1. See [evidence](EVIDENCE_REGISTER.md).

The following table preserves the original fifteen decisions. ADR-016 records the subsequent change to delivery order.

| ID | Approved decision | Practical constraint | Source |
| --- | --- | --- | --- |
| ADR-001 | Progressive TypeScript adoption | Interoperate with JS; no bulk rewrite | E00/E02 |
| ADR-002 | Preserve existing production system | No replacement or deployment in M00 | E00/E02 |
| ADR-003 | Modular architecture | Audit boundaries before extracting/replacing modules | E02 |
| ADR-004 | Unified Aurora design system | Reconcile current styles; no independent redesign | E00/E02 |
| ADR-005 | Hebrew, Arabic and English | Preserve research text; verify interface coverage | E00/E02 |
| ADR-006 | Native RTL and LTR | HE/AR RTL, EN LTR; mixed-content correctness | E00/E02 |
| ADR-007 | Preserve Supabase and authentication | No identity/provider/permission migration here | E02 |
| ADR-008 | Scientific integrity and evidence traceability | No fabricated quotations, references or results | E02/E03 |
| ADR-009 | Mandatory researcher approval | AI suggestions cannot self-approve; revalidate dependents | E02/E03 |
| ADR-010 | Automated testing and quality gates | Record commands, revision, results and omissions | E02 |
| ADR-011 | Feature scope freeze | Finish approved scope before expansion | E00/E02 |
| ADR-012 | GitHub as authoritative reference | Local bundle pending adoption; mirrors carry version/SHA | E02 |
| ADR-013 | Milestone-based implementation | M00–M08 sequence; explicit stage gates | E02 |
| ADR-014 | No unauthorized features or dependencies | Proposed stack is conditional, not installation permission | E02 |
| ADR-015 | Preserve research data and permissions | Preserve files, IDs, relationships, versions and access | E00/E02 |

Additional explicit constraints: light/dark support (E00/E01/E02); qualitative stages 0–5 from Prompt 3.1 (E00/E03); read latest main and existing docs before changes (E00/E02); no overwrite/deploy (E00).

## ADR-016

**12 December 2026 · Owner-approved sequence and start of M04.1**
M04 → M04.1 (system-wide progressive TypeScript conversion) → M04.2 (localization) → M05 (Q0–Q5) → M06 → M07 → M08. This refines ADR-001, ADR-005, ADR-006 and ADR-013 under the existing feature freeze.

At the M04 merge, the type check introduced in M02 covers five first-party files. M03 smoke tests sampled languages and layouts, with open error and export gaps. Continuing directly with Q0 would add work to these incomplete boundaries. The selected order exposes those gaps before expansion while retaining JavaScript interoperability and rollback at each step. A single rewrite would couple runtime, permissions and scientific risks.

The owner authorized updating the plan and starting the [system inventory and conversion plan](milestones/M04.1/README.md). Technical wave boundaries and the first pilot in that plan are recommendations for review. Existing code, private data and scientific behavior stay intact. This decision grants no publication, migration or release authority.

## Reconciled historical proposals

- The early twelve-stage architecture plan was followed by the scope freeze and the M00–M08 governance sequence. Use M00–M08.
- Early audit → M01; TS → M02; frontend/design → M03 and approved feature slices; existing management → M04; qualitative stages → M05; quantitative validation → M06; security/AI/reliability → M07; release → M08.
- Mixed-methods **classification and integration-ready evidence boundaries** remain part of Prompt 3.1. A separate expanded mixed-methods engine is not added to active scope.
- Next.js, Python services and database restructuring were explicitly conditional on the audit. The existing local Next.js branch does not settle those decisions.
- A prior reported GitHub 403 is historical. Today's metadata reports push=true; no mutation was attempted to prove effective write capability.

## Change control

Record any proposed scope/architecture change with: ID, problem, current evidence, affected milestone, alternatives, compatibility/data/scientific impact, verification and rollback plan, decision owner and explicit approval reference. Mark it proposed until decided. Move unapproved expansion to [FUTURE_BACKLOG.md](FUTURE_BACKLOG.md); do not turn it into an implementation task.

## Preservation implementation record — local review

The authorized F01 fix uses immutable chat objects and one conditional state
publication to prevent partial restore and acknowledged concurrent chat loss.
Fixed legacy chat keys remain readable; backup pointers are ignored. A partial
multi-object rollback would itself risk erasing a concurrent edit, so publication
of staged objects is the chosen local implementation. No schema/provider change
or new product feature is introduced. Reader-aware rollback and retained object
growth are material review considerations.

F02 uses the source UI's existing association forms. F03 validates newly broken
study references while allowing unchanged legacy defects to survive unrelated
edits. The implementation, alternatives/compatibility/recovery notes and 110-test
evidence are in the [preservation review](PRESERVATION_FIXES.md).
The user subsequently explicitly approved the preservation implementation and
authorized M03. ADR-001–015 and frozen feature scope remain unchanged.

## M03 implementation record — owner review pending

Aurora uses the existing B/AURORA Academic Studio folio and prior local
purple/lilac/mint direction as design evidence. One typed light/dark semantic
palette and component compatibility sheet reconcile current main's overlapping
styles. Current navigation, data models, APIs and scientific routines remain in
place. No Next.js migration, UI library, font service or new feature is selected.

Exact token/component choices, completed local tests/browser checks and remaining
validation limits are in the [M03 delivery](M03-AURORA.md).
The user subsequently approved M03 and authorized M04. See the approval record above.

## ADR-017

**12 December 2026 · Engineering choice for the first two conversions**

Start with the read projections, verify both MCP paths and rehearse recovery before changing Aurora. Preserve each M04 source byte-for-byte in `compat/` for differential testing. Keep the existing runtime paths and Worker module key. Author strict `.cts` modules with type-only imports and CommonJS export assignments. Compile to a temporary directory and check in only the corresponding runtime `.cjs` files so direct Node execution still works before a build. NodeNext resolves the colocated source for type tests. Runtime tests load the actual JavaScript. Check for stale output at build time using the locked development compiler. Revert the relevant conversion as a unit to restore the previous implementation. See the [pilot acceptance criteria](milestones/M04.1/README.md#first-pilot-for-review). This decision covers local engineering only.

## ADR-018

**12 December 2026 · Wave 2 engineering boundary**

Keep Wave 1 independently mergeable. Start with font scaling and require identical HTML and Worker output before converting any browser scripts. Keep classic scripts in their original slots with shared DOM declarations, no module wrappers or newly injected strict directives. Compare catalogs in order including overwrite behavior, component interactions and language changes during edits against preserved M04 sources. Run all checks on synthetic inputs. Review any behavior change separately. No localization corrections, hosting changes or data migration are part of the conversion.

## ADR-019

**12 December 2026 · Browser views and workflow migration**

Use the shared classic-script project with explicit state, selector and event contracts. Preserve the nested paths of the views and the late rebinding of existing handlers. Keep each M04 implementation available for comparison, including the script slots used for concatenation. Require strict compilation and a rendered workspace check at each switch, then run the full suite and recovery checks at wave boundaries. Keep changes to scientific methods, authentication and translation content out of the migration. GitHub integration requires verified write access and a successful check of the proposed revision.

## ADR-020

**12 December 2026 · Storage boundaries for Wave 4**

Type only the record fields each existing storage operation uses. Preserve extension fields and validation for untrusted and legacy inputs. Exercise link resolution, attachment histories, staged conversations and rejected writes on synthetic state before switching their callers. Keep CommonJS and Worker module identities, older readers and immutable keys. Require the original error and state on each comparison, including failures. Restore the matching writer and reader set together if behavior diverges. No change to live data, schema or deployment.

## ADR-021

**12 December 2026 · Existing qualitative workflows**

Preserve the Q0 setup module as the sole implementation shared by the local, browser and Worker loaders. Keep Q1 transcript operations behind the current private route. Compare revisions, immutable source wording, permission checks, review flags and response omissions before converting the two screens. Use only fictitious records. No new analysis stage, approval shortcut or translation change.

## ADR-022

**12 December 2026 · Statistical parity**

Compare identical synthetic inputs to the preserved engine before switching the existing browser analysis scripts. Keep the same order of calculations, missing and tied values, exceptions, CSV handling, mapping, scoring, confirmation and report text. Compare document content separately from ZIP metadata. Detect differences before advancing a consumer. Reserve formula assessment and product additions for their authorized milestones.

## ADR-023

**12 December 2026 · Hosted adapter compatibility**

Freeze the ordered JSON tool descriptions and role-based discovery before converting MCP operations. Preserve the current validation, authenticated principals, role checks, consent, replay and conditional saves. Compile Node entry points to their existing CommonJS and ES module locations. Keep original non-app files in matching paths below compat/platform. Compare public tool responses using synthetic principals, then run the existing isolated adapter tests. Live identities and storage remain out of scope.

## ADR-024

**12 December 2026 · Local and hosted entry points**

Keep local SQLite, HTTP, desktop window and speech behavior separate from the hosted Worker. Preserve the Worker as a concatenated ES module fragment and keep the current loader order. Retain the M04 originals, including the builder from before the first compiler gate. Compare renderer output before switching the entry points and run isolated startup, storage, HTTP, backup and hosted-route tests after building. Windows-only behavior remains subject to platform verification.

## ADR-025

**12 December 2026 · Verification tools and dormant scripts**

Keep every test and runtime path, including tests added during the migration. Preserve the M04 test runner and original test sources outside discovery. Use the pre-Wave 9 snapshot for additions after M04. Verify the test manifest and assertions before and after conversion. Keep the compiled compiler checked in for bootstrapping from a clean clone. Inspect historical import and QA utilities without launching them. Keep dormant browser scripts isolated from the active page and preserve their existing declaration order. No retirement, new feature or change to data locations is part of this work.

## ADR-026

**14 December 2026 · Evidence for qualitative coverage**

For the [first local Q0 change](Q0-REVIEW.md), require the researcher to describe and explicitly confirm available material for each full or partial qualitative claim. A study may still have incomplete drafts, insufficient evidence, quantitative work and unresolved questions. Keep the researcher's text verbatim. Do not infer availability from keywords, language, transcript counts or the presence of files.

Confirmations apply to one approval and are recorded by item ID on that version. An edit requires fresh confirmation. Keep earlier versions readable and intact. Flag unsupported current approvals for review before treating the setup as ready in the interview workspace. Retain access to existing interviews. Bind draft saves to their study, source wording and revision. Use the same rules in the browser, local service and Worker. No database migration or publication is part of this change.

## ADR-027

**14 December 2026 · Method and interpretation in Q0**

Continue the [method review](Q0-METHODOLOGY.md) on the evidence branch's verified result. Keep a single set of rules for the browser, local service and Worker. For qualitative or mixed items, record why the method fits, how it will be used and the researcher's choices of approach and depth. Allow a separately explained exception to either choice. Present guidance for each method without choosing an approach, assigning codes or claiming a procedure took place.

Show gaps that may affect interpretation. Accept missing context with a description of its implications in the existing open issues field. This does not grant consent or permission to use material. Preserve older approvals and indicate when a fresh review is needed. Keep incomplete drafts editable and quantitative-only and unresolved-only setups independent of qualitative method requirements. Keep GitHub integration and deployment deferred.

## ADR-028

**14 December 2026 · Researcher decisions and affected work in Q0**

Build on the [method review](Q0-METHODOLOGY.md) and implement the [three Q0 review tasks](Q0-APPROVAL.md) locally. Use a workspace-specific reference derived from the authenticated account on the server. Where there is no account, ask the researcher to enter a name or initials for the approval and identify it as self-reported. Never infer a person's identity from a device or assign a new identity to an old record.

Bind the chosen method to every applicable question and objective in the approved version. Keep quantitative work separate and unresolved items open. Compare changes with the most recent approval in the same study. Require explicit review of the impact before reapproval and keep the prior record. Preserve transcripts. Later coding, categories, themes and conclusions can require review, but their workflows have yet to be implemented. Do not report that review or analysis was performed automatically.

## ADR-029

**14 December 2026 · Q1 source fidelity and researcher review**

Continue in the existing private interview workflow on top of `6119fc0`. Accept authorized transcripts and support manual transcription with local playback. Only store the submitted text, consent and source metadata. Keep recordings on the researcher's device. Never infer speakers, timestamps, translations or findings.

Keep the original text, segment IDs and previous approvals intact. Store speaker roles, language notes, time references, corrections and optional translations alongside their segments. Require review of uncertainty and corrections, a whole-interview summary and memo, and explicit researcher confirmation for new approvals. Tie readiness for coding to the current approved setup and approved transcript version. Preserve access to earlier transcripts even when review is pending. See [Q1 verification criteria](Q1-INTERVIEWS.md).

## ADR-030

**14 December 2026 · Study-level Q2 coding and evidence review**

Use the approved Q0 setup and current Q1 transcripts as the authority for [Q2](Q2-CODING.md). Store private, versioned coding by study. A quotation is an exact range of the approved participant text. Keep the imported line and translations separately accessible. Retain multiple codes and alternative interpretations without inferring findings. Require explicit inclusion and exclusion rules for codebook thematic analysis. Support evolving definitions for other methods.

Freeze submissions for a separate researcher decision. Derive attribution from the same trusted source as Q0 and Q1. Keep earlier versions readable when evidence changes. Withhold readiness on stale or incomplete dependencies. A replacement draft may retain unchanged evidence with the same setup and source IDs. Never silently retarget a quotation. Keep Q3 and GitHub publication outside this work.

## ADR-031

**14 December 2026 · Evidence and participant review in Q3**

Use a private, versioned study register tied to a single approved Q2 version. A category can share codes with other categories. Link evidence by approved assignment ID with an explicit supporting or contradictory role. Preserve the researcher's definition, boundaries, reasoning and method adaptation. Explain ungrouped and ambiguous codes.

Derive participant rows from the approved interviews by participant code. Derive distinct occurrences by source version, segment and exact quotation offsets. Multiple codes on the same passage count once within that category. A row with contradictory evidence still has evidence. A row without links stays unreviewed until explicitly classified and explained. Do not infer disagreement, importance or causation.

Keep the Q2 history as the evidence source for prior versions. Start a separate blank draft on changed coding. Never transfer old evidence decisions to new assignments automatically. Require explicit human review of the frozen register before it can be marked ready for the next stage.

## ADR-032

**14 December 2026 · Researcher-led Q4 themes and alternative findings**

Use a private, versioned register tied to the exact approved Q3 version. Retain the Q3 category and Q2 assignment as a pair so that the same passage can serve different analytic roles in different categories. Resolve quotations and participant identities from approved evidence. Allow themes or method-equivalent findings and optional, justified parent links without cycles.

Record the researcher's interpretation and boundaries, coherence, distinctiveness, alternative readings, minority and contradictory cases, limitations and review of every interview. Require reasons for setting evidence aside or changing its role. Require an explicit decision on salient counterexamples in linked categories. Keep the original evidence and its earlier role visible. Never infer agreement, causality or saturation.

Freeze a submitted version for human review. Reopen decisions as new versions. Changed category versions begin with a blank draft. Older versions retain their evidence and lose readiness for downstream use. Keep private data out of generic reads and preserve it on generic saves. No automated decisions or Q5 reporting in this change.

## ADR-033

**15 December 2026 · Q5 interpretation and report privacy**

Keep one private, versioned report register per study. Resolve the evidence chain from the exact approved Q4 version. Store the researcher's answer, interpretation, limits and implications per original qualitative item. Give mixed items a qualitative assessment only. Bind citations to the study library and preserve their bibliographic snapshots. Verification is a human declaration. Recheck changed sources before approval or publication.

Generate DOCX on demand with the existing bundled Word library. Stream it to the authenticated requester without adding a confidential copy to general study files. Mark drafts and historical reports as provisional. A separate publication edition uses researcher-written anonymized sections, ordinal aliases and an explicit privacy review on the frozen version. Never copy raw extracts, private metadata, memos, AI proposals or review identities into that edition. Keep the software review separate from approval of any research.

## ADR-034

**15 December 2026 · Private research access**

Use a dedicated workspace per verified Supabase user with an administrator-reviewed, one-to-one assignment. Keep the current document format, file keys, study IDs, backups and approval references. Treat the hosted deployment ID as the scope for looking up assignments. Never infer ownership of older research from an email, a project ID, the first login or a shared membership. Preserve data without automatically splitting it. Restrict the runtime documents and research files at the database as well as in the request handlers. Use a separate allowlist for MCP. Keep single-store SQLite restricted to one configured account when connected to Supabase. No live changes are part of local verification.

## ADR-035

**15 December 2026 · Tasks design revision**

Open the workspace task list on arrival so researchers can see task titles, studies, due dates and status immediately. Keep the board, priority-ordered deck, focus view and timeline. Use the same task details and controls in the study tab, retaining its narrower scope. Use the Aurora palette, translated labels and logical reading order. Keep record formats, sorting, prerequisite checks, task actions and the earlier local account boundaries intact. See [acceptance and evidence](TASKS-DESIGN.md).

## ADR-036

**15 December 2026 · Combine the study picker and due-date calendar**

Following review of concepts B and C, make the combined view the local Tasks entry. Keep List, Board, Cards, Focus, Timeline, study tabs and filtered dashboard links. Use each task's stored due date and the existing Sunday week start. A selected study limits the date indicators, cards and counts together. Make all dates and records without a usable due date reachable. Keep the selected day while switching studies. Preselect the study and an explicitly selected day in the existing editor. This is a presentation of existing records within the signed-in workspace. No schema, account, deployment or access changes.

## ADR-037

**15 December 2026 · Integrate the approved calendar with the main navigation**

The owner approved the animated task calendar with the existing workspace sidebar and requested a single package for GitHub review. Keep navigation visible on wide task pages. A manual pin choice takes precedence for the rest of the page session. Preserve the compact rail on smaller screens and the mobile menu. Show the selected study in the sidebar and keep its shortcut to the full study. Keep account controls and storage status independent. See [acceptance criteria](TASKS-DESIGN.md#navigation-in-the-integrated-workspace).

## ADR-038

**17 December 2026 · Recover an email password on the isolated test site**

Offer self-service recovery through the configured Supabase Auth project. Match the HTTPS app origin, bind the email link to a browser with PKCE, strip callback parameters before showing the new password form, and exchange the code only on explicit submission. Discard the temporary session and require normal sign-in after a change. Email ownership never creates a workspace assignment or MCP grant. Do not change database policies, existing accounts, Google-only sign-in or live site configuration.

Acceptance requires a generic email response, safe rejection of mismatched, missing and reused credentials, localized forms in both directions and themes, and an isolated end-to-end check with fictional credentials. Compare staging data before and after release. The mailbox owner chooses any real new password privately.

## ADR-039

**18 December 2026 · Preserve the previous ChatGPT registration during a test connector change**

The replacement ChatGPT connection uses a different callback on the same provider. Keep the original URI. Support one optional, exact second URI on the same public ChatGPT client during the transition. Require an exact provider and callback match on the consent form and its result. The resource, issuer, per-user checks, token permissions, and Claude registration stay unchanged.

Accept only after isolated tests cover both callbacks, denial, previous approval, one-character mismatches, and switching targets during consent. Check the separate test host and compare research and access records before and after. The hosted change is limited to the test project. A real authenticated read requires the researcher's private connection.

## ADR-040

**19 December 2026 · Retain passwordless sign-in on the designated test host**

Preserve the existing email link implementation alongside password recovery. The request origin and configured application must match the test site, the authentication provider must match its issuer, and any supplied project ID must match the test project. Disable this option in Google-only and local authorization modes. Keep existing-user-only requests, a 15-minute HttpOnly browser binding, PKCE, a clean redirect, private workspace verification and explicit MCP consent. Preserve the three languages and both reading directions.

## ADR-041

**19 December 2026 · RT0 local consolidation only**

Start from verified GitHub main at `c9a1c645414ddb17e24e270faec376fa4603d6a0`. Preserve the test deployment's two OAuth modules and three sign-in modules together with their TypeScript sources and tests. Keep deployment-specific packaging separate from the normal build. Do not change deployment controls, storage, research data or provider configuration.

Acceptance requires accounting for all 48 test deployment inputs, checking the Worker and public assets against the local build, reviewing any compiler differences, passing the repository checks and intercepted browser tests, and rehearsing offline restoration. Record the plan and evidence. This decision authorizes local preservation only. Automatic refresh, remote publication, migrations, merges and deployments require separate approval.

## ADR-042

**19 December 2026 · RT1 read-only change detection for the designated test environment**

Build locally on the verified RT0 tree. Use the existing test-host and provider guard. Require a verified browser session, current private membership and the scope of the page that issued the request. Query only the version of the authenticated workspace's state object with the user's RLS-bound client. Never accept a workspace selector or send research data with this check.

Expose a stable comparison value bound to the page scope, current role and storage version. Pair each successful scoped test snapshot with the value from the same read to avoid missing a concurrent save. The snapshot revision is embedded in JSON and some writes leave it unchanged. Omit it from this inexpensive check. Keep existing conditional writes unchanged.

Acceptance requires stable and changing versions, separation of simultaneous users, detection of an intervening write, membership revalidation, fail-closed errors and proof that checks avoid the full state and Worker. Exercise the MCP handler with both client identities and isolated synthetic storage. Do not rotate the session on a probe. Verify only metadata and query planning on the designated test project. No polling, UI changes, provider changes, migrations, publication, merges or deployments.

## ADR-043

**19 December 2026 · RT2 background checks for the designated test site**

PR #38 was merged with owner approval. The owner authorized RT2 only, without release. Use the test host and RT1's authorized snapshot header to opt in. One visible online tab may run one read sequence at a time, initially after 30 seconds, also on focus, return to visibility and reconnection. Suspend during writes, hide and disconnection. Cancel obsolete work, limit request duration and back off after failures. Never renew a session in the background.

Fetch the authorized snapshot only when the version differs. Match it to the probe on both server and client. Keep at most one pending snapshot in page memory, separate from displayed state. Guard against late replies, role and account changes, local writes and older revisions. No rendering, draft management, persistence, tab coordination, subscriptions, deployment, schema change or additional provider. RT3 requires its own approval.

Acceptance requires deterministic tests for timing, race conditions, traffic bounds, revocation and failures, plus two isolated synthetic browser sessions with intercepted requests. Measure count, response body bytes and elapsed time. Preserve existing sign-in, MCP and language checks. No hosted data access.

## ADR-044

**19 December 2026 · RT3 updates to idle views in the designated test configuration**

The owner authorized publishing RT2 to a branch without deployment, followed by RT3 only. The RT2 branch is `codex/rt2-background-checks` at `cab922f8cbf6882dbfb6f084f55b68939a6abd2f`. At publication main was `58f335c`. No RT3 publication, migration, merge or deployment was authorized. GitHub later recorded an independent user merge of RT2 in [PR #39](https://github.com/nadeemjabour/merhav-mahkar/pull/39). Main at [21917f2](https://github.com/nadeemjabour/merhav-mahkar/commit/21917f22eb4407b2fa8f74275e24e1ef0bba42ce) has the same tree as the tested branch.

Use RT2's existing authorization and polling interval. Offer a snapshot to the current read-only view synchronously after a matching conditional read or a fresh matching probe. Defer when editing, saving, offline, hidden or switching accounts. Do not adopt from a timer or an editor close event alone. Reuse the existing views and replace only changed regions. Leave routing, navigation, language, theme, selection, focus and scroll in place. Defer when a selected project or focused control cannot be preserved. No automatic save, merge of draft fields, tab coordination or provider changes.

Acceptance requires synthetic two-account checks, changed and unchanged revisions, delayed and discarded changes, a real editor, an in-flight save, a changed project summary, tasks and dashboard results. Check HE/AR/EN, RTL/LTR, dark and light modes, desktop and narrow layouts, request counts and retained browser state. Recovery uses the verified RT2 commit in a clean folder. RT4 requires separate authorization.

## ADR-045

**19 December 2026 · Apply the task calendar design throughout Research Workspace**

The owner approved the design of the existing task calendar for the rest of the system, including Sources and reading. Start from the verified local RT3 tree, keep the exact Nadeem test gate and preserve the navigation rail, motion controls, writing surfaces, selected study, statuses and record actions. Use the calendar's soft blue and lavender shelf, indigo actions and dark reading ribbon. Keep the current routes, content, authentication, storage, MCP and scientific behavior. No new service, font download or product feature.

Acceptance requires local Chromium checks with synthetic records in HE, AR and EN, light and dark themes, desktop and narrow layouts, long mixed-direction titles, keyboard navigation and reduced motion. Exercise filtering, reading, study and date selection, edits without saving and RT3 refresh. Check the style boundary for a mismatched origin, account configuration and project. No publication, deployment, merge, migration or RT4.

## ADR-046 · Preserve the primary compatibility release on a separate branch

The primary project still uses its original, single approved workspace. It lacks the private workspace resolution RPCs used by the test environment. Keep the deployed, explicit primary access path. Require a prebound verified account, one current RLS membership and a matching site. The MCP path and OAuth consent also require the existing restricted membership function. Never claim a site on login or retry a failed assignment through another lookup. Use the existing separate RPC path on the test site.

The public repository must omit owner and workspace identifiers, their binding digests, private Vercel configuration, application data and recovery archives. For public source, supply the four server constants from private configuration. Reject incomplete primary settings before a Vercel build can replace the existing release. Verify the public copy against the private package in isolation. Keep the site, database and GitHub main unchanged during publication.

## ADR-047 · Direct navigation and study selection

The requested local refinement exposes publication, activity and backup as direct destinations. Keep the utility icons below the navigation, with the existing pin and mobile drawer. Use the same searchable study chooser in Tasks, the library and the sidebar. Keep the options, scope and change handlers owned by each view. Search runs in memory and the open dialog defers RT3 updates. Use Aurora surfaces and a distinct selection mark on tabs across the site.

Acceptance requires synthetic data, three languages, both themes, desktop and phone widths, long mixed-direction names, keyboard selection and cancellation, stable dates, and checks for tab contrast and overflow. Keep animations and reduced motion. No publishing, deployment, migration or data changes.

## ADR-048 · Stronger Aurora selection and navigation

The owner requested more visual emphasis after the local ADR-047 review. Distinguish the navigation from the document with an indigo rail, use a larger contrasting marker and a raised active tab, and pair study and reading sections with icons where space allows. Preserve the existing page structure, typography preferences, form behavior, motion preferences and the quiet reading surface.

Review against the previous local revision `d925479` using identical synthetic content. Check inactive, active, hover and keyboard states, both themes, Hebrew, Arabic, English and narrow layouts. Require at least 4.5 to 1 for tab text and 3 to 1 for the selected surface against its group. Keep the work local.

## ADR-049 · Study context and surface contrast

The owner requested a complete follow-up on navigation, study selection, tasks, library and workspace contrast. Start from main a80838e. Retain eight direct destinations and six bottom shortcuts, existing artwork, motion and pause behavior. Name the current study in the agenda switcher. Keep the full title in the searchable dialog and use a distinct selection mark. Share higher-contrast view controls and tinted card boundaries across the signed-in workspace. Preserve the existing form, research, permission and synchronization contracts.

Check the local build with synthetic fixtures only. Require keyboard selection and cancellation, date retention, no horizontal clipping in either direction, 4.5 to 1 text contrast and 3 to 1 selected surface contrast for view controls. Check light and dark, HE/AR/EN, desktop and mobile. Compare the resulting screens to the same main fixtures before publication. No release, migration or live-data changes.

## ADR-050 · One study across workspace views

Keep a validated study ID per account and browser tab, with explicit all-studies mode. A specific route takes precedence over remembered navigation. A study switch stays on the current screen and must never transfer drafts. Filter presentation without slicing the persisted workspace or changing authorization. A full export remains an explicit choice. Browser selection cannot authorize remote tools or silently change the project of a separate assistant session.

Accept against synthetic projects with distinct and empty content. Exercise navigation, nested views, new-item defaults, reload, cancellation, account isolation and full export choice. Preserve existing language, keyboard and responsive coverage. No migration, publishing, deployment or real records.

## ADR-051 · Research Atlas sign-in on Nadeem Test

Use the approved split desktop and stacked mobile prototype only for regular signed-out visits on the verified Nadeem test origin, project and issuer. Base this release on main 315eb30 and its matching test package, independent of the active-study review. Retain the existing auth handlers and consent redirects. Replace the opening film on this view with the owner's inline teaser. Keep the legacy view and assets elsewhere. Preserve the Google option, recovery, registration, language and theme controls.

Require an interactive email form before loading either video rendition. Respect reduced motion and data saving. Test blocked media, layouts, keyboard and localized credentials against intercepted requests before a test-only release. Compare the anonymous hosted form before and after. No production release, private records, real mail, merge or database changes.

## ADR-052 · Faster opening on Nadeem Test

21 December 2026. The owner approved starting the recommended startup work after the review of main `d4c1efc`. Implement P1–P3 locally for the existing Nadeem Test profile. The 2.55 MB signed-in document, two serial authorization sequences and an extra full read for interview progress are the baseline. No hosted access, deployment, migration, GitHub publication, change of identity provider or change of research methods.

- P1. Overlap the Supabase identity check with its authenticated read-only private assignment lookup on the test homepage and the scoped first read. Both must succeed for the same credential before storage. Discard a failed token's result before refresh. Bound upstream waits and retain the signed-out form and callback behavior. Begin the scoped read before downloading the full application.
- P2. Cache only versioned, same-origin application code, styles and illustrations. Load the statistical workbench and qualitative interview and reporting code on demand. Preserve the original renderer for other profiles. Keep account information and snapshots private and uncached, with research content out of the HTML.
- P3. Use the initial filtered snapshot to supply per-study counts of documented interviews. Keep aggregates out of saved data. Do not share an authorization result or a snapshot across requests. Retain the existing API and RT3 checks for subsequent reads.

Acceptance requires a comparison on the same synthetic fixtures at desktop and mobile widths. Target a usable signed-out form in one second and a returning dashboard within 2.5 seconds at 300 ms per simulated upstream call. Require one full state read on opening, independent role and scope checks, denied and switched accounts, recovery from asset errors, intact routes, exports, localization, drafts and RT3 tests. Restore the prior code and matching build together for rollback. No storage change is needed.

The P3 regression test also reproduced a stale count after a remote change. RT3 copied the previous counter into each new dashboard to avoid a separate foreground fetch. Use the same opt-in aggregate on Nadeem Test when a changed version has already justified a conditional full read. Stage it with that exact snapshot until RT3 accepts it. Preserve the version probe, revision floor, scope checks, edit guards and the legacy plain response. An unavailable count stays unknown.

### P4–P6 · Nadeem Test performance validation

Use the test startup profile and synthetic studies. P4 must reuse Jerusalem date formatting and match all three languages across date boundaries. P5 must limit initial card rendering while keeping every task reachable. P6 must open supported links directly and keep the dashboard usable for unknown links.

### Nadeem Test · guest demonstration and stage model

Keep the code-free entry separate from authentication. Only the Nadeem Test profile can serve the exact demo query on its opening page. Give the browser an opaque sandbox, transient state and a sample study. Deny network connections and form submissions in that document. Never create a guest identity, issue a session or change workspace authorization.

The quantitative model shows one plate for each stage up to the current selection. Only the active plate carries the core. Moving back removes later plates. The caption stays below the model, and the three planning steps do not change the main stage. Preserve the same information with reduced motion.

## Production assistant connections · decision before implementation

Deploy compiled routes only. Keep source and emitted checks, the independent primary owner binding, and an explicit opt-in to audited private assignments. No fallback to a shared site. Keep preference, selected project and verification separate from research. Only the OAuth client can initiate its grant. A redirect, a stored preference and consent alone do not prove a working connection. Require current membership, consent, session and a verified MCP interaction. Test in disposable storage. Hold promotion for review of primary schema, assignment, client flows and rollback. No test environment changes.

## ADR-053 · Three statistical corrections

30 December 2026. Waseem approved correcting the three statistical defects from the 29 December audit, with tests and a pull request for review.

- Reverse scoring requires a scale minimum and maximum entered by the researcher for each reversed item. Observed values only appear as a hint, because an extreme answer nobody chose is absent from the file. Preserve saved results and mark those computed with the fixed 1–5 formula.
- Build the chi-square table from complete pairs only. Respect 99 when it is marked missing.
- Treat a CSV row whose length differs from the header as possibly shifted data. List the row numbers and load only after approval. Keep the source file unchanged.

31 December 2026. Waseem asked to continue fixing. One-way ANOVA and the description by groups now treat a group value of 99 as missing when the researcher marked it so, as the other tests do. An unmarked 99 stays a real group. The checkbox that marks it never saved the choice, so its handler is corrected in the same change.

The other audit findings need separate approval. No merge, deployment or migration. Reverting the change restores the former calculation. Saved range fields are additional and older code ignores them.

## ADR-054 · Saved analyses and outdated results

31 December 2026. Waseem approved fixing the two remaining urgent defects from the 31 December check, before the statistical corrections are merged.

- Choosing a stored CSV that has a saved analysis restores it. Never save over an analysis of the same file that is not the open one. Explain it and leave the choice to the researcher.
- Keep calculated results after a setting changes, mark them as outdated, and require recalculation before export. Do not recalculate or delete them automatically.
- Compare a fingerprint of the settings used, so a change that cannot affect a result does not mark it.

No merge, deployment or migration. The fingerprint fields are additional and older code ignores them.

## ADR-055 · Incomplete backups and crafted archives

31 December 2026. Waseem approved fixing the two backup defects from the 29 December audit.

- Prefer a backup with declared gaps over none. Name the missing files in the archive. Report only a confirmed absence as missing; a storage outage must not produce a backup that looks nearly empty.
- Restore still rejects an archive with an undeclared missing file, because that indicates damage.
- Reject IDs that could leave an attribute or a handler, and encode them in the views too, since records may already be stored. Titles and other text may contain any character.

No merge, deployment or migration. The new manifest field is additional. Older code cannot restore an archive with missing files, as before.

## ADR-056 · One analysis per file and study, and suitable test variables

31 December 2026. Waseem approved fixing the phone layout and the four remaining statistics defects from the 31 December check.

- Save an analysis per file and study. Keep the ID of existing records, so no migration is needed.
- Tell columns and measures apart by position. Repeated names stay allowed because saved analyses already contain them.
- Decide suitability from the measurement type the researcher confirmed, never from the values. Keep earlier unsuitable tests visible with a warning instead of deleting them.

No merge, deployment or migration. The position fields are additional and older code ignores them. Older code saves over the per-file ID only, so a rollback leaves the per-study records unchanged but blocks saving over them with a notice.

## ADR-057 · One approved editor on the primary site

1 January 2027. Waseem chose full editing access to the live site for one additional account.

- Keep the owner's binding unchanged and add a second, optional binding for one editor. Without the setting, access stays as it was.
- Both people share one workspace and its versioned state. The private assignment model allows one person per workspace, so it does not fit this request.
- Require the binding and the database membership together. Neither one alone grants access, and the database cannot raise this account to owner.
- Limit the change to the website. The assistant connections remain with the owner.

No merge, deployment, hosted setting or database change is included.

## ADR-058 · Automatic releases from main

1 January 2027. Waseem asked for merges to reach the live site without manual steps.

- Deploy `main` to Production on every merge and no other branch. This replaces the 12 December decision to keep automatic deployment off.
- Separate releasing code from activating the assistant connections of PR 50. Their SQL is not installed, so keep them off without `RW_PRIMARY_ASSISTANTS=v1` instead of failing the build. Off means the behavior of the live release before PR 50, which adds no access.
- Keep the other build checks as the gate. A failed check leaves the live version in place.
- Database changes and hosted settings still need their own approval.

Merging this change is the first automatic release and needs Waseem's approval.

## ADR-059 · Run the primary functions next to the database

1 January 2027. Approved by Waseem and released the same day, ahead of the planned database move.

- Run the Vercel functions in `syd1`. They ran in `iad1` while the database is in Sydney, and one request calls the database several times in sequence.
- Treat this as an interim step. If the database moves to Frankfurt, change the region to `fra1` in the same release.
- Database, settings, access and data stay as they are. Reverting the setting restores the former region.

## ADR-060 · Accept a Frankfurt database address before the move

2 January 2027. Waseem chose to prepare the move of the primary database to Frankfurt.

- The release check accepts a pooled database address in `eu-central-1` as well as `ap-southeast-2`. Every other region is still refused, and the address must still belong to the configured Supabase project.
- This changes no address, setting or data. The site keeps using Sydney until the Vercel settings change.
- Remove `ap-southeast-2` once the Sydney project is no longer the rollback target.

Creating the new project, copying the data and switching the site each need Waseem's separate approval.
