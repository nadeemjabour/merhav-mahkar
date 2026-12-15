# Private research workspace MCP

For the private account revision, see [per-user access and enrollment](docs/PRIVATE-WORKSPACES.md) and [the ChatGPT and Claude test matrix](docs/MCP-USER-CHECKS.md). Legacy deployments can still have shared memberships. Confirm the installed revision before inviting another researcher.

The production Vercel website uses the OAuth connections described in [Connect Claude to the production research workspace](docs/vercel-claude-mcp.md) and [Connect ChatGPT to the production research workspace](docs/vercel-chatgpt-mcp.md). The tool descriptions below apply to the Vercel endpoint and the private Sites Worker.

The private Sites Worker serves the existing stateless JSON-RPC endpoint at `POST /mcp`. It uses the configured Sites project, audience, and R2 binding.

## Current records

Every data call reads the same state as the website's `/api/state` route. Writes use the workspace's record saver and conditional R2 write. A project created through MCP gets a project code, the standard chapter outline, and an activity entry in the same save.

## Tools

| Tool | Purpose |
| --- | --- |
| `list_research_projects` | Find the project ID by title or code. |
| `get_research_project` | Read the project profile by `research_project_id`, including description, objectives, questions, partners, stage, methodology, and submission details. |
| `create_research_project` | Create a project with a title and optional profile fields. The initial stage defaults to idea. |
| `update_research_project` | Edit the supplied fields on a project by `research_project_id`. |
| `list_research_tasks` | Filter by project, status, priority, and due date, with limit and offset. |
| `search_research_tasks` | Search title, description, and project name with the task filters. |
| `get_research_task` | Read a task by `task_id`. |
| `create_research_task` | Create a task within an existing project. |
| `update_research_task` | Edit a task's title, description, status, due date, or priority by `task_id`. |
| `get_research_analysis` | Read saved plans, dataset metadata or statistical results within a project. |
| `create_research_analysis_plan` | Save a new quantitative plan for the selected project. |
| `update_research_analysis_plan` | Edit a saved quantitative plan's name, question, variables, scales or method in place. Pass the project ID, the plan ID and the fields to change. Use the plan's `updated_at` for `expected_updated_at` to detect concurrent edits. |

Objectives, research questions, and partner names are lists. An empty list clears the corresponding field. Send a date as YYYY-MM-DD or use `null` to clear a due date in an update. Status and priority accept both the English aliases available in the tool schemas and the stored Hebrew labels. Task descriptions use the existing remaining work or completed work field, according to the task status. Tasks can be completed when their prerequisites are complete.

## Duplicate prevention and save confirmation

Each write requires an `idempotency_key`. Generate a fresh key for a new operation and reuse it with the same inputs if a save times out. A successful response includes `saved`, the current revision, and the stored project or task. Repeated calls with the original key return the current record with `replayed` set to true. The receipt and record are committed in the same conditional write. Receipts for existing task creations remain readable by the updated adapter.

Project creation and renaming check for an existing title after Unicode normalization, whitespace folding, and case folding. A duplicate response includes the matching project IDs. Updates only apply the supplied fields. Clients can pass the record's `updated_at` as `expected_updated_at` to check for a change since the last read. When a concurrent save changes a different field, the adapter retries with that edit included. A conflicting edit to the same field requires reading the record again.

Full backup restoration can rewind both the research records and their associated receipts to the restored version.

## Identity

Sites dispatch authenticates requests and enforces the configured Site audience. Data calls require a Site-scoped authenticated user ID and verified email matching the `MCP_OWNER_EMAIL` runtime secret. Missing or mismatched identity and an unset secret result in an access error before storage is called.

Serve this endpoint through Sites dispatch, which supplies the identity headers. The separate Vercel deployment uses Supabase sign-in and disables the Sites-specific endpoint.

## Validation

Run the bundled Worker against isolated test storage.

    node build.cjs
    node test-mcp.cjs
    node test-create-mcp.cjs
    node test-cloud.cjs

After publishing to the private Site, refresh the tools in the connected app and verify a read through ChatGPT before using the new writes with research records.
