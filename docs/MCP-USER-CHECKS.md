# ChatGPT and Claude access for other researchers

15 December 2026 · Verification only. No changes to deployed roles, client settings or data.

## Acceptance for the local check

Exercise the Vercel MCP route with two configured OAuth clients, distinct synthetic users and at least two studies. Use one handler to check concurrent identities, role-specific discovery, read permissions, rejection of every write by viewers, editor and owner writes, retries, changed membership and renewed credentials. Confirm what is shared and whether selected-study reads exclude unrelated tasks and private qualitative records. Use only in-memory records and simulated identity checks. Keep the result separate from live provider sign-in.

## Finding for the workspace owner

**Treat membership as access to a shared workspace.** In the current Vercel implementation, the service reads one configured workspace. A viewer can list its studies, including both projects in the local check. A selected project ID narrows a request. It does not create a private area for that user. Editors and owners can make supported changes in this shared space. Admit only people authorized for its shared material. Independent customers need verified isolation before onboarding.

A link opens the chosen assistant. Each user still needs access to the connector through their own provider and an approved Research Workspace account. The service checks the current membership for each call. A provider or organization may restrict which tools are available. This assessment concerns the [Vercel route](../api/mcp.mts) and its [database rules](../supabase/migrations/20261206120000_mcp_access.sql). The legacy private Sites Worker has a different owner-only access model.

## Results

| Check | Evidence and limits |
| --- | --- |
| Consent and routes | `node --test test-vercel-mcp.mjs test-mcp-consent.mjs` passed 24 tests on Linux with Node 24.22.3. The [tests](../test-vercel-mcp.mts) use in-memory data and stand-ins for Supabase identity and database calls. |
| Client and user separation | Two registered clients, four distinct synthetic users per fixture, one handler and two studies. The viewer sees 15 read tools and receives a denial on each of 16 write tools. Editor and owner discovery returns 31. Nonmembers receive HTTP 403. |
| Writes and revocation | An editor created a task and a viewer read it back. Reissuing a synthetic credential retained the receipt. A downgrade removed write access, then revocation denied the next request. An owner could save independently with the same retry key. A retry by the original editor through the other client returned the same task. |
| Data limits | Study-specific task lookup excluded the second study. The project profile omitted synthetic private interview and report markers. A task save preserved those collections. This is a focused check. It does not certify every data path. |
| Public discovery | A read-only GET of the public protected-resource metadata on the documented Vercel origin and the advertised issuer's OpenID configuration both returned HTTP 200. Resource and issuer matched. The provider advertised authorization, token, PKCE and refresh support. |
| Available account connections | The two installed Research Workspace connections each returned success with zero results on `list_research_tasks` scoped to a nonexistent synthetic project ID. No real study records were requested, returned or edited. These connections do not establish distinct end-user identities or a Claude sign-in. |

## Sign-off still required

Use an isolated hosted test workspace with fictional records only. Repeat the following through the actual [ChatGPT](vercel-chatgpt-mcp.md) and [Claude](vercel-claude-mcp.md) interfaces. Each user signs in independently. Never share access codes, session URLs, keys or private transcripts.

1. A second researcher connects as a viewer, sees the correct workspace and reads a specific sample task. Check that editing is unavailable and a separate read shows the same state.
2. An editor creates a uniquely named sample task after confirmation. Open a fresh conversation in the other client, read it back and compare the saved record in the web app. Confirm a single task, its project and date. Check a retry and a conflicting edit.
3. Test cancellation, disallowed membership, a true provider token refresh and a revoked account. Confirm the organization permits each connector and verify ordinary web login still works.
4. Before separate customers use the product, check tenant isolation with two accounts intended to have disjoint access. A member of a single shared workspace should be expected to see the shared study list. Do not use that setup to promise private customer accounts.

No new identities were provisioned, no production writes or migration were performed, and no provider configuration was changed.
