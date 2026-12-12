# API and MCP inventory — pinned main

Commit 0abf419fd2635a4e5cc03dee6b4e5a2b786b2c44. Source-level contracts; no hosted requests made.

## Access envelope

Vercel accepts GET/HEAD/POST, verifies Supabase user and current workspace membership, enforces same-origin POST and owner/editor writes. A viewer can read workspace-visible records. Main does not implement study-level member RLS. Retained Sites relies on private dispatch before the Worker; local mode uses loopback/session guards. Do not equate these trust boundaries.

## Shared Worker / browser REST

| Method/path | Purpose | Side effects and limits |
| --- | --- | --- |
| GET / | HTML shell; Vercel adapter performs login/membership before Worker dispatch | No research mutation |
| GET /api/health | Storage/runtime status; adapter substitutes Supabase status | No research mutation |
| GET /api/state | Workspace snapshot; transcript collection removed from response | No research mutation; workspace-wide scope |
| POST /api/state | Whole-state save with rev/ETag and selected protected fields | Writes state; F03 relationship validation gap |
| POST /api/save-record | Field-level merge for papers/chapters/tasks/notes/tools/sources/opportunities/submissions/requirements/analyses | Writes state/activity; shared record saver |
| POST /api/workspace | Nine named action branches (listed below) | Writes state/activity |
| POST /api/draft | Upsert keyed writing draft | Writes state |
| GET/POST /api/qualitative-interviews | Selected-study list/detail/version or import/save-version | POST writes private interview state; consent/revision/segment checks |
| POST /api/upload | New file/folder entry or new version; 50 MB decoded limit | Writes bytes + file metadata; path/project/chapter checks |
| POST /api/reassign-file | Change authoritative file-family project/chapter/category | Writes metadata; relation checks |
| GET /api/file/{id} | Download authoritative file bytes | No research mutation; private/no-store download |
| GET/POST /api/chat | Read or ask over saved records | POST writes a separate conversation object; deterministic answerer |
| POST /api/instrument-match | Optional external questionnaire matching | External API request when configured; no call made during audit |
| POST /api/analysis-workbench | Save user-calculated workbench setup/results; max 8 MB saved payload | Writes analyses[]; source can intentionally belong to another study |
| POST /api/analysis-report | Generate statistical DOCX from submitted results | Writes generated file + state; does not independently recalculate statistics |
| POST /api/export-writing | Export chapter/full manuscript as Markdown/DOCX | Writes generated file + state |
| POST /api/session | Export changed chapters plus full manuscript | Writes files, exportedAt and state |
| GET /api/backup[?paperId] | Stream full/scoped ZIP of records, files and conversations | Read operation; F02 scoped linkage omission |
| POST /api/restore | Stage ZIP files, safety snapshot, state replacement/merge, conversation replacement | Writes multiple storage objects; F01 interruption gap |
| POST /api/import-legacy | Import supplied recognized legacy shape | Writes snapshot/records; original fixture unavailable |
| GET /api/migration/status | Retained Sites migration counts/missing file check | Blocked by Vercel adapter |
| POST /api/migration/file?id=… | Retained Sites source-object transfer | Blocked by Vercel adapter |
| POST /api/migration/state | Retained Sites initial state/chat transfer | Blocked by Vercel adapter |
| POST /mcp | Separate stateless JSON-RPC tools transport | Vercel OAuth endpoint differs from retained Sites owner endpoint |

## Workspace actions

- `delete-task` — app/workspace-actions.cjs:29
- `save-qualitative-setup` — app/workspace-actions.cjs:30
- `delete-file` — app/workspace-actions.cjs:35
- `restore-file` — app/workspace-actions.cjs:39
- `delete-analysis-workbench-record` — app/workspace-actions.cjs:42
- `delete-statistics-dataset` — app/workspace-actions.cjs:47
- `paper-order` — app/workspace-actions.cjs:51
- `select-questionnaires` — app/workspace-actions.cjs:54
- `activity` — app/workspace-actions.cjs:59

## Authentication / integration endpoints

