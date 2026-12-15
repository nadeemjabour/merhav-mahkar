# Connect Claude to the production research workspace

Claude uses `https://merhav-mahkar-wine.vercel.app/mcp`. Each researcher signs in to the research workspace and consents to the connection. The server checks their current membership and role for each tool call. Viewers can read research and tasks. Editors and owners can also create and update them.

## Set up the connection

1. In the production Supabase project, enable the OAuth 2.1 server with authorization path `/oauth/consent` on the existing production Site URL. Keep dynamic client registration disabled. Register a dedicated OAuth client for Claude with the single exact redirect URI `https://claude.ai/api/mcp/auth_callback`. A public client uses PKCE and its client ID. A confidential client also requires its secret in Claude's connector settings. [Supabase client setup](https://supabase.com/docs/guides/self-hosting/self-hosted-oauth-server#register-an-oauth-client) · [Claude OAuth requirements](https://claude.com/docs/connectors/building/authentication)
2. Review the [private enrollment procedure](PRIVATE-WORKSPACES.md) and both the MCP and private workspace migrations. Allow only the reviewed personal workspace UUIDs in `research_mcp.allowed_workspaces`. Use the restricted `research_mcp_vercel` database login with membership in `research_mcp_backend`. [Restricted database setup](vercel-chatgpt-mcp.md#owner-setup)
3. In the Supabase Custom Access Token Hook, match the dedicated Claude client ID in `event.claims.client_id` and set its `aud` to `["authenticated", "https://merhav-mahkar-wine.vercel.app/mcp"]` and its `role` to `"research_mcp_oauth"`. Preserve the other claims and keep the hook's behavior for other clients and browser sessions. The OAuth role has no database grants. Claude requests `email` and may also request `offline_access` for token refresh. [Supabase token hook](https://supabase.com/docs/guides/auth/auth-hooks/custom-access-token-hook) · [Claude scopes and refresh](https://claude.com/docs/connectors/building/authentication#pkce-and-requested-scopes)
4. In Vercel Production settings, set `MCP_CLAUDE_OAUTH_CLIENT_ID` to the Claude client UUID and `MCP_DATABASE_URL` to the restricted database login. The existing `APP_URL`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, and `RESEARCH_WORKSPACE_ID` are shared. Deploy to Production. A POST to the configured MCP endpoint without a token should return HTTP 401 with its protected-resource metadata URL.
5. In Claude, add a custom connector using the exact production MCP URL. Select **OAuth → Your own OAuth client**, enter the registered client ID and, only for a confidential client, its secret. On a Claude team, the owner adds the connector and each researcher connects with their own approved research workspace account. [Add a Claude custom connector](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp)

Claude can be configured independently of ChatGPT. If both are enabled, use separate client IDs. Both use the same research tools and role checks.

See the [multi-user checks and hosted acceptance steps](MCP-USER-CHECKS.md) before enabling access for other researchers.

## Verify in Claude

- As an approved editor, ask Claude to create one clearly labeled test research project and two tasks with due dates. Read them in a new conversation and verify the same project and tasks in the live workspace.
- As an approved viewer in a second private workspace, verify the first user's project and tasks are absent. Read a sample task from the viewer's own study. Attempt to create a task and confirm that no new task was saved.
- As a signed-in researcher without an approved membership, verify that the consent and the tools are unavailable.
- After an OAuth refresh, repeat a read. The refreshed token must still match the registered client and the MCP audience.
