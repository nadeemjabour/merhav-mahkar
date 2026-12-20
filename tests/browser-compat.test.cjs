// Generated from tests/browser-compat.test.cts by npm run compile.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
('use strict');
const assert = require('node:assert/strict');
const test = require('node:test');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
function run(dir, name, context) {
    const file = path.join(__dirname, '..', dir, name + '.js');
    return vm.runInContext(fs.readFileSync(file, 'utf8'), context, { filename: file });
}
function catalogs(dir, context) {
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
    for (const i of [0, 1])
        assert.ok(actual[i] === expected[i], 'catalog changed at step ' + i);
});
test('Q0 save and approval messages use the interface language and keep the original draft', async () => {
    const setup = require('../app/qualitative-setup.cjs');
    const paper = {
        id: 'study-1',
        title: 'بحث · מחקר · Study',
        questions: 'איך מתארים את הלמידה؟',
    };
    const stamp = '2026-12-12T00:00:00.000Z';
    const state = { papers: [paper], activity: [] };
    const originalState = structuredClone(state);
    const draft = setup.createDraft(paper);
    const staleRevision = setup.validationMessages.staleRevision;
    assert.throws(() => setup.save(state, { paperId: paper.id, expectedRevision: 7, draft, approve: false }, stamp), {
        message: staleRevision,
    });
    const expectedConflict = {
        he: staleRevision,
        en: 'Qualitative setup changed in another window. Open the latest version.',
        ar: 'تغيّر إعداد البحث النوعي في نافذة أخرى. افتحوا النسخة الأحدث.',
    };
    for (const language of ['he', 'en', 'ar']) {
        const feedback = { textContent: '', hidden: true };
        const fields = { disabled: false };
        let focused = '';
        let hint = '';
        const card = { querySelector: (selector) => ({
                setAttribute() { },
                focus() { focused = selector; },
                scrollIntoView() { },
                closest: () => ({ append: (node) => { hint = node.textContent; } }),
            }) };
        const form = {
            querySelector: (s) => s === '[data-qual-feedback]' ? feedback :
                s === '.qualitative-form-fields' ? fields : s.startsWith('[data-qual-item=') ? card : null,
            isConnected: true,
        };
        const titleElement = { dataset: {}, style: { setProperty() { } }, toggleAttribute() { } };
        const toasts = [];
        let requested = false;
        const context = vm.createContext({
            CSS: { escape: (s) => s },
            document: {
                createElement: () => ({ setAttribute() { } }),
                readyState: 'loading',
                documentElement: titleElement,
                querySelector: () => null,
                addEventListener() { },
            },
            localStorage: { getItem: (key) => key === 'merhav-language' ? language : null },
            matchMedia: () => ({ matches: false, addEventListener() { } }),
            addEventListener() { },
            menus: {},
            QualitativeSetup: setup,
            form, paper,
            view: 'qualitative',
            toast: (message) => toasts.push(message),
            async queuedMutation(path, data) {
                requested = true;
                assert.equal(path, '/api/workspace');
                assert.equal(data.draft.items[0].original, paper.questions);
                setup.save(state, { ...data, expectedRevision: 7 }, stamp);
            },
        });
        context.window = context;
        context.uiText = (message) => context.MerhavUI.t(message);
        for (const file of ['studio-core-locales', 'studio-module-locales', 'studio-preferences', 'qualitative-workspace'])
            run('app', file, context);
        for (const message of Object.values(setup.validationMessages)) {
            const translated = context.uiText(message);
            if (language === 'he')
                assert.equal(translated, message);
            else
                assert.notEqual(translated, message);
        }
        await vm.runInContext('saveQualitativeWorkspace(form,paper,true)', context);
        assert.equal(feedback.textContent, context.uiText(setup.validationMessages.wordingAndRationale));
        assert.equal(focused, '[data-qual-field="rationale"]');
        const item = vm.runInContext('qualitativeDrafts.get(paper.id).draft.items[0]', context);
        Object.assign(item, { classification: 'qualitative', rationale: 'Experiences', requiredEvidence: 'Notes', scope: 'partial' });
        await vm.runInContext('saveQualitativeWorkspace(form,paper,true)', context);
        assert.equal(focused, '[data-qual-field="availableEvidence"]');
        assert.equal(hint, context.uiText(setup.validationMessages.availableEvidence));
        item.availableEvidence = 'Planned observation';
        await vm.runInContext('saveQualitativeWorkspace(form,paper,true)', context);
        assert.equal(focused, '[data-qual-field="confirmEvidence"]');
        assert.equal(hint, context.uiText(setup.validationMessages.confirmEvidence));
        assert.equal(requested, false);
        await vm.runInContext('saveQualitativeWorkspace(form,paper,false)', context);
        assert.equal(requested, true);
        assert.equal(feedback.textContent, expectedConflict[language]);
        assert.equal(feedback.hidden, false);
        assert.equal(fields.disabled, false);
        assert.deepEqual(toasts, [expectedConflict[language]]);
        assert.equal(vm.runInContext('qualitativeDrafts.get(paper.id).draft.items[0].original', context), paper.questions);
    }
    assert.deepEqual(state, originalState);
});
function visuals(dir) {
    const log = [];
    const media = {
        matches: true,
        addEventListener(type, fn) {
            this.change = fn;
        },
    };
    const button = {
        setAttribute(key, value) {
            log.push([key, value]);
        },
        addEventListener(type, fn) {
            this.click = fn;
        },
    };
    const art = {
        toggleAttribute(key, value) {
            log.push([key, value]);
        },
        querySelector: () => button,
    };
    const events = {};
    const focus = (n) => ({
        focus() {
            log.push(n);
        },
        getClientRects: () => [1],
    });
    const first = focus('first'), last = focus('last');
    const toggle = { ...first, getAttribute: () => 'true', setAttribute() { }, lastElementChild: {} };
    const main = {};
    const rail = {
        after() { },
        setAttribute() { },
        removeAttribute() { },
        querySelectorAll: () => [first, last],
        addEventListener(key, fn) {
            events[key] = fn;
        },
    };
    const document = {
        documentElement: { lang: 'he' },
        createElement: () => ({ setAttribute() { }, addEventListener() { } }),
        addEventListener(key, fn) {
            events[key] = fn;
        },
        querySelector: (s) => ({
            'body > aside': rail,
            '#workspace-nav-toggle': toggle,
            'body > main': main,
            '.instrument-studio .instrument-art': art,
        })[s],
    };
    const context = vm.createContext({
        document,
        MutationObserver: class {
            observe() { }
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
        document.activeElement = shiftKey ? first : last;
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
    button.click();
    media.change();
    return log;
}
test('portfolio markup, mobile Tab loop and reduced motion follow M04', () => {
    assert.deepEqual(visuals('app'), visuals('compat'));
});
test('the task sidebar follows available space until the researcher pins or unpins it', () => {
    const events = {};
    let tasks = true, pinned = false, pressed = '';
    const wide = { matches: true, addEventListener(_, fn) { events.resize = fn; } };
    const pin = {
        lastElementChild: {},
        addEventListener(_, fn) { events.pin = fn; },
        setAttribute(key, value) { if (key === 'aria-pressed')
            pressed = value; },
    };
    const rail = {
        after() { }, removeAttribute() { }, addEventListener() { },
        hasAttribute: (key) => key === 'data-pinned' && pinned,
        toggleAttribute(key, value) { if (key === 'data-pinned')
            pinned = value; },
    };
    const nodes = {
        'body > aside': rail, 'body > main': {}, '#workspace-rail-pin': pin,
        '#workspace-nav-toggle': { setAttribute() { }, lastElementChild: {} },
    };
    const context = vm.createContext({
        uiText: String, MutationObserver: class {
            observe() { }
        },
        window: { matchMedia: (q) => q === '(min-width:1031px)' ? wide : { matches: false, addEventListener() { } } },
        document: {
            documentElement: { lang: 'en' },
            body: { classList: { contains: (key) => key === 'task-page' && tasks } },
            querySelector: (key) => nodes[key],
            createElement: () => ({ setAttribute() { }, addEventListener() { } }),
            addEventListener(key, fn) { events[key] = fn; },
        },
    });
    run('app', 'studio-visuals', context);
    const check = (expected) => assert.deepEqual([pinned, pressed], [expected, String(expected)]);
    events.DOMContentLoaded();
    check(true);
    wide.matches = false;
    events.resize();
    check(false);
    wide.matches = true;
    tasks = false;
    vm.runInContext('syncWorkspaceRail()', context);
    check(false);
    tasks = true;
    vm.runInContext('syncWorkspaceRail()', context);
    check(true);
    events.pin();
    events['merhav:languagechange']();
    check(false);
    events.pin();
    tasks = false;
    vm.runInContext('syncWorkspaceRail()', context);
    check(true);
});
function canvasTrace(dir, voice) {
    const hash = require('node:crypto').createHash('sha256');
    let operations = 0, frame;
    const record = (...args) => {
        operations++;
        hash.update(JSON.stringify(args));
    };
    const gradient = { addColorStop: (...args) => record('stop', ...args) };
    const ctx = new Proxy({}, {
        get: (_, key) => (...args) => {
            record(key, ...args);
            return gradient;
        },
        set: (_, key, value) => {
            record(key, value);
            return true;
        },
    });
    const handlers = {};
    const context = vm.createContext({
        devicePixelRatio: 3,
        requestAnimationFrame(fn) {
            frame = fn;
            return 1;
        },
        cancelAnimationFrame() {
            frame = null;
        },
        matchMedia: () => ({ matches: true }),
        addEventListener() { },
        removeEventListener() { },
    });
    context.window = context;
    const canvas = (context.canvas = {
        ownerDocument: { defaultView: context, hidden: false },
        dataset: {},
        getBoundingClientRect: () => ({ width: 325, height: 224 }),
        getContext: () => ctx,
        addEventListener(name, fn) {
            handlers[name] = fn;
        },
        removeEventListener(name) {
            delete handlers[name];
        },
    });
    if (voice) {
        run(dir, 'research-voice-sculpture', context);
        const scene = context.createResearchVoiceSculpture(canvas);
        frame(100);
        scene.setState('speaking');
        scene.setEnergy(0.75);
        handlers.keydown({ key: 'ArrowRight', preventDefault() { } });
        frame(240);
        scene.destroy();
        assert.deepEqual(Object.keys(handlers), []);
    }
    else {
        run(dir, 'workspace-page-art', context);
        const scene = vm.runInContext('createWorkspacePageArt(canvas)', context);
        for (const key of ['plan', 'publish', 'timeline', 'conversation', 'storage', 'files', 'unknown'])
            scene.setScene(key);
        scene.setMotion(true);
        frame(100);
        frame(140);
        scene.destroy();
    }
    assert.equal(canvas.width, 650);
    assert.ok(operations > 100);
    return [operations, hash.digest('hex')];
}
for (const voice of [false, true])
    test((voice ? 'voice' : 'page') + ' canvas drawing order and controls match M04', () => {
        assert.deepEqual(canvasTrace('app', voice), canvasTrace('compat', voice));
    });
function library(dir) {
    const papers = [
        { id: '1', title: 'بحث', partners: ['A', 'B'] },
        { id: '2', title: 'מחקר', partners: 'A,C' },
    ];
    const context = vm.createContext({
        matchMedia: () => ({ matches: true, addEventListener() { } }),
        statuses: [],
        work: [],
        priority: [],
        S: { papers },
        activeStudyId: '',
        schemas: { papers: [['title']] },
        articleOrder: () => papers,
        uiLocale: () => 'en',
        gallerySelectionIndex: () => 0,
        deskMotionEnabled: () => false,
        deskReduced: { matches: true },
        progress: () => ({ n: 1, total: 2, pct: 50 }),
        researchProgressView: { render: () => '<section data-progress-example><button data-gallery-action="progress"></button><button data-gallery-action="tasks"></button></section>' },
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
        'next',
    ])
        context[fn] = String;
    context.deskProgressGlobe = () => '<button data-gallery-action="progress"></button>';
    run(dir, 'dashboard-orbit', context);
    const desk = vm.runInContext('deskLibrary', context);
    const results = [desk.render(), desk.selectedPaper().id];
    papers.length = 0;
    results.push(desk.render());
    return results;
}
test('dashboard keeps M04 selection, filters, and research actions when rendering the new progress panel', () => {
    const [actual, selected, empty] = library('app');
    const [original, originalSelection, originalEmpty] = library('compat');
    const results = (html) => html.match(/<div class="desk-library-filters">[\s\S]+?(?=<article)/)?.[0];
    const researchActions = (html) => html.match(/data-gallery-action="[a-z]+"/g)?.sort();
    assert.equal(selected, originalSelection);
    assert.equal(results(actual), results(original));
    assert.deepEqual(researchActions(actual), researchActions(original));
    assert.match(actual, /<section data-progress-example>/);
    const emptyResults = (html) => html.match(/<div class="desk-library-results">([\s\S]*?)<\/div>/)?.[1];
    assert.equal(emptyResults(empty), emptyResults(originalEmpty));
    assert.doesNotMatch(empty, /data-gallery-current|data-progress-example/);
});
function preferences(dir, blocked) {
    const events = {}, log = [], fields = [];
    const page = { style: { setProperty() { } }, dataset: {}, toggleAttribute() { } };
    const data = new Map([
        ['merhav-language', 'bad'],
        ['merhav-reading-size', 'not-a-number'],
    ]);
    const document = {
        documentElement: page,
        body: {},
        readyState: 'complete',
        querySelector: () => null,
        querySelectorAll: (key) => (key.startsWith('#app input') ? fields : []),
        addEventListener(key, fn) {
            events[key] = fn;
        },
        dispatchEvent(event) {
            log.push(event.type, event.detail);
        },
    };
    const context = vm.createContext({
        S: {},
        document,
        MutationObserver: class {
            observe() { }
        },
        CustomEvent: class {
            constructor(type, init) {
                this.type = type;
                this.detail = init.detail;
            }
        },
        localStorage: {
            getItem(k) {
                if (blocked)
                    throw Error('blocked');
                return data.get(k) ?? null;
            },
            setItem(k, v) {
                if (blocked)
                    throw Error('blocked');
                data.set(k, v);
            },
        },
        matchMedia: () => ({ matches: true, addEventListener() { } }),
        addEventListener(key, fn) {
            events[key] = fn;
        },
        render() {
            log.push('render');
        },
        toast(text) {
            log.push(text);
        },
    });
    catalogs(dir, context);
    run(dir, 'studio-preferences', context);
    const ui = context.MerhavUI;
    assert.ok(Object.isFrozen(ui));
    assert.deepEqual([page.lang, page.dir, page.dataset.theme, page.style.fontSize], ['he', 'rtl', 'dark', '100%']);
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
    return JSON.stringify([page, document.title, log, [...data]]);
}
test('language, theme and size switches preserve unsaved edits even if storage is blocked', () => {
    for (const blocked of [false, true])
        assert.equal(preferences('app', blocked), preferences('compat', blocked));
});
