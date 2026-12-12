# Evidence register — M00 / read-only M01

Observed 2026-12-11, Asia/Jerusalem. Main was rechecked during preparation. The evidence is scoped to the stated revision and environment.

Follow-up: M00 was explicitly approved and the full M01 audit/tests authorized. See [approval record](../APPROVALS.md) and [M01 audit evidence](milestones/M01/EVIDENCE.md). Statements below about checks not performed describe the original M00 delivery; current M01 results are recorded separately.

## Sources and conclusions

| ID | Source / retrieval | Supported conclusion | Limit |
| --- | --- | --- | --- |
| E00 | Current user request in this chat | M00, read-only M01, scope freeze, preservation, progressive TS, Aurora, HE/AR/EN, RTL/LTR, light/dark, Prompt 3.1, no overwrite/deploy | No authorization for implementation/deployment |
| E01 | Owner-held planning conversation | The owner specified M00, the scope freeze, preservation and the six-stage qualitative plan. | The conversation is retained privately. |
| E02 | Prior owner decisions | Fifteen architectural decisions and the approved milestone sequence were recovered. | Implementation and tests are evidenced separately. |
| E03 | Original upload button **Research_Workspace_Qualitative_Master_Prompt.md** opened in that conversation; viewer title **Master Prompt &#124; Version 3.1** | Full stages 0–5, role principles, §5.1–5.7 report requirements and application integrity contract read | Download event timed out; no byte-identical local original or file hash claimed |
| E04 | [GitHub main branch API](https://api.github.com/repos/nadeemjabour/merhav-mahkar/branches/main) and recursive tree for 0abf419fd2635a4e5cc03dee6b4e5a2b786b2c44 | Current main SHA, commit date, tree and 177 tracked blobs; no TS/TSX or workflow files in this tree | Main can move later; not proof of deployed version |
| E05 | Main [README](https://github.com/nadeemjabour/merhav-mahkar/blob/0abf419fd2635a4e5cc03dee6b4e5a2b786b2c44/README.md), [ARCHITECTURE](https://github.com/nadeemjabour/merhav-mahkar/blob/0abf419fd2635a4e5cc03dee6b4e5a2b786b2c44/ARCHITECTURE.md), [VERCEL](https://github.com/nadeemjabour/merhav-mahkar/blob/0abf419fd2635a4e5cc03dee6b4e5a2b786b2c44/VERCEL.md), [package.json](https://github.com/nadeemjabour/merhav-mahkar/blob/0abf419fd2635a4e5cc03dee6b4e5a2b786b2c44/package.json), [vercel.json](https://github.com/nadeemjabour/merhav-mahkar/blob/0abf419fd2635a4e5cc03dee6b4e5a2b786b2c44/vercel.json) | Existing architecture/build modes, Vercel/Supabase and retained Sites path, scripts | Documentation mixes historical and newer descriptions |
| E06 | Main [MCP_README](https://github.com/nadeemjabour/merhav-mahkar/blob/0abf419fd2635a4e5cc03dee6b4e5a2b786b2c44/MCP_README.md), [ChatGPT guide](https://github.com/nadeemjabour/merhav-mahkar/blob/0abf419fd2635a4e5cc03dee6b4e5a2b786b2c44/docs/vercel-chatgpt-mcp.md), [Claude guide](https://github.com/nadeemjabour/merhav-mahkar/blob/0abf419fd2635a4e5cc03dee6b4e5a2b786b2c44/docs/vercel-claude-mcp.md), [Vercel MCP adapter](https://github.com/nadeemjabour/merhav-mahkar/blob/0abf419fd2635a4e5cc03dee6b4e5a2b786b2c44/api/mcp.mjs) | Expanded MCP surface and authentication design | Historical configuration status not revalidated against hosted services |
| E07 | Main [qualitative setup](https://github.com/nadeemjabour/merhav-mahkar/blob/0abf419fd2635a4e5cc03dee6b4e5a2b786b2c44/app/qualitative-setup.cjs), [workspace UI](https://github.com/nadeemjabour/merhav-mahkar/blob/0abf419fd2635a4e5cc03dee6b4e5a2b786b2c44/app/qualitative-workspace.js), [interviews domain](https://github.com/nadeemjabour/merhav-mahkar/blob/0abf419fd2635a4e5cc03dee6b4e5a2b786b2c44/app/qualitative-interviews.cjs), [interviews UI](https://github.com/nadeemjabour/merhav-mahkar/blob/0abf419fd2635a4e5cc03dee6b4e5a2b786b2c44/app/qualitative-interviews.js), [preferences](https://github.com/nadeemjabour/merhav-mahkar/blob/0abf419fd2635a4e5cc03dee6b4e5a2b786b2c44/app/studio-preferences.js), [theme](https://github.com/nadeemjabour/merhav-mahkar/blob/0abf419fd2635a4e5cc03dee6b4e5a2b786b2c44/app/workspace-theme.css), renderer and core | Q0/Q1 source functionality, text-based import, revisions/approval, language/direction/theme logic | Static inspection only; does not establish six-stage completion or exhaustive UI coverage |
| E08 | Local checkout read-only Git status/log/refs/files; README, ARCHITECTURE, docs/ARCHITECTURE-V2, apps/web/AGENTS, package/tsconfig/scripts | Clean work/aurora-local at 91c22b0; separate prior TS/Next.js migration; stale local main/origin refs | No remote ancestry/merge compatibility proven |
| E09 | Local command: node scripts/verify-science.cjs | PASS scientific preservation: 6 original files, complete inline analysis, 17 reference outputs/errors, revision 833d869 | Only local 91c22b0; preserves historical behavior, does not certify scientific correctness |
| E10 | [Check-runs for pinned main](https://api.github.com/repos/nadeemjabour/merhav-mahkar/commits/0abf419fd2635a4e5cc03dee6b4e5a2b786b2c44/check-runs) | total_count=0, check_runs=[] | Not evidence that tests failed or no other checks exist |
| E11 | [Repository metadata](https://api.github.com/repos/nadeemjabour/merhav-mahkar) | default_branch=main; visibility=public; permissions pull=true, push=true, admin=false | No write operation attempted; effective integration writes untested |
| E12 | Local searches in workspace, Downloads, Documents and Desktop for Master/Prompt/3.1/qualitative filename patterns | No matching original located before browser recovery | Filename search is not proof of absence everywhere; unrelated results not included |

## Source recovery chronology

The bounded chat connector omitted older turns and uploads. Local filename searches did not locate the prompt. The in-app browser was unauthenticated and could not display the conversation. Authenticated Chrome displayed the older messages and the original file viewer. The prompt was read directly from the rendered document, including the final data-integrity contract.

The initial missing-source blocker is resolved for planning. The download timeout remains only a provenance limitation for distributing an original copy. The requirements digest does not impersonate that original.

The owner approved stage-by-stage delivery and froze the feature scope.

The later governance message explicitly makes framework choices, database restructuring and Python services conditional on audit evidence. Its 15 ADRs are retained verbatim as decision titles. Earlier chat statements about 12/12 tests or completed implementation were **not** adopted as current verification.

## Existing documents reviewed

Remote main contains six Markdown documents: README.md, ARCHITECTURE.md, MCP_README.md, VERCEL.md, docs/vercel-chatgpt-mcp.md and docs/vercel-claude-mcp.md. The proposed canonical documents were absent from the pinned main tree. Local docs additionally contain ARCHITECTURE-V2.md and scoped apps/web/AGENTS.md; there was no root AGENTS.md in that checkout.

The tree inventory below supplies blob SHAs and immutable links. It is an inventory, not a claim that all 177 files were read.

## Checks not performed

No current-main build/test execution, full local test suite, browser application testing, live deployment/version probe, hosted OAuth/RLS/storage inspection, backup/restore, data migration, mutation permission test, Git push, PR or deployment.

The local typecheck script was not run because it generates route declarations; other build/dev/test side effects were not needed for a documentation-only delivery. No new tests were introduced for Markdown.

## Preservation evidence

Local Git status was clean before work and after the science check. Final bundle verification records a further status and HEAD check. All new files are in the sibling M00 review folder. No research storage was used by the read-only scientific script. A full data-byte snapshot was not taken, so this is an action-boundary and clean-tree record, not a forensic storage hash claim.

See [PROJECT_STATUS.md](milestones/M00-STATUS.md) for blockers and [MAIN_TREE.md](MAIN_TREE.md) for the pinned source inventory.

## Final bundle verification

The local validation enumerated 17 Markdown files and no other file types, resolved every relative Markdown link, and found zero broken links. Final git status --porcelain=v1 returned no entries; HEAD remained 91c22b0d92de38968686749fd6f3aeecf6336ff5. No tracked checkout content changed. These checks validate the document bundle and preservation boundary, not application behavior.
