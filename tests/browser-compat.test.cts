type Handler = (event?: object) => void;
('use strict');
const assert = require('node:assert/strict');
const test = require('node:test');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

function run(dir: string, name: string, context: import('node:vm').Context) {
  const file = path.join(__dirname, '..', dir, name + '.js');
  return vm.runInContext(fs.readFileSync(file, 'utf8'), context, { filename: file });
}
function catalogs(dir: string, context: import('node:vm').Context) {
  context.window = context;
  const snapshots = [];
  const seed = (context.MerhavMessages = { existing: ['Keep', 'اختبار'] });
  for (const file of ['studio-core-locales', 'studio-module-locales']) {
    run(dir, file, context);
    assert.equal(context.MerhavMessages, seed);
    for (const pair of Object.values(seed)) {
      assert.equal(pair.length, 2);
      assert.ok(pair.every((value) => typeof value === 'string'));
    }
    snapshots.push(JSON.stringify([context.MerhavCoreLocales, seed]));
  }
  return snapshots;
}
test('both classic catalogs preserve source keys, text, pair order and overrides', () => {
  const expected = catalogs('compat', vm.createContext({}));
  const actual = catalogs('app', vm.createContext({}));
  for (const i of [0, 1]) assert.ok(actual[i] === expected[i], 'catalog changed at step ' + i);
});

function visuals(dir: string) {
  const log: unknown[] = [];
  const media: { matches: boolean; addEventListener: Function; change?: Handler } = {
    matches: true,
    addEventListener(type: string, fn: Handler) {
      this.change = fn;
    },
  };
  const button: { setAttribute: Function; addEventListener: Function; click?: Handler } = {
    setAttribute(key: string, value: unknown) {
      log.push([key, value]);
    },
    addEventListener(type: string, fn: Handler) {
      this.click = fn;
    },
  };
  const art = {
    toggleAttribute(key: string, value: unknown) {
      log.push([key, value]);
    },
    querySelector: () => button,
  };
  const events: Record<string, Handler> = {};
  const focus = (n: string) => ({
    focus() {
      log.push(n);
    },
    getClientRects: () => [1],
  });
  const first = focus('first'),
    last = focus('last');
  const toggle = { ...first, getAttribute: () => 'true', setAttribute() {}, lastElementChild: {} };
  const main: { inert?: boolean } = {};
  const rail = {
    after() {},
    setAttribute() {},
    removeAttribute() {},
    querySelectorAll: () => [first, last],
    addEventListener(key: string, fn: Handler) {
      events[key] = fn;
    },
  };
  const document = {
    documentElement: { lang: 'he' },
    createElement: () => ({ setAttribute() {}, addEventListener() {} }),
    addEventListener(key: string, fn: Handler) {
      events[key] = fn;
    },
    querySelector: (s: string) =>
      (
        ({
          'body > aside': rail,
          '#workspace-nav-toggle': toggle,
          'body > main': main,
          '.instrument-studio .instrument-art': art,
        }) as Record<string, unknown>
      )[s],
  };
  const context = vm.createContext({
    document,
    MutationObserver: class {
      observe() {}
    },
    S: { chapters: [] },
    matchMedia: () => media,
    uiText: String,
    esc: String,
  });
  context.window = context;
  run(dir, 'studio-visuals', context);
  events.DOMContentLoaded();
  assert.equal(main.inert, true);
  for (const shiftKey of [false, true]) {
    (document as typeof document & { activeElement: unknown }).activeElement = shiftKey ? first : last;
    events.keydown({
      key: 'Tab',
      shiftKey,
      preventDefault() {
        log.push('tab');
      },
    });
  }
  assert.deepEqual(log.slice(-4), ['tab', 'first', 'tab', 'last']);
  for (const lang of ['he', 'en', 'ar']) {
    document.documentElement.lang = lang;
    for (const chapters of [[], [{ status: 'הושלם' }, {}]]) {
      context.S.chapters = chapters;
      log.push(context.studioPortfolioFigure());
    }
  }
  run(dir, 'instrument-studio-art', context);
  log.push(context.instrumentStudioArt());
  context.root = { querySelector: () => art };
  vm.runInContext('bindInstrumentStudioMotion(root)', context);
  button.click!();
  media.change!();
  return log;
}
test('portfolio markup, mobile Tab loop and reduced motion follow M04', () => {
  assert.deepEqual(visuals('app'), visuals('compat'));
});

