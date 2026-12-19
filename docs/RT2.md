# RT2 · Background checks for an open research workspace

19 December 2026 · [Master plan](MASTER_PLAN.md#synchronization) · [Approval](../APPROVALS.md) · [ADR-043](DECISION_REGISTER.md#adr-043)

**Publication** · The RT2 branch at [cab922f](https://github.com/nadeemjabour/merhav-mahkar/commit/cab922f8cbf6882dbfb6f084f55b68939a6abd2f) contains the tested RT2 source and an exact branch exclusion in `vercel.json`. GitHub later recorded a separate merge in [PR #39](https://github.com/nadeemjabour/merhav-mahkar/pull/39) at [21917f2](https://github.com/nadeemjabour/merhav-mahkar/commit/21917f22eb4407b2fa8f74275e24e1ef0bba42ce). The rest of this record describes the earlier local checkpoint. See [RT3](RT3.md) for the separate local presentation step.

**Initial status** · Local implementation for Nadeem's test configuration only. When an external edit is detected, the tab can hold one updated copy in memory. The current view and unsaved edits stay as they were. A researcher still needs to refresh to see a remote edit. RT3 would handle the visible update.

## Where this starts

[PR #38](https://github.com/nadeemjabour/merhav-mahkar/pull/38) integrated RT0 and RT1 at [58f335c](https://github.com/nadeemjabour/merhav-mahkar/commit/58f335c50e6ffe32171008efcd1e4494637942b8). The Git tree matched the [tested PR head](https://github.com/nadeemjabour/merhav-mahkar/actions/runs/50508090200) on Windows and Ubuntu. Automatic deployments from main remain disabled. No Vercel deployment was found for the merge commit. The designated test alias still pointed to the same ready deployment, with all 48 input identifiers matching the RT0 manifest. These checks cover the merge. RT2 is local and has no GitHub Actions run or deployed build.

## What the browser does

1. The [initial page load](../app/workspace-core.ts) takes the scoped version from the same response as the displayed state. The [monitor](../app/workspace-monitor.ts) starts only on the exact test origin with a valid page scope, version and revision. A missing baseline disables the monitor.
2. The tab asks for [the RT1 version](RT1.md#contract) after 30 seconds and waits another 30 seconds after a successful check. Focus, return to visibility and reconnection can bring a check forward. It spaces starts at least two seconds apart and permits one sequence per tab. Hidden or offline tabs cancel pending requests. A same-origin API POST suspends the monitor and clears its staged copy until the last overlapping POST completes.
3. An unchanged version costs one small response. If the version differs from both the initial and staged versions, the browser requests a fresh snapshot with `X-Research-If-Version`. A user save may lead to a fresh read on the next check. Changes anywhere in the workspace can trigger this read.
4. The [server](../api/workspace.mts) requires the configured test site, a scoped same-origin GET without query parameters, valid identity, current membership and the user's RLS permissions. Both reads use existing credentials without refreshing them. If the snapshot's storage version, role or scope no longer agrees, the handler refuses to return it. A changed version returns HTTP 412. The next attempt starts with a new probe.
5. The client verifies the version header, revision and required collections. A revision below the current or highest accepted revision is rejected. The storage version can change even when the revision is equal. The pending copy stays separate from the displayed state and never goes to storage or another tab. RT3 must revalidate access and freshness before applying a pending copy.
6. The two reads share a 15-second deadline. Transient failures delay the next attempt by 5, 15, 60 and then 300 seconds. Numeric Retry-After on 429 or 503 is honored up to one hour. Focus cannot override this delay. Loss of access, a disabled endpoint or a changed account (401, 403, 404, 409) stops the monitor. Logout and page exit also stop it. The existing account-change path reloads the page. Expired credentials require a successful foreground load to resume monitoring.

## Verification

Both runs used Linux and synthetic fixtures, the existing lockfile, TypeScript 7.0.2, Playwright 1.62.1 and Chromium 156. Browser requests were intercepted. Node 22 used a separate checkout with Windows line endings. RT2 was not run on native Windows, with live assistant sessions or against hosted records. No email, migration, Supabase configuration change, GitHub publication of RT2 or deployment took place. The optional PostgreSQL rehearsal was excluded.

| Local command | Node 24.22.3 | Node 22.17.0 |
| --- | ---: | ---: |
| `node scripts/compile.cjs` and `npm run typecheck` | Passed | Passed |
| `npm run verify` | 275 passed | 275 passed |
| `npm run test:vercel` (subset) | 113 passed | 113 passed |
| [Monitor](../tests/workspace-monitor.test.cts) and [server](../test-state-version.mts) cases in the full suite | 23 passed | 23 passed |
| Separate [email link browser checks](../tests/browser/email-link.mts) | 12 passed | 12 passed |
| Separate [two-account browser scenarios](../tests/browser/state-version.mts) | Both passed | Both passed |

After `npm run build`, run `node --test tests/workspace-monitor.test.cjs test-state-version.mjs` for the focused suite. With Playwright available, use `node --experimental-strip-types --test tests/browser/state-version.mts tests/browser/email-link.mts`. Set `PLAYWRIGHT_TEST_MODULE` and `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` if needed.

The simulated ChatGPT and Claude clients updated a synthetic study through the MCP handler. Only its account's version changed. A different account could not reuse that version to read the study. Replays left the version intact. Other cases covered a save between reads, overlapping local saves, revocation, delays, timeouts, rate limits, offline recovery and invalid replies.

Over 90 simulated seconds, two visible sessions made six checks (342 response body bytes, 57 per check). There were three full reads (848 body bytes in this small fixture), two at startup and one for the changed account. The changed tab retained its displayed note and unsaved textarea value. The other account staged nothing. A subsequent focus check and an account-change navigation were tested separately.

| Mean local handler time | Node 24 | Node 22 |
| --- | ---: | ---: |
| Version | 0.65 ms | 0.84 ms |
| Full read | 2.03 ms | 1.13 ms |

These are fixture timings. Headers, WAN latency, real workspace size and hosted costs remain unmeasured. A continuously visible, idle tab would make about 120 probes per hour at this interval, each with three provider calls for identity, membership and version. Focus and recovery add requests. Until tab coordination is approved each visible tab checks independently. No subscription or paid service was added.

## Recovery and next decision

The private archive contains the full source and a separate RT2 patch for the exact merge commit. Verify the included checksums in an isolated folder. Applying the patch there recreates the RT2 tree. Reversing it there restores the merge tree. Keep recovery material separate from the public repository. There is no database rollback. Do not publish or deploy the archive.

RT3 needs a separate decision on updating idle views while preserving editors, selection, focus and scroll. Conflict handling for simultaneous edits, coordination between tabs, hosted integration tests and release remain separate steps.
