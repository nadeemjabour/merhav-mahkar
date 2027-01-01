import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createHandler } from '../../routes/workspace.mjs';
import { createRequire } from 'node:module';
import test from 'node:test';
import { checkTabContrast } from './tab-contrast.mts';
import { startupAsset } from './startup-assets.mts';
const { chromium }: typeof import('playwright') = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_TEST_MODULE || 'playwright',
);

// Run after npm run build. All browser requests and database reads use local fixtures.
async function openFixture(t: import('node:test').TestContext, withCsv = false, hasTouch = false) {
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
    'التعلّم بين البيت والمدرسة في صف متعدد اللغات (Diglossia)',
    'Collaborative writing in higher education: language, research methods and classroom practice (2026)',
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
  if (withCsv) {
    for (const i of [0,1]) data.files.push({
      id:'csv'+i, name:'Example'+i+'.csv', paperId:'p'+i, date, size:9,
    });
  }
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
    hasTouch,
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
    if (await startupAsset(route, url, origin)) return;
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

  return {page, issues, titles, readings, data, origin};
}

test('dashboard reminders and writing controls keep separate touch targets', async t => {
  const {page} = await openFixture(t, false, true);
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({width, height:900});
    const sections = await page.locator('.workspace-top > section').evaluateAll(nodes =>
      nodes.map(node => node.getBoundingClientRect()).sort((a,b) => a.top - b.top)
        .map(({top,bottom}) => ({top,bottom})));
    for (let i = 1; i < sections.length; i++) assert.ok(sections[i].top - sections[i-1].bottom >= 15);
    const picker = await page.locator('.writing-picker').boundingBox();
    const draft = await page.locator('.writing-preview').boundingBox();
    const edit = await page.locator('.writing-open').boundingBox();
    assert.ok(picker && draft && edit);
    assert.ok(draft.y - picker.y - picker.height >= 15);
    assert.ok(edit.y - draft.y - draft.height >= 15);
    if (width < 540) {
      const controls = page.locator('.reminder-controls button, .writing-outline li button');
      assert.ok(await controls.evaluateAll(nodes => nodes.every(n => {
        const r = n.getBoundingClientRect();
        return r.height >= 44 && r.left >= 0 && r.right <= innerWidth;
      })));
    }
  }
});

test('upcoming task cards have a distinct surface in both themes', async t => {
  const {page} = await openFixture(t);
  for (const width of [390, 1440]) {
    await page.setViewportSize({width, height:900});
    for (const theme of ['light', 'dark'] as const) {
      await page.evaluate(mode => window.MerhavUI.setTheme(mode), theme);
      const panel = page.locator('.dashboard-upcoming');
      const card = panel.locator('.task:not(.urgent-near)').first();
      const background = (el: Element) => getComputedStyle(el).backgroundColor;
      assert.notEqual(await panel.evaluate(background), await card.evaluate(background));
    }
  }
});

test('recent file rows expose the original download across touch, keyboard and reading directions', async t => {
  const {page, issues} = await openFixture(t, false, true);
  const names = ['العلاقة بين القراءة والكتابة في المدرسة (Form Responses) 1.csv',
    'סקירת מקורות להצעת המחקר.docx', 'Climate_analysis_' + 'x'.repeat(65) + '.xlsx', 'README'];
  await page.evaluate(`S.files = ${JSON.stringify(names)}.map((name,i) => ({
    id:'file '+i, name, paperId:'p0', date:'2026-12-09'
  })); S.files.push({...S.files[0], id:'private', sensitive:true}); renderBody();`);
  for (const [width, language, theme] of [[360, 'he', 'light'], [390, 'ar', 'dark'], [1440, 'en', 'light']] as const) {
    await page.setViewportSize({width, height:820});
    await page.evaluate(([lang, mode]) => {
      window.MerhavUI.setLanguage(lang);
      window.MerhavUI.setTheme(mode);
    }, [language, theme]);
    const rows = page.locator('.recent-file-row');
    assert.equal(await rows.count(), names.length);
    for (const [i, name] of names.entries()) {
      const link = rows.nth(i);
      assert.equal(await link.getAttribute('aria-label'), name);
      assert.equal(await link.getAttribute('href'), '/api/file/file%20' + i);
      assert.equal(await link.locator('.recent-file-type').innerText(), ['CSV','DOCX','XLSX',''][i]);
      await link.scrollIntoViewIfNeeded();
      const fits = await link.evaluate(el => {
        const rect = el.getBoundingClientRect();
        return rect.height >= 44 && rect.left >= 0 && rect.right <= innerWidth &&
          el.scrollWidth <= el.clientWidth + 1 &&
          el.contains(document.elementFromPoint(rect.left + rect.width / 2, rect.bottom - 3));
      });
      assert.ok(fits, 'the entire row is reachable at width ' + width);
    }
  }
  const target = page.locator('.recent-file-row').first();
  await page.route('**/api/file/file%200', route => route.fulfill({status:204}));
  const request = page.waitForRequest(req => new URL(req.url()).pathname === '/api/file/file%200');
  await target.focus();
  await page.keyboard.press('Enter');
  assert.equal((await request).method(), 'GET');
  assert.deepEqual(issues, []);
});

