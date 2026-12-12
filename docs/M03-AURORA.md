# M03 Aurora — implementation and verification boundary

Authorized 2026-12-11 after explicit approval of preservation commit 70317d6.
This branch preserves the accepted engineering and preservation changes and
reconciles the existing interface with B/AURORA Academic Studio in the local
design folio. The original Next.js/Aurora checkout remains independent.

## Implemented

`contracts/aurora-theme.ts` defines the complete light/dark semantic palette.
The strictly checked `app/aurora-tokens.cjs` supplies both palettes and legacy
variable aliases. The renderer includes generated tokens and one shared Aurora
component sheet after the existing style layers. Existing classes and actions
remain in place; legacy sheets are retained for compatibility.

The semantic roles cover ink, secondary text, canvas, paper, lilac surfaces,
accent, borders, focus and success/warning/error feedback. Compatibility maps
cover the archive, files, instruments, publications, activity, Gantt, chat/voice
and statistics; analysis/qualitative and source styles also reuse these roles.
The palette uses the prior Aurora purple/white/mint direction. No external font,
asset, runtime dependency or UI framework was added.

The shared sheet reconciles navigation selection, cards, forms, tabs, tables,
dialogs, the manuscript surface and its evidence area. It corrects the observed
dark study-heading conflict and ensures primary buttons use their theme's
matching foreground. Existing research data, navigation routes and scientific
calculations are not changed.

A translated skip-to-content link preserves the current route and focuses the
existing main heading. Focus outlines, mixed-direction isolation, reduced-motion
suppression and forced-color focus are defined centrally. The existing dirty-form
close confirmation now uses the existing translation boundary. Language/theme
preference keys, saved record shapes and approval rules remain unchanged.

## Verification

The semantic tests independently compute luminance and contrast for both themes.
Normal text/feedback pairs must meet 4.5:1 and control/focus pairs 3:1. These
thresholds follow the relevant [W3C text](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
and [non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)
criteria. This bounded test is not an accessibility conformance certification.

Run the existing credential-sanitized verification from this worktree:

```sh
npm ci --ignore-scripts
npm run verify
```

The browser fixture uses only synthetic HE/AR/EN research, a synthetic transcript,
an invented instrument and source, and a small synthetic CSV. All storage is an
in-memory bucket; original research storage and hosted accounts are not used.
Browser matrix records and screenshots live in the sibling M03 review bundle.

## Local results and owner review

The final full regression run passed 114 tests, including four new palette
contrast tests, with zero failures/skips. Strict scoped TypeScript, JavaScript
and rendered-script syntax checks and the existing build passed. The review
bundle records the exact source revision, logs and original preservation hashes.

Browser smoke evidence covers 17 routes × HE/AR/EN × light/dark × 1280px desktop
and 390px narrow layouts: 204 cases. Latest samples have zero document overflow
or solid-background text warnings. A dark Draft badge contrast conflict and
six-pixel library overflow at 200% text size were corrected and rechecked. Eight
representative enlarged layouts pass. Mobile drawer keyboard containment/Escape,
focus return, skip link, visible focus, dialog dismissal and synthetic edit/save
continuity through preference changes were verified. Temporary viewport and text
size overrides were reset. Manual motion pause/resume and the CSS suppression
guard were checked; OS/browser reduced-motion emulation is unavailable in the
connected browser and remains unverified.

The DOM color audit samples rendered text/control values, skips gradient-backed
text and does not replace visual or screen-reader review. Initial audit harness
corrections and interrupted passes remain in the evidence; they are not silently
converted to successful checks. No hosted performance, RLS/OAuth, Linux/remote CI
or production accessibility result is claimed.

M03 is implemented and locally verified, with owner visual review and acceptance pending.
M04 is not started. There is no remote push, merge, migration or deployment.
UI rollback can revert the M03 commit while retaining the previously approved
preservation reader and storage behavior; no data conversion is required here.
