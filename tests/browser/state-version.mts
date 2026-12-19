// Optional offline check. Run after npm run build, with Playwright available.
import { randomUUID } from 'node:crypto';
import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
import { createHandler } from '../../api/workspace.mjs';

const { chromium }: typeof import('playwright') = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_TEST_MODULE || 'playwright',
);

test('isolated test browser sessions use scoped version checks', async (t) => {
  const site = 'https://merhav-mahkar-nadeem-test.vercel.app';
  const env = {
    APP_URL: site,
    SUPABASE_URL: 'https://yfbtzjdpnmsiazrvdsqx.supabase.co',
    SUPABASE_PUBLISHABLE_KEY: 'fixture',
    RESEARCH_WORKSPACE_ID: randomUUID(),
  };
  const browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    args: ['--disable-background-networking', '--host-resolver-rules=MAP * ~NOTFOUND'],
  });
  t.after(() => browser.close());
  const initial = randomUUID();

  async function open(automatic = false) {
    const user = randomUUID(),
      workspace = randomUUID(),
      session = randomUUID();
    let version = initial,
      fullReads = 0,
      probes = 0;
    const errors: string[] = [];
    let description = 'Original';
    const metrics: { path: string; bytes: number; ms: number }[] = [];
    let conditional = 0;
    const handle = createHandler({
      env,
      fetcher: async (input, init) => {
        const url = new URL(String(input));
        assert.equal(url.origin, env.SUPABASE_URL);
        assert.equal(new Headers(init?.headers).get('authorization'), 'Bearer ' + session);
        if (url.pathname === '/auth/v1/user')
          return Response.json({ id: user, email: 'tester@example.invalid' });
        if (url.pathname === '/rest/v1/rpc/current_private_workspace')
          return Response.json([
            {
              user_id: user,
              workspace_id: workspace,
              site_id: env.RESEARCH_WORKSPACE_ID,
              role: 'viewer',
            },
          ]);
        assert.equal(url.pathname, '/rest/v1/workspace_runtime_objects');
        assert.equal(url.searchParams.get('workspace_id'), 'eq.' + workspace);
        assert.equal(url.searchParams.get('key'), 'eq.state.json');
        if (url.searchParams.get('select') === 'version') return Response.json([{ version }]);
        assert.equal(url.searchParams.get('select'), 'data,version');
        fullReads++;
        return Response.json([
          { version, data: { rev: 4, papers: [], notes: [{ id: 'note', text: description }] } },
        ]);
      },
    });
    const context = await browser.newContext({ serviceWorkers: 'block', reducedMotion: 'reduce' });
    await context.addCookies([
      { name: 'rw-access', value: session, url: site, httpOnly: true, secure: true },
    ]);
    const page = await context.newPage();
    if (automatic) {
      const now = Date.UTC(2026, 11, 19, 12);
      await page.clock.install({ time: now });
      await page.clock.pauseAt(now + 1000);
    }
    page.on('pageerror', (error) => errors.push(error.message));
    await context.route('**/*', async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.origin !== site || !['/', '/api/state', '/api/state-version'].includes(url.pathname))
        return route.abort();
      if (request.method() !== 'GET') {
        errors.push('unexpected method');
        return route.abort();
      }
      if (url.pathname === '/api/state-version') probes++;
      const headers = await request.allHeaders();
      if (headers['x-research-if-version']) conditional++;
      const start = performance.now();
      const response = await handle(new Request(url, { headers }));
      const body = await response.text();
      if (url.pathname !== '/')
        metrics.push({ path: url.pathname, bytes: Buffer.byteLength(body), ms: performance.now() - start });
      return route.fulfill({
        status: response.status,
        headers: Object.fromEntries(response.headers),
        body,
      });
    });
    const snapshot = page.waitForResponse(site + '/api/state', { timeout: 12000 });
    await page.goto(site + '/');
    const baseline = await (await snapshot).headerValue('x-research-state-version');
    assert.match(baseline ?? '', /^[\w-]{43}$/);
    if (automatic) {
      await page.waitForFunction('typeof workspaceMonitor !== "undefined" && !!workspaceMonitor', undefined, {
        timeout: 6000,
      });
    }
    assert.equal(probes, 0);
    return {
      baseline,
      page,
      metrics,
      errors,
      counts: () => ({ probes, fullReads, conditional }),
      change: () => {
        version = randomUUID();
        description = 'Remote update';
      },
      // Tests issue each probe explicitly through the existing page fetch wrapper.
      check: () =>
        page.evaluate(async () => {
          const response = await fetch('/api/state-version');
          if (response.status !== 200) throw Error('probe failed ' + response.status);
          return (await response.json()).version as string;
        }),
      verify: () => {
        assert.deepEqual(errors, []);
        assert.equal(fullReads, 1);
        assert.equal(probes, 2);
      },
    };
  }

  await t.test('compare the initial page version without fetching another snapshot', async () => {
    const [a, b] = await Promise.all([open(), open()]);
    assert.notEqual(a.baseline, b.baseline);
    assert.equal(await a.check(), a.baseline);
    assert.equal(await b.check(), b.baseline);
    a.change();
    assert.notEqual(await a.check(), a.baseline);
    assert.equal(await b.check(), b.baseline);
    a.verify();
    b.verify();
    await Promise.all([a.page.context().close(), b.page.context().close()]);
  });

  await t.test('the visible page stages only its own changes and preserves a local edit', async (t) => {
    const [a, b] = await Promise.all([open(true), open(true)]);
    const draft = await a.page.evaluateHandle(() => {
      const field = document.createElement('textarea');
      field.id = 'draft-fixture';
      document.body.append(field);
      field.value = 'Unsaved edit';
      field.focus();
      return field;
    });
    async function advance(client: typeof a, ms: number, path = '/api/state-version') {
      const done = client.page.waitForResponse(site + path, { timeout: 6000 });
      await client.page.clock.fastForward(ms);
      const response = await done;
      assert.equal(response.status(), 200);
      await response.finished();
      await client.page.waitForFunction('!workspaceMonitor.busy', undefined, { timeout: 5000 });
    }
    await a.page.clock.fastForward(29999);
    assert.equal(a.counts().probes, 0);
    await advance(a, 1);
    await advance(b, 30000);
    a.change();
    await advance(a, 30000, '/api/state');
    await advance(b, 30000);
    assert.equal(await a.page.evaluate('workspaceMonitor.pending?.state.notes[0].text'), 'Remote update');
    assert.equal(await b.page.evaluate('workspaceMonitor.pending'), undefined);
    assert.equal(await a.page.evaluate('S.notes[0].text'), 'Original');
    assert.equal(await draft.evaluate((el) => el.isConnected && el.value), 'Unsaved edit');
    await advance(a, 30000);
    await advance(b, 30000);
    assert.deepEqual(a.counts(), { probes: 3, fullReads: 2, conditional: 1 });
    assert.deepEqual(b.counts(), { probes: 3, fullReads: 1, conditional: 0 });
    for (const client of [a, b]) {
      assert.deepEqual(client.errors, []);
      assert.equal(client.page.url(), site + '/');
      for (const entry of client.metrics)
        if (entry.path === '/api/state-version') assert.equal(entry.bytes, 57);
    }
    const metrics = [...a.metrics, ...b.metrics];
    for (const path of ['/api/state-version', '/api/state']) {
      const reads = metrics.filter((m) => m.path === path);
      const bytes = reads.reduce((sum, m) => sum + m.bytes, 0);
      const totalMs = reads.reduce((sum, m) => sum + m.ms, 0);
      t.diagnostic(
        path +
          ' requests=' +
          reads.length +
          ' bodyBytes=' +
          bytes +
          ' meanHandlerMs=' +
          (totalMs / reads.length).toFixed(2),
      );
    }
    const reloaded = a.page.waitForEvent('framenavigated', { timeout: 6000 });
    await a.page.evaluate(() => new BroadcastChannel('research-workspace-session').postMessage(null));
    assert.equal((await reloaded).url(), site + '/');
    await b.page.clock.fastForward(5000);
    await b.page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await advance(b, 1);
    assert.equal(b.counts().probes, 4);
  });
});
