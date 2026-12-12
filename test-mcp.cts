const assert = require('node:assert/strict'),
  fs = require('node:fs'),
  { handleMcp, callReadTool, TOOLS } = require('./mcp-tasks.cjs');
const sample = {
  rev: 3,
  papers: [
    { id: 'p1', title: 'Research Alpha' },
    { id: 'p2', title: 'بحث عربي' },
  ],
  tasks: [
    {
      id: 'a',
      paperId: 'p1',
      title: 'Review sources',
      due: '2026-11-05',
      status: 'לביצוע',
      priority: 'גבוהה',
      remaining: 'Check references',
    },
    {
      id: 'b',
      paperId: 'p2',
      title: 'Review interviews',
      due: '2026-11-06',
      status: 'הושלם',
      priority: 'דחופה',
    },
    { id: 'c', paperId: 'p1', title: 'Undated task', status: 'בעבודה', priority: 'רגילה' },
  ],
};
function checkState(s: typeof sample) {
  const before = JSON.stringify(s);
  const list = callReadTool(s, 'list_research_tasks', { limit: 100 });
  assert.deepEqual(
    new Set(list.tasks.map((t: Record<string, unknown>) => t.id)),
    new Set(s.tasks.map((t: Record<string, unknown>) => t.id)),
  );
  for (const p of s.papers) {
    const tasks = callReadTool(s, 'list_research_tasks', { research_project_id: p.id, limit: 100 }).tasks;
    assert.deepEqual(
      new Set(tasks.map((t: Record<string, unknown>) => t.id)),
      new Set(
        s.tasks
          .filter((t: Record<string, unknown>) => t.paperId === p.id)
          .map((t: Record<string, unknown>) => t.id),
      ),
    );
  }
  for (const t of s.tasks) {
    const d = callReadTool(s, 'get_research_task', { task_id: t.id }).task;
    assert.equal(d.title, t.title || '');
    assert.equal(
      d.research_project_name,
      s.papers.find((p: Record<string, unknown>) => p.id === t.paperId)?.title || null,
    );
    if (t.due)
      assert(
        callReadTool(s, 'list_research_tasks', { due_date: t.due, limit: 100 }).tasks.some(
          (x: Record<string, unknown>) => x.id === t.id,
        ),
      );
    if (t.status)
      assert(
        callReadTool(s, 'list_research_tasks', { status: t.status, limit: 100 }).tasks.every(
          (x: Record<string, unknown>) => x.status === t.status,
        ),
      );
    if (t.priority)
      assert(
        callReadTool(s, 'list_research_tasks', { priority: t.priority, limit: 100 }).tasks.every(
          (x: Record<string, unknown>) => x.priority === t.priority,
        ),
      );
    if (t.title?.trim()) {
      const q = t.title.trim().split(/\s+/)[0];
      assert(
        callReadTool(s, 'search_research_tasks', { query: q, limit: 100 }).tasks.some(
          (x: Record<string, unknown>) => x.id === t.id,
        ),
      );
    }
  }
  assert.equal(JSON.stringify(s), before);
  return { tasks: s.tasks.length, projects: s.papers.length };
}
(async () => {
  checkState(sample);
  assert.equal(callReadTool(sample, 'list_research_tasks', { status: 'completed' }).total, 1);
  assert.equal(callReadTool(sample, 'list_research_tasks', { priority: 'high' }).total, 1);
  assert.equal(
    callReadTool(sample, 'list_research_tasks', { due_from: '2026-11-05', due_to: '2026-11-05' }).total,
    1,
  );
  assert.equal(callReadTool(sample, 'list_research_tasks', { has_due_date: false }).total, 1);
  assert.equal(callReadTool(sample, 'list_research_tasks', { limit: 1 }).next_offset, 1);
  assert.throws(() => callReadTool(sample, 'list_research_tasks', { due_date: '2026-02-30' }));
  assert.throws(() => callReadTool(sample, 'get_research_task', { task_id: 'missing' }));
  assert.throws(() => callReadTool(sample, 'delete_task', {}));
  let reads = 0;
  const env = { MCP_OWNER_EMAIL: 'owner@example.com' },
    owner = {
      'oai-authenticated-user-id': 'site-owner-id',
      'oai-authenticated-user-email': 'owner@example.com',
    };
  const rpc = async (method: string, params?: object, headers = {}) =>
    handleMcp(
      new Request('https://site.example/mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
      }),
      env,
      async () => {
        reads++;
        return { s: sample };
      },
    );
  assert.equal((await (await rpc('server/discover')).json()).result.supportedVersions[0], '2026-07-28');
  const catalog = (await (await rpc('tools/list')).json()).result.tools;
  assert.deepEqual(
    catalog.map((t: import('./contracts/mcp.js').Tool) => t.name),
    TOOLS.map((t: import('./contracts/mcp.js').Tool) => t.name),
  );
  const names = new Map<string, import('./contracts/mcp.js').Hints>(
    catalog.map((t: import('./contracts/mcp.js').Tool) => [t.name, t.annotations]),
  );
  assert.equal(names.size, catalog.length, 'Tool names must be unique');
  for (const name of [
    'list_research_projects',
    'list_research_tasks',
    'search_research_tasks',
    'get_research_task',
    'get_research_project',
    'get_research_context',
    'get_research_analysis',
    'list_research_files',
    'get_research_file_versions',
    'list_research_sources',
    'get_research_source',
    'list_research_notes',
    'list_research_instruments',
    'list_research_opportunities',
    'list_research_milestones',
  ])
    assert.equal(names.get(name)?.readOnlyHint, true, name);
  for (const name of [
    'create_research_project',
    'create_research_task',
    'create_research_draft',
    'create_research_analysis_plan',
    'create_research_source',
    'create_research_note',
    'create_research_instrument',
    'create_research_opportunity',
  ])
    assert.equal(names.get(name)?.readOnlyHint, false, name);
  for (const name of [
    'update_research_project',
    'update_research_task',
    'update_research_source',
    'update_research_note',
    'update_research_instrument',
    'update_research_opportunity',
    'update_research_draft',
  ])
    assert.equal(names.get(name)?.destructiveHint, true, name);
  assert.equal((await rpc('tools/call', { name: 'list_research_tasks' }, {})).status, 403);
  assert.equal(
    (
      await rpc(
        'tools/call',
        { name: 'list_research_tasks' },
        { ...owner, 'oai-authenticated-user-email': 'other@example.com' },
      )
    ).status,
    403,
  );
  assert.equal(reads, 0);
  let good = await (
    await rpc('tools/call', { name: 'get_research_task', arguments: { task_id: 'a' } }, owner)
  ).json();
  assert.equal(good.result.structuredContent.task.id, 'a');
  sample.tasks[0].title = 'Current changed title';
  good = await (
    await rpc('tools/call', { name: 'get_research_task', arguments: { task_id: 'a' } }, owner)
  ).json();
  assert.equal(good.result.structuredContent.task.title, 'Current changed title');
  assert((await (await rpc('tools/call', { name: 'delete_task' }, owner)).json()).result.isError);
  assert.equal(reads, 2);
  const worker = (
    await import('data:text/javascript;base64,' + fs.readFileSync('dist/server/index.js').toString('base64'))
  ).default;
  const readOnlyBucket = {
    get: async (key: string) => {
      assert.equal(key, 'state.json');
      return { etag: 'etag', json: async () => sample };
    },
  };
  const integrated = await worker.fetch(
    new Request('https://site.example/mcp', {
      method: 'POST',
      headers: owner,
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 8,
        method: 'tools/call',
        params: { name: 'list_research_tasks' },
      }),
    }),
    { ...env, BUCKET: readOnlyBucket },
  );
  assert.equal((await integrated.json()).result.structuredContent.total, 3);
  if (process.env.RESEARCH_MCP_SNAPSHOT) {
    const live = JSON.parse(fs.readFileSync(process.env.RESEARCH_MCP_SNAPSHOT));
    console.log('Existing-record checks: ' + JSON.stringify(checkState(live)));
  }
  console.log(
    'PASS MCP: discovery, read tools, live loader, filters, search, pagination, date validation, owner-only access, missing task and rejected unknown tools.',
  );
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
