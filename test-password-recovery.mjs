// Generated from test-password-recovery.mts by npm run compile.
import { randomUUID, createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import test from 'node:test';
import { createHandler } from './routes/workspace.mjs';
const origin = 'https://research.example';
const provider = 'https://auth.example';
const email = 'tester+recovery@example.invalid';
const forgot = '/auth/forgot-password';
const reset = '/auth/reset-password';
const code = randomUUID();
const userId = randomUUID();
const password = randomUUID();
const env = {
    SUPABASE_URL: provider, APP_URL: origin, SUPABASE_PUBLISHABLE_KEY: 'fake-key',
    RESEARCH_WORKSPACE_ID: randomUUID(),
};
const hash = (s) => createHash('sha256').update(s).digest('base64url');
const reply = (data, status = 200) => Response.json(data, { status });
const cookieValues = (r) => r.headers.getSetCookie().map(c => c.split(';')[0]).join('; ');
const request = (path, cookie = '', body, from = origin) => new Request(origin + path, {
    headers: { cookie, Origin: from, 'Content-Type': 'application/json' },
    ...(body ? { method: 'POST', body: JSON.stringify(body) } : {}),
});
function fixture({ method = 'recovery', address = email, send = 200, exchange = 200, update = 200 } = {}) {
    const paths = [];
    let challenge = '', used = false;
    const claims = { sub: userId, amr: [{ method }], exp: Math.floor(Date.now() / 1000) + 300 };
    const token = 'fixture.' + Buffer.from(JSON.stringify(claims)).toString('base64url') + '.fixture';
    const user = { id: userId, email: address };
    const fetcher = async (input, init) => {
        const url = new URL(String(input));
        paths.push(url.pathname);
        assert.equal(url.origin, provider);
        assert.equal(init?.redirect, 'error');
        assert.equal(init?.cache, 'no-store');
        const headers = new Headers(init?.headers);
        const data = JSON.parse(String(init?.body));
        assert.equal(headers.get('apikey'), 'fake-key');
        if (url.pathname === '/auth/v1/recover') {
            assert.equal(init?.method, 'POST');
            assert.equal(url.searchParams.get('redirect_to'), origin + reset);
            assert.equal(data.email, email);
            assert.equal(data.code_challenge_method, 's256');
            assert.match(data.code_challenge, /^[\w-]{43}$/);
            challenge = data.code_challenge;
            assert.deepEqual(Object.keys(data).sort(), ['code_challenge', 'code_challenge_method', 'email']);
            return reply({ private_message: 'must stay private' }, send);
        }
        if (url.pathname === '/auth/v1/token') {
            assert.equal(init?.method, 'POST');
            assert.equal(url.search, '?grant_type=pkce');
            assert.equal(headers.get('authorization'), null);
            if (used || data.auth_code !== code || challenge !== hash(data.code_verifier))
                return reply({}, 400);
            used = true;
            return reply({ user, access_token: token, refresh_token: 'fixture-refresh' }, exchange);
        }
        assert.equal(headers.get('authorization'), 'Bearer ' + token);
        if (url.pathname === '/auth/v1/user') {
            assert.equal(init?.method, 'PUT');
            assert.deepEqual(data, { password });
            return reply(update === 200 ? user : { message: 'must stay private' }, update);
        }
        assert.equal(url.pathname + url.search, '/auth/v1/logout?scope=local');
        assert.equal(init?.method, 'POST');
        return reply({});
    };
    const handle = createHandler({ env, fetcher, loadWorker: async () => { throw Error('no workspace access'); } });
    const start = () => handle(request(forgot, '', { email: ' ' + email.toUpperCase() + ' ', redirect_to: 'https://other.example/' }));
    async function open(path = reset) {
        const sent = await start();
        assert.equal(sent.status, 200);
        const cookie = cookieValues(sent);
        const response = await handle(request(path + '?code=' + code, cookie));
        assert.equal(response.status, 303);
        assert.equal(response.headers.get('location'), reset);
        assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
        assert.match(response.headers.get('cache-control'), /no-store/);
        const both = cookie + '; ' + cookieValues(response);
        const form = await (await handle(request(reset, both))).text();
        assert.match(form, /autocomplete="new-password"/);
        assert(!form.includes(code) && !form.includes(email) && !form.includes(token));
        const flow = form.match(/name="flow" value="([\w-]{43})"/)?.[1];
        assert.ok(flow);
        return { both, data: { flow, password, confirmation: password } };
    }
    return { handle, start, open, paths };
}
test('recovery is available in three languages on the HTTPS login page, without entering a password', async () => {
    const { handle, paths } = fixture();
    const login = await (await handle(request('/auth/login'))).text();
    assert.match(login, /id="forgot-password"[^>]*href="\/auth\/forgot-password"/);
    for (const word of ['Forgot password?', 'שכחתם את הסיסמה?', 'نسيت كلمة المرور؟'])
        assert.ok(login.includes(word));
    const html = await (await handle(request(forgot))).text();
    assert.match(html, /<form id="recovery-form"/);
    assert.match(html, /name="email"/);
    assert.doesNotMatch(html, /<input[^>]+type="password"|<dialog|data-private-workspace/);
    assert.deepEqual(paths, []);
});
test('request uses the pinned origin and sends no registered-address signal, tokens or workspace data', async () => {
    for (const send of [200, 400, 422, 429]) {
        const { start, paths } = fixture({ send });
        const result = await start();
        assert.equal(result.status, 200);
        assert.deepEqual(await result.json(), { message: 'recoverySent' });
        assert.equal(result.headers.getSetCookie().length, 2);
        for (const value of result.headers.getSetCookie()) {
            assert.match(value, /^__Host-rw-(recovery|reset)=.*; Path=\/; HttpOnly; Secure; SameSite=Lax;/);
            assert.ok(!value.includes(email));
        }
        assert.deepEqual(paths, ['/auth/v1/recover']);
    }
    const unavailable = await fixture({ send: 503 }).start();
    assert.equal(unavailable.status, 503);
    assert.deepEqual(await unavailable.json(), { error: 'retry' });
});
test('the same browser can update its own password through the configured or fallback callback, once', async () => {
    for (const path of [reset, '/', '/auth/confirmed']) {
        const { handle, paths, open } = fixture();
        const { both, data } = await open(path);
        assert.deepEqual(paths, ['/auth/v1/recover']);
        const response = await handle(request(reset, both + '; rw-access=previous', { ...data, email: 'ignored', role: 'owner' }));
        assert.equal(response.status, 200);
        assert.deepEqual(await response.json(), { message: 'recoveryDone' });
        assert.equal(response.headers.getSetCookie().length >= 4, true);
        for (const c of response.headers.getSetCookie())
            assert.match(c, /=; .*Max-Age=0/);
        assert.deepEqual(paths, ['/auth/v1/recover', '/auth/v1/token', '/auth/v1/user', '/auth/v1/logout']);
        const replay = await handle(request(reset, both, data));
        assert.equal(replay.status, 400);
        assert.deepEqual(await replay.json(), { error: 'recoveryInvalid' });
        assert.equal(paths.filter(p => p === '/auth/v1/user').length, 1);
    }
});
test('a missing binding, foreign tab, bad form or mismatched password does not consume a valid link', async () => {
    const { handle, paths, open } = fixture();
    const { both, data } = await open();
    for (const c of ['', 'rw-access=old-session', cookieValues(await handle(request(reset + '?code=' + code)))])
        assert.equal((await handle(request(reset, c, data))).status, 400);
    for (const edits of [{ flow: 'stale' }, { password: 'short' }, { confirmation: 'different' }, { password: 'א'.repeat(37) }]) {
        const denied = await handle(request(reset, both, { ...data, ...edits }));
        assert.equal(denied.status, 400);
        assert.equal(denied.headers.has('set-cookie'), false);
    }
    assert.equal((await handle(request(reset, both, data, 'https://other.example'))).status, 403);
    assert.deepEqual(paths, ['/auth/v1/recover']);
    assert.equal((await handle(request(reset, both, data))).status, 200);
});
test('provider errors, a different email and non-recovery sessions never set a new password', async () => {
    for (const settings of [{ method: 'password' }, { address: 'other@example.invalid' }, { exchange: 400 }]) {
        const { handle, open, paths } = fixture(settings);
        const { both, data } = await open();
        const response = await handle(request(reset, both, data));
        assert.equal(response.status, 400);
        assert.deepEqual(await response.json(), { error: 'recoveryInvalid' });
        assert.ok(!paths.includes('/auth/v1/user'));
        if (!settings.exchange)
            assert.equal(paths.at(-1), '/auth/v1/logout');
    }
    for (const update of [422, 500]) {
        const { handle, open, paths } = fixture({ update });
        const { both, data } = await open();
        const response = await handle(request(reset, both, data));
        assert.equal(response.status, 400);
        assert.deepEqual(await response.json(), { error: update === 422 ? 'recoveryWeak' : 'recoveryFailed' });
        assert.equal(paths.at(-1), '/auth/v1/logout');
    }
});
test('invalid links show a clean restart and never reflect provider messages in HTML', async () => {
    const { handle, paths, start } = fixture();
    const binding = cookieValues(await start());
    for (const query of ['?error_code=otp_expired&error_description=private-marker', '?code=x&code=y', '?error=access_denied']) {
        const response = await handle(request('/' + query, binding));
        assert.equal(response.headers.get('location'), reset);
        const html = await (await handle(request(reset, cookieValues(response)))).text();
        assert.match(html, /id="recovery-heading" data-copy="recoveryExpired"/);
        assert.doesNotMatch(html, /private-marker|<input[^>]*name="password"/);
    }
    const missing = await handle(request('/?code=' + code));
    assert.equal(missing.headers.get('location'), reset);
    assert.ok(!cookieValues(missing).includes(code));
    const signup = await handle(request('/auth/confirmed?error_code=otp_expired'));
    assert.equal(signup.status, 200);
    assert.deepEqual(paths, ['/auth/v1/recover']);
});
test('disabled password login, local-only authorization, untrusted origins and invalid requests stay closed', async () => {
    let calls = 0;
    for (const configuration of [{ GOOGLE_SIGN_IN_ONLY: 'true' }, { APP_URL: 'https://other.example' }, { APP_URL: '' }]) {
        const h = createHandler({ env: { ...env, ...configuration }, fetcher: async () => { calls++; return reply({}); } });
        assert.doesNotMatch(await (await h(request('/auth/login'))).text(), /id="forgot-password"/);
        for (const path of [forgot, reset])
            assert.equal((await h(request(path, '', { email }))).status, 403);
    }
    const local = createHandler({ env, authorizeOnly: true, fetcher: async () => { calls++; return reply({}); } });
    assert.equal((await local(request(forgot, '', { email }))).status, 403);
    assert.equal(calls, 0);
    const { handle, paths } = fixture();
    assert.equal((await handle(request(forgot, '', { email }, 'https://other.example'))).status, 403);
    assert.equal((await handle(request(forgot, '', { email: 'bad' }))).status, 400);
    assert.equal((await handle(request(forgot, '', { email, extra: 'x'.repeat(5000) }))).status, 413);
    assert.equal((await handle(new Request(origin + forgot, { method: 'POST', headers: { Origin: origin }, body: 'x' }))).status, 415);
    assert.deepEqual(paths, []);
});