for (const measuredFallback of [false, true]) {
  test('writing fields fit saved text, wrapped lines, pasted paragraphs and deletions (' +
    (measuredFallback ? 'fallback' : 'native') + ')', async t => {
    const {page, issues} = await openFixture(t, false, true);
    if (measuredFallback) {
      await page.addInitScript(() => {
        const supports = CSS.supports.bind(CSS);
        CSS.supports = (property: string, value?: string) => property === 'field-sizing'
          ? false : value === undefined ? supports(property) : supports(property, value);
      });
      await page.reload();
      await page.waitForSelector('#body');
      await page.addStyleTag({content:'textarea { field-sizing: fixed !important; }'});
    }
    const phrase = 'מה הקשר בין המשתנים? العلاقة بين المتغيرات (Research question). ';
    const question = phrase.repeat(12);
    const field = page.locator('.analysis-planner textarea[name=questionText]');
    const measure = async () => {
      await page.waitForFunction(() => {
        const el = document.querySelector<HTMLTextAreaElement>('.analysis-planner textarea[name=questionText]');
        return el && el.clientHeight > 0 && el.scrollHeight <= el.clientHeight + 1;
      });
      return field.evaluate(el => el.getBoundingClientRect().height);
    };
    await page.setViewportSize({width:390, height:844});
    await page.evaluate(`S.analyses = [{id:'sized-plan',type:'analysis_plan',paperId:'p0',title:'Plan',
      questionText:${JSON.stringify(question)},outcome:'Outcome',predictor:'Predictor',
      outcomeScale:'ordinal',predictorScale:'ordinal',statisticsTest:'spearman'}]; openDataAnalysisPlan(S.analyses[0]);`);
    const mobile = await measure();
    assert.equal(await field.inputValue(), question);
    assert.equal(await field.evaluate(el => getComputedStyle(el).resize), 'none');
    await page.setViewportSize({width:1440, height:900});
    await page.waitForFunction(height => document.querySelector('textarea[name=questionText]')!.getBoundingClientRect().height < height, mobile);
    const desktop = await measure();
    await field.fill('טקסט');
    const oneLine = await measure();
    assert.ok(oneLine < desktop);
    await field.press('End');
    const paragraphs = ('\n' + phrase).repeat(10);
    await page.keyboard.insertText(paragraphs);
    assert.equal(await field.inputValue(), 'טקסט' + paragraphs);
    assert.ok(await measure() > oneLine * 2);
    await field.fill('');
    assert.ok(await measure() <= oneLine + 1);
    // These two editors previously imposed their own fixed or maximum heights.
    await page.setViewportSize({width:390, height:844});
    await page.evaluate(`S.chapters[0].content=${JSON.stringify(paragraphs)};openChapterWriting('p0','c0')`);
    const chapter = page.locator('#chapter-draft');
    assert.equal(await chapter.inputValue(), paragraphs);
    await page.waitForFunction(() => {
      const el = document.querySelector<HTMLTextAreaElement>('#chapter-draft')!;
      return el.clientHeight > 0 && el.scrollHeight <= el.clientHeight + 1;
    });
    await page.evaluate("go('chat')");
    const message = page.locator('#research-question');
    await message.fill(paragraphs);
    await page.waitForFunction(() => {
      const el = document.querySelector<HTMLTextAreaElement>('#research-question')!;
      return el.scrollHeight <= el.clientHeight + 1;
    });
    assert.deepEqual(issues, []);
  });
}

test('study choices follow the title direction inside the current interface language', async t => {
  const {page, issues} = await openFixture(t);
  for (const width of [360, 1440]) {
    await page.setViewportSize({width, height: 820});
    for (const language of ['he', 'ar', 'en']) {
      await page.evaluate(lang => window.MerhavUI.setLanguage(lang), language);
      await page.evaluate("go('opportunities')");
      const field = page.locator('#publication-study');
      assert.equal(await field.evaluate(el => getComputedStyle(el).direction), language === 'en' ? 'ltr' : 'rtl');
      await field.click();
      for (const [value, direction] of [['p0','rtl'], ['p3','rtl'], ['p4','ltr']]) {
        const row = field.locator('option[value="' + value + '"]');
        assert.equal(await row.evaluate(el => getComputedStyle(el).direction), direction);
        const rect = await row.boundingBox();
        assert.ok(rect && rect.width > 0 && rect.x >= -1 && rect.x + rect.width <= width + 1);
        assert.ok(await row.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
      }
      await field.locator('option[value="p4"]').click();
      assert.equal(await field.inputValue(), 'p4');
      await field.click();
      await page.keyboard.press('Escape');
      assert.equal(await field.inputValue(), 'p4');
      await field.selectOption('all');
    }
  }
  assert.deepEqual(issues, []);
});

for (const width of [390, 1440]) {
  test('the active study picker navigates while editing a saved plan at width ' + width, async t => {
    const mobile = width === 390;
    const {page, issues} = await openFixture(t, false, mobile);
    await page.setViewportSize({width, height: 844});
    await page.evaluate(`S.analyses = [0, 1].map(i => ({
      id: 'plan' + i, type: 'analysis_plan', paperId: 'p' + i, title: 'Plan ' + i,
      questionText: 'Question ' + i, outcome: 'Outcome', predictor: 'Predictor',
      outcomeScale: 'ordinal', predictorScale: 'ordinal', statisticsTest: 'spearman'
    })); openDataAnalysisPlan(S.analyses[0]);`);
    const before = await page.evaluate('JSON.stringify(S.analyses)');
    const field = page.locator('.analysis-planner select[name="paperId"]');
    const title = page.locator('.analysis-planner input[name="title"]');
    const choose = async (id: string) => {
      assert.ok(await field.isEnabled());
      const option = field.locator('option[value="' + id + '"]');
      if (mobile) {
        await field.tap();
        await option.tap();
      } else {
        await field.click();
        await option.click();
      }
      assert.equal(await field.inputValue(), id);
      assert.equal(await page.locator('#workspace-project select').inputValue(), id);
    };
    await title.fill('Unsaved first plan');
    await choose('p1');
    assert.equal(await page.locator('[data-plan-row="plan0"]').count(), 0);
    await page.locator('[data-plan-row="plan1"]').click();
    await page.locator('[data-edit-analysis-plan="plan1"]').click();
    assert.equal(await title.inputValue(), 'Plan 1');
    await choose('p0');
    assert.equal(await title.inputValue(), 'Unsaved first plan');
    assert.equal(await page.evaluate('analysisPlanner.baseline.id'), 'plan0');
    assert.equal(await page.evaluate('JSON.stringify(S.analyses)'), before);

    const snapshot = JSON.parse(await page.evaluate<string>('JSON.stringify(S)'));
    const release = Promise.withResolvers<void>();
    const endpoint = '**/api/save-record';
    await page.route(endpoint, async route => {
      const {data, baseline} = route.request().postDataJSON();
      assert.equal(data.id, 'plan0');
      assert.equal(data.paperId, 'p0');
      assert.equal(baseline.paperId, 'p0');
      await release.promise;
      snapshot.analyses[0] = data;
      await route.fulfill({json: {...snapshot, rev: snapshot.rev + 1}});
    });
    const started = page.waitForRequest(endpoint);
    await page.locator('[data-save-plan]').click();
    await started;
    try {
      assert.ok(await field.isDisabled());
    } finally {
      release.resolve();
    }
    await page.waitForFunction("!analysisPlanner.saving");
    assert.ok(await field.isEnabled());
    assert.equal(await page.evaluate("S.analyses[1].title"), 'Plan 1');
    await choose('p1');
    assert.deepEqual(issues, []);
  });
}

test('an upward swipe on the mobile file cover scrolls to version history', async t => {
  const {page, issues} = await openFixture(t);
  await page.setViewportSize({width: 360, height: 540});
  const touch = await page.context().newCDPSession(page);
  await touch.send('Emulation.setTouchEmulationEnabled', {enabled: true});
  await page.evaluate("go('files')");
  await page.locator('.cab-file[data-file="f0"]').click();
  const cover = page.locator('.cab-selected-file');
  await cover.scrollIntoViewIfNeeded();
  const before = await cover.boundingBox();
  assert.ok(before);
  const x = before.x + before.width / 2;
  const y = Math.min(before.y + before.height * .8, 500);
  await touch.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x, y}]});
  for (let step = 1; step <= 10; step++) {
    await touch.send('Input.dispatchTouchEvent', {type: 'touchMove', touchPoints: [{x, y: y - step * 14}]});
  }
  await touch.send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []});
  await page.waitForFunction(start =>
    document.querySelector('.cab-selected-file')!.getBoundingClientRect().top < start - 40, before.y);
  await page.locator('.cab-back').click();
  assert.ok(await page.locator('.cab-file[data-file="f0"]').isVisible());
  assert.deepEqual(issues, []);
});

