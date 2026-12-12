'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const { dispatchMcp } = require('./mcp-tasks.cjs');
const { saveRecord } = require('./app/record-saving.cjs');

const initial = () => ({
  rev: 1,
  papers: [
    { id: 'one', title: 'Study one' },
    { id: 'two', title: 'Study two' },
  ],
  chapters: [
    { id: 'chapter', paperId: 'one', title: 'Intro', content: 'initial', order: 1 },
    { id: 'other', paperId: 'two', title: 'Other chapter', content: 'untouched', order: 1 },
  ],
  files: [],
  activity: [],
  drafts: [] as Record<string, unknown>[],
  sources: [],
  analyses: [] as Record<string, unknown>[],
  tasks: [],
  notes: [],
  tools: [],
  requirements: [],
  opportunities: [],
  submissions: [],
});
const editor = { id: 'editor', email: '', canWrite: true };
const reader = { id: 'reader', email: '', canWrite: false };
const rpc = (method: string, params: object, headers = {}) =>
  new Request('https://example.test/mcp', {
    method: 'POST',
    headers,
    body: JSON.stringify({ id: 1, jsonrpc: '2.0', method, params }),
  });

function transport() {
  let saved = initial(),
    writes = 0,
    reads = 0,
    beforeWrite: ((state: ReturnType<typeof initial>) => void) | null;
  const server = {
    readState: async () => {
      reads++;
      return { s: structuredClone(saved), etag: saved.rev };
    },
    writeState: async (state: ReturnType<typeof initial>, expected: number) => {
      if (beforeWrite) {
        const update = beforeWrite;
        beforeWrite = null;
        update(saved);
        saved.rev++;
      }
      if (expected !== saved.rev)
        throw Object.assign(Error('concurrent revision'), { code: 'STATE_CONFLICT' });
      saved = structuredClone(state);
      saved.rev++;
      writes++;
      return structuredClone(saved);
    },
    saveRecord,
    oauthScope: 'email',
    workspaceOrigin: 'https://example.test',
  };
  const invoke = (method: string, params: object, principal: typeof editor | null) =>
    dispatchMcp(rpc(method, params), principal, server);
  const call = async (name: string, args: object, principal = editor) => {
    const r = await invoke('tools/call', { name, arguments: args }, principal);
    assert.equal(r.status, 200);
    const result = (await r.json()).result;
    return result.structuredContent;
  };
  return {
    invoke,
    call,
    state: () => saved,
    writes: () => writes,
    reads: () => reads,
    onWrite: (callback: (state: ReturnType<typeof initial>) => void) => {
      beforeWrite = callback;
    },
  };
}
const chapter = {
  research_project_id: 'one',
  chapter_id: 'chapter',
  expected_updated_at: null,
  content: 'Updated chapter\nwith two lines.',
  idempotency_key: 'chapter-request-01',
};
const source = { research_project_id: 'one', title: 'Read this study', idempotency_key: 'source-request-01' };
const analysis = {
  research_project_id: 'one',
  title: 'Plan',
  question: 'Are scores related?',
  outcome: 'score',
  predictor: 'rating',
  outcome_scale: 'ratio',
  predictor_scale: 'ordinal',
  method: 'spearman',
  idempotency_key: 'analysis-request-01',
};

