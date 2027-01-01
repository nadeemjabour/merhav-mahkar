import assert from 'node:assert/strict';
import test from 'node:test';
import { randomUUID } from 'node:crypto';
import type { ResearchState, Tool } from './contracts/mcp.js';
import { createVercelMcpHandler } from './routes/mcp.mjs';
import { createMcpMetadataHandler } from './routes/mcp-resource.mjs';

const origin = 'https://research.example';
const resource = origin + '/mcp';
const supabase = 'https://auth.example';
const issuer = supabase + '/auth/v1';
const subject = randomUUID();
const site = randomUUID();
const workspace = randomUUID();
const clientId = randomUUID();
const claudeId = randomUUID();
const claudeOrigin = 'https://claude.ai';
const env = {
  APP_URL: origin,
  SUPABASE_URL: supabase,
  SUPABASE_PUBLISHABLE_KEY: 'test-only',
  RESEARCH_WORKSPACE_ID: site,
  MCP_OAUTH_CLIENT_ID: clientId,
  MCP_OAUTH_REDIRECT_URI: 'https://chatgpt.com/connector/oauth/test-app',
  MCP_DATABASE_URL: 'postgresql://research_mcp_vercel:test@db.example/postgres',
};
const claudeOnly = {
  ...env,
  MCP_OAUTH_CLIENT_ID: '',
  MCP_OAUTH_REDIRECT_URI: '',
  MCP_CLAUDE_OAUTH_CLIENT_ID: claudeId,
};

function fixtureToken(changes = {}) {
  const encode = (data: unknown) => Buffer.from(JSON.stringify(data)).toString('base64url');
  return (
    encode({ alg: 'test' }) +
    '.' +
    encode({
      iss: issuer,
      aud: ['authenticated', resource],
      client_id: clientId,
      scope: 'email',
      role: 'research_mcp_oauth',
      is_anonymous: false,
      sub: subject,
      exp: Math.floor(Date.now() / 1000) + 600,
      ...changes,
    }) +
    '.testOnly'
  );
}

