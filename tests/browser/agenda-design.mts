import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createHandler } from '../../api/workspace.mjs';
import { createRequire } from 'node:module';
import test from 'node:test';
import { checkTabContrast } from './tab-contrast.mts';
const { chromium }: typeof import('playwright') = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_TEST_MODULE || 'playwright',
);

// Run after npm run build. All browser requests and database reads use local fixtures.
test('calendar styling keeps every workspace usable in both directions and themes', async (t) => {
  const origin = 'https://merhav-mahkar-nadeem-test.vercel.app';
  const env = {
    APP_URL: origin,
    SUPABASE_URL: 'https://yfbtzjdpnmsiazrvdsqx.supabase.co',
    SUPABASE_PUBLISHABLE_KEY: 'fixture',
    RESEARCH_WORKSPACE_ID: randomUUID(),
  };
  const user = randomUUID(),
    workspace = randomUUID(),
    version = randomUUID();
  const titles = [
    'למידה בקבוצות קטנות בכיתה רב־לשונית',
    'הקשר בין סקרנות לקריאה עצמאית',
    'סביבות למידה חדשות והוראה יצירתית',
    'التعلّم بين البيت والمدرسة',
    'Collaborative writing in higher education',
  ];
  const readings = [
    'מרחבי למידה גמישים והשפעתם על מעורבות התלמידים בכיתות רב־לשוניות',
    'Learning Together: Dialogue in the Classroom',
    'مصادر التعلّم في بيئة متعددة اللغات',
    'כיצד לקרוא טקסט מדעי בכיתה?',
    'The reflective teacher',
    'כוחה של שאלה פתוחה',
    'From reading to writing',
  ];
  const date = new Date().toISOString().slice(0, 10);
  const data = {
    rev: 4,
    papers: titles.map((title, i) => ({
      title,
      id: 'p' + i,
      code: 'מאמר0' + (i + 1),
      abstract: 'מחקר לדוגמה על דרכי הוראה, למידה שיתופית ושיח פתוח בין תלמידים בכיתה.',
      status: 'תכנון',
      language: 'עברית',
      questions: 'כיצד סביבת הלמידה משפיעה על שיתוף הפעולה?',
      target: '2027-02-17',
    })),
    sources: readings.map((title, i) => ({
      id: 's' + i,
      title,
      paperIds: ['p' + (i % 2)],
      authors: ['לוי, ע׳ וגל, מ׳', 'Rivera, M.', 'سليم، ن.', 'דור, ר׳', 'James, S.', 'רז, ע׳', 'Lin, A.'][i],
      year: 2025 - i,
      status: ['בקריאה', 'נקרא', 'נותח', 'טרם נקרא'][i % 4],
      goals: 'בחינת הקשר בין סידור סביבת הכיתה לבין השתתפות פעילה בדיון בקבוצות קטנות.',
      method: 'תצפיות בכיתה וראיונות אישיים עם צוותי הוראה.',
      findings: 'בקבוצות קטנות התלמידים יזמו יותר שאלות והציעו דרכים נוספות לפתרון המשימה.',
      contribution: 'לבדוק התאמה לפרק הרקע התאורטי.',
      bibliography: 'Example reference ' + (i + 1),
    })),
    chapters: ['מבוא', 'סקירת ספרות', 'שיטת המחקר', 'ממצאים', 'דיון'].map((title, i) => ({
      id: 'c' + i,
      paperId: 'p0',
      title,
      content: 'קטע לדוגמה לבדיקת ממשק הכתיבה.',
      order: i + 1,
    })),
    tasks: [
      'ניתוח תצפיות בכיתה',
      'הכנת מדריך לראיונות',
      'סיכום המקורות לסקירת הספרות',
      'פגישה עם צוות המחקר',
    ].map((title, i) => ({
      title,
      id: 't' + i,
      due: date,
      status: i === 2 ? 'הושלם' : 'לביצוע',
      paperId: 'p' + (i % 2),
    })),
    files: [{ id: 'f0', name: 'מדריך לראיונות.pdf', date, paperId: 'p0', size: 32000 }],
    tools: [{ id: 'a', title: 'שאלון לתלמידים', name: 'שאלון לתלמידים', paperId: 'p0' }],
    notes: [{ id: 'n0', text: 'לבדוק אילו שאלות כדאי להוסיף למחקר.', paperId: 'p0' }],
    activity: [],
  };
  const handle = createHandler({
    env,
    fetcher: async (input, init) => {
      const u = new URL(String(input));
      assert.equal(u.origin, env.SUPABASE_URL);
      if (u.pathname === '/auth/v1/user') return Response.json({ id: user, email: 'demo@example.invalid' });
      if (u.pathname.endsWith('/current_private_workspace'))
        return Response.json([
          { user_id: user, workspace_id: workspace, site_id: env.RESEARCH_WORKSPACE_ID, role: 'editor' },
        ]);
      assert.equal(u.pathname, '/rest/v1/workspace_runtime_objects');
      assert.equal(init?.method ?? 'GET', 'GET');
      return Response.json([{ version, data }]);
    },
  });
  const browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    args: ['--disable-background-networking', '--host-resolver-rules=MAP * ~NOTFOUND'],
  });
  t.after(() => browser.close());
  const page = await browser.newPage({
    serviceWorkers: 'block',
    reducedMotion: 'reduce',
    viewport: { width: 1440, height: 900 },
  });
  const issues: string[] = [];
  page.setDefaultTimeout(3500);
  page.on('pageerror', (e) => issues.push(e.message.slice(0, 110)));
  await page.route('**/*', async (route) => {
    const req = route.request(),
      url = new URL(req.url());
    if (url.origin !== origin || req.method() !== 'GET') {
      issues.push('Blocked ' + req.method() + ' ' + url.pathname);
      return route.abort();
    }
    if (!['/', '/api/state', '/api/state-version'].includes(url.pathname))
      return route.fulfill({ json: { interviews: [], records: [], plans: [], items: [], messages: [] } });
    const res = await handle(
      new Request(url, { headers: { cookie: 'rw-access=fixture', ...req.headers() } }),
    );
    const body = await res.text();
    await route.fulfill({ body, status: res.status, headers: Object.fromEntries(res.headers) });
  });
  await page.goto(origin + '/');
  await page.waitForSelector('#body', { timeout: 7000 });

  const screens: [string, string][] = [
    ["go('dashboard')", '.desk-reading-rows'],
    ["go('tasks')", '.agenda-panel'],
    ...['cards','board','deck','focus','timeline'].map((mode): [string,string] => [
      "document.querySelector('[data-task-mode="+mode+"]').click()",
      '.task-workspace[data-mode='+mode+']',
    ]),
    ["openPaper('p0')", '.research-overview-header'],
    ...['chapters','tasks','notes','files','submissions'].map((tab): [string,string] => [
      "openPaper('p0','"+tab+"')", '[data-paper-tab='+tab+'][aria-current=page]',
    ]),
    ["openChapterWriting('p0','c0')", '.chapter-writing-workspace'],
    ["go('files')", '.file-cabinet'],
    ["go('tools')", '.instrument-studio'],
    ["go('analyses')", '.spectral-analysis'],
    ["go('statistics')", '.spectral-analysis'],
    ["go('qualitative','p0')", '.qualitative-workspace'],
    ...['interviews', 'coding', 'categories', 'themes', 'reports'].map((step): [string, string] => [
      "go('qualitative','p0',{" + step + ':' + (step === 'interviews' ? '{}' : 'true') + '})',
      '[data-qual-' + step + ']',
    ]),
    ["go('opportunities')", '.publication-workspace'],
    ["go('activity');changeActivityView('timeline')", '.activity-log'],
    ["changeActivityView('calendar')", '.activity-calendar-workspace'],
    ['openResearchChat()', '.conversation-workspace'],
    ["go('settings')", '.archive-center'],
    ["go('sources')", '.evidence-library'],
  ];
  let inspected = 0, controls = 0, minimum = 21;
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    for (const lang of ['he', 'ar', 'en'])
      for (const theme of ['light', 'dark']) {
        await page.evaluate(`window.MerhavUI.setLanguage('${lang}');window.MerhavUI.setTheme('${theme}')`);
        assert.deepEqual(
          await page.evaluate(() => [
            document.documentElement.dir,
            getComputedStyle(document.documentElement).getPropertyValue('--aurora-accent').trim(),
          ]),
          [lang === 'en' ? 'ltr' : 'rtl', theme === 'dark' ? '#c4bffe' : '#5753ab'],
        );
        for (const [action, selector] of screens) {
          const label = [width, lang, theme, action].join(' ');
          await page.evaluate(action);
          await page.evaluate(
            () =>
              new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
          );
          assert.ok(
            await page
              .locator('#body ' + selector)
              .first()
              .isVisible(),
            label + ' missing ' + selector,
          );
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
          assert.ok(overflow <= 1, label + ' overflows by ' + overflow);
          const contrast = await checkTabContrast(page,label);
          controls += contrast.count;
          minimum = Math.min(contrast.min,minimum);
          inspected++;
        }
        const rail = page.locator('#workspace-sidebar');
        assert.equal(await rail.evaluate((n) => n.hasAttribute('data-pinned')), width === 1440);
        if (width === 390) {
          const menu = page.locator('#workspace-nav-toggle');
          await menu.click();
          assert.equal(await menu.getAttribute('aria-expanded'), 'true');
        }
        assert.equal(await rail.locator('#nav button:visible').count(),8);
        await checkTabContrast(page, [width,lang,theme,'expanded rail'].join(' '));
        const shortcuts = rail.locator('.workspace-sidebar-footer .studio-icon:visible');
        assert.equal(await shortcuts.count(),6);
        const positions = await shortcuts.evaluateAll(items => items.map(item=>item.getBoundingClientRect().top));
        assert.ok(Math.max(...positions)-Math.min(...positions) < 2, 'one bottom row of shortcuts');
        const launcher = rail.locator('[data-study-trigger=sidebar]');
        await launcher.click();
        await page.keyboard.press('Escape');
        assert.ok(await launcher.evaluate(n=>n===document.activeElement));
        const type = rail.locator('.studio-font summary');
        await type.click();
        const typePanel = await rail.locator('.studio-type').boundingBox();
        assert.ok(typePanel && typePanel.x >= 0 && typePanel.x + typePanel.width <= width+1 &&
          typePanel.y >= 0 && typePanel.y + typePanel.height <= (await type.boundingBox())!.y);
        await type.click();
        if (width === 390) {
          await page.keyboard.press('Escape');
          assert.equal(await page.locator('#workspace-nav-toggle').getAttribute('aria-expanded'), 'false');
        }
        const library = page.locator('[data-study-trigger=library]');
        await library.click();
        const query = page.locator('#study-picker input');
        await checkTabContrast(page, [width,lang,theme,'study chooser'].join(' '));
        await query.fill('no such title');
        assert.ok(await page.locator('#study-picker [role=status]').isVisible());
        await query.fill('cOLLaBorAtive');
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Enter');
        assert.equal(await page.locator('[data-library-study]').inputValue(),'p4');
        await page.locator('[data-library-tab=files]').click();
        assert.equal(await page.locator('[data-library-study]').inputValue(),'p4');
        await page.locator('[data-library-tab=sources]').click();
        await library.click();
        await page.locator('#study-picker .study-results button').first().click();
        assert.equal(await page.locator('[data-library-study]').inputValue(),'');
        const search = page.locator('[data-source-query]');
        await search.fill('Together');
        assert.equal(await page.locator('[data-source-id]').count(), 1);
        await search.fill('');
        assert.equal(await page.locator('[data-source-id]').count(), readings.length);
        const first = page.locator('[data-source-id=s0]');
        await first.focus();
        await page.keyboard.press('Enter');
        const title = page.locator('.source-preview-head h3');
        assert.equal((await title.innerText()).trim(), readings[0]);
        assert.ok(
          await title.evaluate(
            (n) => n.scrollHeight <= n.clientHeight + 1 && n.scrollWidth <= n.clientWidth + 1,
          ),
        );
        assert.equal(
          await page.locator('.source-book').evaluate((n) => getComputedStyle(n).animationName),
          'none',
        );
        const notes = page.locator('[data-source-section=notes]');
        await notes.click();
        assert.equal(await notes.getAttribute('aria-pressed'), 'true');
        if (width === 390) {
          await page.locator('[data-source-back]').click();
          await first.waitFor({ state: 'visible' });
          assert.ok(await first.evaluate((n) => n === document.activeElement));
        }
        assert.deepEqual(issues, []);
      }
  }
  t.diagnostic(inspected + ' views, '+controls+' controls, minimum text ratio '+minimum.toFixed(2));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator('#workspace-rail-pin').click();
  assert.equal(await page.locator('#workspace-sidebar').getAttribute('data-pinned'), null);
  await page.locator('#workspace-rail-pin').click();
  await page.setViewportSize({width:1031,height:768});
  assert.ok(await page.locator('#workspace-sidebar').evaluate(rail =>
    rail.scrollWidth <= rail.clientWidth + 1 && Array.from(rail.querySelectorAll('h2,.nav-category-label'))
      .every(el => el.scrollWidth <= el.clientWidth + 1)
  ), 'English sidebar labels fit at a narrow desktop width');
  await page.setViewportSize({width:1440,height:900});
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.evaluate("go('sources')");
  const notes = page.locator('[data-source-section=notes]');
  assert.equal(await page.locator('.source-reading-tabs svg[aria-hidden=true]:visible').count(),3);
  await notes.hover();
  await checkTabContrast(page,'notes hover');
  await notes.locator('svg').click();
  assert.equal(await notes.getAttribute('aria-pressed'),'true');
  await checkTabContrast(page,'selected notes hover');
  await page.keyboard.press('Tab');
  assert.ok(await page.locator('[data-source-section=citation]').evaluate(node =>
    node.matches(':focus-visible') && parseFloat(getComputedStyle(node).outlineWidth) >= 3
  ),'keyboard focus is distinct from the selected tab');
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('[data-source-section=citation]').getAttribute('aria-pressed'),'true');
  const motion = page.locator('[data-source-motion]');
  const book = page.locator('.source-book');
  assert.notEqual(await book.evaluate((n) => getComputedStyle(n).animationName), 'none');
  await motion.click();
  assert.equal(await book.evaluate((n) => getComputedStyle(n).animationPlayState), 'paused');
  await motion.click();
  assert.equal(await book.evaluate((n) => getComputedStyle(n).animationPlayState), 'running');
  await page.evaluate("go('tasks')");
  await page.locator('[data-agenda-study=p1]').click();
  assert.equal(await page.locator('[data-agenda-study=p1]').getAttribute('aria-pressed'), 'true');
  const day = page.locator('[data-agenda-day]').nth(1);
  const selected = await day.getAttribute('data-agenda-day');
  await day.click();
  assert.equal(
    await page.locator('[data-agenda-day][aria-pressed=true]').getAttribute('data-agenda-day'),
    selected,
  );
  const longName = 'مشروع بحث · מחקר משותף · <example> ' + 'a'.repeat(110);
  await page.evaluate("S.papers.push({id:'long',code:'TEST-574',title:"+JSON.stringify(longName)+"});renderBody()");
  await page.setViewportSize({width:360,height:640});
  const jump = page.locator('[data-study-trigger=agenda]');
  await jump.click();
  assert.equal(await page.evaluate('workspaceCanRefresh()'),false);
  const query = page.locator('#study-picker input');
  await query.fill('test-574');
  const result = page.locator('#study-picker .study-results button:visible');
  assert.equal(await result.count(),1);
  assert.equal(await result.locator('span > bdi').innerText(),longName);
  assert.ok(await result.evaluate(n => {
    const r = n.getBoundingClientRect();
    return r.left >= 0 && r.right <= innerWidth && n.scrollWidth <= n.clientWidth+1;
  }));
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('[data-agenda-jump]').inputValue(),'long');
  assert.equal(await jump.locator('bdi').textContent(),longName);
  assert.equal(await jump.getAttribute('title'),longName);
  assert.ok(await jump.evaluate(n => {
    const r = n.getBoundingClientRect();
    return r.left >= 0 && r.right <= innerWidth && n.scrollWidth <= n.clientWidth+1;
  }), 'long selection fits narrow agenda trigger');
  assert.equal(await page.locator('[data-agenda-day][aria-pressed=true]').getAttribute('data-agenda-day'),selected);
  assert.ok(await jump.evaluate(n=>n===document.activeElement));
  await page.locator('[data-task-mode=cards]').click();
  await page.locator('[data-task-action=filters]').click();
  for (const location of ['filters','timeline']) {
    if (location === 'timeline') await page.locator('[data-task-mode=timeline]').click();
    const trigger = page.locator('[data-study-trigger='+location+']');
    await trigger.click();
    await query.fill('מאמר02');
    await page.keyboard.press('Enter');
    assert.equal(await trigger.locator('bdi').innerText(),titles[1]);
  }
  await page.evaluate("edit('tasks',null,{paperId:'p1'})");
  const editorStudy = page.locator('[data-study-trigger=editor]');
  await editorStudy.click();
  await query.fill('TEST-574');
  await page.keyboard.press('Escape');
  assert.ok(await editorStudy.evaluate(n=>n===document.activeElement));
  assert.equal(await page.locator('#editor [name=paperId]').inputValue(),'p1');
  // Closing the editor flushes its normal local draft. Capture only this synthetic
  // request and keep the guard against record saves and all other POSTs.
  const drafts: string[] = [];
  await page.route(origin+'/api/draft', route => {
    drafts.push(route.request().postDataJSON().draft.data.paperId);
    return route.fulfill({json:data});
  });
  await editorStudy.click();
  await query.fill('TEST-574');
  await page.keyboard.press('Enter');
  assert.equal(await editorStudy.locator('bdi').textContent(),longName);
  assert.equal(await page.locator('#editor [name=paperId]').inputValue(),'long');
  const flushed = page.waitForResponse(origin+'/api/draft');
  await page.evaluate("document.querySelector('#modal').close()");
  await flushed;
  assert.deepEqual(drafts,['long']);
  await page.unroute(origin+'/api/draft');
  await page.setViewportSize({width:1440,height:900});
  await page.evaluate("edit('papers','p0')");
  const draft = page.locator('#editor textarea[name=abstract]');
  await draft.fill('Unsaved example');
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await draft.inputValue(), 'Unsaved example');
  assert.deepEqual(issues, []);
});
