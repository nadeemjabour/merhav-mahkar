# Preservation fixes — F01, F02 and F03

Date: 2026-12-11. Authorized follow-up to M02, based on its local commit
`c6251a654e52d54a5e552a14bd56ed367ffcc814`. Audited main remains
`0abf419fd2635a4e5cc03dee6b4e5a2b786b2c44`.

The user's “ok” followed the proposal to fix restore recovery, complete scoped
study backups and reject links to nonexistent studies. It was acknowledged as
M02 acceptance and authorization of these three fixes. M03 has not started.

## F01 — Restore publishes a consistent snapshot

The Worker previously saved records, deleted current chats and then wrote
restored chats. A later chat failure left records restored and conversations
unavailable. Its safety snapshot omitted conversations.

The Worker now writes immutable conversation objects under
`chats/generations/<uuid>/<encoded conversation id>`. The existing `state.json`
contains an internal `conversationObjectKeys` map. Its existing conditional
write publishes the records, staged file references and conversation references
together. Existing fixed chat keys remain readable when no pointer exists.
The Supabase adapter already treats `chats/` as document storage; no SQL schema
or adapter change is required by this patch.

Every cloud chat write also stages an immutable object and conditionally
publishes its pointer. This closes the race between a restore and a concurrent
chat. A losing writer reports a conflict. Chat writes preserve the public record
revision while changing the storage ETag. Generic state saves retain the server's
current pointers. Backup-supplied pointers are ignored, and exported ZIPs contain
portable conversation data without the pointer map.

Before publication, restore writes a unique safety snapshot containing the old
state and all currently visible general/study conversations. Old file objects
and chat objects are retained. Failed staging can leave unpublished objects;
this change deliberately performs no automatic cleanup.

The local SQLite server retains its existing state/chat transaction. Conversation
validation now precedes file writes. Explicit empty scoped conversations clear
the selected chat inside that transaction. Files already on disk are accepted
only when their bytes match, and safety snapshots use unique filenames with
exclusive creation.

For both servers, an absent `conversations` field preserves current chats for
legacy backups. An explicit array replaces chats within the backup scope;
an empty array clears that scope. Foreign, duplicate and malformed conversation
records are rejected.

## F02 — Study backup includes supported source links

Scoped selection now uses the existing source UI's `paperId`, `paperIds` and
`chapterId` association rules for sources, tools and publication opportunities.
Referenced files and tool ancestors are included. Export copies remove foreign
study/chapter associations; the original state is not mutated.

Merging a shared record preserves its current content when it also belongs to
another study through any supported association. Study-specific record ID
collisions with another study are rejected. This protects unrelated records
during the newly complete backup round trip.

## F03 — Persistence rejects new orphan study links

Cloud and local state saves validate explicit `paperId` and `paperIds` references
across chapters, tasks, notes, files/recycled files, tools, sources, opportunities,
submissions, requirements, analyses and qualitative interviews. The cloud save
boundary also covers record/MCP writes, restore and initial migration.

New references to nonexistent studies, malformed new study-link arrays, and
removing a study while leaving valid child study links are rejected. Unchanged
invalid links already present on the same legacy record can survive unrelated
edits; unknown fields and research text are not rewritten. This is a bounded
study-reference check, not a complete graph/schema migration. Existing dedicated
chapter, task dependency and qualitative validators remain in place.

## Validation

- Locked clean install: passed; no package or lockfile changes from M02.
- Strict scoped TypeScript: passed.
- Syntax: 130 JavaScript files and four rendered browser scripts passed.
- Worker/Vercel build and full suite: 110 tests passed, zero failures/skips.
- The 24 added test results include injected file/chat/safety/publication failures,
  both concurrent chat/restore orderings, lost publication acknowledgement,
  explicit empty/legacy chats, scoped source/file preservation and orphan rejection.
- A synthetic SQLite trigger fails chat insertion after state save and chat
  deletion, verifying that the real local transaction rolls both changes back.

All mutation tests use synthetic memory storage or isolated ignored SQLite/file
directories with cloud credentials removed. No real workspace was restored or
edited. Existing scientific/authentication/UI implementations and dependencies
are outside this patch. Full logs are in the sibling preservation review bundle.

## Operational limits and recovery

This branch has not been pushed, merged or deployed. Real hosted R2/Supabase
behavior and the missing cloud schema/policy prerequisites from M01 F06 remain
unverified; passing local mocks does not close that finding. Remote CI/Linux
execution is also pending.

If a storage connection fails after a successful conditional publication, the
request can report an error even though the complete new snapshot is visible.
The old snapshot and objects remain recoverable. Inspect the current state and
safety snapshot before any retry or recovery; do not blindly roll back a write
whose acknowledgement was lost.

The retained safety JSON contains old file metadata/object keys and conversation
bodies. Recovery must include the corresponding retained file bytes. Rehearse a
full backup/recovery in an authorized disposable hosted workspace before release.
No new recovery interface or production recovery operation is supplied here.

Code rollback after hosted adoption needs special care: the earlier Worker reads
only fixed chat keys and would ignore new generation pointers. Retain the patched
reader, or perform a separately reviewed consistent conversion of pointed chats
before reverting that reader. No such conversion or cutover was executed.

Generation objects add storage and an extra conditional state write per cloud
chat. Retention/cleanup policy is a future operational decision; no stored object
is deleted by the new cloud restore path. Aurora, HE/AR/EN RTL/LTR, light/dark and
the frozen six-stage qualitative scope remain unchanged.
