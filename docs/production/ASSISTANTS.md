# Primary assistant connections

Release candidate based on main `e61ff19`. The operating site is [Research Workspace](https://merhav-mahkar-wine.vercel.app/). This checklist applies to that primary project only. Never publish a recovery archive or application credentials. The app code, database change proposal, hosted configuration, and verification are separate deliverables.

## Client contract

- [OpenAI installation](https://developers.openai.com/plugins/deploy/connect-chatgpt) and [authentication](https://developers.openai.com/plugins/build/auth) describe installation from ChatGPT, client registration, redirects, PKCE and consent. [Custom MCP availability](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt) depends on account, organization and web access.
- [Claude remote connectors](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp) and [auth](https://claude.com/docs/connectors/building/authentication) describe the settings and admin flows. Client support, including mobile, depends on installation and policy.
- Follow [MCP authorization](https://modelcontextprotocol.io/specification/latest/basic/authorization) and [Supabase OAuth](https://supabase.com/docs/guides/auth/oauth-server/oauth-flows). Use distinct registered clients with authorization code and S256, the approved callback for each client and the primary MCP resource audience. Providers retain and refresh credentials. No external link can grant consent or guarantee connector selection or automatic execution in a consumer chat.

When possible, administrators should preinstall the registered connector in each organization. The existing clients use explicit registration. An arbitrary new private ChatGPT callback will fail until registered and approved. If installation is missing, the user opens the official directory or settings, where setup may require an administrator, the server address and registered client configuration. Never paste client secrets into chat. Users must approve access in their own accounts. Refresh the tool catalog after release.

In Chat about this study, choose a study or the whole workspace. Open the assistant panel. The default assistant is listed first. Opening a provider saves the selected ID under the authenticated account and that provider only. A new launch replaces its previous selection, including across tabs. A new conversation may still need the user to enable the connector. The optional manual prompt includes the selected ID and user text only on explicit copy. Outgoing URLs contain neither. The active selection supplies context. It does not confer authorization.

## Capabilities

The table covers the 31 previous tools and 3 primary-only additions. Viewers get read operations only. A platform can cache an older catalog. The server enforces permissions again at invocation.

| Area | Tools | Boundary |
| --- | --- | --- |
| Workspace and project | `list_research_projects`, `get_research_project`, `get_research_context`, `create_research_project`, `update_research_project` | Project metadata, abstract, objectives, overview, linked material and chapter text |
| Continuity | `get_active_research_project`, `search_research_workspace`, `list_research_activity` | Primary only. Search scoped records, return names and IDs. Timeline exposes dates and origin. No private log text or old content |
| Writing | `create_research_draft`, `update_research_draft` | Save proposed chapter text. Existing drafts require review |
| Tasks | `list_research_tasks`, `search_research_tasks`, `get_research_task`, `create_research_task`, `update_research_task` | Project, priority, status and due dates |
| Library | `list_research_sources`, `get_research_source`, `create_research_source`, `update_research_source` | Source metadata and reading notes |
| Documents | `list_research_files`, `get_research_file_versions` | Metadata only. Use authenticated file UI for binaries |
| Analysis | `get_research_analysis`, `create_research_analysis_plan`, `update_research_analysis_plan` | Quantitative plans and saved results. No execution on raw datasets |
| Decisions and insights | `list_research_notes`, `create_research_note`, `update_research_note` | Save proposed text or decisions as records |
| Instruments | `list_research_instruments`, `create_research_instrument`, `update_research_instrument` | Linked instruments |
| Publication | `list_research_opportunities`, `create_research_opportunity`, `update_research_opportunity` | Track opportunities. No external submission |
| Calendar | `list_research_milestones` | Manual milestones only |

Remaining web workflows include file upload, download and replacement, backup/restore, account and membership administration, deletion, raw interview coding, statistical execution, exports and publication submission. The connector offers neither unrestricted storage nor arbitrary queries. An assistant can reason over supported results and save a note or draft. Direct binary transfer, consent for raw evidence, and destructive operations need distinct controls. Never equate model output with scientific evidence.

## Security and persistence

- The server verifies Supabase identity, origin, role, audience, client, expiration, scopes and membership. The management endpoint requires the website session, same-origin JSON POST and page scope. In bound mode the pre-existing single-user binding and RLS both apply. `RW_PRIMARY_ACCESS=private-assignments` requires audited private workspace RPCs, RLS and one assignment per researcher. Missing or ambiguous assignments fail closed. Do not enable this mode to create accounts.
- Proposed [SQL](assistant-connections.sql) is outside the automatic migration directory. A restricted backend function resamples grant and matching Auth session. The application stores preferences, selection, verification time, session reference, expiration, rate counters and at most one pending review per user/workspace/client. No credential storage. Logged management events and request outcomes contain only provider and controlled action/status. The normal activity feed retains research events under the existing access rules.
- A directory launch starts a two-minute pending window. A current consent and live session with a successful tool list or tool call are required for green. The last observed token expiry is conservative. A refreshed token must be used before green returns. Disconnect blocks the connection locally before requesting Supabase revocation. It does not uninstall the provider plugin. If revocation fails, verify it with the provider before retrying.
- Enforce 90 authenticated MCP requests per minute per workspace/user/client. Configure separate ingress limits on the production edge for anonymous and malformed traffic. No shared researcher account. Record updates require current versions and explicit browser approval of the submitted fields. Approval expires after ten minutes and is bound to the session, grant and workspace version. Pending payloads expire logically and are cleared on subsequent activity. Establish scheduled clearance for idle rows before wider rollout. No research content in release evidence.
- Independent actors share one versioned state per workspace. Reuse the same idempotency key for retries. The approval, grant/session check and versioned write are protected against concurrent change. A failed compare-and-swap requires rereading. A browser can defer background updates during editing. Use fresh retrieval to compare versions. Activity records a timeline. Full immutable version archiving remains outside this release.

## Gates and recovery

1. Verify the primary alias, live source hashes, last known good deployment and an independent recovery point. The failed build exposed three duplicate API basenames. Keep only three compiled entry points under `api/` and keep TypeScript modules under `routes/`. Disable automatic previews and main pushes for this release.
2. Compare the private profile with the prior deployment. Provide the four server settings documented in [the release record](../PRIMARY-RELEASE.md). Use `RW_PRIMARY_ACCESS=bound` until independent private assignments have passed review. Check database hostname, restricted login, TLS, provider, two registered callbacks, issuer and audience. No provider URL or key from the test project may be substituted.
3. Verify the primary schema, Auth session/consent columns, role grants, membership keys, isolation policies and recovery plan. Run the reviewed SQL transaction only when explicitly authorized. Confirm new tables have no client roles and no researcher records were modified. Verify both registered OAuth clients and the real scope format. Only then set `RW_PRIMARY_ASSISTANTS=v1` in the primary environment. The build intentionally fails without this readiness setting.
4. Run `npm ci --ignore-scripts`, `npm run typecheck`, `npm run build`, `npm run verify`, `npm run test:vercel`, `npm audit`. Run `node scripts/check-private-workspaces.cjs` with PostgreSQL binaries on PATH and `node --test tests/browser/assistant-connections.mts` with Playwright and Chromium. The browser fixture intercepts every request. It cannot prove a live provider login. Require passing Ubuntu and Windows CI for the exact head.
5. Use authorized disposable accounts to test first consent, reuse, expiry, revocation, denial across accounts, review and cross-client reads and writes before promotion. Stop for unavailable identity, unexpected target, changed alias or failed guard. No existing research records may be edited.
6. After all gates pass, merge only the reviewed revision. Deploy only the verified primary project and recheck the assigned alias. Repeat both OAuth and client flows on desktop and mobile with a unique fixture and unchanged researcher records. Anonymous requests must return 401 with the canonical challenge. Confirm new and returning user behavior independently for each platform.
7. For an incident pause writes, protect pending drafts, reconfirm the project and confirm the active deployment is exactly the affected one. Use Vercel Instant Rollback to the recorded prior READY deployment. Verify the alias, login, anonymous denial, discovery and authorized read-only access. Do not revert stored research or drop additive schema. Review revocation enforcement before re-enabling writes on the older build. Database recovery needs separate authorization.

## New confirmed researchers

After the private assignment migration, install [the administrative function](provision-researcher.sql) in a reviewed transaction. Only a trusted administrator may call `select research_private.provision_researcher($1::uuid,$2::uuid,$3::text,$4::boolean)` with the verified site, approved Auth user ID, role and explicit MCP permission (default off). The function creates a new empty workspace and returns its UUID. Never use this for the legacy owner. Review pre-existing membership and storage separately. An exact retry preserves state and conflicting requests fail. OAuth consent remains individual.

The isolated CI exercise joins the browser panel to the web and MCP handlers through disposable PostgreSQL. Provider navigation is intercepted and credentials are synthetic. This cannot establish provider-side launch, installation, consent or automatic tool selection.
