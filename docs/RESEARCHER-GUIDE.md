# Researcher guide

15 December 2026 · [Open the offline guide](researcher-guide.html) in a browser. Select Hebrew, Arabic or English and print all four sections or save as PDF. Use the standalone file from a trusted checkout. The guide does not connect to a workspace.

## Scope and acceptance

Cover daily research tasks, the six qualitative steps and practical requests. Use actual screen labels. Distinguish the Q0–Q5 source on main at `4df564b`, the installed version and provider-dependent access. Verify [private assignments](PRIVATE-WORKSPACES.md) before inviting researchers. Verify the internal examples against synthetic records in each language. Review navigation, search, copying, print layout, direction and both themes without network requests. Keep secrets, live records, project IDs and automatic actions out of the guide.

## Evidence for maintainers

- [Research desk](../app/dashboard-orbit.ts), [progress](RESEARCH-PROGRESS-DASHBOARD.md), [study tabs](../app/views/papers.ts), [materials](../app/materials-library.ts), [writing shortcut](../app/chapter-writing.ts), [quantitative analysis](../app/statistics-workspace.ts), [management workflows](M04-RESEARCH-MANAGEMENT.md) and [backup](../app/backup-center.ts).
- [Qualitative tabs](../app/qualitative-workspace.ts), [setup](Q0-APPROVAL.md), [interviews](Q1-INTERVIEWS.md), [coding](Q2-CODING.md), [categories](Q3-CATEGORIES.md), [themes](Q4-THEMES.md) and [report editions](Q5-REPORTS.md).
- [Saved-record question routing](../app/research-chat.cts), [send shortcut and provider handoff](../app/research-chat-ui.ts), [voice options](../app/research-chat-voice.ts), [ChatGPT](vercel-chatgpt-mcp.md) and [Claude](vercel-claude-mcp.md). The assistant examples are editable requests for an authorized connection. No provider access or response is assumed.

## Possible integration

A single link under **More** could open the guide in the current interface language. A contextual link by the existing chat starter questions could open the commands section. Retain separate instructions for connector requests. Keep copying separate from sending. Opening help should never expose the current project or read research records. See the [deferred navigation proposal](FUTURE_BACKLOG.md).

## Local checks

The [guide tests](../tests/researcher-guide.test.cts) extract ten saved-record questions in each of three languages directly from the HTML. All 30 returned the expected record types or passages for the selected synthetic study. The assistant page adds four example requests plus one read-only onboarding check. Those requests depend on the connected provider. See [MCP checks](MCP-USER-CHECKS.md) for scope and remaining sign-off.

A temporary Chromium harness served just the HTML from loopback. It checked direction, 390 and 1280 px, both themes, all three languages, filtering, no results, clearing, topic selection, clipboard text for both kinds of requests and the onboarding check. All 12 combinations passed without external requests. Printed with a filter active to check that all sections appear. Inspected all four A4 pages per language. Direct file opening is restricted in the test browser. Native devices, screen readers and managed offline clipboard behavior still need review.
