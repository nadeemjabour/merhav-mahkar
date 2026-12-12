# Aurora, localization and accessibility baseline

Main 0abf419. Source plus synthetic CUA browser observations, 2026-12-11.

## Effective design

The earlier M00 theme token table listed declarations in workspace-theme.css, not the final effective cascade. render-workspace.cjs combines many style layers, including studio/spectral/sidebar/feature sheets, and converts pixel type sizes to rem. Browser rendering shows the current violet/lilac research workspace. It is not safe to select one earlier palette and overwrite the current design.

The pre-existing local Aurora layout is visually and structurally distinct. M03 must reconcile approved design references with effective current components and preserve navigation/actions.

## Verified behavior

| Context | Observed result |
| --- | --- |
| he dark and light | lang=he, dir=rtl, matching data-theme |
| en light and dark | lang=en, dir=ltr, translated dashboard title and controls |
| ar dark and light | lang=ar, dir=rtl, translated dashboard title and controls |
| Research content | Original synthetic Hebrew/Arabic/English titles and chapter text retained across interface changes |
| Main navigation | Tasks, sources, analyses, chat and dashboard opened with nonempty content |
| Qualitative entry | Q0 classification/method forms and Q1 interview list rendered |
| Narrow Q1 at 390×844 | Body/document width 390px; no horizontal overflow; navigation collapsed behind menu |
| Console | No error/warning entries observed in this smoke session |

The temporary viewport was reset. The fixture was stopped and no browser preference for the real application was changed.

## Source findings and remaining coverage

studio-preferences.js persists language/theme and sets document direction. Multiple dictionaries translate controlled UI copy while research fields retain their own language. Existing selectors, dir=auto and bdi usages help mixed-language content.

There is still Hebrew-specific output/formatting in analysis-report.cjs and statistics presentation functions. Interface language support does not establish three-language report/export parity. Complete translation coverage, chart contrast and bidi behavior need screen-specific verification in M03/M06.

Reduced-motion and text scaling controls exist in source; the browser smoke did not perform a full reduced-motion or keyboard/focus audit. WCAG 2.2 AA remains a target, not a certified result. No new UI dependency or design token was selected.

See browser observations and request log.
