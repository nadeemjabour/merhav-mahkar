// Generated from test-state-version.mts by npm run compile.
import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createHandler } from './routes/workspace.mjs';
import { createVercelMcpHandler } from './routes/mcp.mjs';
// Test origin checks use the real test host names. Both transports and the database are in memory.
const app = 'https://merhav-mahkar-nadeem-test.vercel.app';
const provider = 'https://yfbtzjdpnmsiazrvdsqx.supabase.co';
const check = '/api/state-version';
const header = 'X-Research-State-Version';
const scopeHeader = 'X-Research-Scope';
const env = {
    APP_URL: app,
    SUPABASE_URL: provider,
    VERCEL_PROJECT_ID: 'prj_zcSVbwcYM7TAQV5fTt7P9DNysXjE',
    SUPABASE_PUBLISHABLE_KEY: 'fixture',
    RESEARCH_WORKSPACE_ID: randomUUID(),
    MCP_OAUTH_CLIENT_ID: randomUUID(),
    MCP_OAUTH_REDIRECT_URI: 'https://chatgpt.com/connector/oauth/fixture',
    MCP_CLAUDE_OAUTH_CLIENT_ID: randomUUID(),
    MCP_DATABASE_URL: 'fixture',
};
function account() {
    const workspace = randomUUID(), id = randomUUID();
    const state = {
        rev: 4,
        papers: [{ id: 'study', title: 'Synthetic study', abstract: 'Original' }],
        tasks: [],
        chapters: [],
        activity: [],
        qualitativeInterviews: [{ id: 'private', sourceText: 'Synthetic private text' }],
    };
    return {
        workspace,
        id,
        state,
        token: randomUUID(),
        role: 'editor',
        etag: randomUUID(),
        scope: createHash('sha256')
            .update(workspace + ':' + id)
            .digest('base64url'),
    };
}
const assignment = (a) => ({
    user_id: a.id,
    site_id: env.RESEARCH_WORKSPACE_ID,
    workspace_id: a.workspace,
    role: a.role,
    mcp_enabled: true,
});
function fixture(options = {}) {
    const alice = account(), bob = account();
    const calls = [];
    const fetcher = async (input, init) => {
        const url = new URL(String(input));
        assert.equal(url.origin, provider);
        assert.equal(init?.cache, 'no-store');
        assert.equal(init?.redirect, 'error');
        const headers = new Headers(init?.headers);
        assert.equal(headers.get('apikey'), env.SUPABASE_PUBLISHABLE_KEY);
        const user = [alice, bob].find((a) => headers.get('authorization') === 'Bearer ' + a.token);
        if (url.pathname === '/auth/v1/user') {
            calls.push('identity');
            if (user && options.identity)
                return options.identity(user);
            return user
                ? Response.json({ id: user.id, email_confirmed_at: '2026-01-01T00:00:00Z' })
                : Response.json({}, { status: 401 });
        }
        if (url.pathname === '/auth/v1/token') {
            calls.push('refresh');
            assert.equal(url.searchParams.get('grant_type'), 'refresh_token');
            assert.deepEqual(JSON.parse(String(init?.body)), { refresh_token: 'refresh-fixture' });
            return Response.json({ access_token: bob.token, refresh_token: 'new-fixture', expires_in: 3600 });
        }
        assert.ok(user);
        if (url.pathname === '/rest/v1/rpc/current_private_workspace') {
            calls.push('membership');
            assert.equal(init?.method, 'POST');
            assert.deepEqual(JSON.parse(String(init.body)), { p_site: env.RESEARCH_WORKSPACE_ID });
            return options.membership?.(user) ?? Response.json([assignment(user)]);
        }
        assert.equal(url.pathname, '/rest/v1/workspace_runtime_objects');
        assert.equal(init?.method ?? 'GET', 'GET');
        assert.equal(init?.body, undefined);
        const select = url.searchParams.get('select');
        const keys = { workspace_id: 'eq.' + user.workspace, key: 'eq.state.json' };
        if (select === 'version') {
            calls.push('version');
            assert.deepEqual([...url.searchParams].sort(), Object.entries({ ...keys, select, limit: '1' }).sort());
            return options.metadata?.(user) ?? Response.json([{ version: user.etag }]);
        }
        calls.push('full');
        assert.deepEqual([...url.searchParams].sort(), Object.entries({ ...keys, select: 'data,version' }).sort());
        const response = Response.json([{ version: user.etag, data: user.state }]);
        options.afterSnapshot?.(user);
        return response;
    };
    const handle = createHandler({
        env: { ...env, ...options.settings },
        fetcher,
        authorizeOnly: options.authorizeOnly,
        loadWorker: async () => {
            calls.push('worker');
            return import('./dist/server/workspace.mjs');
        },
    });
    function visit(a = alice, path = check, opts = {}) {
        const headers = new Headers(opts.headers);
        headers.set('cookie', opts.cookie ?? 'rw-access=' + a.token);
        if (opts.scope !== null)
            headers.set(scopeHeader, opts.scope ?? a.scope);
        return handle(new Request((opts.origin ?? app) + path, { headers, method: opts.method }));
    }
    return { alice, bob, visit, calls };
}
async function versionOf(pending) {
    const r = await pending;
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('cache-control'), 'private, no-store');
    assert.equal(r.headers.has('access-control-allow-origin'), false);
    assert.equal(r.headers.has('set-cookie'), false);
    const text = await r.text();
    assert.match(text, /^\{"version":"[A-Za-z0-9_-]{43}"\}$/);
    return JSON.parse(text).version;
}
const firstRead = { 'X-Research-Startup': '1' };
test('the private test document links only build-time assets with exact content hashes', async () => {
    const { visit, calls, alice } = fixture();
    const home = await visit(alice, '/');
    assert.equal(home.headers.get('cache-control'), 'private, no-store');
    assert.deepEqual(calls, ['identity', 'membership', 'version']);
    const html = await home.text();
    assert.ok(html.includes('data-scope="' + alice.scope + '"'));
    assert.doesNotMatch(html, /Synthetic study|Synthetic private text|__PAGE_SCOPE__/);
    const route = JSON.parse(readFileSync('vercel.json', 'utf8')).routes.find((r) => r.src.startsWith('/startup/'));
    const pattern = new RegExp('^' + route.src + '$');
    assert.match(route.headers['Cache-Control'], /public, max-age=31536000, immutable/);
    for (const path of ['/', '/api/state', '/startup/../api/state', '/startup/app.js'])
        assert.equal(pattern.test(path), false);
    const paths = new Set(html.match(/\/startup\/[a-z-]+-[a-f0-9]{24}\.(js|css)/g));
    assert.equal(paths.size, 4);
    for (const path of paths) {
        assert.ok(pattern.test(path));
        const data = readFileSync('public' + path);
        assert.ok(path.includes('-' + createHash('sha256').update(data).digest('hex').slice(0, 24) + '.'));
        if (path.endsWith('.css'))
            for (const image of data.toString().match(/\/startup\/[a-z-]+-[a-f0-9]{24}\.webp/g) || [])
                paths.add(image);
        for (const value of [alice.id, alice.token, alice.scope, alice.workspace, 'Synthetic private text', 'Synthetic study'])
            assert.ok(!data.includes(value));
    }
    assert.ok([...paths].some(path => path.endsWith('.webp')));
});
test('test startup overlaps authenticated checks but neither result alone permits a storage read', async () => {
    for (const path of ['/', '/api/state']) {
        let release;
        const gate = new Promise(resolve => { release = resolve; });
        const f = fixture({ identity: () => gate });
        const pending = f.visit(f.alice, path, { headers: path === '/' ? {} : firstRead });
        await new Promise(resolve => setImmediate(resolve));
        const observed = f.calls.slice();
        release(Response.json({ id: f.bob.id }));
        const response = await pending;
        assert.deepEqual(observed, ['identity', 'membership']);
        assert.deepEqual(f.calls, observed);
        assert.equal(response.status, path === '/' ? 200 : 403);
        assert.doesNotMatch(await response.text(), /data-private-workspace|Synthetic study/);
    }
});
test('test startup discards stale membership on refresh and rejects a different account before storage', async () => {
    const f = fixture({ identity: a => Response.json({ id: a.id }, { status: a === f.alice ? 401 : 200 }) });
    const response = await f.visit(f.alice, '/api/state', {
        cookie: 'rw-access=' + f.alice.token + '; rw-refresh=refresh-fixture', headers: firstRead,
    });
    assert.equal(response.status, 409);
    assert.equal(response.headers.get('X-Research-Account-Changed'), '1');
    assert.deepEqual(f.calls, ['identity', 'membership', 'refresh', 'identity', 'membership']);
});
test('test startup does not rotate or clear a saved session during a temporary Auth outage', async () => {
    for (const status of [429, 503]) {
        const f = fixture({ identity: () => Response.json({}, { status }) });
        const response = await f.visit(f.alice, '/', {
            cookie: 'rw-access=' + f.alice.token + '; rw-refresh=refresh-fixture',
        });
        assert.match(await response.text(), /id="login-submit"/);
        assert.equal(response.headers.has('set-cookie'), false);
        assert.deepEqual(f.calls, ['identity', 'membership']);
    }
});
test('the first scoped read rejects other sites, methods, missing scopes and conditional requests', async () => {
    const f = fixture();
    for (const [headers, status] of [
        [{ origin: 'https://other.invalid' }, 403], [{ 'Sec-Fetch-Site': 'cross-site' }, 403],
        [{ 'X-Research-If-Version': 'a'.repeat(43) }, 400],
    ]) {
        const res = await f.visit(f.alice, '/api/state', { headers: { ...firstRead, ...headers } });
        assert.equal(res.status, status);
    }
    assert.equal((await f.visit(f.alice, '/api/state', { method: 'POST', headers: firstRead })).status, 405);
    assert.equal((await f.visit(f.alice, '/api/state', { cookie: '', headers: firstRead })).status, 401);
    assert.deepEqual(f.calls, []);
    assert.equal((await f.visit(f.alice, '/api/state', { scope: null, headers: firstRead })).status, 409);
    assert.deepEqual(f.calls, ['identity', 'membership']);
});
test('only the scoped startup response contains per-study counts, with no interview or participant data', async () => {
    const { alice, bob, visit, calls } = fixture();
    alice.role = 'viewer';
    const interview = (id, paperId = 'study', status = 'draft', segments = [{}]) => ({
        id, paperId, current: { status, segments }, participantCode: 'Private participant', sourceText: 'Private text',
        history: [{ status: 'approved', segments: [{}] }],
    });
    Object.assign(alice.state, {
        papers: ['study', 'second', 'empty', 'damaged', '__proto__'].map(id => ({ id, title: id })),
        qualitativeInterviews: [
            interview('row-a'), interview('row-a'), interview('row-b', 'study', 'approved'),
            interview('row-a', 'second'), interview('row-c', 'foreign'), interview('row-d', 'empty', 'draft', []),
            interview('row-e', 'empty', 'unknown'), interview('  ', 'empty'), interview('row-f', '__proto__'),
            { id: 'row-g', paperId: 'damaged', current: {} },
        ],
        qualitativeCoding: ['Private codes'], qualitativeCategories: ['Private categories'],
        qualitativeThemes: ['Private themes'], qualitativeReports: ['Private reports'],
    });
    const original = structuredClone(alice.state);
    const res = await visit(alice, '/api/state', { headers: firstRead });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('cache-control'), 'private, no-store');
    assert.equal(res.headers.get('X-Research-Progress'), '1');
    assert.deepEqual(calls, ['identity', 'membership', 'full', 'worker']);
    const text = await res.text();
    assert.doesNotMatch(text, /Private|participantCode|sourceText|row-|foreign|segments|qualitative(?:Interviews|Coding|Categories|Themes|Reports)/);
    const { state, interviewCounts } = JSON.parse(text);
    assert.deepEqual(interviewCounts, [['study', 2], ['second', 1], ['empty', 0], ['__proto__', 1]]);
    const ordinary = await visit(alice, '/api/state');
    assert.equal(ordinary.headers.get('X-Research-Progress'), null);
    assert.equal(res.headers.get(header), ordinary.headers.get(header));
    assert.deepEqual(state, await ordinary.json());
    assert.equal('interviewCounts' in state, false);
    const progress = { 'X-Research-Progress': '1' };
    const legacy = await visit(alice, '/api/state', { headers: progress });
    assert.deepEqual(await legacy.json(), state);
    const conditional = await visit(alice, '/api/state', {
        headers: { ...progress, 'X-Research-If-Version': res.headers.get(header) },
    });
    assert.equal(conditional.headers.get('X-Research-Progress'), '1');
    assert.deepEqual(await conditional.json(), { state, interviewCounts });
    const stale = await visit(alice, '/api/state', {
        headers: { ...progress, 'X-Research-If-Version': 'a'.repeat(43) },
    });
    assert.equal(stale.status, 412);
    assert.doesNotMatch(await stale.text(), /interviewCounts|Private/);
    const other = await visit(bob, '/api/state', { headers: firstRead });
    assert.deepEqual((await other.json()).interviewCounts, [['study', 0]]);
    assert.notEqual(other.headers.get(header), res.headers.get(header));
    assert.deepEqual(alice.state, original);
});
test('revocation before the first scoped read denies the snapshot and its progress', async () => {
    let granted = true;
    const { alice, visit, calls } = fixture({ membership: a => Response.json(granted ? [assignment(a)] : []) });
    assert.equal((await visit(alice, '/')).status, 200);
    granted = false;
    calls.length = 0;
    const res = await visit(alice, '/api/state', { headers: firstRead });
    assert.equal(res.status, 403);
    assert.doesNotMatch(await res.text(), /interviewCounts|Synthetic/);
    assert.deepEqual(calls, ['identity', 'membership']);
});
test('a scoped snapshot and unchanged checks share one value without a second state read', async () => {
    const { alice, visit, calls } = fixture();
    const home = await visit(alice, '/', { scope: null });
    const scope = (await home.text()).match(/data-writing-draft-scope="([\w-]+)"/)?.[1];
    assert.equal(scope, alice.scope);
    calls.length = 0;
    const snapshot = await visit(alice, '/api/state', { scope });
    assert.equal(snapshot.status, 200);
    assert.equal((await snapshot.json()).rev, 4);
    assert.deepEqual(calls, ['identity', 'membership', 'full', 'worker']);
    calls.length = 0;
    const first = await versionOf(visit(alice, check, { headers: { 'Sec-Fetch-Site': 'same-origin', Origin: app } }));
    assert.equal(snapshot.headers.get(header), first);
    assert.equal(await versionOf(visit()), first);
    assert.deepEqual(calls, ['identity', 'membership', 'version', 'identity', 'membership', 'version']);
});
test('a save during the initial read is detected even when the snapshot revision stays fixed', async () => {
    const { alice, visit, calls } = fixture({
        afterSnapshot: (user) => {
            user.etag = randomUUID();
        },
    });
    const before = await versionOf(visit());
    const snapshot = await visit(alice, '/api/state');
    assert.equal(snapshot.headers.get(header), before);
    assert.equal((await snapshot.json()).rev, alice.state.rev);
    assert.notEqual(await versionOf(visit()), before);
    assert.equal(calls.filter((item) => item === 'full').length, 1);
});
test('concurrent users, viewer and owner scopes stay distinct even for identical storage versions', async () => {
    const { alice, bob, visit, calls } = fixture();
    alice.role = bob.role = 'viewer';
    bob.etag = alice.etag;
    const [a, b] = await Promise.all([versionOf(visit(alice)), versionOf(visit(bob))]);
    assert.notEqual(a, b);
    bob.etag = randomUUID();
    assert.equal(await versionOf(visit(alice)), a);
    assert.notEqual(await versionOf(visit(bob)), b);
    alice.role = 'owner';
    assert.notEqual(await versionOf(visit(alice)), a);
    assert.equal(calls.includes('full'), false);
    assert.equal(calls.includes('worker'), false);
});
test('the route is disabled outside the test deployment and never selects a workspace from input', async () => {
    const other = 'https://another.example.invalid';
    for (const [settings, origin] of [
        [{ APP_URL: other }, other],
        [{ APP_URL: other }, app],
        [{}, other],
        [{ SUPABASE_URL: 'https://another.supabase.invalid' }, app],
        [{ VERCEL_PROJECT_ID: 'other' }, app],
    ]) {
        const { visit, alice, calls } = fixture({ settings });
        assert.equal((await visit(alice, check, { origin })).status, 404);
        assert.deepEqual(calls, []);
    }
    const local = fixture({ authorizeOnly: true });
    assert.equal((await local.visit()).status, 404);
    assert.deepEqual(local.calls, []);
    const { visit, alice, bob, calls } = fixture();
    for (const method of ['POST', 'HEAD', 'PUT', 'DELETE', 'OPTIONS']) {
        const r = await visit(alice, check, { method });
        assert.equal(r.status, 405);
        assert.equal(r.headers.get('allow'), 'GET');
    }
    assert.equal((await visit(alice, check + '?workspace_id=' + bob.workspace)).status, 400);
    const foreign = [{ Origin: other }, { 'Sec-Fetch-Site': 'cross-site' }];
    for (const headers of foreign) {
        assert.equal((await visit(alice, check, { headers })).status, 403);
    }
    assert.deepEqual(calls, []);
});
test('anonymous, expired, stale and absent page scopes cannot read the version', async () => {
    const { visit, alice, bob, calls } = fixture();
    for (const cookie of ['', 'rw-access=expired']) {
        assert.equal((await visit(alice, check, { cookie })).status, 401);
    }
    for (const scope of [null, '', bob.scope]) {
        const r = await visit(alice, check, { scope });
        assert.equal(r.status, 409);
        assert.equal(r.headers.get('X-Research-Account-Changed'), '1');
    }
    assert.ok(calls.every((x) => ['identity', 'membership'].includes(x)));
});
test('a probe cannot rotate a session and a foreground refresh still detects a switched account', async () => {
    const { visit, alice, calls } = fixture();
    const cookie = 'rw-access=expired; rw-refresh=refresh-fixture';
    const probe = await visit(alice, check, { cookie });
    assert.equal(probe.status, 401);
    assert.equal(probe.headers.has('set-cookie'), false);
    assert.deepEqual(calls, ['identity']);
    const refreshed = await visit(alice, '/api/state', { cookie });
    assert.equal(refreshed.status, 409);
    assert.equal(refreshed.headers.get('X-Research-Account-Changed'), '1');
    assert.ok(calls.includes('refresh'));
    assert.ok(calls.every((x) => ['identity', 'membership', 'refresh'].includes(x)));
});
test('a new private workspace for the same user invalidates the old page before storage', async () => {
    const { visit, alice, calls } = fixture();
    const before = await versionOf(visit());
    alice.workspace = randomUUID();
    calls.length = 0;
    const stale = await visit();
    assert.equal(stale.status, 409);
    assert.equal(stale.headers.get('X-Research-Account-Changed'), '1');
    assert.deepEqual(calls, ['identity', 'membership']);
    alice.scope = createHash('sha256')
        .update(alice.workspace + ':' + alice.id)
        .digest('base64url');
    assert.notEqual(await versionOf(visit()), before);
});
test('a revoked or inconsistent assignment fails before storage, including after success', async () => {
    let approved = true;
    const f = fixture({ membership: (a) => Response.json(approved ? [assignment(a)] : []) });
    await versionOf(f.visit());
    approved = false;
    assert.equal((await f.visit()).status, 403);
    assert.equal(f.calls.filter((x) => x === 'version').length, 1);
    for (const change of [
        { site_id: randomUUID() },
        { user_id: randomUUID() },
        { role: 'unknown' },
        { workspace_id: 'bad' },
    ]) {
        const { visit, calls } = fixture({ membership: (a) => Response.json([{ ...assignment(a), ...change }]) });
        assert.equal((await visit()).status, 403);
        assert.deepEqual(calls, ['identity', 'membership']);
    }
    const duplicate = fixture({ membership: (a) => Response.json([assignment(a), assignment(a)]) });
    assert.equal((await duplicate.visit()).status, 503);
    assert.deepEqual(duplicate.calls, ['identity', 'membership']);
});
test('unavailable state, malformed replies and RLS failures never trigger a fallback or reveal details', async () => {
    const data = { private: 'synthetic-only' };
    for (const metadata of [
        () => Response.json([]),
        () => Response.json([{}]),
        () => Response.json([{ version: 42 }]),
        () => Response.json([{ version: 'bad', data }]),
        () => Response.json([{ version: randomUUID() }, { version: randomUUID() }]),
        () => Response.json(data, { status: 403 }),
        () => new Response('non-JSON'),
        () => {
            throw Error('offline');
        },
    ]) {
        const { visit, calls } = fixture({ metadata });
        const r = await visit();
        assert.equal(r.status, 503);
        assert.equal(r.headers.get('cache-control'), 'private, no-store');
        assert.deepEqual(await r.json(), { error: 'version_unavailable' });
        assert.deepEqual(calls, ['identity', 'membership', 'version']);
    }
});
test('no version header on other sites, unscoped snapshots, rejected requests or other endpoints', async () => {
    const off = fixture({ settings: { VERCEL_PROJECT_ID: 'different' } });
    const other = await off.visit(off.alice, '/api/state');
    assert.equal(other.status, 200);
    assert.equal(other.headers.has(header), false);
    const { visit, alice, bob } = fixture();
    for (const response of [
        await visit(alice, '/api/state', { scope: null }),
        await visit(alice, '/api/health'),
        await visit(alice, '/api/state', { scope: bob.scope }),
    ])
        assert.equal(response.headers.has(header), false);
});
test('ChatGPT and Claude saves invalidate only their own workspace and replays leave the version intact', async () => {
    const { alice, bob, visit, calls } = fixture();
    let writes = 0;
    const resource = app + '/mcp', issuer = provider + '/auth/v1';
    const database = {
        connection: async () => { throw Error('Unexpected connection call'); },
        resolveWorkspace: async (site, id) => site === env.RESEARCH_WORKSPACE_ID && id === alice.id ? [assignment(alice)] : [],
        readState: async (workspace, id) => workspace === alice.workspace && id === alice.id
            ? { etag: alice.etag, state: structuredClone(alice.state) }
            : null,
        writeState: async (workspace, id, etag, state) => {
            if (workspace !== alice.workspace || id !== alice.id || etag !== alice.etag || alice.role !== 'editor')
                return null;
            alice.state = structuredClone(state);
            alice.etag = randomUUID();
            writes++;
            return { etag: alice.etag };
        },
    };
    let previous = await versionOf(visit());
    const other = await versionOf(visit(bob));
    for (const [client, origin, scope, description] of [
        [env.MCP_OAUTH_CLIENT_ID, 'https://chatgpt.com', 'openid email offline_access', 'First synthetic edit'],
        [env.MCP_CLAUDE_OAUTH_CLIENT_ID, 'https://claude.ai', 'email offline_access', 'Second synthetic edit'],
    ]) {
        const claims = {
            iss: issuer,
            aud: ['authenticated', resource],
            client_id: client,
            scope,
            role: 'research_mcp_oauth',
            is_anonymous: false,
            sub: alice.id,
            exp: Math.floor(Date.now() / 1000) + 600,
        };
        const bearer = 'fixture.' + Buffer.from(JSON.stringify(claims)).toString('base64url') + '.fixture';
        const handle = createVercelMcpHandler({
            env,
            database,
            fetcher: async (input, init) => {
                assert.equal(String(input), issuer + '/user');
                assert.equal(new Headers(init?.headers).get('authorization'), 'Bearer ' + bearer);
                return Response.json({ id: alice.id, email_confirmed_at: '2026-01-01T00:00:00Z' });
            },
        });
        const update = async () => {
            const r = await handle(new Request(resource, {
                method: 'POST',
                headers: { Authorization: 'Bearer ' + bearer, Origin: origin },
                body: JSON.stringify({
                    jsonrpc: '2.0',
                    id: 1,
                    method: 'tools/call',
                    params: {
                        name: 'update_research_project',
                        arguments: { research_project_id: 'study', description, idempotency_key: 'rt1-test-' + client },
                    },
                }),
            }));
            assert.equal(r.status, 200);
            return (await r.json()).result.structuredContent;
        };
        calls.length = 0;
        assert.equal((await update()).saved, true);
        const next = await versionOf(visit());
        assert.notEqual(next, previous);
        assert.equal((await update()).replayed, true);
        assert.equal(await versionOf(visit()), next);
        assert.equal(await versionOf(visit(bob)), other);
        assert.ok(!calls.includes('full') && !calls.includes('worker'));
        const snapshot = await visit(alice, '/api/state');
        assert.equal(snapshot.headers.get(header), next);
        const body = await snapshot.json();
        assert.equal(body.papers[0].abstract, description);
        assert.ok(!JSON.stringify(body).includes('Synthetic private text'));
        const headers = { 'X-Research-If-Version': next };
        const background = await visit(alice, '/api/state', { headers });
        assert.equal(background.status, 200);
        assert.deepEqual(await background.json(), body);
        const differentUser = await visit(bob, '/api/state', { headers });
        assert.equal(differentUser.status, 412);
        assert.deepEqual(await differentUser.json(), { error: 'version_changed' });
        previous = next;
    }
    assert.equal(writes, 2);
});
test('background reads require a current test session, scope and the version of the exact returned row', async () => {
    const { alice, visit, calls } = fixture();
    const first = await versionOf(visit());
    const read = (token) => visit(alice, '/api/state', { headers: { 'X-Research-If-Version': token } });
    calls.length = 0;
    const snapshot = await read(first);
    assert.equal(snapshot.status, 200);
    assert.equal(snapshot.headers.get(header), first);
    assert.equal((await snapshot.json()).rev, 4);
    assert.deepEqual(calls, ['identity', 'membership', 'full', 'worker']);
    for (const change of [
        () => {
            alice.etag = randomUUID();
        },
        () => {
            alice.role = 'viewer';
        },
    ]) {
        const current = await versionOf(visit());
        change();
        calls.length = 0;
        const stale = await read(current);
        assert.equal(stale.status, 412);
        assert.deepEqual(await stale.json(), { error: 'version_changed' });
        assert.ok(!stale.headers.has(header));
        assert.deepEqual(calls, ['identity', 'membership', 'full']);
    }
});
test('conditional reads cannot change accounts, renew credentials, write, or run on another site', async () => {
    const { alice, bob, visit, calls } = fixture();
    const headers = { 'X-Research-If-Version': await versionOf(visit()) };
    calls.length = 0;
    for (const scope of [null, bob.scope]) {
        const r = await visit(alice, '/api/state', { headers, scope });
        assert.equal(r.status, 409);
        assert.equal(r.headers.get('X-Research-Account-Changed'), '1');
    }
    const expired = await visit(alice, '/api/state', {
        headers,
        cookie: 'rw-access=expired; rw-refresh=refresh-fixture',
    });
    assert.equal(expired.status, 401);
    assert.ok(!expired.headers.has('set-cookie'));
    assert.ok(calls.every((c) => c === 'identity' || c === 'membership'));
    calls.length = 0;
    assert.equal((await visit(alice, '/api/state', { headers, method: 'POST' })).status, 405);
    assert.equal((await visit(alice, '/api/state?other=1', { headers })).status, 400);
    assert.equal((await visit(alice, '/api/state', { headers: { ...headers, Origin: 'https://another.example.invalid' } }))
        .status, 403);
    assert.equal((await visit(alice, '/api/state', { headers: { 'X-Research-If-Version': '' } })).status, 400);
    assert.equal((await visit(alice, '/api/state', { origin: 'https://another.example.invalid', headers })).status, 404);
    assert.deepEqual(calls, []);
});
test('calendar design is limited to the designated test pages and never sent with the snapshot', async () => {
    const other = 'https://example.invalid';
    for (const [origin, settings, enabled] of [
        [app, {}, true],
        [other, {}, false],
        [app, { APP_URL: other }, false],
        [app, { VERCEL_PROJECT_ID: 'another-project' }, false],
    ]) {
        const { visit, calls } = fixture({ settings });
        const login = await (await visit(undefined, '/', { origin, cookie: '', scope: null })).text();
        assert.equal(login.includes('--primary:#5753ab'), enabled);
        assert.doesNotMatch(login, /id="agenda-studio"|<body data-calendar-design>/);
        const home = await visit(undefined, '/', { origin, scope: null });
        const html = await home.text();
        assert.equal(home.status, 200);
        assert.ok(html.includes('data-private-workspace'));
        const style = html.match(/<style id="agenda-studio" media="screen">([\s\S]+?)<\/style>/)?.[1];
        assert.equal(Boolean(style), enabled);
        assert.equal(html.includes('<body data-calendar-design>'), enabled);
        assert.equal(html.includes('/startup/'), enabled);
        if (style) {
            for (const selector of ['.evidence-item', '.chapter-writing-', '.spectral-analysis', '#workspace-sidebar'])
                assert.ok(style.includes(selector), selector);
            assert.doesNotMatch(style, /@import|url\(\s*["']?(?!data:)[a-z]+:|url\(\s*["']?\/\//i);
        }
        assert.ok(!calls.includes('full'));
        const state = await visit(undefined, '/api/state', { origin });
        assert.equal(state.status, 200);
        assert.doesNotMatch(await state.text(), /agenda-studio|calendar-design/);
    }
    const { visit } = fixture({ settings: { SUPABASE_URL: other } });
    const login = await visit(undefined, '/', { cookie: '', scope: null });
    assert.ok(!(await login.text()).includes('--primary:#5753ab'));
});
