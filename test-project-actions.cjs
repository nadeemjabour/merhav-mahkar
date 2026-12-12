// Generated from test-project-actions.cts by npm run compile.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const test = require('node:test');
const assert = require('node:assert/strict');
const { callReadTool, dispatchMcp } = require('./mcp-tasks.cjs');
const { saveRecord } = require('./app/record-saving.cjs');
function workspace() {
    return {
        rev: 1,
        papers: [
            { id: 'one', title: 'Study one', questions: 'Question A\nQuestion B' },
            { id: 'two', title: 'Other study' },
        ],
        chapters: [
            { id: 'c1', paperId: 'one', title: 'Background', content: 'A'.repeat(4100), order: 1 },
            { id: 'c2', paperId: 'two', title: 'Other chapter', content: 'Private text', order: 1 },
        ],
        tasks: [
            { id: 't1', paperId: 'one', title: 'Task A', status: 'הושלם' },
            { id: 't2', paperId: 'two', title: 'Task B' },
        ],
        sources: [
            { id: 's1', paperIds: ['one', 'two'], title: 'Shared article', findings: 'Finding A' },
            { id: 's2', chapterId: 'c1', title: 'Chapter source' },
            { id: 's3', paperId: 'two', chapterId: 'c1', title: 'Conflicting legacy link' },
            { id: 's4', paperId: 'one', sensitive: true, title: 'Sensitive source' },
        ],
        drafts: [{ key: 'local-draft', data: { content: 'Unsaved work' } }],
        activity: [],
    };
}
function transport() {
    let stored = workspace();
    let saves = 0;
    const execute = async (name, args, canWrite = true) => {
        const request = new Request('https://example.test/mcp', {
            method: 'POST',
            body: JSON.stringify({
                jsonrpc: '2.0',
                id: 1,
                method: 'tools/call',
                params: { name, arguments: args },
            }),
        });
        const response = await dispatchMcp(request, { id: 'researcher', email: '', canWrite }, {
            readState: async () => ({ s: structuredClone(stored), etag: stored.rev }),
            writeState: async (state, etag) => {
                if (stored.rev !== etag)
                    throw Object.assign(Error('Conflict'), { code: 'STATE_CONFLICT' });
                state.rev++;
                stored = structuredClone(state);
                saves++;
                return state;
            },
            saveRecord,
        });
        return (await response.json()).result.structuredContent;
    };
    return { execute, stored: () => stored, saves: () => saves };
}
test('overview, source selection and chapter continuation stay within the selected project', () => {
    const state = workspace();
    const read = (args = {}) => callReadTool(state, 'get_research_context', { research_project_id: 'one', ...args });
    assert.deepEqual(read().profile.research_questions, ['Question A', 'Question B']);
    assert.deepEqual(read().counts, {
        tasks: 1,
        completed_tasks: 1,
        chapters: 1,
        written_chapters: 1,
        sources: 2,
    });
    const page = read({ section: 'sources', limit: 1 });
    assert.equal(page.sources[0].findings, 'Finding A');
    assert.equal(read({ section: 'sources', offset: page.next_offset }).sources[0].id, 's2');
    const [chapter] = read({ section: 'chapters' }).chapters;
    assert.equal(chapter.next_content_offset, 4000);
    const [rest] = read({
        section: 'chapters',
        chapter_id: chapter.id,
        content_offset: chapter.next_content_offset,
    }).chapters;
    assert.equal(chapter.content + rest.content, state.chapters[0].content);
    assert.equal(rest.next_content_offset, null);
    assert.throws(() => read({ section: 'chapters', chapter_id: 'c2' }), { code: 'CHAPTER_NOT_FOUND' });
    assert.throws(() => read({ section: 'chapters', content_offset: 10 }), { code: 'VALIDATION_ERROR' });
    assert.throws(() => read({ research_project_id: 'absent' }), { code: 'PROJECT_NOT_FOUND' });
    assert.throws(() => callReadTool(state, 'get_research_context', {}), { code: 'VALIDATION_ERROR' });
});
test('a draft is a new editable chapter and a concurrent replay cannot duplicate it', async () => {
    const db = transport();
    const before = structuredClone(db.stored());
    const args = {
        research_project_id: 'one',
        parent_chapter_id: 'c1',
        title: 'Draft',
        content: 'Draft text\nSecond paragraph.',
        idempotency_key: 'draft-test-1',
    };
    const save = (overrides) => db.execute('create_research_draft', { ...args, ...overrides });
    assert.equal((await save({ parent_chapter_id: 'c2' })).error_code, 'CHAPTER_NOT_FOUND');
    assert.equal((await save({ research_project_id: 'missing' })).error_code, 'PROJECT_NOT_FOUND');
    assert.equal((await db.execute('create_research_draft', args, false)).error_code, 'READ_ONLY');
    assert.equal(db.saves(), 0);
    const results = await Promise.all([save(), save()]);
    assert(results.every((row) => row.saved));
    assert.equal(results.filter((row) => row.replayed).length, 1);
    assert.equal(db.saves(), 1);
    assert.deepEqual(db.stored().chapters.slice(0, 2), before.chapters);
    assert.deepEqual(db.stored().drafts, before.drafts);
    assert.deepEqual(db.stored().papers[1], before.papers[1]);
    const { chapter } = results[0];
    assert.equal(chapter.research_project_id, 'one');
    assert.equal(chapter.parent_chapter_id, 'c1');
    assert.equal(chapter.editor_path, '/#paper/one/chapters/' + chapter.id);
    const read = await db.execute('get_research_context', { research_project_id: 'one', section: 'chapters', chapter_id: chapter.id }, false);
    assert.equal(read.chapters[0].content, args.content);
    assert.equal((await save({ content: 'Different draft' })).error_code, 'IDEMPOTENCY_CONFLICT');
    assert.equal(db.stored().activity.length, 1);
    assert.equal(db.stored().activity[0].paperId, 'one');
});
test('task lookups and updates honor project scope while older clients can still use a task ID', async () => {
    const db = transport();
    const read = { task_id: 't2', research_project_id: 'one' };
    const update = { ...read, status: 'completed', idempotency_key: 'task-guard-1' };
    assert.equal((await db.execute('get_research_task', read)).error_code, 'TASK_NOT_FOUND');
    assert.equal((await db.execute('update_research_task', update)).error_code, 'TASK_NOT_FOUND');
    assert.equal(db.saves(), 0);
    assert.equal((await db.execute('get_research_task', { task_id: 't2' })).task.research_project_id, 'two');
    assert.equal((await db.execute('update_research_task', { ...update, research_project_id: 'two' })).task.status, 'הושלם');
});