test('a lost initial read or a blocked application download has a manual recovery path', async t => {
  const { page, issues, origin } = await openFixture(t);
  const dashboard = page.locator('#desk-reading-title');
  await page.route(origin + '/api/state', route => route.abort('addressunreachable'), {times:1});
  await page.reload();
  const retry = page.locator('#app > button.primary');
  await retry.waitFor();
  assert.equal(await dashboard.count(), 0);
  await retry.click();
  await dashboard.waitFor();
  await page.route(/\/startup\/workspace-[a-f0-9]+\.js$/, route => route.abort(), {times:1});
  await page.reload();
  const reload = page.locator('main > [role=alert] button.primary');
  await reload.waitFor();
  assert.equal(await dashboard.count(), 0);
  await reload.click();
  await dashboard.waitFor();
  assert.deepEqual(issues, []);
});

test('analysis code loads on demand, retries a failure and respects subsequent navigation', async (t) => {
  const { page, issues, origin } = await openFixture(t);
  const statistics = /\/startup\/statistics-[a-f0-9]+\.js$/;
  const qualitative = /\/startup\/qualitative-[a-f0-9]+\.js$/;
  const scripts = () => page.evaluate(() => performance.getEntriesByType('resource').map(e => e.name));
  assert.ok(!(await scripts()).some(url => statistics.test(url) || qualitative.test(url)));
  await page.route(statistics, route => route.abort(), { times: 1 });
  await page.evaluate("go('analysis','p1')");
  await page.locator('#body > button.primary').click();
  await page.locator('#analysis-existing-toggle').waitFor();
  assert.equal(await page.evaluate("hostedStatisticsView.studyId()"), 'p1');
  assert.equal(await page.evaluate("StatisticsEngine.meanSd([1,2,3]).mean"), 2);

  const paused = page.waitForRequest(qualitative), resume = Promise.withResolvers<void>();
  await page.route(qualitative, async route => {
    await resume.promise;
    await route.fallback();
  }, { times: 1 });
  await page.evaluate("go('qualitative','p0')");
  await paused;
  await page.evaluate("go('qualitative','p1'); go('tasks','p1')");
  resume.resolve();
  await page.waitForFunction("typeof mountQualitativeReports === 'function'");
  assert.ok(await page.locator('.agenda-panel').isVisible());
  await page.evaluate("go('qualitative','p1')");
  assert.equal(await page.locator('[data-qual-study]').inputValue(), 'p1');
  assert.equal((await scripts()).filter(url => qualitative.test(url)).length, 1);
  await page.goto(origin + '/#statistics');
  await page.reload();
  await page.locator('#analysis-existing-toggle').waitFor();
  await page.goto(origin + '/#analyses/qualitative/p0/interviews');
  await page.reload();
  await page.locator('[data-qual-interviews]').waitFor();
  assert.equal(await page.locator('[data-qual-study]').inputValue(), 'p0');
  assert.deepEqual(issues, []);
});

