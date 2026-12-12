// Generated from app/test-paper-backup.cts by npm run compile.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const assert = require('node:assert/strict'), { selectPaperBackup, mergePaperBackup } = require('./paper-backup.cjs');
const s = {
    papers: [
        { id: 'p1', title: 'אחד', workingFileId: 'f1' },
        { id: 'p2', title: 'שניים' },
    ],
    chapters: [
        { id: 'c1', paperId: 'p1', fileId: 'shared-file' },
        { id: 'c2', paperId: 'p2', content: 'לא לשנות' },
    ],
    tasks: [],
    notes: [],
    submissions: [],
    requirements: [],
    analyses: [],
    tools: [
        { id: 'tool', paperIds: ['p1', 'p2'], parentId: 'parent' },
        { id: 'parent', paperIds: ['p2'], fileId: 'shared-file' },
    ],
    sources: [{ id: 'source', paperIds: ['p1', 'p2'] }],
    opportunities: [],
    files: [
        { id: 'f1', paperId: 'p1' },
        { id: 'f-old', paperId: 'p1', latest: false },
        { id: 'shared-file', paperId: 'p2' },
        { id: 'private-p2', paperId: 'p2' },
    ],
    activity: [
        { id: 'a1', paperId: 'p1' },
        { id: 'a2', paperId: 'p2' },
    ],
    drafts: [
        { key: 'papers:p1:p1', data: { title: 'טיוטה' } },
        { key: 'papers:p2:p2', data: { title: 'אחר' } },
    ],
    legacySnapshots: [{ id: 'all-old-data' }],
    rev: 5,
};
const backup = selectPaperBackup(s, 'p1');
assert.equal(backup.papers.length, 1);
assert.deepEqual(backup.sources[0].paperIds, ['p1']);
assert.equal(backup.tools.length, 2);
assert.equal(backup.files.length, 3);
assert.ok(!backup.files.some((f) => f.id === 'private-p2'));
assert.equal(backup.files.find((f) => f.id === 'shared-file').paperId, '');
assert.equal(backup.legacySnapshots.length, 0);
assert.equal(backup.drafts.length, 1);
s.papers[0].title = 'עודכן';
s.papers[1].title = 'מאמר שני מעודכן';
s.sources[0].title = 'מקור משותף מעודכן';
s.chapters.push({ id: 'new-section', paperId: 'p1' });
const merged = mergePaperBackup(s, backup, 'p1');
assert.equal(merged.papers.find((p) => p.id === 'p1').title, 'אחד');
assert.equal(merged.papers.find((p) => p.id === 'p2').title, 'מאמר שני מעודכן');
assert.equal(merged.chapters.find((c) => c.id === 'c2').content, 'לא לשנות');
assert.ok(merged.chapters.some((c) => c.id === 'new-section'));
assert.equal(merged.files.find((f) => f.id === 'shared-file').paperId, 'p2');
assert.equal(merged.sources[0].title, 'מקור משותף מעודכן');
assert.deepEqual(merged.sources[0].paperIds, ['p1', 'p2']);
assert.throws(() => selectPaperBackup(s, 'unknown'));
console.log('PASS: article-only backup includes versions and shared dependencies, excludes unrelated material, and merges without replacing other articles.');
