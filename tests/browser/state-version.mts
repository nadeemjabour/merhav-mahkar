// Optional offline check. Run after npm run build, with Playwright available.
import { randomUUID } from 'node:crypto';
import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
import { createHandler } from '../../routes/workspace.mjs';
import { startupAsset } from './startup-assets.mts';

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

  async function open(automatic = false, studies = false, withInterview = false) {
    const user = randomUUID(),
      workspace = randomUUID(),
      session = randomUUID();
    let version = initial,
      fullReads = 0,
      probes = 0;
    const errors: string[] = [], interviewReads: string[] = [];
    let description = 'Original',
      rev = 4,
      abstract = description;
    const studyData = () =>
      studies
        ? {
            papers: [
              { id: 'first', code: 'A', title: 'Alpha' },
              { id: 'second', code: 'B', title: 'Beta ' + description, abstract, questions: 'Question' },
            ],
            sources: [
              { id: 'visible', paperIds: ['second'], title: 'Visible source' },
              { id: 'filtered', paperIds: ['second'], title: 'Other ' + description },
            ],
            chapters: [{ id: 'chapter', paperId: 'second', title: 'Chapter', content: 'Body', order: 1 }],
            ...(withInterview && rev === 4 ? {qualitativeInterviews: [
              {id:'private-interview-id', paperId:'second', current:{status:'draft', segments:[{}]}},
            ]} : {}),
            tasks: [
              {
                id: 'check',
                paperId: 'second',
                title: 'Task ' + description,
                due: '2026-12-19',
                status: 'לביצוע',
              },
            ],
          }
        : { papers: [] };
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
          { version, data: { rev, ...studyData(), notes: [{ id: 'note', text: description }] } },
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
      if (await startupAsset(route, url, site)) return;
      if (
        studies &&
        url.origin === site &&
        url.pathname === '/api/qualitative-interviews' &&
        request.method() === 'GET'
      ) {
        interviewReads.push(url.searchParams.get('paperId') ?? '');
        return route.fulfill({ json: { interviews: [] } });
      }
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
      interviewReads,
      page,
      metrics,
      errors,
      counts: () => ({ probes, fullReads, conditional }),
      change: (text = 'Remote update', revision = rev) => {
        version = randomUUID();
        description = abstract = text;
        rev = revision;
      },
      changeAbstract: (text: string) => {
        version = randomUUID();
        abstract = text;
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

  async function advance(client: Awaited<ReturnType<typeof open>>, ms: number, path = '/api/state-version') {
    const done = client.page.waitForResponse(site + path, { timeout: 6000 });
    await client.page.clock.fastForward(ms);
    const response = await done;
    assert.equal(response.status(), 200);
    await response.finished();
    await client.page.waitForFunction('!workspaceMonitor.busy', undefined, { timeout: 5000 });
  }

  await t.test('one snapshot covers the dashboard until a newer version replaces its interview counts', async () => {
    const a = await open(true, true, true);
    const {page} = a;
    const slot = page.locator('[data-progress-interviews]');
    assert.match(await slot.innerText(), /אין ראיונות/);
    await page.locator('[data-desk-row=second]').click();
    assert.equal(await slot.locator('strong').innerText(), '1');
    assert.doesNotMatch(String(await page.evaluate('JSON.stringify(S)')), /interviewCounts|private-interview-id|qualitativeInterviews/);
    assert.deepEqual(a.interviewReads, []);
    assert.deepEqual(a.counts(), { probes:0, fullReads:1, conditional:0 });
    a.change('Edited', 5);
    await advance(a, 30000, '/api/state');
    assert.match(await slot.innerText(), /אין ראיונות/);
    assert.deepEqual(a.interviewReads, []);
    assert.equal(await page.evaluate('S.rev'), 5);
    assert.deepEqual(a.errors, []);
    await page.context().close();
  });

  await t.test('an unreachable state read preserves the open agenda until a fresh check succeeds', async () => {
    const a = await open(true, true);
    const { page } = a;
    await page.goto(site + '/#tasks');
    await page.locator('[data-agenda-study=second]').click();
    await page.locator('[data-agenda-day="2026-12-19"]').click();
    const rail = await page.locator('#nav').elementHandle();
    a.change('Interrupted', 5);
    await page.route(site + '/api/state', (route) => route.abort('addressunreachable'), { times: 1 });
    const failure = page.waitForEvent('requestfailed', (request) => request.url() === site + '/api/state');
    await page.clock.fastForward(30000);
    assert.match((await failure).failure()?.errorText ?? '', /ERR_ADDRESS_UNREACHABLE/);
    await page.waitForFunction('!workspaceMonitor.busy', undefined, { timeout: 5000 });
    assert.match(await page.locator('.task-workspace').innerText(), /Task Original/);
    assert.equal(await page.evaluate('S.rev'), 4);
    a.change('Recovered', 6);
    await advance(a, 5000, '/api/state');
    assert.deepEqual(await page.evaluate('[S.rev,taskViewState().study,taskViewState().agendaDay]'), [
      6,
      'second',
      '2026-12-19',
    ]);
    assert.match(await page.locator('.task-workspace').innerText(), /Task Recovered/);
    assert.equal(await rail.evaluate((el) => el.isConnected), true);
    assert.deepEqual(a.counts(), { probes: 2, fullReads: 2, conditional: 1 });
    assert.deepEqual(a.errors, []);
    await page.context().close();
  });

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
  await t.test(
    'an idle overview updates in place across languages, while another account stays unchanged',
    async () => {
      const [a, b] = await Promise.all([open(true, true), open(true, true)]);
      const page = a.page;
      await b.page.evaluate("openPaper('second')");
      for (const [i, lang] of ['he', 'ar', 'en'].entries()) {
        const theme = i === 1 ? 'dark' : 'light';
        await page.setViewportSize({ width: i === 1 ? 390 : 1250, height: 640 });
        await page.evaluate(
          `window.MerhavUI.setLanguage('${lang}'); window.MerhavUI.setTheme('${theme}');openPaper('second')`,
        );
        const mark = await page.evaluateHandle(`(() => {
        const button=document.querySelector('[data-paper-tab=overview]');
        button.focus({preventScroll:true});
        window.scrollTo({top:160,behavior:'instant'});
        return {button, rail:document.querySelector('#nav'), top:scrollY,
          previous: document.querySelector('.research-overview-continue'), hash:location.hash};
      })()`);
        const changed = 'Revised ' + lang;
        a.change(changed, 5 + i);
        await advance(a, 30000, '/api/state');
        assert.equal(await page.evaluate('S.rev'), 5 + i);
        assert.equal(await page.locator('.workspace-project-heading h2').textContent(), 'Beta ' + changed);
        assert.match(await page.locator('.workspace-research-summary').innerText(), new RegExp(changed));
        assert.deepEqual(
          await page.evaluate(
            '[view,paperId,tab,document.documentElement.lang,document.documentElement.dir,document.documentElement.dataset.theme]',
          ),
          ['papers', 'second', 'overview', lang, lang === 'en' ? 'ltr' : 'rtl', theme],
        );
        assert.equal(
          await mark.evaluate(
            (m: any) =>
              m.button === document.activeElement &&
              m.rail.isConnected &&
              m.previous.isConnected &&
              m.hash === location.hash &&
              m.top === scrollY &&
              m.top > 0,
          ),
          true,
        );
        await mark.dispose();
      }
      await advance(b, 30000);
      assert.equal(b.counts().conditional, 0);
      assert.equal(await b.page.locator('.workspace-project-heading h2').textContent(), 'Beta Original');
      assert.deepEqual([...a.errors, ...b.errors], []);
      await Promise.all([page.context().close(), b.page.context().close()]);
    },
  );

  await t.test(
    'dashboard selection, date-filtered tasks, and the study tab survive external changes',
    async () => {
      const a = await open(true, true);
      const { page } = a;
      await page.evaluate(
        "document.querySelector('[data-desk-row=second]').click(); document.querySelector('[data-desk-row=second]').focus()",
      );
      a.change('Desk');
      await advance(a, 30000, '/api/state');
      assert.equal(await page.locator('#desk-reading-title').textContent(), 'Beta Desk');
      assert.equal(await page.evaluate('document.activeElement.dataset.deskRow'), 'second');
      assert.equal(
        await page.evaluate("document.querySelector('#workspace-project select').value"),
        'second',
      );
      await page.evaluate("openPaper('second','tasks')");
      a.change('Study', 5);
      await advance(a, 30000, '/api/state');
      assert.match(await page.locator('.task-workspace').innerText(), /Task Study/);
      assert.deepEqual(await page.evaluate('[paperId,tab]'), ['second', 'tasks']);
      await page.evaluate(`go('tasks');document.querySelector('[data-agenda-study=second]').click();
      document.querySelector('[data-agenda-day="2026-12-19"]').click()`);
      a.change('Agenda', 6);
      await advance(a, 30000, '/api/state');
      assert.match(await page.locator('.task-workspace').innerText(), /Task Agenda/);
      assert.deepEqual(await page.evaluate('[taskViewState().study,taskViewState().agendaDay]'), [
        'second',
        '2026-12-19',
      ]);
      await page.evaluate("document.querySelector('[data-agenda-study=first]').click()");
      assert.equal(await page.evaluate('taskViewState().study'), 'first');
      assert.deepEqual(a.errors, []);
      await page.context().close();
    },
  );

  await t.test(
    'a scoped probe after editing displays the newest copy and leaves the chapter editor alone',
    async () => {
      const a = await open(true, true);
      const { page } = a;
      await page.evaluate("openPaper('second');document.querySelector('#modal').showModal()");
      a.change('Deferred', 5);
      await advance(a, 30000, '/api/state');
      assert.deepEqual(await page.evaluate('[S.rev,workspaceMonitor.pending.state.rev]'), [4, 5]);
      await page.evaluate("document.querySelector('#modal').close()");
      assert.equal(await page.evaluate('S.rev'), 4);
      a.change('Latest', 6);
      await advance(a, 30000, '/api/state');
      assert.deepEqual(await page.evaluate('[S.rev,S.papers[1].abstract]'), [6, 'Latest']);
      await page.evaluate("openChapterWriting('second','chapter')");
      const field = await page.evaluateHandle(`(() => {
      const el=document.querySelector('#body textarea');
      el.value='My unsaved text';
      el.focus();
      return el;
    })()`);
      a.change('During writing', 7);
      await advance(a, 30000, '/api/state');
      assert.equal(await field.evaluate((el: any) => el.isConnected && el.value), 'My unsaved text');
      assert.deepEqual(await page.evaluate('[S.rev,workspaceMonitor.pending.state.rev,tab]'), [
        6,
        7,
        'writing',
      ]);
      assert.deepEqual(a.errors, []);
      await page.context().close();
    },
  );
  await t.test(
    'an abstract-only change uses one region, respects a pending save and preserves the local editor',
    async () => {
      const a = await open(true, true);
      const { page } = a;
      await page.evaluate("openPaper('second')");
      const stable = await page.evaluateHandle(`['#nav','.workspace-project-hero','.research-overview-task',
       '.research-overview-manuscript','.workspace-project-tabs'].map(s=>document.querySelector(s))`);
      const original = await page.evaluateHandle("document.querySelector('.workspace-research-summary')");
      // Hold only the synthetic POST response body. No provider or application route receives this request.
      await page.route(site + '/api/draft', (route) => route.fulfill({ json: { ok: true } }));
      await page.evaluate(`(() => {
      const read = Response.prototype.json;
      Response.prototype.json = async function () {
        if (this.url.endsWith('/api/draft')) {
          Response.prototype.json = read;
          await new Promise(resolve=>window.releaseTestBody=resolve);
        }
        return read.call(this);
      };
      window.testSave=workspaceRequest('/api/draft', {method:'POST',body:'{}'},'fixture');
    })()`);
      await page.waitForFunction('!!window.releaseTestBody');
      a.changeAbstract('ملخص חדש <em>text</em>');
      await page.clock.fastForward(90000);
      assert.equal(a.counts().probes, 0);
      await page.evaluate('window.releaseTestBody();window.testSave');
      await advance(a, 30000, '/api/state');
      assert.equal(
        await page.locator('.workspace-research-summary p').first().textContent(),
        'ملخص חדש <em>text</em>',
      );
      assert.equal(await page.locator('.workspace-research-summary em').count(), 0);
      assert.equal(await stable.evaluate((nodes: any) => nodes.every((el: Element) => el.isConnected)), true);
      assert.equal(await original.evaluate((el: any) => el.isConnected), false);
      await advance(a, 30000);
      assert.equal(a.counts().conditional, 1);
      await page.evaluate("edit('papers','second')");
      const editor = await page.evaluateHandle(`(() => {
      const field=document.querySelector('#editor textarea[name=abstract]');
      field.value='Unsubmitted';
      field.focus();
      field.setSelectionRange(2,6);
      return field;
    })()`);
      a.changeAbstract('Newer');
      await advance(a, 30000, '/api/state');
      assert.deepEqual(
        await editor.evaluate((field: any) => [
          field === document.activeElement,
          field.value,
          field.selectionStart,
          field.selectionEnd,
        ]),
        [true, 'Unsubmitted', 2, 6],
      );
      assert.deepEqual(
        await page.evaluate('[S.papers[1].abstract,workspaceMonitor.pending.state.papers[1].abstract]'),
        ['ملخص חדש <em>text</em>', 'Newer'],
      );
      assert.deepEqual(a.errors, []);
      await page.context().close();
    },
  );

  await t.test(
    'read-only lists keep their selected study and update without remounting the application',
    async () => {
      const a = await open(true, true);
      const { page } = a;
      for (const section of [
        'chapters',
        'notes',
        'submissions',
        'files',
        'sources',
        'tools',
        'activity',
        'opportunities',
      ]) {
        const project = ['chapters', 'notes', 'submissions'].includes(section);
        await page.evaluate(project ? `openPaper('second','${section}')` : `go('${section}','second')`);
        const frame = await page.evaluateHandle("document.querySelector('#app')");
        a.change(section);
        await advance(a, 30000, '/api/state');
        assert.equal(await page.evaluate('S.papers[1].title'), 'Beta ' + section, section);
        assert.equal(await frame.evaluate((el: any) => el.isConnected), true);
        if (project) assert.deepEqual(await page.evaluate('[tab,paperId]'), [section, 'second']);
        else if (['sources', 'tools', 'files'].includes(section)) {
          assert.equal(await page.locator('[data-library-study]').inputValue(), 'second');
          assert.equal(
            await page.locator('[data-library-study] option:checked').textContent(),
            'Beta ' + section,
          );
        }
        await frame.dispose();
      }
      assert.deepEqual(a.errors, []);
      await page.context().close();
    },
  );
  await t.test(
    'a hidden source is current after clearing a study filter and closing a dirty tool panel defers adoption',
    async () => {
      const a = await open(true, true);
      const { page } = a;
      await page.evaluate("go('sources','second')");
      await page.evaluate(`(() => {
      const search=document.querySelector('[data-source-query]');
      search.value='Visible';
      search.dispatchEvent(new Event('input'));
    })()`);
      assert.equal(await page.locator('[data-source-id=filtered]').count(), 0);
      a.change('Updated', 5);
      await advance(a, 30000, '/api/state');
      assert.equal(await page.locator('[data-source-query]').inputValue(), 'Visible');
      await page.evaluate(`(() => {
      const search=document.querySelector('[data-source-query]');
      search.value='';
      search.dispatchEvent(new Event('input'));
    })()`);
      assert.match(await page.locator('[data-source-id=filtered]').innerText(), /Other Updated/);
      await page.evaluate(
        "go('tools','second'); document.querySelector('#instrument-match-goal').value='Pending edit'",
      );
      a.change('Hidden', 6);
      await advance(a, 30000, '/api/state');
      assert.equal(await page.locator('#instrument-match-goal').inputValue(), 'Pending edit');
      assert.deepEqual(await page.evaluate('[S.rev,workspaceMonitor.pending.state.rev]'), [5, 6]);
      await page.evaluate("document.querySelector('#instrument-match-goal').value=''");
      await advance(a, 30000);
      assert.equal(await page.evaluate('S.rev'), 6);
      assert.equal(a.counts().conditional, 2);
      assert.deepEqual(a.errors, []);
      await page.context().close();
    },
  );
});