test('calendar styling keeps every workspace usable in both directions and themes', async (t) => {
  const {page, issues, titles, readings, data, origin} = await openFixture(t);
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
          if (action.startsWith("go('statistics'") || action.startsWith("go('qualitative'"))
            await page.locator('#body ' + selector).first().waitFor();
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

test('one study follows the researcher without changing records or moving drafts', async t => {
  const {page, issues, data, origin} = await openFixture(t);
  const run = (code:string) => page.evaluate(code);
  const active = () => page.locator('#workspace-project select').inputValue();
  const choose = async (id:string) => {
    await page.locator('[data-study-trigger=sidebar]').click();
    await page.locator('#study-picker .study-results button').nth(id ? Number(id.slice(1))+1 : 0).click();
    assert.equal(await active(), id);
  };
  await run(`
    S.opportunities = [0,1].map(i=>({id:'o'+i,title:'Event '+i,paperIds:['p'+i]}));
    S.activity = [0,1].map(i=>({id:'a'+i,message:'Action '+i,important:true,date:today(),paperId:'p'+i}));
    S.analyses = [0,1].map(i=>({id:'r'+i,type:'analysis_plan',title:'Plan '+i,paperId:'p'+i}));
    S.deletedFiles = [0,1].map(i=>({id:'d'+i,name:'deleted'+i,deletedAt:today(),paperId:'p'+i}));
  `);
  const before = await run('JSON.stringify(S)');
  assert.equal(await active(),'');
  await choose('p1');
  assert.equal(await page.locator('[data-desk-row]').count(),1);
  assert.equal(await page.locator('#desk-reading-title').textContent(), data.papers[1].title);
  await page.locator('[data-workspace-section=tasks]').click();
  assert.equal(await page.locator('[data-agenda-jump]').inputValue(), 'p1');
  assert.equal(await page.locator('.agenda-card').count(),2);
  await page.locator('[data-task-mode=timeline]').click();
  await choose('p0');
  assert.equal(await page.locator('[data-gantt-study]').inputValue(),'p0');
  await page.locator('[data-task-mode=agenda]').click();
  await page.locator('[data-agenda-study=p1]').click();
  assert.equal(await active(),'p1');
  await page.locator('[data-workspace-section=library]').click();
  assert.equal(await page.locator('[data-source-id]').count(),3);
  await page.locator('[data-library-tab=files]').click();
  assert.ok(!(await page.locator('#body').innerText()).includes(data.files[0].name));
  await choose('p0');
  assert.equal(await page.locator('[data-library-study]').inputValue(),'p0');
  assert.ok((await page.locator('#body').innerText()).includes(data.files[0].name));
  await page.locator('[data-library-tab=tools]').click();
  await choose('p4');
  assert.equal(await run('view'),'tools');
  assert.ok(!(await page.locator('#body').innerText()).includes(data.tools[0].title));
  await run("go('sources')");
  assert.equal(await page.locator('[data-source-id]').count(),0);
  await run("go('analyses','p1')");
  assert.equal(await page.locator('[data-plan-row]').count(),1);
  await run("analysisPlanner.surface='builder';renderBody()");
  await page.locator('.analysis-planner input[name=outcome]').fill('Only Beta');
  await choose('p4');
  assert.equal(await page.locator('[data-plan-row]').count(),0);
  assert.equal(await page.locator('.analysis-planner input[name=outcome]').inputValue(),'');
  await page.locator('.analysis-planner select[name=paperId]').selectOption('p1');
  assert.equal(await active(),'p1');
  assert.equal(await page.locator('.analysis-planner input[name=outcome]').inputValue(),'Only Beta');
  await run("go('statistics')");
  await page.locator('#analysis-existing-toggle').waitFor();
  assert.equal(await run('hostedStatisticsView.studyId()'),'p1');
  await choose('p4');
  assert.equal(await run('hostedStatisticsView.studyId()'),'p4');
  await run("go('qualitative')");
  await page.locator('[data-qual-study]').waitFor();
  assert.equal(await page.locator('[data-qual-study]').inputValue(),'p4');
  await run("document.querySelector('#body').setAttribute('data-coding-unsaved','')");
  page.once('dialog', dialog=>dialog.dismiss());
  await run("switchWorkspaceStudy('p0')");
  assert.equal(await active(),'p4');
  await run("document.querySelector('#body').removeAttribute('data-coding-unsaved')");
  await choose('p1');
  await run("go('opportunities')");
  assert.deepEqual(await run('visiblePublicationOpportunities().map(x=>x.id)'),['o1']);
  await page.locator('#publication-study').selectOption('p0');
  await run("go('activity')");
  assert.deepEqual(await run('filteredActivity().map(x=>x.id)'),['a0']);
  await choose('p1');
  assert.deepEqual(await run('filteredActivity().map(x=>x.id)'),['a1']);
  await run("go('settings')");
  assert.equal(await page.locator('#backup-paper').inputValue(),'p1');
  assert.deepEqual(await run('archiveVisibleDeletedFiles().map(x=>x.id)'),['d1']);
  await run("archiveSetScope('full')");
  assert.equal(await page.locator('a[href="/api/backup"]').count(),1);
  assert.equal(await active(),'p1');
  const chats:string[] = [];
  page.on('request', req => {
    const url = new URL(req.url());
    if (url.pathname === '/api/chat') chats.push(url.searchParams.get('paperId')!);
  });
  await run("go('chat')");
  await page.locator('#research-question').fill('Private draft');
  await choose('p0');
  assert.equal(await page.locator('#research-question').inputValue(),'');
  await choose('p1');
  await page.waitForFunction('!chatLoading');
  assert.equal(await page.locator('#research-question').inputValue(),'Private draft');
  assert.deepEqual(chats,['p1','p0','p1']);
  assert.equal(await run('JSON.stringify(S)'),before);
  await run("go('tasks')");
  await page.reload();
  await page.waitForSelector('.agenda-panel');
  assert.equal(await active(),'p1');
  const drafts:string[] = [];
  await page.route(origin+'/api/draft', route => {
    drafts.push(route.request().postDataJSON().draft.key);
    return route.fulfill({json:data});
  });
  await run("edit('tasks')");
  assert.equal(await page.locator('#modal select[name=paperId]').inputValue(),'p1');
  const closeEditor = async () => {
    const saved = page.waitForResponse(origin+'/api/draft');
    await run("document.querySelector('#modal').close()");
    await saved;
  };
  await closeEditor();
  await run("go('sources');edit('sources')");
  assert.deepEqual(await run("Array.from(document.querySelector('#modal select[name=paperIds]').selectedOptions,o=>o.value)"),['p1']);
  await closeEditor();
  assert.deepEqual(drafts, ['tasks:new:p1','sources:new:p1']);
  await run("go('tasks')");
  await run("document.querySelector('[data-writing-draft-scope]').dataset.writingDraftScope='other';restoreWorkspaceStudy();render()");
  assert.equal(await active(),'');
  await run("sessionStorage.setItem(studySessionKey(),'missing');restoreWorkspaceStudy();render()");
  assert.equal(await active(),'');
  await choose('p1');
  await choose('');
  assert.equal(await page.locator('.agenda-card').count(),4);
  assert.deepEqual(issues,[]);
});

test('a delayed CSV, an instrument draft and explicit routes stay scoped', async t => {
  const {page, issues, origin} = await openFixture(t, true);
  const run = (code:string) => page.evaluate(code);
  await run("go('statistics','p1')");
  const toggle = page.locator('#analysis-existing-toggle');
  // Outside scroll closes the file menu. Finish scrolling before opening it.
  await toggle.evaluate(element => element.scrollIntoView({block:'center',behavior:'instant'}));
  await page.evaluate(() => new Promise<void>(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
  await toggle.click();
  assert.equal(await page.locator('[data-existing-load=csv1]').count(),1);
  assert.equal(await page.locator('[data-existing-load=csv0]').count(),0);
  await page.locator('.analysis-inactive-files summary').click();
  const pending = Promise.withResolvers<void>();
  const response = page.waitForResponse(origin+'/api/file/csv1', {timeout:12000});
  await page.route(origin+'/api/file/csv1', async route => {
    await pending.promise;
    await route.fulfill({contentType:'text/csv', body:'value\n1\n2'});
  });
  const request = page.waitForRequest(origin+'/api/file/csv1');
  await page.locator('[data-existing-load=csv1]').click();
  await request;
  await run("switchWorkspaceStudy('p0')");
  pending.resolve();
  await (await response).finished();
  await page.evaluate(() => new Promise<void>(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
  assert.deepEqual(await run('[activeStudyId,analysisWorkbench.paperId,analysisWorkbench.name]'),['p0','p0','']);
  await run("go('tools')");
  await run("document.getElementById('instrument-match-disclosure').open=true");
  await page.locator('#instrument-match-abstract').fill('Study A notes');
  await run("switchWorkspaceStudy('p1')");
  assert.equal(await page.locator('#instrument-match-abstract').inputValue(),'');
  await run("switchWorkspaceStudy('p0')");
  assert.equal(await page.locator('#instrument-match-abstract').inputValue(),'Study A notes');
  await run("location.hash='#library/sources/p1'");
  await page.waitForFunction("view==='sources' && activeStudyId==='p1'");
  await page.reload();
  await page.waitForSelector('[data-study-trigger=library]');
  assert.equal(await run('activeStudyId'),'p1');
  await run("location.hash='#library/sources/unknown'");
  await page.waitForFunction("location.hash.endsWith('/unknown')");
  assert.equal(await run('activeStudyId'),'p1');
  await run("go('dashboard','')");
  await page.locator('[data-desk-row=p1]').click();
  assert.equal(await run('activeStudyId'),'p1');
  assert.equal(await page.locator('[data-desk-row]').count(),1);
  await run("go('qualitative','')");
  assert.equal(await page.locator('[data-qual-study]').inputValue(),'');
  await page.locator('[data-qual-study]').selectOption('p1');
  assert.equal(await run('activeStudyId'),'p1');
  assert.deepEqual(issues,[]);
});

test('test startup batches dashboard tasks and opens a library link directly', async t => {
  const { page, issues, origin, data } = await openFixture(t);
  data.tasks = Array.from({length: 12}, (_, index) => ({
    ...data.tasks[0], id: 'batch-' + index, title: 'Task ' + index,
  }));
  await page.setViewportSize({width:390, height:844});
  await page.reload();
  const cards = page.locator('.dashboard-upcoming [data-task-open]');
  await cards.first().waitFor({state:'attached'});
  assert.equal(await cards.count(), 6);
  assert.equal(await page.locator('#desk-reading-title').count(), 0);
  await page.locator('[data-show-tasks]').click();
  assert.equal(await cards.count(), 12);
  assert.equal(await cards.nth(6).evaluate(el => document.activeElement === el), true);
  await page.setViewportSize({width:1440, height:900});
  await page.locator('#desk-reading-title').waitFor();
  await page.addInitScript(() => {
    new MutationObserver(records => {
      for (const record of records) for (const node of record.addedNodes) {
        if (node instanceof Element && (node.matches('.desk-library') || node.querySelector('.desk-library')))
          document.documentElement.dataset.dashboardMounted = 'yes';
      }
    }).observe(document, {childList:true, subtree:true});
  });
  await page.goto(origin + '/#library/sources');
  await page.reload();
  await page.locator('.evidence-library').waitFor();
  assert.equal(await page.locator('html').getAttribute('data-dashboard-mounted'), null);
  assert.deepEqual(issues, []);
});

test('date formatting follows the selected language and Jerusalem time', async t => {
  const {page} = await openFixture(t);
  for (const language of ['he','en','ar']) {
    const correct = await page.evaluate(`(() => {
      window.MerhavUI.setLanguage(${JSON.stringify(language)});
      return ['2026-03-27T00:05:00Z','2026-10-24T21:15:00Z','2026-12-20T22:00:01Z','invalid'].every(value =>
        date(value) === new Date(value).toLocaleDateString(uiLocale(), {timeZone:'Asia/Jerusalem'}));
    })()`);
    assert.equal(correct, true);
  }
});

for (const width of [390, 1440]) test('calendar layout persists and monthly navigation respects leap days at '+width+'px', async t => {
  const {page, issues} = await openFixture(t);
  await page.setViewportSize({width,height:844});
  await page.evaluate("go('tasks')");
  await page.locator('[data-agenda-jump-day]').fill('2028-01-31');
  await page.locator('[data-agenda-layout=month]').click();
  await page.locator('[data-agenda-step="1"]').click();
  assert.equal(await page.locator('[data-agenda-day]').count(),29);
  await page.locator('[data-agenda-day="2028-02-29"]').click();
  assert.equal(await page.locator('.agenda-panel').getAttribute('data-period'),'day');
  assert.equal(await page.locator('.agenda-month').evaluate(el => el.scrollWidth <= el.clientWidth),true);
  await page.reload();
  await page.locator('[data-agenda-layout=month][aria-pressed=true]').waitFor();
  await page.locator('[data-agenda-layout=week]').click();
  assert.equal(await page.locator('[data-agenda-day]').count(),7);
  assert.deepEqual(issues,[]);
});

async function loadCsv(page: import('playwright').Page, origin: string, body: string, accept: boolean) {
  await page.route(origin+'/api/file/csv1', route => route.fulfill({contentType:'text/csv', body}), {times:1});
  const asked: string[] = [];
  const answer = (dialog: import('playwright').Dialog) => {
    asked.push(dialog.message());
    return accept ? dialog.accept() : dialog.dismiss();
  };
  page.on('dialog', answer);
  const toggle = page.locator('#analysis-existing-toggle');
  await toggle.evaluate(element => element.scrollIntoView({block:'center',behavior:'instant'}));
  await page.evaluate(() => new Promise<void>(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
  await toggle.click();
  await page.locator('.analysis-inactive-files summary').click();
  await page.locator('[data-existing-load=csv1]').click();
  await page.waitForFunction('analysisWorkbench.name || analysisWorkbench.error');
  page.off('dialog', answer);
  return asked;
}

test('the analysis workbench asks about uneven CSV rows and records the scale of reversed items', async t => {
  const {page, issues, origin} = await openFixture(t, true);
  const load = (body: string, accept: boolean) => loadCsv(page, origin, body, accept);
  await page.evaluate("go('statistics','p1')");
  const uneven = 'q1,q2\n1,2\n6\n7,3\n';
  assert.match((await load(uneven, false))[0], /3/);
  assert.equal(await page.evaluate('analysisWorkbench.name'), '');
  assert.match(await page.locator('.analysis-alert.error').innerText(), /3/);
  assert.equal((await load(uneven, true)).length, 1);
  assert.match(await page.locator('[data-irregular-csv]').innerText(), /3/);
  assert.deepEqual(await load('q1,q2\n1,2\n6,4\n7,3\n', true), []);
  assert.equal(await page.locator('[data-irregular-csv]').count(), 0);
  assert.match((await load('q1,q2\n1,"2\n6,4\n', true)).join() + await page.locator('.analysis-alert.error').innerText(), /מירכאות/);

  await load('q1,q2\n1,2\n6,4\n7,3\n', true);
  // The fixture blocks writes. Keep saving out of this calculation check.
  await page.evaluate("queuedMutation=async()=>S; analysisWorkbench.mapping.forEach(m=>{m.selected=true;m.scale='ordinal'}); analysisContinue()");
  await page.locator('[data-m-name="0"]').fill('Seven');
  await page.locator('[data-m-reverse-item="0:0"]').check();
  await page.locator('[data-m-reverse-item="0:1"]').check();
  await page.locator('[data-m-scale="0:scaleMin"]').fill('1');
  await page.locator('[data-m-scale="0:scaleMax"]').fill('7');
  await page.locator('[data-m-scale-all]').click();
  assert.equal(await page.locator('[data-m-scale="1:scaleMax"]').inputValue(), '7');
  await page.evaluate('analysisCalculate()');
  assert.deepEqual(await page.evaluate('analysisWorkbench.results[0].scores'), [6.5, 3, 3]);
  assert.equal(await page.locator('[data-fixed-reverse]').count(), 0);
  await page.evaluate('delete analysisWorkbench.results[0].reverseRanges; renderBody()');
  assert.match(await page.locator('[data-fixed-reverse]').innerText(), /Seven/);
  assert.deepEqual(issues, []);
});

test('opening a file continues its saved analysis and changed settings mark results as outdated', async t => {
  const {page, issues, origin} = await openFixture(t, true);
  const id = 'analysis-workbench-csv1-p1';
  const csv = 'q1,q2\n1,2\n3,4\n5,4\n4,3\n';
  const read = (code: string) => page.evaluate(code);
  const record = `S.analyses.find(a=>a.id==='${id}')`;
  // Stands in for the server: one record per file and study, replaced on every save.
  await read(`queuedMutation=async(url,body)=>{S={...S,rev:S.rev+1,analyses:[...(S.analyses||[]).filter(a=>a.id!=='${id}'),
    {...structuredClone(body),id:'${id}',type:'analysis_workbench_state',updated:'2026-12-31T08:00:00Z'}]};return S};
    go('statistics','p1')`);
  await loadCsv(page, origin, csv, true);
  await read(`analysisWorkbench.mapping.forEach(m=>{m.selected=true;m.scale='scale'});analysisContinue();
    Object.assign(analysisWorkbench.measures[0],{name:'Kept'});analysisCalculate()`);
  await page.waitForFunction(`${record}?.results?.length`);
  await read(`analysisWorkbench.inferentialConfig={method:'pearson',x:'0',y:'1'};analysisRunInferential();
    analysisSetOutputChoice('correlationX','0');analysisSetOutputChoice('correlationY','1');analysisBuildSpssTables()`);
  await page.waitForFunction(`${record}.outputTables?.correlation`);
  assert.equal(await page.locator('[data-outdated-results]').count(), 0);

  const reopen = async () => {
    await read("hostedStatisticsView.selectStage('data');analysisWorkbench.name=''");
    await page.route(origin+'/api/file/csv1', route => route.fulfill({contentType:'text/csv', body:csv}), {times:1});
    // Scrolling closes the menu, so open it and choose the file in one step.
    await read("analysisWorkbench.existingFilesOpen=true;renderBody();document.querySelector('[data-existing-load=csv1]').click()");
    await page.waitForFunction('analysisWorkbench.name && analysisWorkbench.recordId');
  };
  await reopen();
  assert.deepEqual(await read('[analysisWorkbench.measures[0].name,analysisWorkbench.results[0].mean]'), ['Kept', 3.25]);

  // A table calculated in this session needs no reopening to be recognised as outdated.
  await read('analysisBuildSpssTables()');
  // One edit after opening keeps the saved work, and marks what it made out of date.
  await read("hostedStatisticsView.selectStage('data');document.querySelector('[data-analysis-stage=variables]').click()");
  await page.locator('[data-analysis-coding="1"]').fill('2 = low');
  await page.waitForFunction(`${record}.results?.[0].outdated`);
  assert.equal(await read(`${record}.measures.length`), 1);
  assert.equal(await read(`${record}.inferentialResult.outdated`), true);
  await reopen();
  assert.match(await page.locator('[data-outdated-results]').innerText(), /Kept/);
  assert.equal(await page.locator('[data-outdated-entry]').count(), 1);
  await page.locator('[data-result-paragraph="0"]').fill('Mean 3.25');
  await page.locator('[data-outdated-results] button').click();
  assert.equal(await page.locator('[data-outdated-results]').count(), 0);
  assert.equal(await page.locator('[data-outdated-paragraph="0"]').count(), 1);
  // The earlier correlation was not repeated, so it stays marked.
  assert.equal(await page.locator('[data-outdated-entry]').count(), 1);
  await page.waitForFunction(`!${record}.results[0].outdated`);

  // Records saved before this change have no fingerprint. Matching scores pass and others are marked.
  for (const shift of [0, 1]) {
    await read(`{const r=${record};delete r.paragraphBasis;delete r.results[0].basis;delete r.results[0].outdated;
      r.results[0].scores=r.results[0].scores.map(x=>x+${shift})}`);
    await reopen();
    assert.equal(await page.locator('[data-outdated-results]').count(), shift);
  }

  // A saved analysis that cannot be matched to the file is never replaced by an edit.
  await read(`${record}.sourceKey='changed';analysisWorkbench.recordId='';analysisWorkbench.measures=[];
    analysisWorkbench.results=null;analysisSetResultView('cards')`);
  assert.equal(await read('analysisWorkbench.persistTimer'), 0);
  assert.match(await read('analysisWorkbench.saveStatus') as string, /לא נשמר/);
  assert.equal(await read(`${record}.measures.length`), 1);
  assert.deepEqual(issues, []);
});

test('ticking 99 as missing reaches the calculation and survives a redraw', async t => {
  const {page, issues, origin} = await openFixture(t, true);
  await page.evaluate("queuedMutation=async()=>S;go('statistics','p1')");
  await loadCsv(page, origin, 'g,x,y\n1,1,4\n1,2,3\n2,2,3\n2,4,5\n3,5,1\n3,6,2\n99,1,9\n99,3,8\n', true);
  await page.evaluate(`analysisWorkbench.mapping.forEach((m,i)=>{m.scale=i?'scale':'nominal'});
    analysisWorkbench.inferentialConfig={method:'anova',x:'0',ys:['1','2']};renderBody()`);
  const validGroups = () => page.evaluate('analysisRunInferential();analysisWorkbench.inferentialResult.outcomes[0].stats[0][1]');
  assert.equal(await validGroups(), 4);
  await page.locator('[data-analysis-continue][data-analysis-stage=variables]').click();
  await page.locator('[data-analysis-99="0"]').check();
  assert.equal(await page.evaluate('analysisWorkbench.mapping[0].treat99Missing'), true);
  assert.equal(await validGroups(), 3);
  assert.equal(await page.locator('[data-analysis-99="0"]').isChecked(), true);
  await page.locator('[data-analysis-99="0"]').uncheck();
  assert.equal(await validGroups(), 4);
  assert.deepEqual(issues, []);
});

test('one file keeps a separate analysis per study and tests list only suitable variables', async t => {
  const {page, issues, origin} = await openFixture(t, true);
  const read = (code: string) => page.evaluate(code);
  const csv = 'id,q,q,kind\n1,1,5,a\n2,3,4,b\n3,5,4,a\n4,4,2,b\n5,2,3,a\n';
  // Applies the same id rule as the server. The first study's record has the former id.
  await read(`queuedMutation=async(url,body)=>{const own=(S.analyses||[]).find(a=>a.fileId===body.fileId&&a.paperId===body.paperId);
    const id=own?.id||'analysis-workbench-'+body.fileId+'-'+body.paperId;
    S={...S,rev:S.rev+1,analyses:[...(S.analyses||[]).filter(a=>a.id!==id),
      {...structuredClone(body),id,type:'analysis_workbench_state',updated:'2026-12-31T08:00:00Z'}]};return S};
    go('statistics','p1')`);
  await loadCsv(page, origin, csv, true);
  const calculate = (name: string) => read(`{const A=analysisWorkbench;
    A.mapping.forEach((m,i)=>m.scale=['identifier','scale','scale','nominal'][i]);
    A.measures=[{name:'${name}',items:[1,2],reverse:[],rule:'mean',missing:'complete',minimum:2,stats:['mean']}];analysisCalculate()}`);
  await calculate('First study');
  await page.waitForFunction('S.analyses?.[0]?.results?.length');
  await read(`S.analyses[0].id='analysis-workbench-csv1';analysisWorkbench.recordId=S.analyses[0].id`);

  // The file moves to another study, which starts its own analysis.
  await read("S.files.find(f=>f.id==='csv1').paperId='p2';go('statistics','p2')");
  await loadCsv(page, origin, csv, true);
  assert.equal(await read('analysisWorkbench.measures.length'), 0);
  await calculate('Second study');
  await page.waitForFunction('S.analyses.length===2');
  assert.deepEqual(await read('S.analyses.map(a=>[a.id,a.paperId,a.measures[0].name])'),
    [['analysis-workbench-csv1','p1','First study'],['analysis-workbench-csv1-p2','p2','Second study']]);
  await read("analysisSetResultView('cards')");
  await page.waitForFunction("S.analyses.find(a=>a.paperId==='p2').resultView==='cards'");

  // The first study can still open and continue its analysis of the moved file.
  await page.route(origin+'/api/state', async route => route.fulfill({json: await read('S')}));
  await page.route(origin+'/api/file/csv1', route => route.fulfill({contentType:'text/csv', body:csv}));
  await read("go('statistics','p1');analysisRestoreRecord('analysis-workbench-csv1')");
  await page.waitForFunction("analysisWorkbench.recordId==='analysis-workbench-csv1'&&!analysisWorkbench.restorePending");
  assert.equal(await read('analysisWorkbench.results[0].name'), 'First study');
  await read("analysisSetResultView('inferential')");
  await page.waitForFunction("S.analyses.find(a=>a.paperId==='p1').resultView==='inferential'");
  assert.equal(await read('S.analyses.length'), 2);

  const options = () => page.locator('[data-test-choice=x] option').allInnerTexts();
  await page.locator('[data-test-choice=method]').selectOption('chi_square');
  assert.equal((await options()).some(text => text.startsWith('id')), false);
  await page.locator('[data-test-choice=x]').selectOption('3');
  await page.locator('[data-test-choice=method]').selectOption('pearson');
  assert.equal(await page.locator('[data-test-choice=x]').inputValue(), '');
  assert.equal(await read('analysisWorkbench.inferentialConfig.x'), '');
  // Columns with one name are told apart by position.
  assert.deepEqual((await options()).slice(2), ['q · עמודה 2', 'q · עמודה 3']);
  await page.locator('[data-test-choice=x]').selectOption('1');
  await page.locator('[data-test-choice=y]').selectOption('2');
  await read('analysisRunInferential()');
  assert.equal(await page.locator('[data-unsuitable-entry]').count(), 0);
  // A test saved before the check stays visible with a warning.
  await read(`analysisWorkbench.inferentialHistory.push({title:'מתאם Pearson',stats:[['r','0.9']],variables:{x:'id',y:'q'},inputs:[0,1]});renderBody()`);
  assert.equal(await page.locator('[data-unsuitable-entry]').count(), 1);
  let report: {inferentialResults: unknown[]} | undefined;
  await page.route(origin+'/api/analysis-report', route => {
    report = route.request().postDataJSON();
    return route.fulfill({status:400, json:{error:'stop'}});
  });
  await read('analysisDownloadWordReport()');
  assert.equal(report?.inferentialResults.length, 1);
  assert.deepEqual(issues, []);
});

test('the statistics results fit a phone screen in every view and language', async t => {
  const {page, issues, origin} = await openFixture(t, true);
  await page.evaluate("queuedMutation=async()=>S;go('statistics','p1')");
  const names = ['אני מרגיש/ה שייכות לקבוצת הלמידה', 'ArabicEnglishHebrewUnbrokenVariableName_0123456789', 'q3', 'group'];
  const rows = Array.from({length:12}, (_, i) => [1+i%5, 1+i*3%5, 1+(i+2)%5, 'abc'[i%3]].join(','));
  await loadCsv(page, origin, [names.join(','), ...rows].join('\n'), true);
  await page.evaluate(`{const A=analysisWorkbench;
    A.mapping.forEach((m,i)=>m.scale=i<3?'scale':'nominal');
    const measure=(name,items)=>({name,items,reverse:[],rule:'mean',missing:'complete',minimum:1,stats:['valid','mean','median']});
    A.measures=[measure('תחושת שייכות וקשר עם חברי הקבוצה',[0,1]),measure('LongUnbrokenMeasureName_0123456789_0123456789',[1,2])];
    analysisCalculate();
    A.outputConfig={groupIndex:'3',groupValueIndex:'0',correlationX:'0',correlationY:'1'};analysisBuildSpssTables();
    for (const config of [{method:'pearson',x:'0',y:'1'},{method:'anova',x:'3',ys:['0','1']}]) {
      A.inferentialConfig=config;analysisRunInferential();
    }
    analysisRunCronbach();analysisShowDistribution(0,'normal')}`);
  for (const [width, language] of [[390,'he'],[320,'ar'],[390,'en']] as const) {
    await page.setViewportSize({width, height:844});
    await page.evaluate(value => window.MerhavUI.setLanguage(value), language);
    for (const consolidation of [false, true]) for (const view of ['spss','cards','inferential']) {
      await page.evaluate(`analysisWorkbench.showDataConsolidation=${consolidation};analysisSetResultView('${view}')`);
      // Wide tables scroll inside their own frame. Everything else stays between the page edges.
      const wide = await page.evaluate(`[...document.querySelectorAll('#analysis-results-panel, #analysis-results-panel *')]
        .filter(el=>!el.parentElement.closest('.analysis-table-scroll,svg,option,select') && el.getClientRects().length)
        .filter(el=>{const r=el.getBoundingClientRect();return r.left<-0.5||r.right>innerWidth+0.5})
        .map(el=>el.tagName+'.'+el.className+' '+Math.round(el.getBoundingClientRect().width))`) as string[];
      assert.deepEqual(wide.slice(0, 12), [], [width, language, view, consolidation].join(' '));
      assert.equal(await page.evaluate('document.documentElement.scrollWidth<=innerWidth'), true);
      const spilled = await page.evaluate(`[...document.querySelectorAll('#analysis-results-panel td')]
        .filter(cell=>cell.getClientRects().length && cell.scrollWidth>cell.clientWidth+1)
        .map(cell=>cell.textContent)`) as string[];
      assert.deepEqual(spilled.slice(0, 5), [], ['cell text', width, language, view, consolidation].join(' '));
    }
  }
  assert.deepEqual(issues, []);
});

test('records from a crafted backup never run code in any workspace', async t => {
  const {page, origin} = await openFixture(t, true);
  const markup = `"><img src=x onerror="window.__ran='markup'">`;
  // The two forms cover a quoted handler argument and replacement patterns such as $'.
  const ids = [`x');window.__ran='handler';('`, `$' onmouseover=window.__ran=1 x`, `y&#39;);window.__ran='entity';(&#39;`,
    '\\\');window.__ran=2;//' + markup];
  await page.evaluate(`(() => {
    const markup=${JSON.stringify(markup)}, ids=${JSON.stringify(ids)};
    const day=new Date().toISOString(), rows=[];
    ids.forEach((id,i) => rows.push({id, paperId:ids[i], paperIds:ids, chapterId:'c'+id, fileId:'f'+id, noteId:id,
      title:markup, name:markup, code:markup, topic:markup, partners:markup, content:markup, status:markup,
      work:markup, type:markup, priority:markup, language:markup, authors:markup, field:markup, version:markup,
      link:'javascript:window.__ran=3', questionnaireUrl:'javascript:window.__ran=3', message:markup, text:markup,
      due:day.slice(0,10), start:day.slice(0,10), date:day, updated:day, deletedAt:day, order:i, important:true,
      category:markup, year:markup, purpose:markup, validity:markup}));
    const copy=(patch=()=>({})) => rows.map((row,i) => ({...structuredClone(row),...patch(row,i)}));
    S={...S, papers:copy(), chapters:copy(r=>({id:'c'+r.id,chapterId:''})), tasks:copy((r,i)=>({id:'t'+r.id,
      status:i%2?'לביצוע':markup})), files:copy(r=>({id:'f'+r.id})), deletedFiles:copy(r=>({id:'d'+r.id})),
      notes:copy(), sources:copy(), tools:copy(), opportunities:copy(), submissions:copy(), requirements:copy(),
      activity:copy((r,i)=>({type:i%2?'milestone':markup})), analyses:copy(()=>({type:'analysis_plan'}))};
    S.chapters.push({...S.chapters[0],id:'child'+ids[0],parentId:S.chapters[0].id});
    window.__calls=[];
  })()`);
  // Click every inline handler that carries a hostile ID and record the argument it receives.
  const inspect = async (label: string) => {
    const result = await page.evaluate(`(() => {
      const ids=${JSON.stringify(ids)}, bad=[]; let clicked=0;
      for (const el of document.querySelectorAll('*')) {
        if (el.matches('a[href^="javascript:" i]')) bad.push('javascript link');
        if (el.hasAttribute("onerror") || el.hasAttribute("onmouseover")) bad.push(el.parentElement.outerHTML.slice(0,300));
        const code=el.getAttribute('onclick') || '';
        if (!code.includes('__ran')) continue;
        const call=code.match(/^(\\w+)\\(/)?.[1], original=window[call];
        if (!original) { bad.push(code); continue; }
        window[call]=(...args) => window.__calls.push(JSON.stringify(args));
        const before=window.__calls.length;
        el.onclick(new MouseEvent('click'));
        window[call]=original;
        clicked++;
        const args=window.__calls.slice(before);
        if (args.length!==1 || !ids.some(id => args[0].includes(JSON.stringify(id).slice(1,-1)))) bad.push(code);
      }
      return {bad, clicked, ran:window.__ran};
    })()`) as {bad:string[]; clicked:number; ran?:unknown};
    assert.deepEqual(result.bad, [], label);
    assert.equal(result.ran, undefined, label);
    return result.clicked;
  };
  let clicked = 0;
  for (const view of await page.evaluate<string[]>('Object.keys(menus)')) {
    await page.evaluate(`go('${view}')`);
    await page.waitForTimeout(60);
    clicked += await inspect(view);
  }
  const sections = ['overview','chapters','tasks','gantt','files','sources','tools','notes','submissions','requirements','analyses'];
  for (const [index] of ids.entries()) for (const section of sections) {
    await page.evaluate(`openPaper(S.papers[${index}].id,'${section}')`);
    clicked += await inspect('study ' + section);
  }
  await page.evaluate("go('dashboard');document.body.insertAdjacentHTML('beforeend','<div id=cards>'+S.papers.map(paperCard).join('')+['notes','tools','sources','submissions'].map(k=>records(k)).join('')+'</div>')");
  clicked += await inspect('record cards');
  assert.ok(clicked > 40, 'handlers exercised: ' + clicked);
  await page.evaluate("document.querySelector('#cards').remove()");

  // Saved analysis results are shown as they were stored, so their numbers are not trusted either.
  await page.evaluate(`S.papers=[{id:'p1',code:'P',title:'P'}];S.analyses=[];
    S.files=[{id:'csv1',name:'Example1.csv',paperId:'p1',date:'2026-12-31',size:9}];
    queuedMutation=async()=>S;go('statistics','p1')`);
  await loadCsv(page, origin, 'g,x,y\n1,1,4\n1,2,3\n2,2,3\n2,4,5\n');
  for (const view of ['spss','cards','inferential']) {
    await page.evaluate(`{const m=${JSON.stringify(markup)}, A=analysisWorkbench;
      A.mapping.forEach(v=>{v.scale='ordinal';v.selected=true;v.scaleMin=v.scaleMax=m});
      A.measures=[{name:m,items:[1,2],reverse:[1],rule:'mean',missing:'complete',minimum:m,stats:['valid','missing']}];
      A.results=[{name:m,items:['x','y'],reverse:[],scores:[1,2],valid:m,missing:m,mean:m,rule:m,missingRule:m}];
      A.outputTables={group:{groupName:m,variableName:m,rows:[{name:m,n:m,mean:1,sd:1}],total:{n:m,mean:1,sd:1}},
        correlation:{xName:m,yName:m,rho:.5,p:.1,n:m,pMethod:m}};
      A.inferentialHistory=[{title:m,note:m,groups:[{name:m,n:m,mean:m}],stats:[[m,m]]},
        {title:m,outcomes:[{name:m,groups:[{name:m,n:m,mean:m}],stats:[[m,m]]}]}];
      A.reliabilityResults=[{name:m,itemCount:m,validN:m,interpretation:m,note:m,items:[{name:m}]}];
      A.resultView='${view}';}`);
    for (const stage of ['data','analysis','results']) {
      await page.evaluate(`hostedStatisticsView.selectStage('${stage}');renderBody()`);
      await inspect('analysis ' + view + ' ' + stage);
    }
  }
});