function canvasTrace(dir: string, voice: boolean) {
  const hash = require('node:crypto').createHash('sha256');
  let operations = 0,
    frame: FrameRequestCallback | null;
  const record = (...args: unknown[]) => {
    operations++;
    hash.update(JSON.stringify(args));
  };
  const gradient = { addColorStop: (...args: unknown[]) => record('stop', ...args) };
  const ctx = new Proxy(
    {},
    {
      get:
        (_, key) =>
        (...args: unknown[]) => {
          record(key, ...args);
          return gradient;
        },
      set: (_, key, value) => {
        record(key, value);
        return true;
      },
    },
  );
  const handlers: Record<string, Handler> = {};
  const context = vm.createContext({
    devicePixelRatio: 3,
    requestAnimationFrame(fn: FrameRequestCallback) {
      frame = fn;
      return 1;
    },
    cancelAnimationFrame() {
      frame = null;
    },
    matchMedia: () => ({ matches: true }),
    addEventListener() {},
    removeEventListener() {},
  });
  context.window = context;
  const canvas = (context.canvas = {
    ownerDocument: { defaultView: context, hidden: false },
    dataset: {},
    getBoundingClientRect: () => ({ width: 325, height: 224 }),
    getContext: () => ctx,
    addEventListener(name: string, fn: Handler) {
      handlers[name] = fn;
    },
    removeEventListener(name: string) {
      delete handlers[name];
    },
  });
  if (voice) {
    run(dir, 'research-voice-sculpture', context);
    const scene = context.createResearchVoiceSculpture(canvas);
    frame!(100);
    scene.setState('speaking');
    scene.setEnergy(0.75);
    handlers.keydown({ key: 'ArrowRight', preventDefault() {} });
    frame!(240);
    scene.destroy();
    assert.deepEqual(Object.keys(handlers), []);
  } else {
    run(dir, 'workspace-page-art', context);
    const scene = vm.runInContext('createWorkspacePageArt(canvas)', context);
    for (const key of ['plan', 'publish', 'timeline', 'conversation', 'storage', 'files', 'unknown'])
      scene.setScene(key);
    scene.setMotion(true);
    frame!(100);
    frame!(140);
    scene.destroy();
  }
  assert.equal((canvas as typeof canvas & { width: number }).width, 650);
  assert.ok(operations > 100);
  return [operations, hash.digest('hex')];
}
for (const voice of [false, true])
  test((voice ? 'voice' : 'page') + ' canvas drawing order and controls match M04', () => {
    assert.deepEqual(canvasTrace('app', voice), canvasTrace('compat', voice));
  });

function library(dir: string) {
  const papers = [
    { id: '1', title: 'بحث', partners: ['A', 'B'] },
    { id: '2', title: 'מחקר', partners: 'A,C' },
  ];
  const context = vm.createContext({
    matchMedia: () => ({ matches: true }),
    statuses: [],
    work: [],
    priority: [],
    S: { papers },
    schemas: { papers: [['title']] },
    articleOrder: () => papers,
    uiLocale: () => 'en',
    gallerySelectionIndex: () => 0,
    deskMotionEnabled: () => false,
    deskReduced: { matches: true },
    progress: () => ({ n: 1, total: 2, pct: 50 }),
  });
  context.window = context;
  for (const fn of [
    'esc',
    'uiText',
    'deskMotionLabel',
    'action',
    'empty',
    'deskPaperOrder',
    'badge',
    'late',
    'workspaceIcon',
    'deskProgressGlobe',
    'next',
  ])
    context[fn] = String;
  run(dir, 'dashboard-orbit', context);
  const desk = vm.runInContext('deskLibrary', context);
  const results = [desk.render(), desk.selectedPaper().id];
  papers.length = 0;
  results.push(desk.render());
  return results;
}
test('dashboard renders selected and empty research lists like M04', () => {
  assert.deepEqual(library('app'), library('compat'));
});

