// Optional offline check. Run after npm run build, with Playwright available.
import { randomUUID } from 'node:crypto';
import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
import { createHandler } from '../../api/workspace.mjs';

const { chromium }: typeof import('playwright') = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_TEST_MODULE || 'playwright',
);

test('isolated browser sessions compare the initial page version without fetching another snapshot', async (t) => {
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

  async function open() {
    const user = randomUUID(),
      workspace = randomUUID(),
      session = randomUUID();
    let version = initial,
      fullReads = 0,
      probes = 0;
    const errors: string[] = [];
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
        return Response.json([{ version, data: { rev: 4, papers: [] } }]);
      },
    });
    const context = await browser.newContext({ serviceWorkers: 'block', reducedMotion: 'reduce' });
    await context.addCookies([
      { name: 'rw-access', value: session, url: site, httpOnly: true, secure: true },
    ]);
    const page = await context.newPage();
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
      const response = await handle(new Request(url, { headers: await request.allHeaders() }));
      return route.fulfill({
        status: response.status,
        headers: Object.fromEntries(response.headers),
        body: await response.text(),
      });
    });
    const snapshot = page.waitForResponse(site + '/api/state', { timeout: 12000 });
    await page.goto(site + '/');
    const baseline = await (await snapshot).headerValue('x-research-state-version');
    assert.match(baseline ?? '', /^[\w-]{43}$/);
    assert.equal(probes, 0);
    return {
      baseline,
      change: () => {
        version = randomUUID();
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

  const [a, b] = await Promise.all([open(), open()]);
  assert.notEqual(a.baseline, b.baseline);
  assert.equal(await a.check(), a.baseline);
  assert.equal(await b.check(), b.baseline);
  a.change();
  assert.notEqual(await a.check(), a.baseline);
  assert.equal(await b.check(), b.baseline);
  a.verify();
  b.verify();
});
