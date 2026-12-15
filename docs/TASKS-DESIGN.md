# Tasks design review

Local work on `codex/task-design` following `f119d2e`. The public baseline checked on 15 December 2026 was `4df564b`. The private account changes remain separate from this design decision.

## Acceptance criteria

- Show task records on arrival without an extra reveal. Make the study, deadline, priority, assignee and status easy to scan. Keep existing status, prerequisite and completion rules.
- Preserve opening, adding, editing, search, filters, clearing, sorting, board moves, deck selection, focus navigation and timeline access. Keep per-study views scoped and every task field available.
- Use readable Aurora colors and sizes in light and dark mode. Exercise desktop and narrow screens in Hebrew, Arabic and English with keyboard navigation, mixed text, long records, empty results and reduced motion.
- Exercise changes on synthetic data. Record what was tested, what still needs review and the difference between local and hosted results.
