# Opening a private workspace

21 December 2026 · Local Nadeem Test candidate · [ADR-052](DECISION_REGISTER.md#adr-052--faster-opening-on-nadeem-test)

The baseline is GitHub main `d4c1efc`. Application changes end at `a1c77a8` on `codex/nadeem-startup`. Commit `cd68dea` adds recovery coverage. No hosted project received the candidate.

## Which path changed

1. **Authorization.** Only the Nadeem Test document GET and its scoped first read check Supabase Auth and the caller's read-only assignment concurrently. Both must succeed independently for the same credential before any storage access. A refresh discards the earlier assignment. The homepage checks that a stored version exists. The first read must carry the scope bound to that page. There is no membership cache.
2. **Opening the page.** The private HTML starts one scoped read ahead of the main script and stylesheet. Only application assets with content hashes receive the immutable route. Account details stay in private HTML. The snapshot, authorization responses and HTML use private, no-store. Statistics and qualitative interview tools load on first use. A failed download offers manual retry. A delayed response respects the current study and destination.
3. **Progress.** The first snapshot supplies counts beside the ordinary redacted state. Counts use distinct interview IDs with documented current draft or approved segments per study. Malformed segment collections leave the count unavailable. No interview identifiers or contents go into the counts. A weak map keeps them outside the editable state. When RT3 already needs a conditional full read, it requests matching counts. The current counter remains visible until the new snapshot can be accepted. There is no extra timer or background request.

The normal snapshot format, password and email-link handlers, OAuth grants, MCP tools, database schema and study calculations remain in place. Other profiles use the previous self-contained renderer. Test-only asset selection uses the existing host, issuer and project checks.

## Measurements

The same loopback harness used the built Vercel adapter in two worktrees. Playwright drove Chromium 156 on Linux with Node 24.22.3, one synthetic study, simulated provider calls and gzip. Browser routing blocked external traffic and disabled HTTP caching for the comparison. Added delay applies to **each** provider request. We timed a returning session from navigation to a visible study title on desktop or the first selectable study row on mobile. Times are medians of three navigations in milliseconds.

| Width | Added delay | Previous | Candidate | Reduction |
| --- | ---: | ---: | ---: | ---: |
| 1440 px | 0 ms | 506 | 429 | 15% |
| 1440 px | 150 ms | 1640 | 971 | 41% |
| 1440 px | 300 ms | 2678 | 1685 | 37% |
| 390 px | 0 ms | 355 | 324 | 9% |
| 390 px | 150 ms | 1518 | 817 | 46% |
| 390 px | 300 ms | 2538 | 1659 | 35% |

At 300 ms, median time to the first document byte fell from 1063 to 616 ms on desktop and from 1026 to 615 ms on mobile. The compressed document and initial assets together fell from about 654 to 470 kB, excluding API responses. A desktop opening went from two full storage reads to one. The narrow layout already deferred its second read until selection. An expired access session with successful renewal took 2353 ms on desktop and 2281 ms on mobile in single runs.

With HTTP caching enabled, all six returning-session checks (two widths and three delays) reused the main JavaScript and CSS. Their transfer sizes were zero. Each navigation fetched one private state response. These results use loopback headers matching the proposed static route. They do not verify Vercel's hosted responses.

### Opening the sign-in form

An initial five-run comparison gave inconsistent invalid-session timings, including two mobile samples over one second. To reduce load bias, a follow-up alternated the two builds in the same browser and measured ten navigations per build and width. With no session cookies, desktop medians were 158.5 ms on main and 197.5 ms on the candidate. Mobile medians were 165.5 and 155.5 ms. With expired credentials that could not renew, desktop medians were 789.5 and 797.5 ms. Mobile medians were 799 and 751 ms. A rejected token can cause one speculative assignment request, which is discarded. There is no consistent speedup before sign-in. The protected dashboard accounts for the measured gain.

These results cannot predict a particular researcher's network, dataset, device, provider delays, server cold start or hosted cache behavior. The main site uses its own authorization rules. Applying these numbers to that site would require separate measurements and review.

## Follow-up performance review · 21 December 2026

This investigation at `94d7f2f` made no runtime, hosting, database or dependency changes. GitHub main was `d4c1efc`. The public primary HTML matched the archived release package at `315eb30`. Its sign-in page alone cannot verify all deployed code. The P1–P3 path above remains local and test-specific.

**Public visit.** Thirteen fresh Chromium contexts requested only public login resources from the primary URL. Median time to both first paint and a visible, enabled form was 728 ms at desktop width, 476 ms at phone width and 639 ms with mobile throttling (5, 5 and 3 samples). Transfers included roughly 18 KB of HTML and a 38 KB background image. No movie requests occurred. No hosted login, private records or paid monitoring were used.

**Saved session.** The lab used the built handler with synthetic identity, membership and storage on loopback. The archived package used fixture-only bindings. Node 24.22.3 and Chromium 156 on Linux ran a busy day with 15 studies, 345 chapters, 30 sources and 105 tasks due that day, including 78 open tasks. Each upstream call waited 200 ms. The list metric uses two animation frames after the study row appeared. This differs from the earlier selector-only measurement. The following values are medians of three runs in milliseconds.

| Profile | Desktop first paint | Desktop list | Phone first paint | Phone list |
| --- | ---: | ---: | ---: | ---: |
| Archived primary | 1268 | 2477 | 1576 | 4561 |
| GitHub main, primary profile | 952 | 1924 | — | — |
| Local P1–P3, test profile | 560 | 1304 | 1276 | 3080 |

The desktop ran at 1440 px. The 390 px phone used 4× CPU slowdown, 4 Mbps and 80 ms of emulated latency. The two authorization profiles differ. Results illustrate the opening sequence and cannot predict hosted speed. The archived desktop path made nine upstream calls across the document, state and interview requests. Two read the full snapshot. Progress settled at 2799 ms. A narrow screen deferred the interview read. The local candidate made six upstream calls on desktop with one full read. A separate repeat-visit comparison at 50 ms per upstream call transferred 477 KB cold and 18 KB warm, retaining private no-store responses.

**Other findings.**

- Vercel served the primary function in Northern Virginia. The primary Supabase project is in Sydney and the test database is in Mumbai. The archived desktop list took 1029 ms at a simulated 20 ms per upstream call. Measure the full client-to-function-to-database path before considering a region change. The delay estimate is synthetic.
- A 7.64 MB stored fixture with longer chapters and a private interview yielded a redacted 4.75 MB state response, about 854 KB gzipped. With 50 ms added per upstream call, archived median state processing including local transfer preparation rose from 160 to 406 ms. The additional progress request rose from 159 to 303 ms despite its 39-byte empty response. Avoid sending partial snapshots through full-state save paths.
- `app/workspace-core.ts` constructed the same Jerusalem calendar formatter 549 times per busy opening. An isolated formatter reuse experiment constructed one, kept the current instant fresh and matched dates across Hebrew, Arabic and English including midnight and daylight-saving boundaries. Median desktop dashboard return fell from 410 to 273 ms across nine returns per condition. In a separate three-run phone comparison the list median fell from 4357 to 3210 ms, with overlapping ranges. This is the first recommended change to validate.
- `app/views/dashboard.ts` rendered all 78 open task cards well below the first phone screen. Preparing six first reduced initial elements from 1486 to 983. All 78 appeared on request. Loading a direct Tasks link without rendering the dashboard first eliminated three upstream calls in the archived desktop replay. Check invalid routes, keyboard navigation and scroll restoration before adopting either experiment.
- Minifying the candidate's opening scripts and styles reduced their gzip total from 458 to 409 KB without a consistent timing gain. The first visit to Statistics on the candidate took 305 ms in the desktop tour. Consider preloading on deliberate navigation intent. Keep all interface languages available.

The session-local harnesses in `/workspace/flow-audit` ran with `node` from the worktree using `live.cjs` for public measurements and `lab.cjs`, `more.cjs`, `probes.cjs`, `volume.cjs`, `profile.cjs` and `dates.cjs` for the isolated series. The six series recorded 86 openings and reloads. The harnesses and prototypes are external to the repository. The timing summaries used `python stats.py desktop mobile batch volume profile dates` from the audit folder. Live signed-in telemetry and real-device confirmation remain open. No extra region, cache, authorization or release changes were made.

## Recheck and recovery

Run `npm run typecheck`, `npm run build` and `npm run verify` from a clean checkout. Run `node scripts/check-private-workspaces.cjs` on Linux with disposable PostgreSQL tools. Browser tests use local Playwright and Chromium with intercepted requests. Set `PLAYWRIGHT_TEST_MODULE` and `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` if the installations are external.

```sh
node --experimental-strip-types --test --test-concurrency=1 tests/browser/agenda-design.mts tests/browser/email-link.mts tests/browser/state-version.mts
```

Before a separately approved Nadeem Test release, verify the bound project and provider, record the current ready deployment and confirm a rollback target. Check that static responses match their hashes and cache policy, protected responses stay private, a signed-out visitor can enter email before media loads and a returning session fetches exactly one scoped snapshot. Confirm real callbacks and isolation using approved synthetic accounts. If necessary, restore the previous complete application and matching assets together. Recovery needs no database restore, migration or password change.
