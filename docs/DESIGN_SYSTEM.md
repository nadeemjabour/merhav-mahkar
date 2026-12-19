# Aurora design system — v1.0 governance baseline

### 19 December 2026 · Calendar design review

[The local test implementation](AGENDA-STUDIO.md) uses the existing task calendar as the design reference. Shared tokens in [agenda-studio.css](../app/agenda-studio.css) pair indigo actions with white surfaces in light mode and lavender actions with navy surfaces in dark mode. [Library rules](../app/agenda-library.css) distinguish list selection, reading status and full record detail. [Research rules](../app/agenda-research.css) apply the same hierarchy to writing, analysis and supporting workflows. Preserve content direction, the mobile back action, keyboard focus, status labels, motion controls and the existing print path.

Status: approved identity and behavior requirements; detailed token reconciliation belongs to M03.
Sources: E00/E02, current main preferences/styles and local Aurora implementation (E07/E08).

## Identity and scope

Use one Aurora Research Studio identity across existing workflows. Preserve useful existing navigation and research context, readable writing surfaces, clear hierarchy, consistent controls and explicit save/approval states. No new screens or features are approved by this document.

Do not treat either current CSS palette as the final approved token specification. Main and the local Aurora branch differ. Before M03 implementation, inventory effective styles and compare them with the owner's approved design references. Exact final colors, fonts, spacing and component variants remain to be reconciled.

## Existing evidence, not newly mandated tokens

| Source | Observed tokens/behavior | Status |
| --- | --- | --- |
| Main `app/workspace-theme.css` | ink #252f41; surface #ffffff; canvas #eff3f8; accent #9d5068; deep accent #813c55 | Source-level observation; other styles may override |
| Local `apps/web/src/app/globals.css` | ink #302947; purple #8061cf; lilac #f1ebfb; mint #e4f3eb; radius 22px | Prior local Aurora work, not main |
| Main `app/studio-preferences.js` | he/ar/en; language/direction; light/dark and system preference; saved preference keys | Preserve and regression-check |
| Local `layout.tsx` | fixed he/rtl; local CSS starts with light color scheme | Do not infer three-language/two-theme parity |

## Required behavior

- Hebrew and Arabic use RTL; English uses LTR. Preserve original quotations and source language independently of interface language.
- Use direction-aware layout; isolate URLs, IDs, numbers and mixed-language fragments without reversing scientific or chronological meaning.
- Offer the already approved light/dark behavior consistently. Theme switches must preserve contrast, chart labels, selections, disabled/error states and editor content.
- Keep active research/project context visible. Differentiate draft, saving, saved, failed, conflict, approved and needs-revalidation states truthfully.
- AI proposals and approved research findings must be visibly distinguishable.
- Preserve keyboard operation, focus visibility, accessible labels, reading order and reduced-motion preferences. WCAG 2.2 AA is the conversation's target, not a verified compliance claim.
- Responsive layouts must retain core editing, saving, evidence inspection and navigation capabilities. A visual redesign must not remove access to an existing advanced workflow.

## M03 review matrix

For each affected screen, record HE-light, HE-dark, AR-light, AR-dark, EN-light and EN-dark results; desktop and narrow-layout results; keyboard/focus checks; mixed-direction sample text; reduced-motion result; content and save-state parity. Use synthetic research material.

Review navigation, dashboard, projects, writing, sources, tasks/calendar/Gantt, files/versions, instruments, qualitative setup/transcripts, statistics and applicable existing settings/integration flows. This is coverage of existing scope, not a mandate to create missing screens.

## Component and token work

M03 should reconcile semantic colors, typography, spacing, surfaces, focus, feedback, tables, forms, dialogs, evidence panels and theme variants from approved existing designs. Record the chosen source and approval for each material change. No UI library, font service or new asset dependency is selected by M00.

## M03 local implementation — review pending

The user authorized M03 after explicitly approving the preservation fixes.
The [local implementation delivery](M03-AURORA.md) follows
the earlier B/AURORA folio and prior local purple/lilac/mint direction while
preserving current main's routes and functional components.

The [typed semantic source](../app/aurora-tokens.cjs)
supplies light/dark roles and compatibility aliases; the
[shared component sheet](../app/aurora-system.css)
reconciles their presentation. No library, remote font or external asset was
introduced. These exact token/component choices are implemented for review;
authorization to reconcile Aurora is distinct from final M03 acceptance.

The [browser/test evidence](M03-AURORA.md) records the
completed 204-case language/theme/layout matrix, keyboard/save/text-scaling checks,
earlier recovered interruptions and remaining validation limits. OS reduced-motion
emulation and screen-reader review remain unverified. WCAG 2.2 AA remains a target,
not a verified compliance claim.