test('chapter updates persist in the selected editor and reject stale, foreign, moved or unpublished drafts', async () => {
  const db = transport(),
    otherBefore = structuredClone(db.state().chapters[1]);
  const read = async () =>
    (
      await db.call(
        'get_research_context',
        { research_project_id: 'one', section: 'chapters', chapter_id: 'chapter' },
        reader,
      )
    ).chapters[0];
  assert.equal((await read()).updated_at, null);
  const noExpected: Partial<typeof chapter> = { ...chapter };
  delete noExpected.expected_updated_at;
  assert.equal((await db.call('update_research_draft', noExpected)).error_code, 'VALIDATION_ERROR');
  assert.equal(
    (await db.call('update_research_draft', { ...chapter, chapter_id: 'other' })).error_code,
    'CHAPTER_NOT_FOUND',
  );
  const result = await db.call('update_research_draft', chapter);
  assert.equal(result.saved, true, JSON.stringify(result));
  assert.equal(result.updated, true);
  assert.equal(result.workspace_links.chapter, 'https://example.test/#paper/one/chapters/chapter');
  assert.equal((await read()).content, chapter.content);
  const replay = await db.call('update_research_draft', chapter);
  assert.equal(replay.replayed, true);
  assert.equal(db.writes(), 1);
  assert.equal(
    (await db.call('update_research_draft', { ...chapter, content: 'different' })).error_code,
    'IDEMPOTENCY_CONFLICT',
  );
  assert.equal(
    (
      await db.call('update_research_draft', {
        ...chapter,
        content: 'stale',
        idempotency_key: 'stale-chapter-01',
      })
    ).error_code,
    'RECORD_CHANGED',
  );
  const fresh = {
    ...chapter,
    expected_updated_at: (await read()).updated_at,
    idempotency_key: 'fresh-chapter-01',
    content: 'next',
  };
  db.state().drafts.push({
    key: 'chapter-writing:one:chapter:someone',
    date: '2026-12-15',
    data: { content: 'unsaved collaborator edit' },
  });
  assert.equal((await db.call('update_research_draft', fresh)).error_code, 'PENDING_CHAPTER_DRAFT');
  assert.equal(db.state().drafts.length, 1);
  assert.deepEqual(db.state().chapters[1], otherBefore);
  db.state().chapters[0].paperId = 'two';
  assert.equal((await db.call('update_research_draft', chapter)).error_code, 'IDEMPOTENCY_RESULT_MISSING');
});
test('concurrent external chapter changes survive a storage retry even for unstamped legacy content', async () => {
  const db = transport();
  db.onWrite((state: ReturnType<typeof initial>) => {
    state.chapters[0].content = 'External edit';
  });
  assert.equal((await db.call('update_research_draft', chapter)).error_code, 'RECORD_CHANGED');
  assert.equal(db.state().chapters[0].content, 'External edit');
  assert.equal(db.writes(), 0);
  db.onWrite((state: ReturnType<typeof initial>) => {
    state.chapters[0].paperId = 'two';
  });
  assert.equal((await db.call('update_research_draft', chapter)).error_code, 'CHAPTER_NOT_FOUND');
  assert.equal(db.writes(), 0);
});
test('sources and analyses use confirmed receipts, respect study scope, and share the viewer/editor boundary', async () => {
  const db = transport();
  const list = async (principal: typeof editor) =>
    (await (await db.invoke('tools/list', {}, principal)).json()).result.tools;
  const writeNames = [
    'create_research_source',
    'update_research_source',
    'create_research_analysis_plan',
    'update_research_analysis_plan',
    'update_research_draft',
  ];
  const viewerTools = await list(reader),
    editTools = await list(editor);
  for (const name of writeNames) {
    assert(editTools.some((tool: import('./contracts/mcp.js').Tool) => tool.name === name));
    assert(!viewerTools.some((tool: import('./contracts/mcp.js').Tool) => tool.name === name));
    assert.equal((await db.call(name, {}, reader)).error_code, 'READ_ONLY');
  }
  assert.equal(
    (
      await db.invoke(
        'tools/call',
        { name: 'list_research_sources', arguments: { research_project_id: 'one' } },
        null,
      )
    ).status,
    403,
  );
  assert.equal(db.reads(), 0);
  assert.equal(db.writes(), 0);
  const added = await db.call('create_research_source', source);
  assert.equal(added.saved, true, JSON.stringify(added));
  assert.equal(added.source.research_project_id, 'one');
  assert.equal((await db.call('create_research_source', source)).replayed, true);
  const edit = {
    ...source,
    source_id: added.source.id,
    reading_status: 'read',
    reading_notes: 'Read in full',
    idempotency_key: 'source-request-02',
  };
  assert.equal((await db.call('update_research_source', edit)).saved, true);
  assert.equal((await db.call('update_research_source', edit)).replayed, true);
  assert.equal(
    (await db.call('get_research_source', { research_project_id: 'one', source_id: added.source.id }, reader))
      .source.reading_notes,
    'Read in full',
  );
  assert.equal(
    (await db.call('get_research_source', { research_project_id: 'two', source_id: added.source.id }, reader))
      .error_code,
    'SOURCE_NOT_FOUND',
  );
  const planned = await db.call('create_research_analysis_plan', analysis);
  assert.equal(planned.saved, true, JSON.stringify(planned));
  assert.equal((await db.call('create_research_analysis_plan', analysis)).replayed, true);
  assert.equal(
    (await db.call('create_research_analysis_plan', { ...analysis, question: 'Changed question' }))
      .error_code,
    'IDEMPOTENCY_CONFLICT',
  );
  assert.equal(
    (await db.call('get_research_analysis', { research_project_id: 'one', section: 'plans' }, reader)).plans
      .length,
    1,
  );
  assert.equal(
    (await db.call('get_research_analysis', { research_project_id: 'two', section: 'plans' }, reader)).plans
      .length,
    0,
  );
  assert.equal(db.writes(), 3);
});
test('analysis plan updates validate the merged method and variables and leave other records untouched', async () => {
  const db = transport();
  const created = await db.call('create_research_analysis_plan', analysis);
  const planId = created.analysis_plan.id;
  const stored = db.state().analyses[0];
  stored.notes = 'Researcher notes to retain';
  stored.assumptions = 'Researcher-defined inclusion criteria';
  const untouched = [
    { ...stored, id: 'foreign', paperId: 'two' },
    { ...stored, id: 'hidden', sensitive: true },
    { ...stored, id: 'archived', archivedAt: '2026-01-01' },
    { id: 'legacy', paperId: 'one', method: 'ראיונות' },
    { ...stored, id: 'result', type: 'statistics_result' },
    { ...stored, id: 'reused-id', paperId: 'two' },
    { ...stored, id: 'reused-id', paperId: 'one' },
  ];
  db.state().analyses.push(...structuredClone(untouched));
  const scope = { research_project_id: 'one', plan_id: planId, idempotency_key: 'analysis-update-01' };
  const update = (changes: object) => db.call('update_research_analysis_plan', { ...scope, ...changes });
  for (const id of [...untouched.map((row) => row.id), 'absent']) {
    assert.equal((await update({ plan_id: id, title: 'Wrong target' })).error_code, 'ANALYSIS_NOT_FOUND', id);
  }
  assert.equal(
    (await update({ research_project_id: 'two', title: 'Wrong study' })).error_code,
    'ANALYSIS_NOT_FOUND',
  );
  for (const changes of [
    {},
    { method: 'unsupported' },
    { method: 'pearson' },
    { outcome: analysis.predictor },
    { predictor: '  ' },
  ]) {
    assert.equal((await update(changes)).error_code, 'VALIDATION_ERROR', JSON.stringify(changes));
  }
  assert.equal(db.writes(), 1);
  const changes = {
    method: 'pearson',
    predictor_scale: 'interval',
    outcome: 'Final score',
    question: 'How are the final scores related?',
  };
  const changed = await update(changes);
  assert.equal(changed.updated, true, JSON.stringify(changed));
  assert.equal(changed.analysis_plan.id, planId);
  const read = await db.call(
    'get_research_analysis',
    { research_project_id: 'one', record_id: planId, section: 'plans' },
    reader,
  );
  assert.deepEqual(read.plans, [changed.analysis_plan]);
  assert.equal(read.plans[0].method, 'pearson');
  assert.equal(read.plans[0].title, analysis.title);
  assert.equal(read.plans[0].question, changes.question);
  assert.equal(read.plans[0].predictor, analysis.predictor);
  const actual = db.state().analyses.find((row) => row.id === planId)!;
  assert.equal(actual.variables, 'Final score · rating');
  assert.equal(actual.statisticsTest, 'pearson');
  assert.equal(actual.notes, 'Researcher notes to retain');
  assert.equal(actual.assumptions, 'Researcher-defined inclusion criteria');
  assert.deepEqual(
    db.state().analyses.filter((row) => row.id !== planId),
    untouched,
  );
  assert.equal((await update(changes)).replayed, true);
  assert.equal(
    (await update({ ...changes, question: 'Different request' })).error_code,
    'IDEMPOTENCY_CONFLICT',
  );
  assert.equal(
    (
      await update({
        title: 'Stale edit',
        expected_updated_at: '2020-01-01T00:00:00.000Z',
        idempotency_key: 'stale-analysis-01',
      })
    ).error_code,
    'RECORD_CHANGED',
  );
  assert.equal(db.writes(), 2);
});

