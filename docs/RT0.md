# RT0 · Local source checkpoint

19 December 2026 · [Master Plan v1.2](MASTER_PLAN.md#synchronization) · [Approval](../APPROVALS.md) · [Preservation criteria](DECISION_REGISTER.md#adr-041)

## What this checkpoint contains

GitHub [main at c9a1c64](https://github.com/nadeemjabour/merhav-mahkar/commit/c9a1c645414ddb17e24e270faec376fa4603d6a0) includes [password recovery](PASSWORD-RECOVERY.md). The isolated test site had two further changes. This local source tree retains both.

| Origin | Source and tests | Preserved behavior |
| --- | --- | --- |
| Test OAuth update | [Consent](../server/mcp-consent.mts), [resource](../server/mcp-resource.mts), [checks](../test-mcp-consent.mts) | The same ChatGPT client can use two exact registered callbacks. The approval form is bound to the correct destination. Claude keeps its own client and callback. |
| Test email backup | [Handler](../api/workspace.mts), [sign-in page](../server/auth-page.mts), [email link](../server/email-link.mts), [server tests](../test-email-link.mts), [browser suite](../tests/browser/email-link.mts) | Email links on the designated test host, password login and recovery, three languages, existing membership and MCP consent. |
| Local integration | [Compiler](../scripts/compile.cts), [test runner](../scripts/test.cts), [compatibility check](../tests/adapter-migration.test.cts) | The build checks generated outputs. Vercel tests include email sign-in. The legacy markup comparison requires the exact submit-button ID used by the method switch. |

The email option is restricted to the test origin, configured app and authentication provider, and checks the project identifier when supplied. It requests a link for an existing account with account creation disabled. The browser binding lasts 15 minutes. Open the newest link in the same browser profile. A successful exchange still requires authorized access to the workspace. The login response alone cannot confirm inbox delivery.

The owner reported a round trip through both clients and the site for a synthetic project through revision 4. RT0 preserved the implementation without repeating those writes. An open tab still has no automatic update path for external saves. [RT1](RT1.md) was authorized separately after this checkpoint. See the [current plan](MASTER_PLAN.md#synchronization).

## Deployment comparison

The designated test alias resolved to the previously verified READY deployment. The private archive records its identifier and the file manifest. All 13 entries in the supplied checksum list passed. The eight supplied files agreed with their patch. The previously preserved OAuth patch agreed with the existing ten-file local change. The test deployment file list supplied 48 source identifiers and three function output references. The comparison covers the inputs and reconstructed application files. Vercel's internal function packages were not downloaded.

| Inputs | Count | Check |
| --- | ---: | --- |
| Runtime and package files already on main | 21 | Identical bytes |
| OAuth modules | 2 | Both generated modules match |
| Email login modules | 3 | All three generated modules match |
| Worker and media segments | 17 | Verified input hashes, then reconstructed six files offline |
| Two build scripts, two earlier login files, one test configuration | 5 | Retained separately in recovery evidence |

The canonical LF build reproduced the exact Worker (3,911,744 bytes), four media assets and robots file. The CRLF test produced different Worker bytes. Decoding its HTML string and normalizing line endings in both HTML and surrounding JavaScript reproduced the same content. Use the LF copy for file comparisons.

Keep the test build wrappers out of the default build. They preserve older inputs and include environment checks that can contact hosted services. They were inspected as files only. The repository's original `vercel.json`, deployment exclusions, workflow, lockfile, dependencies, SQL and compatibility references are unchanged. A future approved test release must regenerate the Worker and media from the reviewed source, account for generated-only API routes, verify the manifest and confirm the intended test alias before any switch.

## Local checks

Both runs used Linux with TypeScript 7.0.2, isolated fixture storage, and the existing lockfile. The Node 22 run used a checkout with `core.autocrlf=true`. It simulates line endings on Windows. Native Windows and GitHub Actions were outside RT0.

| Check | Node 24.22.3 | Node 22.17.0 |
| --- | --- | --- |
| `npm run typecheck` and `node scripts/compile.cjs` | Passed | Passed |
| `npm run verify` including build and serial tests | 252 passed | 252 passed |
| `npm run test:vercel`, a subset of the full suite | 100 passed | Covered by full suite |
| Intercepted Chromium sign-in tests | 12 passed | 12 passed |

Build first with `npm run build` when running individual adapter suites. Two initial checks needed the generated Worker. After the build all 63 selected tests passed with `node --test --test-concurrency=1 test-email-link.mjs test-mcp-consent.mjs test-password-recovery.mjs test-vercel.mjs`. The first full run identified the exact markup difference recorded above. The revised comparison keeps the original reference intact. All five legacy page variants passed.

The email tests include missing or replayed links, wrong browser, invalid session, provider limits, recovery separation, denied membership and resumption of both ChatGPT callbacks and Claude consent. A mismatched callback fails. Returning to consent never approves a new grant automatically.

The standalone TypeScript browser test uses an existing local Playwright installation. Run `node --experimental-strip-types --test tests/browser/email-link.mts` from the source root. Set `PLAYWRIGHT_TEST_MODULE` to an installed module path if needed and `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` for a system browser. The optional suite was type-checked separately with Playwright 1.62.1. Chromium 156 exercised Hebrew and Arabic RTL and English LTR at widths 390 and 1440 in light and dark themes. All requests were intercepted. After a switch from password mode, only the email field was submitted.

No real email, fresh OAuth grant, hosted database operation or production request was part of this verification. The optional PostgreSQL rehearsal loads migration SQL and was excluded from RT0. No GitHub publication, merge or deployment occurred.

## Recovery

Keep the private checkpoint archive outside the public repository. It contains a complete local source tree, a combined patch against the pinned commit, the original separate change sets, the test deployment inputs and checksums. Research records, mail, runtime databases and environment values are excluded. Keep the independent research backup private.

For offline recovery extract to a new empty directory and verify the checksums. Use the included source directly or check and apply the combined patch once to an isolated clean checkout of the exact baseline. Never apply the two earlier patches over the consolidated source. To return to the baseline, use a separate clean copy of the pinned commit. Keep the local checkpoint until another version has been verified. No remote operation is required.
