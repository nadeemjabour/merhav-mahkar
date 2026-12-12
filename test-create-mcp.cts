interface ToolResult {
  isError: boolean;
  content: { text: string }[];
  structuredContent: Record<string, unknown> & {
    task: Record<string, unknown>;
    project: Record<string, unknown> & { id: string };
  };
}
const fs = require('node:fs'),
  assert = require('node:assert/strict');
const fixture = () => ({
  rev: 5,
  papers: [{ id: 'p1', title: 'Isolated research fixture' }] as {
    id: string;
    title: string;
    code?: string;
    folderName?: string;
    updated?: string;
  }[],
  tasks: [] as Record<string, unknown>[],
  chapters: [],
  activity: [],
  notes: [],
  files: [],
  tools: [],
  sources: [],
  opportunities: [],
  submissions: [],
  drafts: [],
  requirements: [],
  analyses: [],
  legacySnapshots: [],
});
class Bucket {
  declare raw: string;
  declare rev: number;
  declare gets: number;
  declare puts: number;
  declare failBefore: boolean;
  declare failAfter: boolean;
  declare conflicts: number;
  constructor(s = fixture()) {
    this.raw = JSON.stringify(s);
    this.rev = 1;
    this.puts = 0;
    this.gets = 0;
    this.failBefore = false;
    this.failAfter = false;
    this.conflicts = 0;
  }
  async get(key: string) {
    assert.equal(key, 'state.json');
    this.gets++;
    const raw = this.raw,
      etag = String(this.rev);
    return { etag, json: async () => JSON.parse(raw) };
  }
  async put(key: string, data: string, options: { onlyIf: { etagMatches: string } }) {
    assert.equal(key, 'state.json');
    this.puts++;
    if (this.failBefore) throw Error('Simulated storage outage');
    if (this.conflicts > 0) {
      this.conflicts--;
      const state = JSON.parse(this.raw);
      state.notes.push({ id: 'concurrent-' + this.rev, content: 'Preserve concurrent work' });
      state.rev++;
      this.raw = JSON.stringify(state);
      this.rev++;
      return null;
    }
    if (options.onlyIf.etagMatches !== String(this.rev)) return null;
    this.raw = String(data);
    this.rev++;
    if (this.failAfter) {
      this.failAfter = false;
      throw Error('Response lost after commit');
    }
    return { etag: String(this.rev) };
  }
  state() {
    return JSON.parse(this.raw);
  }
}

function concurrentBucket(state?: ReturnType<typeof fixture>) {
  const bucket = new Bucket(state);
  const get = bucket.get.bind(bucket);
  let readers = 0,
    release: () => void;
  const ready = new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Expected two concurrent storage reads.')), 2000);
    release = () => {
      clearTimeout(timeout);
      resolve();
    };
  });
  // Hold both initial reads so the two calls start from the same revision.
  bucket.get = async (key) => {
    const snapshot = await get(key);
    if (++readers === 2) release();
    await ready;
    return snapshot;
  };
  return bucket;
}

