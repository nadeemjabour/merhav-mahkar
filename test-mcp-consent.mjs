// Generated from test-mcp-consent.mts by npm run compile.
import assert from 'node:assert/strict';
import test from 'node:test';
import { createHandler } from './api/workspace.mjs';
const origin = 'https://workspace.example';
const callback = 'https://chatgpt.com/connector/oauth/test-callback';
const claudeCallback = 'https://claude.ai/api/mcp/auth_callback';
const id = 'a0123456789abcdef';
const actor = { id: 'approved-person', email: 'researcher@example.com' };
const clientId = 'f89c2a1b-43cc-4dcf-a70b-cf96efba6090';
const claudeId = '23db2672-117a-43c6-a915-e4a260e53f13';
const consent = '/oauth/consent?authorization_id=' + id;
const details = {
    authorization_id: id,
    client: { id: clientId },
    user: { id: actor.id },
    redirect_uri: callback,
    scope: 'email',
};
const claudeDetails = {
    ...details,
    client: { id: claudeId },
    redirect_uri: claudeCallback,
    scope: 'email offline_access',
};
const env = {
    APP_URL: origin,
    SUPABASE_URL: 'https://test.supabase.co',
    SUPABASE_PUBLISHABLE_KEY: 'public-test',
    RESEARCH_WORKSPACE_ID: '10000000-0000-4000-8000-000000000000',
    MCP_OAUTH_CLIENT_ID: clientId,
    MCP_OAUTH_REDIRECT_URI: callback,
    MCP_DATABASE_URL: 'postgresql://research_mcp_vercel:fixture@database.example/postgres',
};
const request = (pathname, options) => new Request(origin + pathname, options);
const browser = { cookie: 'rw-access=browser-token' };
function fixture({ role = 'viewer', enabled = true, setup = {}, providerDetails, providerCallback, } = {}) {
    const calls = [];
    const handle = createHandler({
        env: { ...env, ...setup },
        loadWorker: () => {
            throw Error('Consent must not load research data');
        },
        fetcher: async (url, options = {}) => {
            calls.push({ url: url, method: options.method || 'GET', body: options.body });
            const endpoint = new URL(url);
            if (endpoint.pathname === '/auth/v1/user') {
                assert.equal(options.headers.Authorization, 'Bearer browser-token');
                return Response.json(actor);
            }
            if (endpoint.pathname === '/auth/v1/token') {
                return Response.json({ access_token: 'browser-token', refresh_token: 'refresh', expires_in: 3600 });
            }
            if (endpoint.pathname === '/rest/v1/rpc/current_private_workspace') {
                assert.deepEqual(JSON.parse(options.body), { p_site: env.RESEARCH_WORKSPACE_ID });
                assert.equal(options.headers.get('authorization'), 'Bearer browser-token');
                return Response.json(role ? [{ role, user_id: actor.id, site_id: env.RESEARCH_WORKSPACE_ID,
                        workspace_id: '10000000-0000-4000-8000-000000000002', mcp_enabled: enabled }] : []);
            }
            if (endpoint.pathname === '/auth/v1/oauth/authorizations/' + id) {
                assert.equal(options.method, 'GET');
                assert.equal(options.headers.Authorization, 'Bearer browser-token');
                return Response.json(typeof providerDetails === 'function' ? providerDetails() : (providerDetails ?? details));
            }
            if (endpoint.pathname === '/auth/v1/oauth/authorizations/' + id + '/consent') {
                assert.equal(options.method, 'POST');
                assert.equal(options.headers.Authorization, 'Bearer browser-token');
                const { action } = JSON.parse(options.body);
                const suffix = action === 'approve'
                    ? '?code=issued-code&state=initial-state'
                    : '?error=access_denied&state=initial-state';
                return Response.json({ redirect_url: providerCallback ?? callback + suffix });
            }
            throw Error('Unexpected request: ' + url);
        },
    });
    return { handle, calls };
}
async function openConsent(handle, destination = 'https://chatgpt.com') {
    const page = await handle(request(consent, { headers: browser }));
    assert.equal(page.status, 200);
    assert.ok(page.headers.get('Content-Security-Policy').includes("form-action 'self' " + destination + ';'));
    const markup = await page.text();
    assert.match(markup, /אישור החיבור/);
    const nonce = markup.match(/name="nonce" value="([a-f0-9]{64})"/)?.[1];
    assert.ok(nonce);
    const cookie = page.headers.getSetCookie()[0];
    assert.match(cookie, /HttpOnly; SameSite=Lax; Secure/);
    assert.match(cookie, /Path=\/oauth\/consent/);
    return { cookie: cookie.split(';')[0], nonce, markup };
}
const submit = ({ cookie, nonce }, action = 'approve', from = origin) => request(consent, {
    method: 'POST',
    headers: { origin: from, cookie: browser.cookie + '; ' + cookie },
    body: new URLSearchParams({ action, nonce }),
});
const consentWrites = (calls) => calls.filter((c) => c.url.endsWith('/consent') && c.method === 'POST');
test('anonymous OAuth request returns to consent after normal login', async () => {
    const { handle, calls } = fixture();
    const first = await handle(request(consent));
    assert.equal(first.status, 303);
    assert.equal(first.headers.get('location'), '/auth/login');
    assert.equal(calls.length, 0);
    const cookie = first.headers.getSetCookie()[0];
    assert.match(cookie, /HttpOnly; SameSite=Lax; Secure; Max-Age=600/);
    const login = await handle(request('/auth/login', {
        method: 'POST',
        headers: { origin, cookie: cookie.split(';')[0] },
        body: JSON.stringify({ email: actor.email, password: 'test-password' }),
    }));
    assert.deepEqual(await login.json(), { redirect: consent });
    assert.ok(login.headers
        .getSetCookie()
        .some((value) => value.startsWith('rw-mcp-login=;') && value.includes('Max-Age=0')));
});
test('viewer sees consent and can explicitly approve it; no research mutation is made', async () => {
    const { handle, calls } = fixture();
    const form = await openConsent(handle);
    assert.equal(consentWrites(calls).length, 0);
    const approved = await handle(submit(form));
    assert.equal(approved.status, 303);
    assert.equal(approved.headers.get('location'), callback + '?code=issued-code&state=initial-state');
    assert.deepEqual(consentWrites(calls).map((c) => JSON.parse(c.body)), [{ action: 'approve' }]);
    assert.ok(approved.headers.getSetCookie()[0].includes('Max-Age=0'));
});
test('editor can deny without receiving an authorization code', async () => {
    const { handle, calls } = fixture({ role: 'editor' });
    const denied = await handle(submit(await openConsent(handle), 'deny'));
    assert.equal(denied.status, 303);
    assert.equal(denied.headers.get('location'), callback + '?error=access_denied&state=initial-state');
    assert.deepEqual(consentWrites(calls).map((c) => JSON.parse(c.body)), [{ action: 'deny' }]);
});
test('unapproved account cannot load details or approve a connection', async () => {
    const { handle, calls } = fixture({ role: null });
    assert.equal((await handle(request(consent, { headers: browser }))).status, 403);
    assert.equal((await handle(submit({ cookie: 'other=1', nonce: 'a'.repeat(64) }))).status, 403);
    assert.ok(!calls.some((c) => c.url.includes('/oauth/authorizations/')));
});
test('foreign origin and a mismatched form nonce cannot approve a connection', async () => {
    const { handle, calls } = fixture();
    const form = await openConsent(handle);
    assert.equal((await handle(submit(form, 'approve', 'https://other.example'))).status, 403);
    assert.equal((await handle(submit({ ...form, nonce: '0'.repeat(64) }))).status, 403);
    assert.equal(consentWrites(calls).length, 0);
});
test('invalid issuer details or changed client are rejected before the consent write', async () => {
    for (const invalid of [
        { ...details, client: { id: 'another-client' } },
        { ...details, redirect_uri: 'https://other.example/redirect' },
        { ...details, user: { id: 'another-user' } },
        { ...details, scope: 'profile email' },
    ]) {
        let returned = details;
        const { handle, calls } = fixture({ providerDetails: () => returned });
        const form = await openConsent(handle);
        returned = invalid;
        assert.equal((await handle(submit(form))).status, 403);
        assert.equal(consentWrites(calls).length, 0);
    }
});
test('a prior provider approval is only redirected to the exact callback', async () => {
    const allowed = fixture({
        providerDetails: { redirect_url: callback + '?code=issued-code&state=preserved' },
    });
    assert.equal((await allowed.handle(request(consent, { headers: browser }))).status, 303);
    const foreign = fixture({ providerDetails: { redirect_url: callback + '/other?code=issued-code' } });
    const result = await foreign.handle(request(consent, { headers: browser }));
    assert.equal(result.status, 403);
    assert.equal(result.headers.get('location'), null);
});
test('approved researchers can consent to Claude with the registered client and exact callback', async () => {
    const { handle, calls } = fixture({
        role: 'editor',
        setup: { MCP_CLAUDE_OAUTH_CLIENT_ID: claudeId, MCP_OAUTH_CLIENT_ID: '' },
        providerDetails: claudeDetails,
        providerCallback: claudeCallback + '?code=issued-code&state=claude-state',
    });
    const form = await openConsent(handle, 'https://claude.ai');
    assert.match(form.markup, /חיבור Claude למרחב המחקר/);
    assert.match(form.markup, /<bdi>claude\.ai<\/bdi>/);
    const approved = await handle(submit(form));
    assert.equal(approved.status, 303);
    assert.equal(approved.headers.get('location'), claudeCallback + '?code=issued-code&state=claude-state');
    assert.equal(consentWrites(calls).length, 1);
});
test('Claude consent rejects unapproved researchers and mismatched clients or callbacks', async () => {
    const setup = { MCP_CLAUDE_OAUTH_CLIENT_ID: claudeId };
    const unapproved = fixture({ role: null, setup, providerDetails: claudeDetails });
    assert.equal((await unapproved.handle(request(consent, { headers: browser }))).status, 403);
    assert.ok(!unapproved.calls.some((call) => call.url.includes('/oauth/authorizations/')));
    for (const providerDetails of [
        { ...claudeDetails, redirect_uri: callback },
        { ...claudeDetails, client: { id: clientId } },
        { ...claudeDetails, redirect_uri: claudeCallback + '?redirect=elsewhere' },
    ]) {
        const attempt = fixture({ setup, providerDetails });
        const result = await attempt.handle(request(consent, { headers: browser }));
        assert.equal(result.status, 403);
        assert.equal(result.headers.get('location'), null);
        assert.equal(consentWrites(attempt.calls).length, 0);
    }
    const mismatchedResponse = fixture({
        setup,
        providerDetails: claudeDetails,
        providerCallback: callback + '?code=issued-code&state=claude-state',
    });
    const refused = await mismatchedResponse.handle(submit(await openConsent(mismatchedResponse.handle, 'https://claude.ai')));
    assert.equal(refused.status, 400);
    assert.equal(refused.headers.get('location'), null);
});
test('ChatGPT OpenID scope reaches consent for an approved researcher', async () => {
    const { handle, calls } = fixture({
        providerDetails: { ...details, scope: 'openid email offline_access' },
    });
    const approved = await handle(submit(await openConsent(handle)));
    assert.equal(approved.status, 303);
    assert.equal(consentWrites(calls).length, 1);
});
test('a web membership without MCP permission cannot start either consent flow', async () => {
    for (const providerDetails of [details, claudeDetails]) {
        const { handle, calls } = fixture({ enabled: false, providerDetails, setup: { MCP_CLAUDE_OAUTH_CLIENT_ID: claudeId } });
        assert.equal((await handle(request(consent, { headers: browser }))).status, 403);
        assert(!calls.some(call => call.url.includes('/oauth/authorizations/')));
    }
});