function preferences(dir: string, blocked: boolean) {
  const events: Record<string, Handler> = {},
    log: unknown[] = [],
    fields: object[] = [];
  const page: {
    style: { setProperty: Function; fontSize?: string };
    dataset: Record<string, string>;
    lang?: string;
    dir?: string;
    toggleAttribute: Function;
  } = { style: { setProperty() {} }, dataset: {}, toggleAttribute() {} };
  const data = new Map([
    ['merhav-language', 'bad'],
    ['merhav-reading-size', 'not-a-number'],
  ]);
  const document = {
    documentElement: page,
    body: {},
    readyState: 'complete',
    querySelector: () => null,
    querySelectorAll: (key: string) => (key.startsWith('#app input') ? fields : []),
    addEventListener(key: string, fn: Handler) {
      events[key] = fn;
    },
    dispatchEvent(event: { type: string; detail: unknown }) {
      log.push(event.type, event.detail);
    },
  };
  const context = vm.createContext({
    S: {},
    document,
    MutationObserver: class {
      observe() {}
    },
    CustomEvent: class {
      declare type: string;
      declare detail: unknown;
      constructor(type: string, init: { detail: unknown }) {
        this.type = type;
        this.detail = init.detail;
      }
    },
    localStorage: {
      getItem(k: string) {
        if (blocked) throw Error('blocked');
        return data.get(k) ?? null;
      },
      setItem(k: string, v: string) {
        if (blocked) throw Error('blocked');
        data.set(k, v);
      },
    },
    matchMedia: () => ({ matches: true, addEventListener() {} }),
    addEventListener(key: string, fn: Handler) {
      events[key] = fn;
    },
    render() {
      log.push('render');
    },
    toast(text: string) {
      log.push(text);
    },
  });
  catalogs(dir, context);
  run(dir, 'studio-preferences', context);
  const ui = context.MerhavUI;
  assert.ok(Object.isFrozen(ui));
  assert.deepEqual(
    [page.lang, page.dir, page.dataset.theme, page.style.fontSize],
    ['he', 'rtl', 'dark', '100%'],
  );
  ui.setLanguage('en');
  assert.equal(page.dir, 'ltr');
  assert.equal(ui.t('  שפת הממשק  '), '  Interface language  ');
  assert.equal(ui.t('unmapped text'), 'unmapped text');
  const field = { value: 'מחקרים', closest: () => true };
  fields.push(field);
  events.input({ target: field });
  ui.setLanguage('ar');
  ui.setTheme('light');
  ui.setLanguage('unknown');
  ui.setTheme('unknown');
  assert.deepEqual([page.lang, page.dir, page.dataset.theme, field.value], ['ar', 'rtl', 'light', 'מחקרים']);
  assert.equal(log.filter((entry) => entry === 'render').length, 1);
  fields.length = 0;
  data.set('merhav-reading-size', '150');
  events.storage({ key: 'merhav-reading-size' });
  assert.equal(page.style.fontSize, blocked ? '100%' : '150%');
  ui.setLanguage('he');
  ui.setTheme(null);
  return JSON.stringify([page, (document as typeof document & { title?: string }).title, log, [...data]]);
}
test('language, theme and size switches preserve unsaved edits even if storage is blocked', () => {
  for (const blocked of [false, true])
    assert.equal(preferences('app', blocked), preferences('compat', blocked));
});
