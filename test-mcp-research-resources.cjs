// Generated from test-mcp-research-resources.cts by npm run compile.
'use strict';
Object.defineProperty(exports, "__esModule", { value: true });
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readResource, prepareSourceWrite, sourceWriteResult } = require('./app/mcp-research-resources.cjs');
const { saveRecord } = require('./app/record-saving.cjs');
class ToolError extends Error {
    constructor(code, message, details) {
        super(message);
        this.code = code;
        this.details = details;
    }
}
const options = { ErrorClass: ToolError };
const args = { research_project_id: 'A' };
function sample() {
    return {
        papers: [{ id: 'A' }, { id: 'B' }],
        chapters: [
            { id: 'CA', paperId: 'A' },
            { id: 'CB', paperId: 'B' },
        ],
        sources: [
            { id: 'a', title: 'A study', doi: '10.1234/abc', paperIds: ['A'], status: 'בקריאה' },
            { id: 'b', title: 'Other study', paperId: 'B', chapterId: 'CA' },
            { id: 'shared', title: 'Shared study', paperIds: ['B', 'A'] },
            { id: 'legacy', title: 'Legacy study', chapterId: 'CA' },
            { id: 'private', title: 'Internal study', paperId: 'A', sensitive: true },
        ],
        files: [
            {
                id: 'a1',
                paperId: 'A',
                name: 'table.csv',
                versionGroupId: 'a1',
                versionNumber: 1,
                latest: false,
                storageKey: 'do-not-return',
            },
            {
                id: 'a2',
                paperId: 'A',
                name: 'table-final.csv',
                versionGroupId: 'a1',
                versionNumber: 2,
                latest: true,
            },
            { id: 'solo', paperId: 'A', name: 'table.csv' },
            { id: 'other', paperId: 'B', name: 'table.csv' },
            { id: 'f1', paperId: 'A', name: 'confidential.pdf', versionGroupId: 'priv' },
            ...['w1', 'w2', 'ar'].map((id, index) => ({
                id,
                paperId: 'A',
                chapterId: 'CA',
                name: index === 2 ? 'draft.pdf' : 'draft.docx',
                category: 'טיוטות ופרקים',
                generated: true,
                latest: index > 0,
            })),
        ],
        deletedFiles: [{ id: 'gone', paperId: 'A', versionGroupId: 'priv', sensitive: true }],
        activity: [],
        drafts: [],
    };
}
const read = (s, name, extra = {}) => readResource(s, name, { ...args, ...extra }, ToolError);
const prepare = (s, name, extra = {}, control = {}) => prepareSourceWrite(s, name, { ...args, ...extra }, { ...options, ...control });
test('source visibility follows selected explicit, multi-project and legacy chapter-only links; status filter and bounded notes', () => {
    const s = sample();
    assert.deepEqual(new Set(read(s, 'list_research_sources').sources.map((row) => row.id)), new Set(['a', 'shared', 'legacy']));
    assert.deepEqual(read(s, 'list_research_sources', { reading_status: 'reading', query: 'sTuDy' }).sources.map((row) => row.id), ['a']);
    assert.equal(read(s, 'list_research_sources', { limit: 1 }).next_offset, 1);
    s.sources[0].findings = 'z'.repeat(1540);
    assert.equal(read(s, 'get_research_source', { source_id: 'a' }).source.findings.length, 1500);
    assert.equal(read(s, 'get_research_source', { source_id: 'a', text_offset: 1500 }).source.findings.length, 40);
    for (const source_id of ['b', 'private'])
        assert.throws(() => read(s, 'get_research_source', { source_id }), { code: 'SOURCE_NOT_FOUND' });
    assert.throws(() => read(s, 'list_research_sources', { research_project_id: 'missing' }), {
        code: 'PROJECT_NOT_FOUND',
    });
    assert.deepEqual(sourceWriteResult(s, 'private', 'A'), null);
});
test('create and update through the UI record saver preserve canonical fields, notes and reading status', () => {
    const s = sample();
    const create = prepare(s, 'create_research_source', {
        title: 'Reading',
        year: '2025',
        doi: 'https://doi.org/10.9999/MyStudy',
        url: 'https://example.org/research',
        reading_notes: 'hello',
    });
    saveRecord(s, create);
    const source_id = create.data.id;
    const row = s.sources.find((row) => row.id === source_id);
    assert.deepEqual(row.paperIds, ['A']);
    assert.equal(Object.hasOwn(row, 'paperId'), false);
    assert.equal(row.doi, '10.9999/mystudy');
    assert.equal(row.changes, 'hello');
    assert.equal(row.status, 'טרם נקרא');
    const update = prepare(s, 'update_research_source', {
        source_id,
        reading_status: 'analyzed',
        findings: 'A finding',
        expected_updated_at: row.updated,
    });
    saveRecord(s, { ...update, baseline: update.current });
    assert.equal(read(s, 'get_research_source', { source_id }).source.findings, 'A finding');
    assert.equal(sourceWriteResult(s, source_id, 'A').source.reading_status, 'נותח');
    assert.equal(sourceWriteResult(s, source_id, 'B'), null);
    assert.equal(prepare(s, 'update_research_source', { source_id, reading_status: 'analyzed' }).changed, false);
    s.sources.find((source) => source.id === source_id).paperIds = ['B'];
    assert.equal(sourceWriteResult(s, source_id, 'A'), null);
});
test('source updates reject cross-project, sensitive, shared, duplicate and concurrent edits, permitting independent field changes', () => {
    const s = sample();
    for (const source_id of ['private', 'b'])
        assert.throws(() => prepare(s, 'update_research_source', { source_id, findings: 'x' }), {
            code: 'SOURCE_NOT_FOUND',
        });
    assert.throws(() => prepare(s, 'update_research_source', { source_id: 'shared', findings: 'x' }), {
        code: 'SHARED_SOURCE',
    });
    assert.throws(() => prepare(s, 'create_research_source', { title: 'New title', doi: 'https://doi.org/10.1234/ABC' }), { code: 'DUPLICATE_SOURCE' });
    assert.throws(() => prepare(s, 'update_research_source', { source_id: 'legacy', doi: '10.1234/ABC' }), {
        code: 'DUPLICATE_SOURCE',
    });
    assert.throws(() => prepare(s, 'create_research_source', { title: 'X', url: 'javascript:alert(1)' }), {
        code: 'VALIDATION_ERROR',
    });
    assert.throws(() => prepare(s, 'create_research_source', { title: 'X', url: 'https://username:password@example.org/' }), { code: 'VALIDATION_ERROR' });
    assert.throws(() => prepare(s, 'update_research_source', { source_id: 'a', findings: 'x', expected_updated_at: 'old' }), { code: 'RECORD_CHANGED' });
    const baseline = { ...s.sources[0] };
    s.sources[0].findings = 'intervening';
    assert.throws(() => prepare(s, 'update_research_source', { source_id: 'a', findings: 'x' }, { baseline }), {
        code: 'RECORD_CHANGED',
    });
    assert.equal(prepare(s, 'update_research_source', { source_id: 'a', reading_notes: 'x' }, { baseline }).data.changes, 'x');
});
test('files return only scoped visible metadata, with explicit versions, legacy files and generated exports in separate families', () => {
    const s = sample();
    assert.equal(read(s, 'list_research_files').total, 4);
    assert.equal(read(s, 'list_research_files', { query: 'table.csv' }).total, 2);
    assert.equal(read(s, 'list_research_files', { limit: 2, offset: 0 }).next_offset, 2);
    const family = read(s, 'get_research_file_versions', { file_id: 'a1' }).versions;
    assert.deepEqual(family.map((row) => row.id), ['a2', 'a1']);
    assert.deepEqual(family.map((row) => row.is_current), [true, false]);
    assert.equal(Object.hasOwn(family[1], 'storageKey'), false);
    assert.equal(read(s, 'get_research_file_versions', { file_id: 'solo' }).versions[0].is_current, null);
    assert.deepEqual(read(s, 'get_research_file_versions', { file_id: 'w1' }).versions.map((row) => row.id), ['w2', 'w1']);
    for (const file_id of ['f1', 'other', 'gone'])
        assert.throws(() => read(s, 'get_research_file_versions', { file_id }), { code: 'FILE_NOT_FOUND' });
});
