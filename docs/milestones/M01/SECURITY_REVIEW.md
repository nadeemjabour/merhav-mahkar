# Security and privacy review — M01

This is a source/baseline audit, not a deployed penetration test.

## Verified controls

| Boundary | Source and evidence |
| --- | --- |
| Browser/Vercel session | Supabase user verification/refresh, HttpOnly cookies, Secure on HTTPS, SameSite=Lax; unapproved membership denied |
| Browser writes | Same-origin POST and editor/owner check; unsupported methods denied; no-store and response security headers |
| Google authentication | PKCE verifier bound to each flow, callback failures handled, provider readiness and membership checked |
| OAuth MCP | Client, issuer, signed identity, audience, scope, expiry and current membership checks; dedicated database identity with TLS validation |
| Idempotency/concurrency | Receipts and state saved in one conditional write; stale same-field edits and duplicate request keys tested |
| Selected study | MCP read/write validators and transcript read lookups check selected study; mocked tests reject foreign task/chapter operations |
| Local mode | Loopback binding, local cookie and origin checks; synthetic unauthorized access test passed |
| Transcript privacy | Generic state response omits source transcript collection; exact interview read is study-selected |
| Storage paths | SupabaseBucket rejects unsafe paths; version/file paths and private headers tested |

## Limits and gaps

**Authorization is workspace-scoped.** Main contains no per-study memberships. A member can receive the workspace state document; project filtering and selected-study checks are logical boundaries, not study-level RLS. Do not import the local Aurora branch's different permission claims into this baseline.

Generic full-state persistence validates arrays and selected protected fields but accepts invalid relationships (F03). The hosted Worker restore can partially commit (F01), and scoped backups may omit supported links (F02). These are integrity/recovery issues even when the caller has a legitimate editor role.

The required base workspace schema and complete file storage policies are outside the tracked migrations. Current hosted Auth/Storage/RLS/allowlist/client configuration remains unverified. The 70 passing tests cannot prove the real database functions and policies are installed.

## External processing

The research chat is record-based deterministic logic. Optional instrument matching calls the OpenAI Responses endpoint with supplied research text and catalog candidates, store=false, schema-constrained output and cautions. No such call was made in M01. Authorization/consent for real sensitive processing remains a required boundary; API configuration alone is not consent.

Browser speech and Windows local speech have different paths. No microphone, recording, external transcription or real voice service was used by this audit.

## Dependency and repository evidence

npm audit reported zero advisories for the installed locked graph. It does not scan vendor/docx.js, vendor/jszip.js, unlisted components or cloud configuration. Main had no tracked workflow files and its check-runs endpoint returned zero; this is missing visible automation evidence, not a claim that every external CI system is absent.

The source repository is public; no runtime data, secrets or participant content was added to this audit. No permissions or configuration changed.

## Release gates retained

Hosted sign-in, viewer/editor/owner behavior, revocation/refresh, RLS/storage isolation, verified recovery and failure injection need a separately controlled environment before release. No real production write is needed to review M01.
