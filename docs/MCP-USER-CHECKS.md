# ChatGPT and Claude access for individual researchers

15 December 2026 · Local verification of `9cfab95` against [the private workspace criteria](PRIVATE-WORKSPACES.md).

## What a researcher needs

An external link opens an assistant. Each person must have access to the connector in that provider, sign in with their own approved Research Workspace account and consent in each service. Organization settings and plan availability can affect access. A viewer can read. An editor or owner can use supported change tools. Confirm the study name before requesting a change. If any unfamiliar study appears, stop and contact the administrator.

**Do not onboard independent users to the older shared deployment.** The baseline in [PR #34](https://github.com/nadeemjabour/merhav-mahkar/pull/34) allowed members to read the same workspace. The private revision needs its matching database setup and verified assignments. Publication to GitHub alone cannot activate it. The private Sites Worker has a separate owner-only model.

## Results with fictional accounts

| Check | Local evidence |
| --- | --- |
| Consent and access | `node --test test-vercel.mjs test-vercel-mcp.mjs test-mcp-consent.mjs` passed 57 tests. Wrong provider details, missing approval, mismatched account or site, duplicate assignments and missing MCP permission were denied. |
| Both assistants | [The warm handler tests](../test-vercel-mcp.mts) exercise overlapping project IDs and independent viewers, editors, owners and outsiders. Viewers discover 15 read tools. All 16 change tools deny viewers. Editors and owners discover all 31 tools. |
| Four account and client pairs | The [PostgreSQL test](../scripts/check-private-workspaces.cts) loads two editors, a pending user and a legacy workspace. Old memberships overlap. Each editor gets only their own project with either client. Each created a different task using the same retry key. Switching to the other client for the same account returned the original receipt. The website showed one corresponding task per account. |
| Data boundaries | Concurrent [browser route tests](../test-vercel.mts) checked private file bytes, chat messages and ZIP backup contents including qualitative interview text. The selected project response omitted private interviews and reports. The browser rejected a prior account's pending save. |
| Revocation | Changing an editor to viewer denied writes. Removing MCP approval preserved website access. Disabling the assignment, removing membership, losing email verification, anonymity, deletion or a ban denied subsequent access for that user while the other account still worked. |
| Public discovery | Read-only requests to the documented Vercel protected-resource URL and advertised issuer configuration returned HTTP 200. Resource, issuer and endpoint origins matched. The issuer advertised PKCE S256 and refresh tokens. This only checks discovery. |

The automated checks simulate OAuth and Supabase Auth. The database suite runs real PostgreSQL roles, row policies and conditional writes. No production research, provider credentials or hosted user accounts were used.

## Hosted acceptance still open

After separate approval, prepare two fictional private workspaces in isolated staging. Give researcher A only study ALPHA and researcher B only study BRAVO. Use separate accounts and browser profiles. Verify the registered callback URLs, audience, distinct client IDs, organization permissions and restricted backend login. Never exchange authorization codes, tokens or credentials.

| Signed-in account | Website | [ChatGPT](vercel-chatgpt-mcp.md) | [Claude](vercel-claude-mcp.md) |
| --- | --- | --- | --- |
| A | ALPHA only | ALPHA only | ALPHA only |
| B | BRAVO only | BRAVO only | BRAVO only |

1. Authorize each connection independently. Ask each assistant to list studies and retrieve a sample task. Compare the results to the website. Ask for the other test study by ID. Expect no content or change. Check file downloads, chat, backups and the separate research library in the web app.
2. As A, confirm a new sample task in ChatGPT. Read it in a fresh Claude conversation and on the website. Check that B cannot find it. Reverse the direction as B. Confirm retries do not duplicate records.
3. Switch one researcher to viewer. Verify read access and denied edits. Test cancellation, provider token renewal, MCP-only revocation and full account revocation. Repeat in both clients. Compare with the unaffected user's access. Check sessions after logout and account switching.
4. Record the tested revision, provider and pass or fail for each row without storing private material. Pause rollout for any mismatch. Previous messages and downloads can outlive account access.
