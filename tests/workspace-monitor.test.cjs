// Generated from tests/workspace-monitor.test.cts by npm run compile.
'use strict';
Object.defineProperty(exports, "__esModule", { value: true });
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const site = 'https://merhav-mahkar-nadeem-test.vercel.app';
const versionUrl = '/api/state-version', stateUrl = '/api/state';
const a = 'a'.repeat(43), b = 'b'.repeat(43), c = 'c'.repeat(43);
const script = fs.readFileSync(path.join(__dirname, '../app/workspace-monitor.js'), 'utf8');
const mark = (version) => Response.json({ version });
const snapshot = (version, rev = 4) => Response.json({ rev, papers: [], tasks: [], chapters: [], files: [] }, { headers: { 'X-Research-State-Version': version } });
function fixture(options = {}) {
    let now = 0, sequence = 0;
    const timers = new Map();
    const identity = { writingDraftScope: options.scope ?? c }, displayed = { rev: options.rev ?? 4 };
    const document = Object.assign(new EventTarget(), {
        visibilityState: options.hidden ? 'hidden' : 'visible',
        querySelector: () => ({ dataset: identity }),
    });
    const navigator = { onLine: true };
    const window = Object.assign(new EventTarget(), {
        setTimeout(fn, ms) {
            timers.set(++sequence, { due: now + ms, fn });
            return sequence;
        },
        clearTimeout(id) {
            timers.delete(id);
        },
    });
    const requests = [];
    const replies = [];
    const ctx = vm.createContext({
        window,
        document,
        navigator,
        location: { origin: options.origin ?? site },
        AbortController,
        performance: { now: () => now },
        displayed,
        present: options.present,
        baseline: options.baseline ?? a,
        fetch: async (url, opts) => {
            requests.push({ at: now, url, options: opts });
            const reply = replies.shift();
            if (!reply)
                throw Error('unexpected read');
            return reply(opts);
        },
    });
    const monitor = vm.runInContext(script + '\nstartWorkspaceMonitor(baseline,()=>displayed.rev,present)', ctx);
    const flush = () => new Promise((resolve) => setImmediate(resolve));
    async function advance(ms) {
        const end = now + ms;
        await flush();
        let budget = 100;
        while (true) {
            const entry = [...timers].sort((x, y) => x[1].due - y[1].due)[0];
            if (!entry || entry[1].due > end)
                break;
            assert.ok(--budget, 'timer loop');
            const [id, { due, fn }] = entry;
            timers.delete(id);
            now = due;
            fn();
            await flush();
        }
        now = end;
    }
    function event(name) {
        if (name === 'hide' || name === 'show') {
            document.visibilityState = name === 'hide' ? 'hidden' : 'visible';
            document.dispatchEvent(new Event('visibilitychange'));
        }
        else {
            if (name === 'online' || name === 'offline')
                navigator.onLine = name === 'online';
            window.dispatchEvent(new Event(name));
        }
    }
    const reply = (...list) => list.forEach((item) => replies.push(typeof item === 'function' ? item : () => item));
    return {
        monitor,
        requests,
        timers,
        advance,
        event,
        identity,
        displayed,
        reply,
        urls: () => requests.map((x) => x.url),
    };
}
test('only a scoped test page with an initial snapshot version starts the monitor', async () => {
    for (const config of [
        { origin: 'https://other.example.invalid' },
        { origin: site + '.example.invalid' },
        { scope: '' },
        { scope: 'invalid' },
        { baseline: '' },
        { baseline: 'invalid' },
        { rev: -1 },
    ]) {
        const f = fixture(config);
        assert.equal(f.monitor, undefined);
        f.event('focus');
        await f.advance(90_000);
        assert.deepEqual(f.urls(), []);
    }
});
test('30-second probes stage a single authorized change even when the revision is unchanged', async () => {
    const f = fixture();
    f.reply(mark(a), mark(b), snapshot(b), mark(b), mark(c), snapshot(c, 5));
    await f.advance(29999);
    assert.deepEqual(f.urls(), []);
    await f.advance(30001);
    assert.deepEqual(f.urls(), [versionUrl, versionUrl, stateUrl]);
    assert.equal(f.monitor?.pending?.version, b);
    await f.advance(60000);
    assert.deepEqual(f.requests.map((r) => r.at), [30000, 60000, 60000, 90000, 120000, 120000]);
    assert.deepEqual(f.urls(), [versionUrl, versionUrl, stateUrl, versionUrl, versionUrl, stateUrl]);
    for (const { url, options } of f.requests) {
        assert.equal(options.method, 'GET');
        assert.equal(options.cache, 'no-store');
        assert.equal(options.credentials, 'same-origin');
        assert.equal(options.redirect, 'error');
        if (url === stateUrl)
            assert.ok(new Headers(options.headers).has('X-Research-If-Version'));
    }
    assert.equal(new Headers(f.requests[2].options.headers).get('X-Research-If-Version'), b);
    assert.equal(f.monitor?.pending?.state.rev, 5);
    assert.equal(f.displayed.rev, 4);
});
test('hidden and offline tabs do no work, focus and return events coalesce', async () => {
    const f = fixture({ hidden: true });
    f.reply(mark(a), mark(a), mark(a));
    await f.advance(60000);
    f.event('show');
    f.event('focus');
    f.event('online');
    await f.advance(0);
    assert.deepEqual(f.urls(), [versionUrl]);
    f.event('offline');
    f.event('focus');
    await f.advance(90000);
    assert.deepEqual(f.urls(), [versionUrl]);
    f.event('online');
    await f.advance(0);
    await f.advance(6000);
    f.event('focus');
    await f.advance(0);
    assert.deepEqual(f.requests.map((r) => r.at), [60000, 150000, 156000]);
    f.event('pagehide');
    f.event('focus');
    await f.advance(90000);
    assert.equal(f.requests.length, 3);
    assert.equal(f.timers.size, 0);
});
test('a late read cannot stage data after a write, account switch, page exit or suspension', async () => {
    for (const event of ['write', 'account', 'pagehide', 'hide', 'offline']) {
        const f = fixture();
        let finish;
        f.reply(mark(b), () => new Promise((resolve) => {
            finish = resolve;
        }));
        await f.advance(30000);
        f.event('focus');
        await f.advance(2500);
        assert.deepEqual(f.urls(), [versionUrl, stateUrl]);
        if (event === 'write')
            f.monitor.holdWrite();
        else if (event === 'account')
            f.identity.writingDraftScope = a;
        else
            f.event(event);
        finish(snapshot(b, 6));
        await f.advance(30000);
        assert.equal(f.monitor?.pending, undefined);
        assert.equal(f.requests[1].options.signal?.aborted, true);
        assert.equal(f.timers.size, 0);
        assert.deepEqual(f.urls(), [versionUrl, stateUrl]);
    }
});
test('overlapping saves clear staged data and defer checks until the last request finishes', async () => {
    const f = fixture();
    f.reply(mark(b), snapshot(b), mark(c), snapshot(c, 5));
    await f.advance(30000);
    assert.equal(f.monitor?.pending?.version, b);
    const release = f.monitor.holdWrite(), release2 = f.monitor.holdWrite();
    release();
    f.event('focus');
    await f.advance(60000);
    assert.equal(f.monitor?.pending, undefined);
    assert.equal(f.requests.length, 2);
    release2();
    await f.advance(30000);
    assert.deepEqual(f.urls(), [versionUrl, stateUrl, versionUrl, stateUrl]);
    assert.equal(f.displayed.rev, 4);
});
test('changed versions during the read and older or malformed snapshots never become the baseline', async () => {
    for (const bad of [
        snapshot(a, 5),
        snapshot(b, 3),
        Response.json({ rev: 4 }),
        new Response(null, { status: 412 }),
        Response.json({ rev: 5, papers: [] }, { headers: { 'X-Research-State-Version': b } }),
    ]) {
        const f = fixture();
        f.reply(mark(b), bad, mark(b), snapshot(b, 5));
        await f.advance(30000);
        assert.equal(f.monitor?.pending, undefined);
        await f.advance(5000);
        assert.deepEqual(f.urls(), [versionUrl, stateUrl, versionUrl, stateUrl]);
        assert.equal(f.displayed.rev, 4);
    }
    const f = fixture();
    f.reply(mark(b), snapshot(b, 6), mark(c), snapshot(c, 5));
    await f.advance(60000);
    assert.equal(f.monitor?.pending, undefined);
    const g = fixture();
    g.reply(mark(b), () => {
        g.displayed.rev = 8;
        return snapshot(b, 6);
    });
    await g.advance(30000);
    assert.equal(g.monitor?.pending, undefined);
});
test('failed probes back off even on focus, and success restores the normal interval', async () => {
    const f = fixture();
    f.reply(() => {
        throw Error('offline');
    }, Response.json({ version: 3 }), new Response(null, { status: 503 }), new Response(null, { status: 429 }), mark(a), mark(a));
    await f.advance(31000);
    f.event('focus');
    await f.advance(1000);
    assert.deepEqual(f.urls(), [versionUrl]);
    await f.advance(408000);
    assert.deepEqual(f.requests.map((r) => r.at), [30000, 35000, 50000, 110000, 410000, 440000]);
    assert.ok(f.urls().every((x) => x === versionUrl));
});
test('repeated focus events respect a server rate limit', async () => {
    const f = fixture();
    f.reply(new Response(null, { status: 429, headers: { 'Retry-After': '120' } }), mark(a));
    await f.advance(30000);
    for (let i = 0; i < 10; i++) {
        f.event('focus');
        await f.advance(10000);
    }
    assert.equal(f.requests.length, 1);
    await f.advance(20000);
    assert.deepEqual(f.requests.map((r) => r.at), [30000, 150000]);
});
test('one in-flight sequence times out, aborts its fetch and recovers on the next attempt', async () => {
    const f = fixture();
    f.reply((opts) => new Promise((_, reject) => opts.signal?.addEventListener('abort', () => reject(Error('aborted')))), mark(a));
    await f.advance(32000);
    f.event('focus');
    f.event('online');
    await f.advance(12999);
    assert.equal(f.requests.length, 1);
    await f.advance(5001);
    assert.deepEqual(f.requests.map((r) => r.at), [30000, 50000]);
    assert.ok(f.requests[0].options.signal?.aborted);
});
test('lost authorization at either step discards staged state and stops all background reads', async () => {
    for (const status of [401, 403, 404, 409])
        for (const duringRead of [true, false]) {
            const f = fixture();
            f.reply(mark(b), snapshot(b, 4), ...(duringRead ? [mark(c)] : []), new Response(null, { status }));
            await f.advance(60000);
            assert.equal(f.monitor?.pending, undefined);
            f.event('focus');
            f.event('online');
            await f.advance(600000);
            assert.equal(f.requests.length, duringRead ? 4 : 3);
            assert.equal(f.timers.size, 0);
        }
});
test('presentation waits for another authorized check and advances the baseline once', async () => {
    let editing = true;
    const shown = [];
    const f = fixture({
        present(state) {
            if (editing)
                return false;
            shown.push(state.rev);
            return true;
        },
    });
    f.reply(mark(b), snapshot(b), mark(b), mark(b));
    await f.advance(30000);
    assert.equal(f.monitor?.pending?.version, b);
    editing = false;
    await f.advance(29999);
    assert.deepEqual(shown, []);
    await f.advance(30001);
    assert.deepEqual(shown, [4]);
    assert.equal(f.monitor?.pending, undefined);
    assert.deepEqual(f.urls(), [versionUrl, stateUrl, versionUrl, versionUrl]);
});
test('a newer version supersedes deferred work and revoked access discards it', async () => {
    for (const revoked of [false, true]) {
        const shown = [];
        let editing = true;
        const f = fixture({
            present(state) {
                if (editing)
                    return false;
                shown.push(state.rev);
                return true;
            },
        });
        f.reply(mark(b), snapshot(b, 5), revoked ? new Response(null, { status: 403 }) : mark(c), snapshot(c, 6));
        await f.advance(30000);
        editing = false;
        await f.advance(30000);
        assert.deepEqual(shown, revoked ? [] : [6]);
        assert.equal(f.monitor?.pending, undefined);
    }
});
test('pending changes never replace a newer local revision or a write in progress', async () => {
    let editing = true;
    const shown = [];
    const f = fixture({
        present(state) {
            if (editing)
                return false;
            shown.push(state.rev);
            return true;
        },
    });
    f.reply(mark(b), snapshot(b, 5), mark(b), mark(c), snapshot(c, 7));
    await f.advance(30000);
    editing = false;
    f.displayed.rev = 6;
    await f.advance(30000);
    assert.deepEqual(shown, []);
    assert.equal(f.monitor?.pending, undefined);
    const resume = f.monitor.holdWrite();
    await f.advance(90000);
    assert.deepEqual(shown, []);
    resume();
    await f.advance(30000);
    assert.deepEqual(shown, [7]);
});
test('a presentation failure does not advance the version or repeatedly render stale data', async () => {
    let attempts = 0;
    const f = fixture({
        present() {
            if (++attempts === 1)
                throw new Error('synthetic rendering failure');
            return true;
        },
    });
    f.reply(mark(b), snapshot(b), mark(b), snapshot(b), mark(b));
    await f.advance(65000);
    assert.equal(attempts, 2);
    assert.deepEqual(f.urls(), [versionUrl, stateUrl, versionUrl, stateUrl, versionUrl]);
});
