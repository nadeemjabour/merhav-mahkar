# Architecture and data model

Pinned source: main `0abf419`. Observed through source review, build, existing tests and synthetic probes.

## Runtime boundaries

```mermaid
flowchart TD
  UI["Classic browser bundle · research screens"] --> VA["Vercel workspace adapter"]
  VA --> AUTH["Supabase identity + workspace membership"]
  VA --> W["Shared Worker API"]
  W --> SB["SupabaseBucket"]
  SB --> DOC["workspace_runtime_objects · state/chats/safety"]
  SB --> FILE["private research-files objects"]
  MCP["31 MCP tools"] --> OA["OAuth adapter · verified identity/client/audience"]
  OA --> DB["restricted PostgreSQL functions"]
  DB --> DOC
  SITE["Retained private Sites dispatch"] --> W
  W --> R2["R2 Bucket in Sites mode"]
  UI --> LOCAL["Local server · loopback"]
  LOCAL --> SQL["SQLite state + chats / local file bytes"]
```

The browser shares functions/state across classic scripts assembled by render-workspace.cjs. Feature files are modular physically but do not yet have typed module boundaries. Script order, global names and inline event handlers are compatibility contracts during M02.

Main has one Node package and lockfile. Vercel routes all app/auth/API requests to api/workspace.mjs, MCP to api/mcp.mjs and resource discovery separately. build-vercel.cjs wraps the retained Worker build and copies media. The Worker performs no independent Supabase login; the adapter is the trust boundary. Serving the Worker outside that boundary would change its access assumptions.

## Persisted data

| Collection/object | Current shape / ownership |
| --- | --- |
| papers | Research metadata; id/code/folder identity; embedded qualitativeSetup revisions/current/history |
| chapters | paperId, optional parentId, content/status/order; parent-cycle checks in record saving |
| tasks | paperId, dates/status/priority, dependency; deletion checks dependent tasks/submissions |
| notes, submissions, requirements, analyses | Study-linked records; analysis type-specific payloads share analyses[] |
| sources, tools, opportunities | Shared or study-linked resources; mixed linkage forms exist in current records |
| files / deletedFiles | IDs, metadata, project/chapter/category, latest/version-group information; bytes stored separately |
| drafts, activity, legacySnapshots | Recovery/edit history/activity and preserved legacy import snapshots |
| qualitativeInterviews | Private interview/source text, participant code, consent timestamp, current/history segments and memos; omitted from generic state responses |
| mcpTaskCreates / mcpResearchWrites | Idempotency receipts saved with research state; restore can rewind receipts |
| state.json | Atomic workspace JSON plus rev; all study collections reside here in hosted runtime |
| chats/research-chat:* | Separate per-project/general conversation objects |
| safety/* | Pre-restore state snapshots; Worker snapshot currently omits conversations |
| uploaded/generated objects | files/{id} or metadata cloudKey; restore stages new object keys |

IDs and membership are different boundaries. The hosted policy is workspace-level; logical selected-study checks in tools prevent accidental cross-study linkage. There is no evidenced per-study RLS membership model on main.

## Storage modes and concurrency

- **Sites/R2:** ETag conditional state writes; browser REST relies on private hosting dispatch. MCP additionally requires authenticated owner identity.
- **Vercel/Supabase:** browser requests carry the verified user's token, runtime-object RLS checks workspace membership and write role, RPC compares version UUIDs. File paths are workspace-scoped in a private bucket.
- **MCP:** token client/issuer/audience/expiry/identity is checked; current database membership is rechecked. Restricted SQL can only read/write allowlisted workspace state with version comparison.
- **Local:** SQLite stores a JSON state row/revision and a research_chats table; files live under POSTDOC_DATA. The listener binds 127.0.0.1, issues a local cookie when cloud auth is unconfigured, and rejects invalid local access/origins.

Generic full-state save, field-level record save and MCP write retries use different conflict contracts. All must be preserved and tested during type migration. Individual-record mutation still rewrites the workspace document; there is no bounded per-study query API behind the compatibility state endpoint.

## Recovery findings

Worker backup streams ZIP entries; restore stages file bytes and saves a safety state before replacing records. It then replaces conversations separately. F01 demonstrates this is not one transaction and that the safety snapshot is insufficient for full conversation recovery. Local SQLite restore uses a transaction for records/chats, but physical files remain a separate staged concern.

Paper backup supports shared-resource dependency expansion but selects sources only by paperIds, unlike the UI's paperId/chapterId support (F02). Generic state validation checks required arrays and a few protected fields, not complete referential integrity (F03).

## Cloud bootstrap gap

The two tracked SQL migrations depend on research_workspaces, workspace_members and an earlier import schema. That prerequisite schema and the bucket policies referenced by the deployment guide are not present in pinned main. Existing test mocks do not execute these migrations. A fresh cloud environment cannot be reproduced from these two files alone; no cloud DDL was attempted.

## Reconciliation with local Aurora

The existing branch at 91c22b0 adds Next.js/strict TS, record-oriented local/Supabase adapters, job infrastructure and a scientific boundary. It diverges from newer main functionality and database shape. Comparison: 19 equal, 29 changed, 129 main-only and 62 local-only files. See source-inventory.json for exact paths and blob IDs.

Do not import its migration or replace main's renderer/Worker to establish M02. First define and validate one existing contract on main; inspect reuse separately. Source and data fingerprints of the original branch were unchanged.