(async () => {
  const worker = (
    await import('data:text/javascript;base64,' + fs.readFileSync('dist/server/index.js').toString('base64'))
  ).default;
  const owner = {
      'oai-authenticated-user-id': 'owner-site-id',
      'oai-authenticated-user-email': 'owner@example.com',
    },
    b = new Bucket(),
    env = { BUCKET: b, MCP_OWNER_EMAIL: 'owner@example.com' };
  const base = {
    research_project_id: 'p1',
    title: 'Task from explicit request',
    description: 'Prepare the methods section',
    due_date: '2026-11-20',
    priority: 'high',
    initial_status: 'in_progress',
    idempotency_key: 'operation-0001',
  };
  const call = async (
    args: object,
    headers: Record<string, string> = owner,
    bucket = b,
    name = 'create_research_task',
  ) => {
    const r = await worker.fetch(
      new Request('https://example.test/mcp', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'tools/call',
          params: { name, arguments: args },
        }),
      }),
      { ...env, BUCKET: bucket },
    );
    return { status: r.status, body: await r.json() };
  };
  const first = await call(base);
  assert.equal(first.body.result.isError, false);
  const created = first.body.result.structuredContent;
  assert(created.created);
  assert.equal(created.task.priority, 'גבוהה');
  assert.equal(created.task.status, 'בעבודה');
  assert.match(created.task.description, /Prepare the methods/);
  assert.equal(created.task.research_project_name, 'Isolated research fixture');
  assert.equal(b.state().tasks.length, 1);
  assert.equal(b.state().activity.length, 1);
  const app = await worker.fetch(new Request('https://example.test/api/state'), env);
  const visible = await app.json();
  assert(
    visible.tasks.some(
      (t: Record<string, unknown>) =>
        t.id === created.task.id && t.paperId === 'p1' && t.remaining === base.description,
    ),
  );
  const retry = await call({ ...base, priority: 'גבוהה', initial_status: 'בעבודה' });
  assert(retry.body.result.structuredContent.replayed);
  assert.equal(retry.body.result.structuredContent.task.id, created.task.id);
  assert.equal(b.state().tasks.length, 1);
  assert.equal(b.puts, 1);
  const mismatch = await call({ ...base, title: 'Different task' });
  assert(mismatch.body.result.isError);
  assert.equal(mismatch.body.result.structuredContent.error_code, 'IDEMPOTENCY_CONFLICT');
  assert.equal(b.state().tasks.length, 1);
  const concurrent = new Bucket();
  const same = await Promise.all(Array.from({ length: 12 }, () => call(base, owner, concurrent)));
  assert(same.every((r) => !r.body.result.isError));
  assert.equal(new Set(same.map((r) => r.body.result.structuredContent.task.id)).size, 1);
  assert.equal(concurrent.state().tasks.length, 1);
  assert.equal(concurrent.state().activity.length, 1);
  const distinct = new Bucket();
  const different = await Promise.all([
    call({ ...base, idempotency_key: 'distinct-0001' }, owner, distinct),
    call({ ...base, idempotency_key: 'distinct-0002' }, owner, distinct),
  ]);
  assert(different.every((r) => !r.body.result.isError));
  assert.equal(distinct.state().tasks.length, 2);
  const conflict = new Bucket();
  conflict.conflicts = 1;
  const withConcurrentEdit = await call(base, owner, conflict);
  assert(!withConcurrentEdit.body.result.isError);
  assert.equal(conflict.state().notes.length, 1);
  assert.equal(conflict.state().tasks.length, 1);
  const outage = new Bucket();
  outage.failBefore = true;
  assert.equal(
    (await call(base, owner, outage)).body.result.structuredContent.error_code,
    'SAVE_UNCONFIRMED',
  );
  assert.equal(outage.state().tasks.length, 0);
  outage.failBefore = false;
  assert((await call(base, owner, outage)).body.result.structuredContent.created);
  assert.equal(outage.state().tasks.length, 1);
  const lostResponse = new Bucket();
  lostResponse.failAfter = true;
  const confirmed = await call(base, owner, lostResponse);
  assert(confirmed.body.result.structuredContent.replayed);
  assert.equal(lostResponse.state().tasks.length, 1);
  const exhausted = new Bucket();
  exhausted.conflicts = 10;
  assert.equal(
    (await call(base, owner, exhausted)).body.result.structuredContent.error_code,
    'RETRYABLE_CONFLICT',
  );
  assert.equal(exhausted.state().tasks.length, 0);
  const invalid = new Bucket();
  for (const patch of [
    { title: ' ' },
    { due_date: '2026-02-30' },
    { priority: 'critical' },
    { initial_status: 'removed' },
    { idempotency_key: 'bad key' },
    { research_project_id: 'missing' },
    { description: 'x'.repeat(5001) },
    { unexpected: 'no' },
  ])
    assert((await call({ ...base, ...patch }, owner, invalid)).body.result.isError);
  assert.equal(invalid.puts, 0);
  assert.equal(invalid.state().tasks.length, 0);
  const unauth = new Bucket();
  assert.equal((await call(base, {}, unauth)).status, 403);
  assert.equal(
    (await call(base, { ...owner, 'oai-authenticated-user-email': 'other@example.com' }, unauth)).status,
    403,
  );
  assert.equal(unauth.gets, 0);
  assert.equal(unauth.puts, 0);
  for (const name of ['edit_research_task', 'delete_research_task'])
    assert((await call({}, owner, b, name)).body.result.isError);
  const complete = new Bucket();
  const done = await call({ ...base, initial_status: 'completed' }, owner, complete);
  assert.equal(done.body.result.structuredContent.task.work_status, 'הושלם');
  assert.equal(complete.state().tasks[0].done, base.description);
  const defaults = new Bucket();
  const defaultResult = await call(
    { research_project_id: 'p1', title: 'Default task', idempotency_key: 'default-0001' },
    owner,
    defaults,
  );
  assert.equal(defaultResult.body.result.structuredContent.task.priority, 'רגילה');
  assert.equal(defaultResult.body.result.structuredContent.task.status, 'לביצוע');
  assert.equal(defaultResult.body.result.structuredContent.task.due_date, null);
  const info = await worker.fetch(
    new Request('https://example.test/mcp', {
      method: 'POST',
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }),
    }),
    env,
  );
  const list = (await info.json()).result.tools;
  assert.deepEqual(
    list,
    require('./mcp-tasks.cjs').TOOLS,
    'Bundled worker must publish the same tools and schemas as Vercel',
  );
  const note = await call(
    {
      research_project_id: 'p1',
      title: 'Lab note',
      content: 'Exercise the bundled writer.',
      idempotency_key: 'worker-note-key',
    },
    owner,
    new Bucket(),
    'create_research_note',
  );
  assert.equal(
    note.body.result.isError,
    false,
    'Study write should work inside the bundled Web Crypto runtime',
  );
  console.log(
    'PASS create MCP (isolated storage only): app visibility, defaults/mapping, exact and concurrent retries, conflicting keys, concurrent app edits, outage/recovery, lost acknowledgement, validation, ownership, and completion.',
  );
  await checkResearchWrites(call, worker, owner, env);
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

