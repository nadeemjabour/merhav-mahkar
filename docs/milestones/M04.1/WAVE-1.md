# M04.1 · Wave 1 · Research reads and Aurora

12 December 2026 · Implemented and tested. The owner approved integration of this wave into main. The pull request records the Windows and Ubuntu checks. [Plan](README.md) · [Build decision](../../DECISION_REGISTER.md#adr-017)

## Scope and outcome

The M04 merge `9bdcc8a` and the planning revision `fef7beb` share the same runtime. The checkout was clean before work began. The [file inventory](files.csv) and [dependency register](dependencies.csv) remain historical snapshots.

| Order | Revision | TypeScript source | Active CommonJS output | Preserved M04 reference |
| --- | --- | --- | --- | --- |
| 1 | `7e26598` | [Research reads](../../../app/research-read.cts) | [research-read.cjs](../../../app/research-read.cjs) | [Original](../../../compat/research-read.cjs) |
| 2 | `ea9128a` | [Aurora](../../../app/aurora-tokens.cts) | [aurora-tokens.cjs](../../../app/aurora-tokens.cjs) | [Original](../../../compat/aurora-tokens.cjs) |

Two of 134 baseline JS files have a TypeScript implementation active on this branch. The remaining 132 await conversion or review. No permanent exceptions were approved. Both archived copies remain JS checked with JSDoc. The added [compilation helper](../../../scripts/compile.cjs) uses JS to start the pinned compiler before TypeScript output exists. Review this additional tool in wave 9. Generated JS is counted with its source.

The compiler emits in isolation using [strict NodeNext settings](../../../tsconfig.emit.json). The two modules use type-only imports and CommonJS export assignment. The Worker still supplies `module` under the same virtual path. Direct Node startup reads the committed artifacts. The scoped no-emit check resolves the colocated TypeScript sources and checks the independent M04 copies. The build compares each artifact with a fresh compilation, allowing checkout line-ending differences. CI and build environments need development dependencies. A developer changing a source must regenerate before running a direct consumer.

## Checks in order

1. Established the [read tests](../../../tests/research-read.test.cjs) and [negative type cases](../../../tests/types/research-read.test.ts) against M04 before switching. Compared frozen multilingual records, nulls, missing projects, legacy notes, extra fields, output order and identifiers. Tested the candidate in a disposable assembly. The direct Node handler and bundled Worker agreed on four successful calls and four errors covering missing and invalid identifiers, a foreign project and an unknown argument. A fixed test clock made the complete JSON envelopes reproducible. All eight matched across revisions.
2. The read change passed 120 tests. A separate M04 assembly with the enhanced tests passed 120 and reproduced the original Worker. Technical review found no difference in the observed read behavior. Proceeded to the palette.
3. Established the [theme tests](../../../tests/aurora-theme.test.cjs) and [type checks](../../../tests/types/aurora-theme.test.ts) on the prior implementation. Compared frozen palettes, all declarations, aliases, selector order, both themes and the complete rendered HTML. Existing contrast checks passed. The emitted CSS, rendered page and public assets were byte-identical. The Worker changed only in the first step.
4. In disposable copies, removing each output failed `node build.cjs` and replacing it with stale content failed `node build-vercel.cjs`. Regeneration reproduced each output. Restoring the read-only revision with the extended palette tests passed all 121 checks.
5. Fresh Linux runs on Node 22.17.0 and 24.22.3 with npm 11.19.1 and TypeScript 7.0.2 each passed 121 tests, zero failures or skips. Verification includes type checking, syntax checks on 137 JS files and four rendered scripts, both build paths and local server integration using synthetic storage on loopback.

### Reproduction

Use a clean disposable checkout. The recorded installs used the npm cache with `--offline --no-audit --no-fund`. For a fresh cache use the following commands.

```sh
npm ci --ignore-scripts
npm run verify
npm run compile
git diff --exit-code -- app/research-read.cjs app/aurora-tokens.cjs
node build.cjs
node build-vercel.cjs
node --test tests/research-read.test.cjs tests/aurora-theme.test.cjs
```

| Output on Linux with LF | SHA-256 |
| --- | --- |
| M04 Worker | `2a82e6b01e24bfa2e45e950b77dcade480f20458a8dc549b625da79f84b95a85` |
| Read module | `fd3fba11047baa20a784df9f6e5dfa62ca38f901d4f2f516697075cb11741249` |
| Aurora module | `5792f41fb4a314298c080bc97081f27b88a3ec66e64c98073abc157e4da956db` |
| Worker after either conversion step | `540b9129e086699d3099ec5fd21f16880f38497f4d90258322e1570e1c4797d9` |
| Theme CSS before and after | `998aba013a434d0f2d63fc56a50845d695333ea6298ad08dfafb308621075d88` |
| Local HTML before and after | `c62c524eb1bd773f6181cb5c2fd6d9050702b725b58ba8d91251ed9156a705bb` |

## Recovery and limits

To recover the previous code, assemble `7e26598` for the original palette or `fef7beb` for both original modules in a separate checkout. Install and verify there, then compare the relevant Worker hash. Keep the matching build configuration and tests with each revision. Copying an old module alone would trip the build check. No database restoration is involved.

Only synthetic state and mock storage were exercised. Windows CI, visual browser review, real authentication, hosted policies and deployment were outside this run. The earlier M04 CI results apply to M04 only. The language fallback and report issues remain tracked for M04.2. No permissions, study records, translations, production settings or dependencies changed.

Next proposed module after review is [scalable-type.cjs](../../../app/scalable-type.cjs) in wave 2. Capture fractional font sizes, shorthand, other pixel values and full rendered output before conversion.
