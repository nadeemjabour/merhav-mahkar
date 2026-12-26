// Generated from test-email-link.mts by npm run compile.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { createHandler } from './routes/workspace.mjs';
const site = 'https://merhav-mahkar-nadeem-test.vercel.app';
const base = 'https://yfbtzjdpnmsiazrvdsqx.supabase.co';
const path = '/auth/email-link';
const email = 'reader@example.invalid';
const id = randomUUID();
const actor = { id, email, email_confirmed_at: '2026-01-02T10:30:00Z' };
const consentId = randomUUID();
const consent = '/oauth/consent?authorization_id=' + consentId;
const providerId = randomUUID();
const env = {
    SUPABASE_URL: base,
    APP_URL: site,
    SUPABASE_PUBLISHABLE_KEY: 'fictional',
    RESEARCH_WORKSPACE_ID: randomUUID(),
    MCP_CLAUDE_OAUTH_CLIENT_ID: providerId,
    MCP_DATABASE_URL: 'postgresql://research_mcp_vercel:fixture@database.example/postgres',
};
const headers = (r) => r.headers
    .getSetCookie()
    .map((c) => c.split(';')[0])
    .join('; ');
const hash = (s) => createHash('sha256').update(s).digest('base64url');
function flow(overrides = {}) {
    const challenges = new Map(), calls = [];
    let last = '', sent = 0;
    const opts = { ...overrides };
    const fetcher = async (input, init) => {
        const u = new URL(String(input));
        calls.push(u.pathname);
        assert.equal(u.origin, base);
        if (u.pathname === '/auth/v1/recover')
            return Response.json({});
        if (u.pathname === '/auth/v1/otp') {
            const data = JSON.parse(String(init?.body));
            assert.equal(data.create_user, false);
            assert.equal(data.code_challenge_method, 's256');
            assert.deepEqual(Object.keys(data).sort(), [
                'code_challenge',
                'code_challenge_method',
                'create_user',
                'email',
            ]);
            assert.equal(data.email, email);
            assert.equal(u.searchParams.get('redirect_to'), site + path);
            assert.equal(init?.redirect, 'error');
            if (opts.throttle)
                return Response.json({ error_code: opts.throttle }, { status: 429 });
            if (opts.unknown)
                return Response.json({ error_code: 'otp_disabled' }, { status: 422 });
            if (opts.down)
                throw Error('offline');
            last = randomUUID();
            sent++;
            challenges.set(last, data.code_challenge);
            return Response.json({});
        }
        if (u.pathname === '/auth/v1/token') {
            assert.equal(u.searchParams.get('grant_type'), 'pkce');
            assert.equal(init?.redirect, 'error');
            const { code_verifier, auth_code } = JSON.parse(String(init?.body));
            if (challenges.get(auth_code) !== hash(code_verifier))
                return Response.json({}, { status: 400 });
            challenges.delete(auth_code);
            const claims = {
                iss: base + '/auth/v1',
                sub: id,
                exp: Math.floor(Date.now() / 1000) + 3600,
                amr: [{ method: 'magiclink' }],
                ...opts.claims,
            };
            return Response.json({
                access_token: 'fixture.' + Buffer.from(JSON.stringify(claims)).toString('base64url') + '.fixture',
                refresh_token: 'fictional',
                expires_in: 3600,
                user: { ...actor, ...opts.user },
            });
        }
        if (u.pathname === '/auth/v1/user')
            return Response.json(actor);
        if (u.pathname === '/rest/v1/rpc/current_private_workspace')
            return Response.json(opts.denied
                ? []
                : [
                    {
                        role: 'viewer',
                        user_id: id,
                        site_id: env.RESEARCH_WORKSPACE_ID,
                        workspace_id: randomUUID(),
                        mcp_enabled: true,
                    },
                ]);
        if (u.pathname === '/auth/v1/oauth/authorizations/' + consentId)
            return Response.json({
                client: { id: opts.chatCallback ? opts.env?.MCP_OAUTH_CLIENT_ID : providerId },
                user: { id },
                redirect_uri: opts.chatCallback || 'https://claude.ai/api/mcp/auth_callback',
                authorization_id: consentId,
                scope: opts.chatCallback ? 'openid email offline_access' : 'email offline_access',
            });
        throw Error('Unexpected fixture request ' + u.pathname);
    };
    const handle = createHandler({
        env: { ...env, ...opts.env },
        fetcher,
        authorizeOnly: !!opts.local,
        loadWorker: () => {
            throw Error('Unexpected worker load');
        },
    });
    const get = (p, cookie = '') => handle(new Request((opts.site || site) + p, { headers: { cookie } }));
    const send = (cookie = '', payload = { email: '  READER@Example.invalid ' }, origin = site, mime = 'application/json') => handle(new Request((opts.site || site) + path, {
        headers: { origin, cookie, 'content-type': mime },
        method: 'POST',
        body: JSON.stringify(payload),
    }));
    return {
        opts,
        handle,
        calls,
        get,
        send,
        get last() {
            return last;
        },
        get sent() {
            return sent;
        },
    };
}
test('Nadeem demo uses sample state without granting a session or access to the API', async () => {
    const f = flow();
    const demo = await f.get('/?demo=1', 'rw-access=ignored');
    assert.equal(demo.status, 200);
    assert.equal(headers(demo), '');
    assert.deepEqual(f.calls, []);
    const policy = demo.headers.get('content-security-policy') ?? '';
    assert.match(policy, /sandbox allow-scripts;/);
    assert.match(policy, /connect-src 'none'/);
    assert.match(policy, /form-action 'none'/);
    assert.match(await demo.text(), /const demoState/);
    assert.match(await (await f.get('/auth/login')).text(), /class="demo-entry"/);
    assert.equal((await f.get('/api/state?demo=1')).status, 401);
    for (const config of [
        { site: 'https://research.example', env: { APP_URL: 'https://research.example' } },
        { site: 'https://research.example' },
        { env: { SUPABASE_URL: 'https://other.example' } },
        { env: { VERCEL_PROJECT_ID: 'unrelated' } },
        { env: { APP_URL: 'https://other.example' } },
        { local: true },
    ]) {
        const other = flow(config);
        assert.doesNotMatch(await (await other.get('/?demo=1')).text(), /const demoState|class="demo-entry"/);
        assert.deepEqual(other.calls, []);
    }
});
test('test-only defaults and isolation of every other host, issuer and local role', async () => {
    const f = flow();
    const html = await (await f.get('/auth/login')).text();
    assert.match(html, /class="login-methods"/);
    assert.match(html, /<video id="atlas-video"[^>]*preload="none"/);
    assert.doesNotMatch(html, /<video[^>]* (src=|autoplay)/);
    for (const label of ['שלחו לי קישור כניסה', 'أرسلوا لي رابط الدخول', 'Email me a sign-in link'])
        assert.ok(html.includes(label));
    for (const config of [
        { site: 'https://research.example', env: { APP_URL: 'https://research.example' } },
        { env: { SUPABASE_URL: 'https://other.example' } },
        { env: { VERCEL_PROJECT_ID: 'unrelated' } },
        { local: true },
        { env: { GOOGLE_SIGN_IN_ONLY: 'true' } },
        { env: { APP_URL: 'https://other.example' } },
    ]) {
        const other = flow(config);
        assert.doesNotMatch(await (await other.get('/auth/login')).text(), /id="atlas-video"/);
        assert.doesNotMatch(await (await other.get('/auth/login')).text(), /<div class="login-methods"/);
        assert.equal((await other.send('', { email }, config.site || site)).status, 404);
        assert.deepEqual(other.calls, []);
    }
});
test('valid email sign-in returns to Claude consent, which still checks membership', async () => {
    for (const denied of [false, true]) {
        const f = flow({ denied });
        const auth = await f.get(consent);
        assert.equal(auth.headers.get('location'), '/auth/login');
        const first = await f.send(headers(auth), {
            email,
            password: 'ignored',
            redirect: 'https://example.invalid',
        });
        assert.equal(f.sent, 1);
        assert.equal(first.status, 200);
        assert.equal((await first.json()).message, 'linkSent');
        assert.match(first.headers.get('set-cookie'), /__Host-rw-email-link=[\w-]{43}\.[\w-]{43}; Path=\/; Secure; HttpOnly; SameSite=Lax; Max-Age=900/);
        const cookies = headers(auth) + '; ' + headers(first);
        const response = await f.get(path + '?code=' + f.last, cookies);
        assert.equal(response.status, 303);
        assert.equal(response.headers.get('location'), consent);
        assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
        assert.match(headers(response), /rw-access=fixture/);
        const screen = await f.get(consent, headers(response));
        assert.equal(screen.status, denied ? 403 : 200);
        if (!denied)
            assert.match(await screen.text(), /אישור החיבור/);
        assert.ok(f.calls.includes('/rest/v1/rpc/current_private_workspace'));
        assert.ok(!f.calls.some((u) => u.endsWith('/consent')));
        const replay = await f.get(path + '?code=' + f.last, cookies);
        assert.match(replay.headers.get('location'), /link-invalid/);
        assert.doesNotMatch(headers(replay), /rw-access=/);
    }
});
test('email sign-in resumes either registered ChatGPT callback without granting consent', async () => {
    const primary = 'https://chatgpt.com/connector/oauth/fixture-original';
    const extra = 'https://chatgpt.com/connector/oauth/fixture-extra';
    const setup = {
        MCP_OAUTH_CLIENT_ID: randomUUID(),
        MCP_OAUTH_REDIRECT_URI: primary,
        MCP_OAUTH_ADDITIONAL_REDIRECT_URI: extra,
    };
    for (const chatCallback of [primary, extra, extra + 'x']) {
        for (const denied of [false, true]) {
            const f = flow({ env: setup, chatCallback, denied });
            const auth = await f.get(consent);
            assert.equal(auth.headers.get('location'), '/auth/login');
            const mail = await f.send(headers(auth));
            const session = await f.get(path + '?code=' + f.last, headers(auth) + '; ' + headers(mail));
            assert.equal(session.headers.get('location'), consent);
            const form = await f.get(consent, headers(session));
            const expected = !denied && (chatCallback === primary || chatCallback === extra);
            assert.equal(form.status, expected ? 200 : 403);
            if (expected)
                assert.match(await form.text(), /חיבור ChatGPT/);
            assert.ok(f.calls.includes('/rest/v1/rpc/current_private_workspace'));
            assert.ok(!f.calls.some((route) => route.endsWith('/consent')));
            if (denied)
                assert.ok(!f.calls.some((route) => route.includes('/oauth/authorizations/')));
        }
    }
});
test('missing, cross-profile, wrong, reused or duplicate codes grant no session', async () => {
    const a = flow(), b = flow();
    const mine = headers(await a.send()), other = headers(await b.send());
    for (const [query, cookie] of [
        ['?code=' + a.last, ''],
        ['?code=' + a.last, other],
        ['?code=' + a.last + '&code=' + a.last, mine],
        ['?error=expired&code=' + a.last, mine],
        ['?code=bad', mine],
    ]) {
        const r = await a.get(path + query, cookie);
        assert.match(r.headers.get('location'), /link-invalid/);
        assert.doesNotMatch(headers(r), /rw-access/);
    }
    const r = await a.get('/?code=' + a.last, mine + '; rw-mcp-login=invalid');
    assert.equal(r.headers.get('location'), '/');
    assert.match(headers(r), /rw-access/);
});
test('a reset session, unconfirmed user, other identity, expired token or incorrect issuer cannot be used', async () => {
    for (const cfg of [
        { user: { email: 'other@example.invalid' } },
        { user: { email_confirmed_at: null } },
        { user: { is_anonymous: true } },
        { claims: { amr: [{ method: 'recovery' }] } },
        { claims: { amr: [{ method: 'recovery' }, { method: 'otp' }] } },
        { claims: { sub: randomUUID() } },
        { claims: { exp: 1 } },
        { claims: { iss: 'https://elsewhere.example' } },
    ]) {
        const f = flow(cfg);
        const binding = headers(await f.send());
        const r = await f.get(path + '?code=' + f.last, binding);
        assert.equal(r.headers.get('location'), '/auth/login?auth=link-invalid');
        assert.doesNotMatch(headers(r), /rw-access/);
    }
});
test('cross-origin, bad emails, unexpected media and large requests stop before Supabase', async () => {
    const f = flow();
    assert.equal((await f.send('', { email }, 'https://other.example')).status, 403);
    assert.equal((await f.send('', { email }, site, 'text/plain')).status, 415);
    assert.equal((await f.send('', { email: 'bad' })).status, 400);
    assert.equal((await f.send('', { email: 'X'.repeat(2049) })).status, 413);
    assert.deepEqual(f.calls, []);
});
test('throttled retries preserve the previously sent link and report an email quota', async () => {
    const f = flow();
    const binding = headers(await f.send());
    f.opts.throttle = 'over_email_send_rate_limit';
    const r = await f.send(binding);
    assert.equal(r.status, 429);
    assert.equal((await r.json()).error, 'linkRate');
    assert.equal(headers(r), '');
    assert.equal(f.sent, 1);
    assert.match(headers(await f.get('/auth/confirmed?code=' + f.last, binding)), /rw-access=/);
});
test('account existence is not disclosed and outages do not produce fake delivery confirmations', async () => {
    const a = flow(), b = flow({ unknown: true }), c = flow({ down: true });
    const r1 = await a.send(), r2 = await b.send();
    assert.equal(r1.status, r2.status);
    assert.deepEqual(await r1.json(), await r2.json());
    assert.equal(headers(r1).length, headers(r2).length);
    assert.equal(b.sent, 0);
    assert.equal((await c.send()).status, 503);
});
test('a subsequent reset owns a fallback callback without granting an email session', async () => {
    const f = flow(), binding = headers(await f.send());
    const reset = await f.handle(new Request(site + '/auth/forgot-password', {
        method: 'POST',
        headers: { origin: site, cookie: binding, 'content-type': 'application/json' },
        body: JSON.stringify({ email }),
    }));
    assert.equal(reset.status, 200);
    assert.ok(reset.headers
        .getSetCookie()
        .some((c) => c.startsWith('__Host-rw-email-link=;') && c.includes('Max-Age=0')));
    const cookies = headers(reset)
        .split('; ')
        .filter((c) => !c.endsWith('='))
        .join('; ');
    const result = await f.get('/?code=' + randomUUID(), cookies);
    assert.equal(result.headers.get('location'), '/auth/reset-password');
    assert.doesNotMatch(headers(result), /rw-access/);
    assert.ok(!f.calls.includes('/auth/v1/token'));
});
test('per-address resend throttle keeps the original valid binding', async () => {
    const f = flow(), binding = headers(await f.send());
    f.opts.throttle = 'over_request_rate_limit';
    const retry = await f.send(binding);
    assert.equal((await retry.json()).message, 'linkSent');
    assert.equal(headers(retry), binding);
    assert.match(headers(await f.get('/?code=' + f.last, binding)), /rw-access/);
});