async function checkResearchWrites(
  call: (
    args: object,
    headers: Record<string, string>,
    storage: Bucket,
    name: string,
  ) => Promise<{ status: number; body: { result: ToolResult } }>,
  worker: { fetch(request: Request, env: object): Promise<Response> },
  owner: Record<string, string>,
  env: object,
) {
  const existing = fixture();
  existing.papers[0].code = 'מאמר09';
  existing.papers[0].folderName = 'Original folder';
  existing.papers[0].updated = '2026-11-01T12:00:00Z';
  const bucket = new Bucket(existing);
  const invoke = async (
    name: string,
    args: object,
    storage = bucket,
    headers: Record<string, string> = owner,
  ) => {
    const reply = await call(args, headers, storage, name);
    assert.equal(reply.status, 200);
    return reply.body.result;
  };
  const succeeds = async (...request: Parameters<typeof invoke>) => {
    const reply = await invoke(...request);
    assert.equal(reply.isError, false, JSON.stringify(reply.structuredContent));
    assert.deepEqual(JSON.parse(reply.content[0].text), reply.structuredContent);
    return reply.structuredContent;
  };
  const rejects = async (code: string, ...request: Parameters<typeof invoke>) => {
    const reply = await invoke(...request);
    assert.equal(reply.isError, true, JSON.stringify(reply.structuredContent));
    assert.equal(reply.structuredContent.error_code, code);
    return reply.structuredContent;
  };
  const create = 'create_research_project',
    update = 'update_research_project',
    get = 'get_research_project';
  const editTask = 'update_research_task';
  const profile = {
    title: ' למידה דיגיטלית ',
    description: 'תיאור המחקר',
    objectives: ['בדיקת מעורבות', 'השוואה בין כיתות'],
    research_questions: ['איך משתנה המעורבות?', 'איך מתארים התלמידים את השינוי?'],
    partners: ['נדים', 'סמאח'],
    status: 'planning',
    topic: 'חינוך',
    idempotency_key: 'project-create-01',
  };

  const initial = await succeeds(create, profile);
  assert.equal(initial.saved, true);
  assert.equal(initial.created, true);
  assert.equal(initial.snapshot_revision, bucket.state().rev);
  const projectId = initial.project.id;
  assert.deepEqual(initial.project.objectives, profile.objectives);
  assert.deepEqual(initial.project.research_questions, profile.research_questions);
  assert.deepEqual(initial.project.partners, profile.partners);
  assert.equal(initial.project.description, profile.description);
  assert.equal(initial.project.code, 'מאמר10');
  assert.equal(initial.project.status, 'תכנון');
  const fromApp = await (
    await worker.fetch(new Request('https://example.test/api/state'), { ...env, BUCKET: bucket })
  ).json();
  const stored = fromApp.papers.find((p: Record<string, unknown>) => p.id === projectId);
  assert.equal(stored.title, profile.title.trim());
  assert.equal(stored.abstract, profile.description);
  assert.equal(stored.goal, profile.objectives.join('\n'));
  assert.equal(stored.questions, profile.research_questions.join('\n'));
  assert.equal(stored.partners, profile.partners.join(', '));
  const chapterIds = fromApp.chapters
    .filter((c: Record<string, unknown>) => c.paperId === projectId)
    .map((c: Record<string, unknown>) => c.id);
  assert.equal(chapterIds.length, 9);
  assert.deepEqual(
    fromApp.papers.find((p: Record<string, unknown>) => p.id === 'p1'),
    existing.papers[0],
  );
  const putsAfterCreate = bucket.puts;
  const read = await succeeds(get, { research_project_id: projectId });
  assert.deepEqual(read.project, initial.project);
  assert.equal(bucket.puts, putsAfterCreate);
  await rejects('PROJECT_NOT_FOUND', get, { research_project_id: 'missing' });
  const replay = await succeeds(create, { ...profile, title: profile.title.trim(), status: 'תכנון' });
  assert.equal(replay.replayed, true);
  assert.equal(replay.project.id, projectId);
  assert.equal(bucket.puts, putsAfterCreate);
  await rejects('IDEMPOTENCY_CONFLICT', create, { ...profile, description: 'Different' });
  const duplicate = await rejects('DUPLICATE_PROJECT', create, {
    ...profile,
    title: 'למידה   דיגיטלית',
    idempotency_key: 'project-duplicate-01',
  });
  assert.deepEqual(duplicate.existing_research_project_ids, [projectId]);
  assert.equal(bucket.puts, putsAfterCreate);

  const rename = {
    research_project_id: projectId,
    title: 'למידה דיגיטלית בכיתה',
    status: 'data_collection',
    partners: [],
    idempotency_key: 'project-update-01',
    expected_updated_at: read.project.updated_at,
  };
  const modified = await succeeds(update, rename);
  assert.equal(modified.saved, true);
  assert.equal(modified.updated, true);
  assert.equal(modified.project.status, 'איסוף נתונים');
  assert.deepEqual(modified.project.partners, []);
  assert.deepEqual(modified.project.research_questions, profile.research_questions);
  const afterUpdate = bucket.state();
  assert.equal(
    afterUpdate.papers.find((p: Record<string, unknown>) => p.id === projectId).folderName,
    stored.folderName,
  );
  assert.equal(modified.project.code, initial.project.code);
  assert.deepEqual(
    afterUpdate.chapters
      .filter((c: Record<string, unknown>) => c.paperId === projectId)
      .map((c: Record<string, unknown>) => c.id),
    chapterIds,
  );
  const noop = await succeeds(update, {
    research_project_id: projectId,
    title: rename.title,
    idempotency_key: 'project-noop-01',
  });
  assert.equal(noop.updated, false);
  assert.equal(bucket.state().activity.length, afterUpdate.activity.length);
  await succeeds(update, {
    research_project_id: projectId,
    status: 'writing',
    idempotency_key: 'project-update-02',
  });
  const replayedUpdate = await succeeds(update, rename);
  assert.equal(replayedUpdate.replayed, true);
  assert.equal(replayedUpdate.updated, false);
  assert.equal(replayedUpdate.project.status, 'כתיבה');
  await rejects('DUPLICATE_PROJECT', update, {
    research_project_id: projectId,
    title: existing.papers[0].title.toUpperCase(),
    idempotency_key: 'project-rename-dup',
  });
  await rejects('RECORD_CHANGED', update, {
    research_project_id: 'p1',
    title: 'New title',
    expected_updated_at: '2026-10-01T12:00:00Z',
    idempotency_key: 'project-stale-01',
  });
  await rejects('PROJECT_NOT_FOUND', update, {
    research_project_id: 'missing',
    title: 'Unknown',
    idempotency_key: 'project-missing-01',
  });
  await rejects('VALIDATION_ERROR', update, {
    research_project_id: projectId,
    idempotency_key: 'project-empty-01',
  });
  await rejects('VALIDATION_ERROR', create, {
    ...profile,
    research_questions: [42],
    idempotency_key: 'project-bad-list-01',
  });

  const parallel = concurrentBucket();
  const attempts = await Promise.all([
    invoke(create, { title: 'Concurrent project', idempotency_key: 'parallel-project-01' }, parallel),
    invoke(create, { title: 'CONCURRENT  PROJECT', idempotency_key: 'parallel-project-02' }, parallel),
  ]);
  assert.equal(attempts.filter((result) => !result.isError).length, 1);
  assert.equal(attempts.find((result) => result.isError)!.structuredContent.error_code, 'DUPLICATE_PROJECT');
  assert.equal(parallel.state().papers.length, 2);
  assert.equal(parallel.state().chapters.length, 9);
  assert.equal(parallel.state().activity.length, 1);
  console.log(
    'PASS research project MCP: details, standard chapter setup, persistence, partial updates, stale edits and duplicate protection.',
  );

  const taskState = fixture();
  taskState.tasks.push(
    {
      id: 'task-a',
      title: 'Draft questions',
      paperId: 'p1',
      start: '2026-12-03',
      due: '2026-12-10',
      priority: 'רגילה',
      status: 'לביצוע',
      dependency: 'task-b',
      remaining: 'Review the draft',
    },
    { id: 'task-b', title: 'Agree on objectives', paperId: 'p1', status: 'לביצוע' },
  );
  const tasks = new Bucket(taskState);
  const taskUpdate = {
    task_id: 'task-a',
    status: 'in_progress',
    due_date: '2026-12-11',
    priority: 'urgent',
    idempotency_key: 'task-update-01',
  };
  const changed = await succeeds(editTask, taskUpdate, tasks);
  assert.equal(changed.saved, true);
  assert.equal(changed.updated, true);
  assert.equal(changed.task.status, 'בעבודה');
  assert.equal(changed.task.due_date, '2026-12-11');
  assert.equal(changed.task.priority, 'דחופה');
  assert.equal(changed.task.start_date, '2026-12-03');
  assert.equal(changed.task.dependency_task_id, 'task-b');
  assert.match(changed.task.description, /Review the draft/);
  const list = await succeeds(
    'list_research_tasks',
    { priority: 'urgent', status: 'in_progress', due_date: '2026-12-11' },
    tasks,
  );
  assert.deepEqual(list.tasks, [changed.task]);
  assert.equal(tasks.state().tasks.length, 2);
  const taskRetry = await succeeds(editTask, { ...taskUpdate, status: 'בעבודה', priority: 'דחופה' }, tasks);
  assert.equal(taskRetry.replayed, true);
  assert.equal(tasks.state().activity.length, 1);
  const rejectedPuts = tasks.puts;
  await rejects(
    'TASK_DEPENDENCY_INCOMPLETE',
    editTask,
    {
      task_id: 'task-a',
      status: 'completed',
      idempotency_key: 'task-complete-01',
    },
    tasks,
  );
  await rejects(
    'INVALID_TASK_DATES',
    editTask,
    { ...taskUpdate, due_date: '2026-12-02', idempotency_key: 'task-before-start' },
    tasks,
  );
  await rejects(
    'VALIDATION_ERROR',
    editTask,
    { ...taskUpdate, due_date: '2026-02-30', idempotency_key: 'task-invalid-date' },
    tasks,
  );
  await rejects(
    'TASK_NOT_FOUND',
    editTask,
    { ...taskUpdate, task_id: 'missing', idempotency_key: 'task-missing-01' },
    tasks,
  );
  assert.equal(tasks.puts, rejectedPuts);
  await succeeds(
    editTask,
    { task_id: 'task-b', status: 'completed', idempotency_key: 'task-complete-dep' },
    tasks,
  );
  const done = await succeeds(
    editTask,
    {
      task_id: 'task-a',
      status: 'completed',
      due_date: null,
      idempotency_key: 'task-complete-01',
    },
    tasks,
  );
  assert.equal(done.task.work_status, 'הושלם');
  assert.equal(done.task.due_date, null);
  assert.equal(tasks.state().tasks[0].remaining, 'Review the draft');

  const disjoint = concurrentBucket(taskState);
  const independent = await Promise.all([
    succeeds(
      editTask,
      { task_id: 'task-a', priority: 'high', idempotency_key: 'task-parallel-priority' },
      disjoint,
    ),
    succeeds(
      editTask,
      { task_id: 'task-a', due_date: '2026-12-12', idempotency_key: 'task-parallel-date' },
      disjoint,
    ),
  ]);
  assert(independent.every((result) => result.updated));
  assert.equal(disjoint.state().tasks[0].priority, 'גבוהה');
  assert.equal(disjoint.state().tasks[0].due, '2026-12-12');
  const collision = concurrentBucket(taskState);
  const sameField = await Promise.all([
    invoke(
      editTask,
      { task_id: 'task-a', priority: 'high', idempotency_key: 'task-collision-01' },
      collision,
    ),
    invoke(
      editTask,
      { task_id: 'task-a', priority: 'urgent', idempotency_key: 'task-collision-02' },
      collision,
    ),
  ]);
  assert.equal(sameField.filter((result) => !result.isError).length, 1);
  assert.equal(sameField.find((result) => result.isError)!.structuredContent.error_code, 'RECORD_CHANGED');
  console.log(
    'PASS research task MCP: saved status, deadline and priority, dependencies, existing task IDs and concurrent edits.',
  );

  const outage = new Bucket();
  outage.failBefore = true;
  await rejects('SAVE_UNCONFIRMED', create, profile, outage);
  assert.equal(outage.state().papers.length, 1);
  outage.failBefore = false;
  outage.failAfter = true;
  const committed = await succeeds(create, profile, outage);
  assert.equal(committed.replayed, true);
  assert.equal(committed.saved, true);
  assert.equal(outage.state().papers.length, 2);
  const beforeAuth = [outage.gets, outage.puts];
  const ownerOnly: [string, object][] = [
    [create, profile],
    [get, { research_project_id: projectId }],
    [update, rename],
    [editTask, taskUpdate],
  ];
  for (const [name, args] of ownerOnly) {
    assert.equal((await call(args, {}, outage, name)).status, 403);
    assert.equal(
      (await call(args, { ...owner, 'oai-authenticated-user-email': 'other@example.com' }, outage, name))
        .status,
      403,
    );
  }
  const unconfigured = await worker.fetch(
    new Request('https://example.test/mcp', {
      method: 'POST',
      headers: owner,
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: { name: get, arguments: { research_project_id: 'p1' } },
      }),
    }),
    { BUCKET: outage },
  );
  assert.equal(unconfigured.status, 403);
  assert.deepEqual([outage.gets, outage.puts], beforeAuth);
  console.log(
    'PASS MCP permissions and confirmed saves: unknown or unconfigured owner, storage failure and recovery after a lost acknowledgement.',
  );
}