function request(
  method: string,
  params = {},
  options: { token?: string; headers?: Record<string, string>; url?: string } = {},
) {
  const { token = fixtureToken(), headers, url = resource } = options;
  return new Request(url, {
    method: 'POST',
    headers: { ...(token ? { Authorization: 'Bearer ' + token } : {}), ...headers },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
}

function fixture(
  initialRole: string | null = 'viewer',
  {
    configuration = env,
    oauthClient = clientId,
    scope = 'email',
    from,
    additionalTokens = [],
  }: {
    configuration?: NodeJS.ProcessEnv;
    oauthClient?: string;
    scope?: string;
    from?: string;
    additionalTokens?: string[];
  } = {},
) {
  let role = initialRole;
  let etag = randomUUID();
  let state = {
    rev: 2,
    papers: [{ id: 'paper-1', title: 'Existing research', updated: '2026-11-01T00:00:00Z' }],
    tasks: [
      { id: 'task-1', paperId: 'paper-1', title: 'Read articles', status: 'לביצוע', due: '' },
    ] as (Record<string, unknown> & { id: string })[],
    chapters: [] as Record<string, unknown>[],
    activity: [] as Record<string, unknown>[],
    notes: [{ id: 'n1', text: 'Preserved note' }],
  };
  const calls = { verification: 0, membership: 0, read: 0, write: 0 };
  const checkIdentity = (targetWorkspace: string, user: string) => {
    assert.equal(targetWorkspace, workspace);
    assert.equal(user, subject);
  };
  const database = {
    async resolveWorkspace(target: string, user: string) {
      assert.equal(target, site);
      assert.equal(user, subject);
      calls.membership++;
      return role ? [{site_id: site, workspace_id: workspace, user_id: user, role, mcp_enabled: true}] : [];
    },
    async readState(...ids: [string, string]) {
      checkIdentity(...ids);
      calls.read++;
      return role ? { etag, state: structuredClone(state) } : null;
    },
    async writeState(targetWorkspace: string, user: string, expected: string, next: typeof state) {
      checkIdentity(targetWorkspace, user);
      assert.equal(role, 'editor');
      assert.equal(expected, etag);
      state = structuredClone(next);
      etag = randomUUID();
      calls.write++;
      return { etag };
    },
  };
  const verifiedToken = fixtureToken({ client_id: oauthClient, scope });
  const acceptedTokens = new Set([verifiedToken, ...additionalTokens].map((token) => 'Bearer ' + token));
  const fetcher = async (url: unknown, options?: RequestInit) => {
    calls.verification++;
    assert.equal(url, issuer + '/user');
    assert.equal((options!.headers as Record<string, string>).apikey, 'test-only');
    if (!acceptedTokens.has((options!.headers as Record<string, string>).Authorization))
      return Response.json({}, { status: 401 });
    return Response.json({ id: subject, email_confirmed_at: '2026-11-01T00:00:00Z' });
  };
  const handler = createVercelMcpHandler({
    env: configuration,
    fetcher,
    database: database as unknown as ReturnType<typeof import('./server/mcp-database.mjs').createMcpDatabase>,
  });
  const execute = async (
    name: string,
    args: object,
    { token = verifiedToken, origin = from }: { token?: string; origin?: string } = {},
  ) => {
    const result = await handler(
      request(
        'tools/call',
        { name, arguments: args },
        {
          token,
          headers: origin ? { Origin: origin } : {},
        },
      ),
    );
    assert.equal(result.status, 200);
    return (await result.json()).result;
  };
  return {
    handler,
    verifiedToken,
    execute,
    calls,
    getState: () => structuredClone(state),
    setRole: (value: string | null) => {
      role = value;
    },
  };
}

test('advertises its canonical resource and stays closed without production configuration', async () => {
  const metadataUrl = origin + '/.well-known/oauth-protected-resource/mcp';
  const metadata = await createMcpMetadataHandler(env)(new Request(metadataUrl));
  assert.deepEqual(await metadata.json(), {
    resource,
    authorization_servers: [issuer],
    scopes_supported: ['email'],
    bearer_methods_supported: ['header'],
  });
  const disabled = createVercelMcpHandler({ env: { ...env, MCP_DATABASE_URL: '' } });
  assert.equal((await disabled(request('initialize'))).status, 503);
  const { handler, calls } = fixture();
  const unauthorized = await handler(
    request(
      'initialize',
      {},
      {
        token: '',
        headers: { cookie: 'rw-access=test', 'oai-authenticated-user-id': subject },
      },
    ),
  );
  assert.equal(unauthorized.status, 401);
  assert.match(unauthorized.headers.get('www-authenticate')!, /oauth-protected-resource\/mcp/);
  assert.equal(calls.verification, 0);
});

test('requires a verified OAuth token for this client and gives access only to approved members', async () => {
  const { handler, verifiedToken, setRole, calls } = fixture(null);
  for (const changes of [
    { client_id: randomUUID() },
    { aud: ['authenticated'] },
    { iss: origin },
    { role: 'authenticated' },
    { scope: 'openid email' },
    { scope: 'offline_access' },
    { exp: 1 },
    { is_anonymous: true },
  ]) {
    assert.equal((await handler(request('tools/list', {}, { token: fixtureToken(changes) }))).status, 401);
  }
  assert.equal(calls.verification, 0);
  assert.equal((await handler(request('tools/list', {}, { token: verifiedToken + 'altered' }))).status, 401);
  assert.equal(calls.membership, 0);
  assert.equal((await handler(request('tools/list', {}, { token: verifiedToken }))).status, 403);
  setRole('editor');
  assert.equal(
    (
      await handler(
        request(
          'tools/list',
          {},
          {
            token: verifiedToken,
            headers: { Origin: 'https://other.example' },
          },
        ),
      )
    ).status,
    403,
  );
  assert.equal((await handler(request('tools/list', {}, { token: verifiedToken }))).status, 200);
  setRole(null);
  assert.equal((await handler(request('tools/list', {}, { token: verifiedToken }))).status, 403);
  assert.equal(calls.read, 0);
  assert.equal(calls.write, 0);
});

test('viewer can read and cannot invoke any write tools', async () => {
  const { handler, verifiedToken, execute, calls, getState } = fixture();
  const original = getState();
  const list = await handler(request('tools/list', {}, { token: verifiedToken }));
  const { tools } = (await list.json()).result;
  assert(tools.some((tool: import('./contracts/mcp.js').Tool) => tool.name === 'get_research_project'));
  assert(tools.some((tool: import('./contracts/mcp.js').Tool) => tool.name === 'get_research_context'));
  assert(tools.every((tool: import('./contracts/mcp.js').Tool) => tool.annotations.readOnlyHint));
  const read = await execute('get_research_project', { research_project_id: 'paper-1' });
  assert.equal(read.structuredContent.project.title, 'Existing research');
  for (const tool of [
    'create_research_project',
    'update_research_project',
    'create_research_task',
    'update_research_task',
    'create_research_draft',
  ]) {
    const denied = await execute(tool, {});
    assert.equal(denied.structuredContent.error_code, 'READ_ONLY');
  }
  assert.equal(calls.read, 1);
  assert.equal(calls.write, 0);
  assert.deepEqual(getState(), original);
});

test('editor can create and update research and tasks, and a fresh read returns the changes', async () => {
  const { execute, calls, getState } = fixture('editor');
  const createArgs = { title: 'Fixture research', idempotency_key: 'fixture-create-01' };
  const created = (await execute('create_research_project', createArgs)).structuredContent;
  assert.equal(created.saved, true);
  assert.equal((await execute('create_research_project', createArgs)).structuredContent.replayed, true);
  const projectId = created.project.id;
  const update = await execute('update_research_project', {
    research_project_id: projectId,
    description: 'Saved via ChatGPT test',
    idempotency_key: 'fixture-edit-01',
  });
  assert.equal(update.structuredContent.saved, true);
  const read = await execute('get_research_project', { research_project_id: projectId });
  assert.equal(read.structuredContent.project.description, 'Saved via ChatGPT test');
  const editTask = await execute('update_research_task', {
    task_id: 'task-1',
    status: 'completed',
    due_date: '2026-12-21',
    priority: 'high',
    idempotency_key: 'fixture-edit-task-01',
  });
  assert.equal(editTask.structuredContent.saved, true);
  const taskProject = await execute('get_research_project', { research_project_id: 'paper-1' });
  assert.equal(taskProject.structuredContent.project.title, 'Existing research');
  assert.equal(getState().tasks[0].status, 'הושלם');
  assert.equal(getState().tasks[0].due, '2026-12-21');
  assert.equal(getState().tasks[0].priority, 'גבוהה');
  assert.equal(calls.write, 3);
  assert.deepEqual(getState().notes, [{ id: 'n1', text: 'Preserved note' }]);
});

test('Claude alone can discover OAuth and use MCP, with writes limited to approved editors', async () => {
  const { handler, verifiedToken, execute, getState, setRole, calls } = fixture('editor', {
    configuration: claudeOnly,
    oauthClient: claudeId,
    scope: 'offline_access email',
    from: claudeOrigin,
  });
  const headers = { Origin: claudeOrigin, Accept: 'application/json, text/event-stream' };
  const initialize = {
    protocolVersion: '2025-11-25',
    capabilities: {},
    clientInfo: { name: 'Claude test', version: '1' },
  };
  const connect = await handler(request('initialize', initialize, { token: '', headers }));
  assert.equal(connect.status, 401);
  assert.match(connect.headers.get('www-authenticate')!, /scope="email"/);
  const discovery = connect.headers.get('www-authenticate')!.match(/resource_metadata="([^"]+)"/)![1];
  const metadata = await createMcpMetadataHandler(claudeOnly)(new Request(discovery));
  assert.equal((await metadata.json()).resource, resource);
  const start = await handler(request('initialize', initialize, { token: verifiedToken, headers }));
  assert.equal((await start.json()).result.protocolVersion, '2025-11-25');

  const original = getState();
  const projectArgs = { title: 'Claude sample project', idempotency_key: 'claude-fixture-project' };
  const { saved, project } = (await execute('create_research_project', projectArgs)).structuredContent;
  assert.equal(saved, true);
  assert.equal((await execute('create_research_project', projectArgs)).structuredContent.replayed, true);
  const taskIds = [];
  for (const [title, due] of [
    ['Prepare questionnaire', '2026-12-15'],
    ['Review questionnaire', '2026-12-16'],
  ]) {
    const result = await execute('create_research_task', {
      research_project_id: project.id,
      title,
      due_date: due,
      idempotency_key: 'claude-fixture-' + due,
    });
    assert.equal(result.structuredContent.saved, true);
    taskIds.push(result.structuredContent.task.id);
  }
  assert.equal(calls.write, 3);
  const savedState = getState();
  assert.deepEqual(
    savedState.papers.find((paper) => paper.id === 'paper-1'),
    original.papers[0],
  );
  assert.deepEqual(
    savedState.tasks.find((task) => task.id === 'task-1'),
    original.tasks[0],
  );

  setRole('viewer');
  const list = await handler(request('tools/list', {}, { token: verifiedToken, headers }));
  assert(
    (await list.json()).result.tools.every(
      (tool: import('./contracts/mcp.js').Tool) => tool.annotations.readOnlyHint,
    ),
  );
  const read = await execute('get_research_project', { research_project_id: project.id });
  assert.equal(read.structuredContent.project.title, projectArgs.title);
  const tasks = await execute('list_research_tasks', { research_project_id: project.id });
  assert.deepEqual(
    tasks.structuredContent.tasks.map((task: Record<string, unknown>) => task.id),
    taskIds,
  );
  assert.deepEqual(
    tasks.structuredContent.tasks.map((task: Record<string, unknown>) => task.due_date),
    ['2026-12-15', '2026-12-16'],
  );
  for (const name of [
    'create_research_project',
    'create_research_task',
    'update_research_project',
    'update_research_task',
    'create_research_draft',
  ]) {
    const denied = await execute(name, {});
    assert.equal(denied.structuredContent.error_code, 'READ_ONLY');
  }
  assert.deepEqual(getState(), savedState);
  assert.equal(calls.write, 3);
  setRole(null);
  const revoked = await handler(request('tools/list', {}, { token: verifiedToken, headers }));
  assert.equal(revoked.status, 403);
});

test('Claude and ChatGPT use separate registered OAuth clients on the same endpoint', async () => {
  const configuration = { ...env, MCP_CLAUDE_OAUTH_CLIENT_ID: claudeId };
  const claude = fixture('viewer', { configuration, oauthClient: claudeId });
  const chatgpt = fixture('viewer', { configuration });
  const otherOrigin = await claude.handler(
    request(
      'tools/list',
      {},
      {
        token: claude.verifiedToken,
        headers: { Origin: 'https://chatgpt.com' },
      },
    ),
  );
  assert.equal(otherOrigin.status, 403);
  assert.equal(claude.calls.verification, 0);
  assert.equal(
    (
      await claude.handler(
        request(
          'tools/list',
          {},
          {
            token: claude.verifiedToken,
            headers: { Origin: claudeOrigin },
          },
        ),
      )
    ).status,
    200,
  );
  assert.equal(
    (
      await chatgpt.handler(
        request(
          'tools/list',
          {},
          {
            token: chatgpt.verifiedToken,
            headers: { Origin: 'https://chatgpt.com' },
          },
        ),
      )
    ).status,
    200,
  );

  const duplicate = createVercelMcpHandler({
    env: { ...configuration, MCP_CLAUDE_OAUTH_CLIENT_ID: clientId },
  });
  assert.equal(
    (
      await duplicate(
        request(
          'tools/list',
          {},
          {
            token: chatgpt.verifiedToken,
            headers: { Origin: claudeOrigin },
          },
        ),
      )
    ).status,
    403,
  );
});
test('ChatGPT and Claude can edit and read the same scoped analysis plan with their own approved tokens', async () => {
  const claude = {
    token: fixtureToken({ client_id: claudeId, scope: 'email offline_access' }),
    origin: claudeOrigin,
  };
  const { execute, setRole, calls } = fixture('editor', {
    configuration: { ...env, MCP_CLAUDE_OAUTH_CLIENT_ID: claudeId },
    scope: 'openid email offline_access',
    from: 'https://chatgpt.com',
    additionalTokens: [claude.token],
  });
  const project = { research_project_id: 'paper-1' };
  const created = (
    await execute('create_research_analysis_plan', {
      ...project,
      title: 'Reading plan',
      question: 'How are scores associated?',
      outcome: 'Score',
      predictor: 'Hours',
      outcome_scale: 'interval',
      predictor_scale: 'ratio',
      method: 'spearman',
      idempotency_key: 'chatgpt-plans-create',
    })
  ).structuredContent;
  assert.equal(created.saved, true);
  const plan_id = created.analysis_plan.id;
  const tool = 'update_research_analysis_plan';
  const edit = { ...project, plan_id, method: 'pearson', idempotency_key: 'claude-plans-update' };
  const changed = (await execute(tool, edit, claude)).structuredContent;
  assert.equal(changed.updated, true, JSON.stringify(changed));
  const query = { ...project, record_id: plan_id, section: 'plans' };
  const read = async (credentials?: { token?: string; origin?: string }) =>
    (await execute('get_research_analysis', query, credentials)).structuredContent.plans[0];
  assert.equal((await read()).method, 'pearson');
  const editTitle = { ...project, plan_id, title: 'Shared plan', idempotency_key: 'chatgpt-plans-update' };
  assert.equal((await execute(tool, editTitle)).structuredContent.updated, true);
  assert.equal((await read(claude)).title, 'Shared plan');
  assert.equal((await read(claude)).research_project_id, project.research_project_id);
  const writes = calls.write;
  setRole('viewer');
  for (const credentials of [undefined, claude]) {
    assert.equal((await read(credentials)).title, 'Shared plan');
    assert.equal((await execute(tool, editTitle, credentials)).structuredContent.error_code, 'READ_ONLY');
  }
  assert.equal(calls.write, writes);
});
test('ChatGPT OpenID scope permits approved research reads', async () => {
  const { execute, calls } = fixture('viewer', { scope: 'openid email offline_access' });
  const result = await execute('get_research_project', { research_project_id: 'paper-1' });
  assert.equal(result.structuredContent.project.title, 'Existing research');
  assert.equal(calls.read, 1);
  assert.equal(calls.write, 0);
});
test('rejects additional or duplicate scopes', async () => {
  const { handler } = fixture();
  for (const scope of ['openid email offline_access profile', 'email email offline_access']) {
    assert.equal((await handler(request('tools/list', {}, { token: fixtureToken({ scope }) }))).status, 401);
  }
});

for (const [client, oauth] of [
  ['ChatGPT', { scope: 'openid email offline_access', from: 'https://chatgpt.com' }],
  [
    'Claude',
    { configuration: claudeOnly, oauthClient: claudeId, scope: 'email offline_access', from: claudeOrigin },
  ],
]) {
  test(
    client + ' keeps task changes, summary inputs and new writing in the selected research project',
    async () => {
      const { execute, getState, setRole, calls } = fixture('editor', oauth as Exclude<typeof oauth, string>);
      const original = getState();
      const selected = (
        await execute('create_research_project', {
          title: 'Selected study',
          description: 'An isolated study of reading habits.',
          research_questions: ['How often do participants read?'],
          idempotency_key: 'selected-study-create',
        })
      ).structuredContent.project.id;
      const scope = { research_project_id: selected };
      const task = (
        await execute('create_research_task', {
          ...scope,
          title: 'Review reading diaries',
          idempotency_key: 'reading-task-create',
        })
      ).structuredContent.task;
      const update = await execute('update_research_task', {
        ...scope,
        task_id: task.id,
        status: 'completed',
        due_date: '2026-12-20',
        idempotency_key: 'reading-task-update',
      });
      assert.equal(update.structuredContent.saved, true);
      const completed = (await execute('get_research_task', { ...scope, task_id: task.id })).structuredContent
        .task;
      assert.equal(completed.status, 'הושלם');
      assert.equal(completed.due_date, '2026-12-20');
      assert.deepEqual(
        (await execute('list_research_tasks', scope)).structuredContent.tasks.map(
          (item: Record<string, unknown>) => item.id,
        ),
        [task.id],
      );

      assert.equal(
        update.structuredContent.workspace_links.task,
        origin + '/#paper/' + selected + '/tasks/' + task.id,
      );
      const overview = (await execute('get_research_context', scope)).structuredContent;
      assert.equal(overview.workspace_links.tasks, origin + '/#paper/' + selected + '/tasks');
      assert.equal(overview.research_project_id, selected);
      assert.equal(overview.profile.description, 'An isolated study of reading habits.');
      assert.deepEqual(overview.profile.research_questions, ['How often do participants read?']);
      assert.equal(overview.counts.tasks, 1);
      assert.equal(overview.counts.completed_tasks, 1);

      const otherTask = { ...scope, task_id: 'task-1' };
      const beforeInvalid = getState();
      assert.equal(
        (await execute('get_research_task', otherTask)).structuredContent.error_code,
        'TASK_NOT_FOUND',
      );
      assert.equal(
        (
          await execute('update_research_task', {
            ...otherTask,
            status: 'completed',
            idempotency_key: 'wrong-project-update',
          })
        ).structuredContent.error_code,
        'TASK_NOT_FOUND',
      );
      assert.deepEqual(getState(), beforeInvalid);

      const draftInput = {
        ...scope,
        title: 'Reading diaries summary',
        content: 'We have reviewed the reading diaries.',
        idempotency_key: 'reading-draft-create',
      };
      const draft = (await execute('create_research_draft', draftInput)).structuredContent;
      assert.equal(draft.saved, true);
      assert.equal(draft.workspace_links.chapter, origin + draft.chapter.editor_path);
      assert.equal(draft.chapter.research_project_id, selected);
      const writesAfterDraft = calls.write;
      const replay = (await execute('create_research_draft', draftInput)).structuredContent;
      assert.equal(replay.replayed, true);
      assert.equal(replay.chapter.id, draft.chapter.id);
      assert.equal(calls.write, writesAfterDraft);
      const chapter = { section: 'chapters', chapter_id: draft.chapter.id };
      const saved = (await execute('get_research_context', { ...scope, ...chapter })).structuredContent
        .chapters;
      assert.deepEqual(
        saved.map((item: Record<string, unknown>) => [item.id, item.content]),
        [[draft.chapter.id, draftInput.content]],
      );
      assert.equal(
        (
          await execute('get_research_context', {
            research_project_id: 'paper-1',
            ...chapter,
          })
        ).structuredContent.error_code,
        'CHAPTER_NOT_FOUND',
      );
      assert.equal(
        (
          await execute('create_research_draft', {
            ...draftInput,
            research_project_id: 'paper-1',
            parent_chapter_id: draft.chapter.id,
            idempotency_key: 'wrong-project-parent',
          })
        ).structuredContent.error_code,
        'CHAPTER_NOT_FOUND',
      );
      const state = getState();
      assert.deepEqual(
        state.papers.find((item) => item.id === 'paper-1'),
        original.papers[0],
      );
      assert.deepEqual(
        state.tasks.find((item) => item.id === 'task-1'),
        original.tasks[0],
      );
      assert.deepEqual(
        state.chapters.filter((item) => item.paperId === 'paper-1'),
        [],
      );
      assert.equal(state.chapters.filter((item) => item.id === draft.chapter.id).length, 1);

      setRole('viewer');
      const view = (await execute('get_research_context', { ...scope, ...chapter })).structuredContent;
      assert.equal(view.chapters[0].content, draftInput.content);
      const denied = await execute('create_research_draft', {
        ...draftInput,
        idempotency_key: 'viewer-draft-create',
      });
      assert.equal(denied.structuredContent.error_code, 'READ_ONLY');
      assert.equal(calls.write, writesAfterDraft);
      assert.deepEqual(getState(), state);
    },
  );
}

// One warm handler, different private workspaces and deliberately colliding record IDs.
function privateWorkspaces() {
  const viewer = randomUUID(), editor = randomUUID(), owner = randomUUID(), outsider = randomUUID();
  const members = new Map<string, string>([[viewer, 'viewer'], [editor, 'editor'], [owner, 'owner']]);
  const sessions = new Map<string, string>();
  const writers: string[] = [];
  const stores = new Map<string, { id: string; etag: string; state: ResearchState }>();
  for (const [user,role] of members) stores.set(user, { id: randomUUID(), etag: randomUUID(), state: {
    rev: 1,
    papers: [{ id: 'one', title: role + ' study one' }, { id: 'two', title: role + ' study two' }],
    tasks: [{ id: 't2', title: 'Only in study two', paperId: 'two' }],
    chapters: [], activity: [],
    qualitativeInterviews: [{ id: 'interview', paperId: 'one', text: 'private interview fixture' }],
    qualitativeReports: [{ id: 'report', paperId: 'one', text: 'private report fixture' }],
  }});
  const membership = (target: string, user: string) =>
    target === stores.get(user)?.id ? members.get(user) ?? null : null;
  const handler = createVercelMcpHandler({
    env: { ...env, MCP_CLAUDE_OAUTH_CLIENT_ID: claudeId },
    async fetcher(url, options) {
      assert.equal(url, issuer + '/user');
      const id = sessions.get(new Headers(options?.headers).get('Authorization') || '');
      return id ? Response.json({ id, email_confirmed_at: '2026-11-01T00:00:00Z' })
        : Response.json({}, { status: 401 });
    },
    database: {
      async resolveWorkspace(target, user) {
        return target === site && members.has(user) ? [{ site_id: site, user_id: user, role: members.get(user),
          workspace_id: stores.get(user)!.id, mcp_enabled: true }] : [];
      },
      async readState(target, user) {
        if (!membership(target, user)) return null;
        const { etag, state } = stores.get(user)!;
        return { etag, state: structuredClone(state) };
      },
      async writeState(target, user, expected, next) {
        const role = membership(target, user);
        const store = stores.get(user)!;
        if (expected !== store.etag || (role !== 'editor' && role !== 'owner')) return null;
        writers.push(user);
        store.state = structuredClone(next);
        store.etag = randomUUID();
        return { etag: store.etag };
      },
    },
  });
  function connect(user: string, client: string) {
    const claude = client === claudeId;
    const token = fixtureToken({ sub: user, client_id: client, jti: randomUUID(),
      scope: claude ? 'email offline_access' : 'openid email offline_access' });
    sessions.set('Bearer ' + token, user);
    const send = (method: string, params = {}) => handler(request(method, params, {
      token, headers: { Origin: claude ? claudeOrigin : 'https://chatgpt.com' },
    }));
    const invoke = async (method: string, params = {}) => {
      const res = await send(method, params);
      assert.equal(res.status, 200);
      const body = await res.json();
      assert.equal(body.error, undefined);
      return body.result;
    };
    return {
      send,
      tools: async (): Promise<Tool[]> => (await invoke('tools/list')).tools,
      call: async (name: string, args = {}) =>
        (await invoke('tools/call', { name, arguments: args })).structuredContent,
      expire: () => sessions.delete('Bearer ' + token),
    };
  }
  return { viewer, editor, owner, outsider, members, connect, writers, snapshot: (user = editor) => structuredClone(stores.get(user)!.state) };
}

for (const [name, client] of [['ChatGPT', clientId], ['Claude', claudeId]]) {
  test(name + ' checks concurrent workspace roles, every viewer write, renewal and revocation', async () => {
    const w = privateWorkspaces();
    const viewer = w.connect(w.viewer, client), editor = w.connect(w.editor, client);
    const outsider = w.connect(w.outsider, client), owner = w.connect(w.owner, client);
    const before = w.snapshot();
    const [reads, tools, denied, all] = await Promise.all([
      viewer.tools(), editor.tools(), outsider.send('tools/list'), owner.tools(),
    ]);
    assert.equal(denied.status, 403);
    assert.equal((await outsider.send('tools/call', { name: 'list_research_projects', arguments: {} })).status, 403);
    assert.deepEqual(all, tools);
    assert.deepEqual(reads, tools.filter(tool => tool.annotations.readOnlyHint));
    assert(reads.some(tool => tool.name === 'list_research_projects'));
    const writes = tools.filter(tool => !tool.annotations.readOnlyHint);
    assert(writes.some(tool => tool.name === 'create_research_task'));
    for (const tool of writes) assert.equal((await viewer.call(tool.name)).error_code, 'READ_ONLY');
    const own = await viewer.call('list_research_projects');
    assert.deepEqual(own.projects.map((p: { id: string }) => p.id).sort(), ['one', 'two']);
    const study = { research_project_id: 'one' };
    const project = await viewer.call('get_research_project', study);
    assert.equal(project.project.title, 'viewer study one');
    assert.doesNotMatch(JSON.stringify(project), /private (interview|report) fixture/);
    assert.deepEqual((await viewer.call('list_research_tasks', study)).tasks, []);
    assert.equal((await viewer.call('get_research_task', { ...study, task_id: 't2' })).error_code, 'TASK_NOT_FOUND');
    assert.deepEqual(w.snapshot(), before);
    const task = { ...study, title: 'Review the evidence', idempotency_key: 'shared-example-1' };
    const saved = await editor.call('create_research_task', task);
    assert.equal(saved.saved, true);
    const detail = { ...study, task_id: saved.task.id };
    assert.equal((await editor.call('get_research_task', detail)).task.title, task.title);
    assert.equal((await viewer.call('get_research_task', detail)).error_code, 'TASK_NOT_FOUND');
    assert.equal((await owner.call('get_research_task', detail)).error_code, 'TASK_NOT_FOUND');
    const projects = await Promise.all([editor, owner, viewer].map(account => account.call('get_research_project', study)));
    assert.deepEqual(projects.map(p => p.project.title), ['editor study one','owner study one','viewer study one']);
    editor.expire();
    assert.equal((await editor.send('tools/list')).status, 401);
    const renewed = w.connect(w.editor, client);
    assert.equal((await renewed.call('create_research_task', task)).replayed, true);
    w.members.set(w.editor, 'viewer');
    assert.deepEqual(await renewed.tools(), reads);
    assert.equal((await renewed.call('create_research_task', task)).error_code, 'READ_ONLY');
    w.members.delete(w.editor);
    assert.equal((await renewed.send('tools/call', { name: 'list_research_projects', arguments: {} })).status, 403);
    assert.deepEqual(w.writers, [w.editor]);
    assert.deepEqual(w.snapshot().qualitativeReports, before.qualitativeReports);
    assert.deepEqual(w.snapshot().qualitativeInterviews, before.qualitativeInterviews);
  });
}

test('Private workspaces keep retry receipts per researcher across both assistant clients', async () => {
  const w = privateWorkspaces();
  const first = w.connect(w.editor, clientId), second = w.connect(w.owner, claudeId);
  const args = { research_project_id: 'one', title: 'Check sources', idempotency_key: 'shared-example-2' };
  const a = await first.call('create_research_task', args);
  const b = await second.call('create_research_task', { ...args, title: 'Check quotations' });
  assert(a.saved && b.saved);
  assert.notEqual(a.task.id, b.task.id);
  const sameUser = w.connect(w.editor, claudeId);
  const replay = await sameUser.call('create_research_task', args);
  assert.equal(replay.replayed, true);
  assert.equal(replay.task.id, a.task.id);
  assert.deepEqual(w.writers, [w.editor, w.owner]);
  for (const [user, expected] of [[w.viewer, []], [w.editor, [a.task.id]], [w.owner, [b.task.id]]] as const) {
    for (const client of [clientId,claudeId]) {
      const visible = await w.connect(user, client).call('list_research_tasks', { research_project_id: 'one' });
      assert.deepEqual(visible.tasks.map((task: { id: string }) => task.id), expected);
    }
  }
});

test('MCP rejects mismatched user, site, permission, workspace and duplicate assignments before reading', async () => {
  const row = { user_id:subject, site_id:site, workspace_id:workspace, role:'editor', mcp_enabled:true };
  let reads = 0;
  for (const rows of [[], [row,row], [{...row,user_id:randomUUID()}], [{...row,site_id:randomUUID()}],
    [{...row,workspace_id:''}], [{...row,role:'admin'}], [{...row,mcp_enabled:false}]]) {
    const handle = createVercelMcpHandler({env:{...env,MCP_CLAUDE_OAUTH_CLIENT_ID:claudeId},
      fetcher:async () => Response.json({id:subject,email_confirmed_at:'2026-12-01T00:00:00Z'}),
      database:{
        resolveWorkspace:async () => rows,
        readState:async () => { reads++; return null; },
        writeState:async () => assert.fail('Unexpected write'),
      }});
    for (const client_id of [clientId,claudeId]) {
      const response = await handle(request('tools/call',{name:'list_research_projects',arguments:{}},
        {token:fixtureToken({client_id})}));
      assert.equal(response.status,403);
    }
  }
  assert.equal(reads,0);
});