| Route | Purpose |
| --- | --- |
| /auth/login, /auth/signup | Existing password flow when enabled; no membership granted solely by signup |
| POST /auth/google, GET /auth/callback | Google PKCE and session flow; current workspace access still required |
| /auth/confirmed, POST /auth/logout | Confirmation/login UI and session exit |
| GET/POST /oauth/consent | MCP client authorization UI; current approved workspace role |
| /.well-known/oauth-protected-resource[/mcp] | OAuth protected-resource metadata, separate Vercel route |
| Local /api/chat/speech | Windows local speech for selected saved response; hosted path differs |
| Local POST /api/open-window | Existing local native browser/window helper |
| Local /legacy/* | Optional local legacy assets; files absent from tracked clone |

## MCP tools

The runtime TOOLS export contains **31 tools: 15 read-only and 16 writes**. All data calls require an authenticated principal; write dispatch requires canWrite, validates selected IDs and saves idempotency receipts with state. Current-role checks and compare-and-swap protect OAuth writes; authorization decisions are not delegated to prompts. Tools do not run statistical calculations or upload/audio/qualitative coding jobs.

| Tool | Access | Required arguments |
| --- | --- | --- |
| `list_research_sources` | Read | research_project_id |
| `get_research_source` | Read | research_project_id, source_id |
| `create_research_source` | Write | research_project_id, title, idempotency_key |
| `update_research_source` | Write | research_project_id, source_id, idempotency_key |
| `list_research_files` | Read | research_project_id |
| `get_research_file_versions` | Read | research_project_id, file_id |
| `get_research_analysis` | Read | research_project_id, section |
| `create_research_analysis_plan` | Write | research_project_id, title, question, outcome, predictor, outcome_scale, predictor_scale, method, idempotency_key |
| `update_research_analysis_plan` | Write | research_project_id, plan_id, idempotency_key |
| `list_research_notes` | Read | research_project_id |
| `create_research_note` | Write | research_project_id, title, content, idempotency_key |
| `update_research_note` | Write | research_project_id, record_id, idempotency_key |
| `list_research_instruments` | Read | research_project_id |
| `create_research_instrument` | Write | research_project_id, title, instrument_type, idempotency_key |
| `update_research_instrument` | Write | research_project_id, record_id, idempotency_key |
| `list_research_opportunities` | Read | research_project_id |
| `create_research_opportunity` | Write | research_project_id, title, idempotency_key |
| `update_research_opportunity` | Write | research_project_id, record_id, idempotency_key |
| `list_research_milestones` | Read | research_project_id |
| `update_research_draft` | Write | research_project_id, chapter_id, expected_updated_at, idempotency_key |
| `list_research_projects` | Read | None |
| `list_research_tasks` | Read | None |
| `search_research_tasks` | Read | query |
| `get_research_task` | Read | task_id |
| `create_research_task` | Write | research_project_id, title, idempotency_key |
| `get_research_project` | Read | research_project_id |
| `get_research_context` | Read | research_project_id |
| `create_research_draft` | Write | research_project_id, title, content, idempotency_key |
| `create_research_project` | Write | title, idempotency_key |
| `update_research_project` | Write | research_project_id, idempotency_key |
| `update_research_task` | Write | task_id, idempotency_key |

Write tools require idempotency_key. Several updates accept expected_updated_at; update_research_draft requires it. Descriptions and input schemas are generated in mcp-tasks.cjs and the resource/analysis/study/chapter modules. MCP_README.md and the old architecture table are not the full current tool inventory.

## Coverage

Vercel/mock OAuth, selected-study/task/draft behavior and expanded compiled Worker operations passed existing tests. Worker/cloud tests cover file/version/recovery/export and Q0/Q1 paths. Local integration runs a synthetic SQLite/file fixture. Live OAuth, actual SQL policies, production configuration and endpoint capacity remain outside this baseline.

Machine-readable route anchors, tool flags and required fields: source-inventory.json. Regex route extraction is an index; method/side-effect descriptions above were reconciled with handlers.