test('a retry does not overwrite a concurrent plan edit or edit a plan moved to a different study', async () => {
  const db = transport();
  const created = await db.call('create_research_analysis_plan', analysis);
  const args = {
    research_project_id: 'one',
    plan_id: created.analysis_plan.id,
    question: 'My change',
    idempotency_key: 'concurrent-plan-edit',
  };
  db.onWrite((state: ReturnType<typeof initial>) => {
    state.analyses[0].questionText = 'Collaborator question';
  });
  assert.equal((await db.call('update_research_analysis_plan', args)).error_code, 'RECORD_CHANGED');
  assert.equal(db.state().analyses[0].questionText, 'Collaborator question');
  db.onWrite((state: ReturnType<typeof initial>) => {
    state.analyses[0].paperId = 'two';
  });
  assert.equal((await db.call('update_research_analysis_plan', args)).error_code, 'ANALYSIS_NOT_FOUND');
  assert.equal(db.writes(), 1);
});

test('compiled worker advertises and executes the expanded operations against a fresh private test workspace', async () => {
  execFileSync(process.execPath, ['build.cjs'], { cwd: __dirname, stdio: 'pipe' });
  const built = fs
    .readFileSync(require('node:path').join(__dirname, 'dist/server/index.js'))
    .toString('base64');
  const worker = (await import('data:text/javascript;base64,' + built)).default;
  let saved = initial(),
    etag = 1;
  const BUCKET = {
    get: async (key: string) => {
      assert.equal(key, 'state.json');
      return { etag: String(etag), json: async () => structuredClone(saved) };
    },
    put: async (key: string, body: string, { onlyIf }: { onlyIf: { etagMatches: string } }) => {
      assert.equal(key, 'state.json');
      assert.equal(onlyIf.etagMatches, String(etag));
      saved = JSON.parse(body);
      return { etag: String(++etag) };
    },
  };
  const env = { BUCKET, MCP_OWNER_EMAIL: 'test@example.com' };
  const headers = {
    'oai-authenticated-user-id': 'test-owner',
    'oai-authenticated-user-email': 'test@example.com',
  };
  const call = async (name: string, args: object) =>
    (await (await worker.fetch(rpc('tools/call', { name, arguments: args }, headers), env)).json()).result
      .structuredContent;
  const { tools } = (await (await worker.fetch(rpc('tools/list', {}, headers), env)).json()).result;
  for (const name of [
    'get_research_file_versions',
    'create_research_source',
    'update_research_draft',
    'get_research_analysis',
  ])
    assert(tools.some((tool: import('./contracts/mcp.js').Tool) => tool.name === name));
  assert.equal((await call('create_research_source', source)).saved, true);
  assert.equal((await call('update_research_draft', chapter)).updated, true);
  assert.equal((await call('create_research_analysis_plan', analysis)).saved, true);
  assert.equal(saved.chapters[0].content, chapter.content);
  assert.equal(saved.sources.length, 1);
  assert.equal(saved.analyses.length, 1);
});
