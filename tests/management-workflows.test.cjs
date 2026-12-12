// Generated from tests/management-workflows.test.cts by npm run compile.
'use strict';
Object.defineProperty(exports, "__esModule", { value: true });
const test = require('node:test');
const assert = require('node:assert/strict');
const { saveRecord } = require('../app/record-saving.cjs');
const { selectPaperBackup, mergePaperBackup } = require('../app/paper-backup.cjs');
function workspace() {
    return {
        rev: 1,
        papers: [{ id: 'A' }, { id: 'B' }],
        chapters: [
            { id: 'a1', paperId: 'A' },
            { id: 'b1', paperId: 'B' },
        ],
        tasks: [],
        sources: [],
        tools: [],
        opportunities: [],
        files: [],
        deletedFiles: [],
        notes: [],
        submissions: [],
        requirements: [],
        analyses: [],
        activity: [],
        drafts: [],
    };
}
test('a stale editor cannot recreate a removed record or clear its recovery draft', () => {
    const state = workspace();
    for (const kind of [
        'papers',
        'chapters',
        'tasks',
        'sources',
        'notes',
        'tools',
        'opportunities',
        'submissions',
        'requirements',
    ]) {
        state.drafts.push({ key: kind, data: { title: 'edited text' } });
        const before = structuredClone(state);
        assert.throws(() => saveRecord(state, {
            kind,
            data: { id: 'gone', title: 'edited text' },
            baseline: { id: 'gone', title: 'original' },
            draftKey: kind,
        }));
        assert.deepEqual(state, before);
    }
    saveRecord(state, { kind: 'notes', data: { id: 'new', paperId: 'A', title: 'New note' } });
    assert.equal(state.notes[0].title, 'New note');
});
test('task saves reject concurrent dependency cycles, premature completion and reversed merged dates', () => {
    const state = workspace();
    const first = { id: 'first', paperId: 'A', status: 'לביצוע', start: '2026-12-01', due: '2026-12-20' };
    const second = { id: 'second', paperId: 'A', status: 'לביצוע' };
    state.tasks.push({ ...first }, { ...second });
    const change = (baseline, fields) => saveRecord(state, { kind: 'tasks', baseline, data: { id: baseline.id, ...fields } });
    change(first, { dependency: 'second', due: '2026-12-10' });
    const saved = structuredClone(state);
    assert.throws(() => change(second, { dependency: 'first' }), /מעגלית/);
    assert.throws(() => change(first, { status: 'הושלם' }), /להשלים קודם/);
    assert.throws(() => change(first, { start: '2026-12-15' }), /מועד הסיום/);
    assert.deepEqual(state, saved);
    change(second, { status: 'הושלם' });
    change(first, { status: 'הושלם' });
    assert.equal(state.tasks[0].status, 'הושלם');
});
test('project backup round-trips legacy chapter-only files and recycled versions', () => {
    const state = workspace();
    const active = {
        id: 'current',
        chapterId: 'a1',
        name: 'עברית.csv',
        versionGroupId: 'old',
        versionNumber: 2,
    };
    const recycled = {
        id: 'old',
        chapterId: 'a1',
        name: 'العربية.csv',
        versionGroupId: 'old',
        versionNumber: 1,
    };
    state.files.push(active, { id: 'other', chapterId: 'b1', name: 'Other study' }, { id: 'general', name: 'General' });
    state.deletedFiles.push(recycled);
    const before = structuredClone(state);
    const archive = selectPaperBackup(state, 'A');
    assert.deepEqual(archive.files, [active]);
    assert.deepEqual(archive.deletedFiles, [recycled]);
    assert.deepEqual(state, before);
    const target = workspace();
    target.files.push(before.files[1]);
    const restored = mergePaperBackup(target, archive, 'A');
    assert.deepEqual(restored.files, [before.files[1], active]);
    assert.deepEqual(restored.deletedFiles, [recycled]);
    target.files.push({ ...active, chapterId: 'b1' });
    assert.throws(() => mergePaperBackup(target, archive, 'A'), /מחקר אחר/);
    assert.equal(target.files[1].chapterId, 'b1');
});
