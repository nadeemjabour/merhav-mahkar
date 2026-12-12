// Generated from test-mcp-study-work.cts by npm run compile.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const assert = require('node:assert/strict');
const test = require('node:test');
const { saveRecord } = require('./app/record-saving.cjs');
const { buildStudyTools, readStudyTool, studyWriteKind, prepareStudyWrite, studyResult, } = require('./mcp-study-work.cjs');
const stamp = '2026-05-18T12:00:00Z';
class McpError extends Error {
    constructor(code, message) {
        super(message);
        this.code = code;
    }
}
function fixture() {
    return {
        papers: [{ id: 'a' }, { id: 'b' }],
        chapters: [
            { id: 'ca', paperId: 'a' },
            { id: 'cb', paperId: 'b' },
        ],
        notes: [
            { id: 'na', paperId: 'a', title: 'Meeting', content: 'agenda', chapterId: 'ca', updated: stamp },
            { id: 'nb', paperId: 'b', title: 'Other' },
            { id: 'nx', paperId: 'a', sensitive: true },
            { id: 'nc', paperId: 'a', chapterId: 'cb' },
        ],
        tools: [
            { id: 't', paperIds: ['a', 'b'], name: 'Shared form', measures: 'efficacy' },
            { id: 'u', paperId: 'a', name: 'Legacy form' },
            { id: 'v', paperIds: ['b'], name: 'Other form' },
            { id: 'f', paperIds: ['a'], fileId: 'private' },
        ],
        opportunities: [
            { id: 'o', title: 'Call', paperIds: ['a'], due: '2026-10-01', updated: stamp },
            { id: 'shared', paperId: 'b', paperIds: ['a'], link: 'https://example.com/?token=private' },
        ],
        files: [{ id: 'private', paperId: 'a', sensitive: true }],
        activity: [
            { id: 'm', paperId: 'a', manual: true, type: 'milestone', date: stamp, message: 'Review day' },
            { id: 'file-event', paperId: 'a', type: 'files', message: 'Private filename' },
            { id: 'other', paperId: 'b', manual: true, type: 'milestone', message: 'Unrelated' },
        ],
    };
}
function read(state, name, args = {}) {
    return readStudyTool(state, name, { research_project_id: 'a', ...args }, McpError);
}
function write(state, name, args = {}, baseline) {
    const changes = prepareStudyWrite(state, name, { research_project_id: 'a', ...args }, { ErrorClass: McpError, baseline, stamp });
    if (changes.changed)
        saveRecord(state, { kind: changes.kind, data: changes.data, baseline: changes.current || {} });
    return studyResult(state, name, changes.data.id, 'a');
}
test('only public records linked to the selected study are listed, and no other study IDs are disclosed', () => {
    const s = fixture();
    assert.deepEqual(read(s, 'list_research_notes').records.map((x) => x.id), ['na']);
    assert.deepEqual(read(s, 'list_research_instruments').records.map((x) => x.id), ['t', 'u']);
    assert.equal(read(s, 'list_research_instruments', { record_id: 't' }).instrument.editable_in_this_project, false);
    assert.equal(read(s, 'list_research_instruments', { record_id: 't' }).instrument.paperIds, undefined);
    assert.equal(read(s, 'list_research_opportunities', { record_id: 'shared' }).opportunity.official_url, undefined);
    assert.deepEqual(read(s, 'list_research_milestones').records.map((x) => x.id), ['m']);
    assert.equal(read(s, 'list_research_instruments', { limit: 1 }).next_offset, 1);
    assert.equal(read(s, 'list_research_instruments', { limit: 1, offset: 1 }).next_offset, null);
    assert.throws(() => read(s, 'list_research_notes', { record_id: 'nb' }), { code: 'RECORD_NOT_FOUND' });
    assert.throws(() => read(s, 'list_research_notes', { research_project_id: 'missing' }), {
        code: 'PROJECT_NOT_FOUND',
    });
});
test('create/update notes through canonical saves; enforce chapter scope and optimistic version', () => {
    const s = fixture();
    const saved = write(s, 'create_research_note', {
        title: 'Decision',
        content: 'Run a pilot',
        note_type: 'החלטה',
        chapter_id: 'ca',
    }).note;
    assert.equal(saved.research_project_id, 'a');
    assert.equal(s.notes.find((x) => x.id === saved.id).chapterId, 'ca');
    assert.equal(write(s, 'update_research_note', {
        record_id: saved.id,
        expected_updated_at: saved.updated_at,
        content: 'Invite pilot participants',
    }).note.content, 'Invite pilot participants');
    assert.throws(() => write(s, 'update_research_note', { record_id: 'na', chapter_id: 'cb' }), {
        code: 'CHAPTER_NOT_FOUND',
    });
    assert.throws(() => write(s, 'update_research_note', { record_id: 'na', expected_updated_at: 'older', title: 'Stale' }), { code: 'RECORD_CHANGED' });
    assert.throws(() => write(s, 'update_research_note', { record_id: 'na', content: 'Updated' }, { content: 'stale' }), { code: 'RECORD_CHANGED' });
    assert.throws(() => write(s, 'update_research_note', { record_id: 'nx', title: 'Denied' }), {
        code: 'RECORD_NOT_FOUND',
    });
});
test('new opportunity uses native linkage and due date; shared rows cannot be modified or replayed', () => {
    const s = fixture();
    const opp = write(s, 'create_research_opportunity', {
        title: 'Issue',
        deadline: '2026-11-01',
        reminder_date: '2026-10-05',
        official_url: 'https://example.org/issue',
    }).opportunity;
    const stored = s.opportunities.find((r) => r.id === opp.id);
    assert.deepEqual(stored.paperIds, ['a']);
    assert.equal(stored.due, '2026-11-01');
    assert.equal(stored.reminder, '2026-10-05');
    assert.equal(write(s, 'update_research_opportunity', { record_id: 'o', status: 'בהכנה' }).opportunity.status, 'בהכנה');
    assert.throws(() => write(s, 'update_research_opportunity', { record_id: 'o', opens_on: '2026-11-10' }), {
        code: 'INVALID_DATES',
    });
    assert.throws(() => write(s, 'update_research_opportunity', {
        record_id: 'o',
        official_url: 'https://user:secret@example.org/a',
    }), { code: 'VALIDATION_ERROR' });
    assert.throws(() => write(s, 'update_research_opportunity', { record_id: 'shared', status: 'נדחה' }), {
        code: 'SHARED_RECORD',
    });
    stored.paperIds.push('b');
    assert.equal(studyResult(s, 'create_research_opportunity', stored.id, 'a'), null);
});
test('instrument writes match the native editor and do not change a common registry entry used by other studies', () => {
    const s = fixture();
    const result = write(s, 'create_research_instrument', {
        title: 'Pilot',
        instrument_type: 'שאלון',
        language: 'עברית',
        population: 'תלמידים',
    }).instrument;
    const stored = s.tools.find((x) => x.id === result.id);
    assert.equal(stored.name, 'Pilot');
    assert.equal(stored.type, 'שאלון');
    assert.deepEqual(stored.paperIds, ['a']);
    assert.equal(write(s, 'update_research_instrument', { record_id: 'u', measures: 'recall' }).instrument.measures, 'recall');
    assert.throws(() => write(s, 'update_research_instrument', { record_id: 't', title: 'Global rename' }), {
        code: 'SHARED_RECORD',
    });
    assert.throws(() => write(s, 'update_research_instrument', { record_id: 'v', title: 'Other' }), {
        code: 'RECORD_NOT_FOUND',
    });
});
test('schema advertises only actual persistence operations, scopes, idempotency and read-only flags', () => {
    const defs = buildStudyTools({ projectId: { type: 'string' }, idempotencyKey: { type: 'string' } });
    assert.equal(defs.length, 10);
    for (const tool of defs) {
        assert.ok(tool.inputSchema.required.includes('research_project_id'));
        assert.equal(tool.inputSchema.additionalProperties, false);
        if (studyWriteKind(tool.name)) {
            assert.ok(tool.inputSchema.required.includes('idempotency_key'));
            assert.equal(tool.annotations.readOnlyHint, false);
        }
        else
            assert.equal(tool.annotations.readOnlyHint, true);
    }
    assert.equal(readStudyTool(fixture(), 'list_unrelated', {}, McpError), null);
    assert.equal(studyWriteKind('create_calendar_entry'), null);
});
