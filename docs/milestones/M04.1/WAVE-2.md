# M04.1 · Wave 2 · Browser scripts and font scaling

12 December 2026 · Based on [Wave 1](WAVE-1.md) at `607b1e1`. Local Linux verification complete. GitHub integration and Windows verification pending. [Decision](../../DECISION_REGISTER.md#adr-018)

## Change register

Each row links the TypeScript source. Replace its extension with `.js` for classic script output or `.cjs` for CommonJS output. Each output keeps its M04 path under `app/`. The original implementation is preserved under `compat/` with the same filename. The [file register](files.csv) holds the original blob IDs and the [dependency register](dependencies.csv) identifies callers. All eleven preserved modules from both waves matched the M04 Git blobs.

| Revision | New source | Consumers and checks |
| --- | --- | --- |
| `1549c4a` | [scalable-type.cts](../../../app/scalable-type.cts) | Local renderer and hosted workbench. Check CSS shorthand, case, decimals, units and unchanged layout values |
| `8023ec4` | [studio-core-locales.ts](../../../app/studio-core-locales.ts) | First script. Check 1,507 original keys and existing messages |
| `8023ec4` | [studio-module-locales.ts](../../../app/studio-module-locales.ts) | Second script. Check all 2,060 combined labels, pair order and overwrite behavior |
| `7f70448` | [studio-visuals.ts](../../../app/studio-visuals.ts) | Portfolio in three languages, chapter completion, drawer focus loop and inert content |
| `7f70448` | [instrument-studio-art.ts](../../../app/instrument-studio-art.ts) | Instrument studio markup, motion override and system preference change |
| `01d93ea` | [workspace-page-art.ts](../../../app/workspace-page-art.ts) | Six canvas scenes, aliases, fallback, device pixel ratio and motion |
| `c05b296` | [research-voice-sculpture.ts](../../../app/research-voice-sculpture.ts) | Voice canvas rendering, keyboard rotation, state and listener cleanup |
| `65d1483` | [dashboard-orbit.ts](../../../app/dashboard-orbit.ts) | Dashboard records, selected project and empty list |
| `9b43d9a` | [studio-preferences.ts](../../../app/studio-preferences.ts) | Language and direction, theme, text size, invalid preferences, unavailable storage and unsaved inputs |

[Browser declarations](../../../contracts/browser/workspace.d.ts) describe only the globals these modules consume from other slots. They are excluded from the Node project. The [browser project](../../../tsconfig.browser.json) uses strict checking and DOM libraries. Its inputs remain classic scripts. The [compiler helper](../../../scripts/compile.cjs) removes the TypeScript 7 top-level strict directive for these slots to preserve the original concatenated script context. It preserves nested directives and parses each output as a classic script. No additional runtime libraries are needed.

## Verification and recovery

Run `npm ci --ignore-scripts`, `npm run typecheck`, `npm run compile`, `git diff --exit-code -- app` and `npm run verify` in a clean copy with the development dependencies. The recorded isolated install used the offline npm cache with audit and funding prompts disabled.

- Linux, Node 22.17.0 and 24.22.3, npm 11.19.1 and TypeScript 7.0.2. Both runs passed 129 tests with zero failures or skips, 148 JS syntax checks and four rendered scripts. See the [font checks](../../../tests/scalable-type.test.cjs) and [browser comparisons](../../../tests/browser-compat.test.cjs).
- The font change left the Worker and local page byte-identical. The eight compiled browser scripts change source formatting. Each was found once in the rendered page. Substituting the eight original bodies reproduced the Wave 1 HTML hash. Both Node versions produced Worker SHA-256 `2a5eddff9c719bd2c6c7253af45cf75f45f6b68f4fd0ac502b9891c8b5bb3f4b`.
- Regeneration reproduced every output. Isolated missing and stale browser output tests failed the builds as expected. An incomplete translation tuple failed type checking.
- For recovery use a separate checkout of `607b1e1`, install and run verification before adding fixtures. It passed all 121 tests and reproduced the Wave 1 Worker hash. Adding the archived CSS helper before that verification would pull untyped JS into the old compiler scope. After verifying the clean checkout, copy the additional reference files and two test files, then run `node --test tests/scalable-type.test.cjs tests/browser-compat.test.cjs`. All eight additional tests passed against the former runtime. No state restore is involved.

The canvas checks compare drawing commands with a synthetic context. Real browser appearance, assistive technology and Windows CI still need verification. Storage tests use synthetic records. Existing translations and language fallback issues remain in M04.2. There are no changes to study data, schema, scientific formulas or permissions.

The two new JS test files join the compiler helper for wave 9 review. Eleven baseline modules now use TypeScript and 123 remain. No permanent JS exception has been approved. The next planned work is the shared read-only state and event contracts for wave 3.
