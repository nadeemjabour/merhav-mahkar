// Generated from test-primary-profile.mts by npm run compile.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import primaryPreflight from './scripts/primary-preflight.cjs';
// Node runs this file in a separate process. Load the handler only after the
// private profile has been substituted with random, synthetic bindings.
const workspace = randomUUID(), user = randomUUID();
const digest = (s) => createHash('sha256').update(s).digest('hex');
const settings = {
    RW_PRIMARY_PROJECT_ID: 'prj_fixture',
    RW_PRIMARY_PROVIDER: 'https://synthetic.supabase.co',
    RW_PRIMARY_WORKSPACE_SHA256: digest(workspace),
    RW_PRIMARY_BINDING_SHA256: digest('workspace-owner-v1|' + workspace + '|' + user),
};
Object.assign(process.env, settings);
const { primaryOrigin: site, primaryMembership, isPrimary } = await import('./server/primary-profile.mjs');
const { createHandler } = await import('./routes/workspace.mjs');
const { mcpQueries } = await import('./server/mcp-database.mjs');
const { SupabaseBucket } = await import('./server/supabase-bucket.mjs');
const env = {
    ...settings, RW_PRIMARY_ACCESS: 'bound', RW_PRIMARY_ASSISTANTS: 'v1', APP_URL: site, SUPABASE_URL: settings.RW_PRIMARY_PROVIDER,
    RESEARCH_WORKSPACE_ID: workspace, VERCEL_ENV: 'production',
    VERCEL_PROJECT_ID: settings.RW_PRIMARY_PROJECT_ID, SUPABASE_PUBLISHABLE_KEY: 'fixture',
    MCP_OAUTH_CLIENT_ID: randomUUID(), MCP_CLAUDE_OAUTH_CLIENT_ID: randomUUID(),
    MCP_OAUTH_REDIRECT_URI: 'https://chatgpt.com/connector/oauth/fixture',
    MCP_DATABASE_URL: 'postgresql://research_mcp_vercel:fixture@db.synthetic.supabase.co/postgres',
    MCP_DATABASE_CA: 'fixture',
};
const actor = { id: user, email_confirmed_at: '2026-01-01' };
const member = { user_id: user, workspace_id: workspace, role: 'owner' };
const blocked = async () => { throw Error('Unexpected access'); };
test('primary login and workspace never enable the test demo', async () => {
    const handle = createHandler({ env, fetcher: blocked });
    for (const path of ['/', '/auth/login', '/?demo=1']) {
        const response = await handle(new Request(site + path));
        const html = await response.text();
        assert.match(html, /id="atlas-planet"/);
        assert.match(html, /<figcaption>/);
        assert.doesNotMatch(html, /const demoState|class="demo-entry"/);
        assert.equal(response.headers.has('set-cookie'), false);
    }
    assert.equal((await handle(new Request(site + '/api/state?demo=1'))).status, 401);
});
test('primary preflight checks the profile, clients and database location offline', async () => {
    await primaryPreflight(env);
    await primaryPreflight({ APP_URL: 'https://unrelated.invalid' });
    for (const change of [
        { RW_PRIMARY_ASSISTANTS: '' }, { RW_PRIMARY_ACCESS: 'public' }, { RW_PRIMARY_BINDING_SHA256: '' }, { MCP_DATABASE_CA: '' }, { VERCEL_ENV: 'preview' },
        { MCP_OAUTH_REDIRECT_URI: 'https://unrelated.invalid/' }, { MCP_CLAUDE_OAUTH_CLIENT_ID: '' },
        { MCP_DATABASE_URL: env.MCP_DATABASE_URL.replace('synthetic', 'other') },
        { VERCEL_PROJECT_ID: '' }, { RESEARCH_WORKSPACE_ID: randomUUID() },
    ])
        await assert.rejects(primaryPreflight({ ...env, ...change }));
});
test('incorrect host, project, site, provider or deployment denies web and assistant access', async () => {
    assert.equal(isPrimary(env, site), true);
    for (const diff of [
        { APP_URL: 'https://other.invalid' }, { SUPABASE_URL: 'https://other.invalid' },
        { VERCEL_ENV: 'preview' }, { VERCEL_PROJECT_ID: 'unknown' },
        { RESEARCH_WORKSPACE_ID: randomUUID() }, { RESEARCH_WORKSPACE_ID: '' },
    ]) {
        const e = { ...env, ...diff };
        assert.equal(isPrimary(e, site), false);
        const handle = createHandler({ env: e, fetcher: blocked });
        for (const path of ['/', '/auth/login', '/api/state-version', '/oauth/consent', '/auth/email-link', '/api/state']) {
            const result = await handle(new Request(site + path));
            assert.equal(result.status, 404);
            assert.equal(result.headers.has('location'), false);
        }
        const db = mcpQueries({ query: blocked }, e);
        assert.deepEqual(await db.resolveWorkspace(workspace, user), []);
        assert.equal(await db.readState(workspace, user), null);
    }
});
test('web access needs the assigned verified identity and one matching current RLS row', async () => {
    const makeBucket = (fetcher) => new SupabaseBucket({ url: env.SUPABASE_URL, token: 'fixture', key: 'fixture', fetcher });
    for (const other of [{ id: user }, { ...actor, is_anonymous: true }, { ...actor, id: randomUUID() }])
        assert.deepEqual(await primaryMembership(makeBucket(blocked), env, workspace, other), []);
    for (const bad of [null, [], [member, member], [{ ...member, workspace_id: randomUUID() }],
        [{ ...member, user_id: randomUUID() }], [{ ...member, role: 'admin' }]])
        assert.deepEqual(await primaryMembership(makeBucket(async () => Response.json(bad)), env, workspace, actor), []);
    await assert.rejects(primaryMembership(makeBucket(async () => new Response(null, { status: 503 })), env, workspace, actor));
    const handle = createHandler({ env, fetcher: async (input, init) => {
            const url = new URL(String(input));
            assert.equal(url.origin, env.SUPABASE_URL);
            assert.equal(new Headers(init?.headers).get('authorization'), 'Bearer fixture');
            if (url.pathname === '/auth/v1/user')
                return Response.json(actor);
            assert.equal(url.pathname, '/rest/v1/workspace_members');
            assert.equal(url.searchParams.get('user_id'), 'eq.' + user);
            assert.equal(url.searchParams.get('limit'), '2');
            return Response.json([member]);
        } });
    const r = await handle(new Request(site + '/api/health', { headers: { cookie: 'rw-access=fixture' } }));
    assert.equal(r.status, 200);
    assert.equal((await r.json()).private, true);
});
test('MCP rechecks the restricted membership and rejects foreign access before querying', async () => {
    let role = 'owner';
    const db = mcpQueries({ query: async (sql, args) => {
            assert.equal(sql, 'select research_mcp.membership($1::uuid,$2::uuid) as value');
            assert.deepEqual(args, [workspace, user]);
            return { rows: [{ value: role }] };
        } }, env);
    assert.deepEqual(await db.resolveWorkspace(workspace, user), [{ ...member, site_id: workspace, mcp_enabled: true }]);
    for (role of ['admin', '', null])
        assert.deepEqual(await db.resolveWorkspace(workspace, user), []);
    assert.deepEqual(await db.resolveWorkspace(workspace, randomUUID()), []);
    assert.equal(await db.readState(randomUUID(), user), null);
    const state = {};
    assert.equal(await db.writeState(workspace, randomUUID(), randomUUID(), state), null);
});
