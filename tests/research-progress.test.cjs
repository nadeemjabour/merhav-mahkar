// Generated from tests/research-progress.test.cts by npm run compile.
'use strict';
Object.defineProperty(exports, "__esModule", { value: true });
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
function loadScript(context, file) {
    const filename = path.join(__dirname, '..', 'app', file + '.js');
    vm.runInContext(fs.readFileSync(filename, 'utf8'), context, { filename });
}
function progressFixture() {
    return {
        papers: [{ id: 'study', sample: '100' }, { id: 'other' }],
        tools: [{ id: 'instrument', paperId: 'study', status: 'הושלם' }],
        tasks: [
            ...Array.from({ length: 3 }, (_, i) => ({ id: `done-${i}`, paperId: 'study', status: 'הושלם', due: '2026-11-20' })),
            { id: 'open', paperId: 'study', status: 'בעבודה', due: '2026-12-01' },
            { id: 'waiting', paperId: 'study', status: 'ממתין לשותף', due: '2026-12-13' },
            { id: 'pending', paperId: 'study', status: 'לביצוע' },
            { id: 'invalid-date', paperId: 'study', status: 'legacy', due: '2026-02-31' },
            { id: 'foreign-task', paperId: 'other', status: 'הושלם' },
        ],
        chapters: Array.from({ length: 23 }, (_, i) => ({
            id: `chapter-${i}`, paperId: 'study', parentId: i ? 'chapter-0' : '', status: 'טרם התחיל',
            content: i === 1 ? 'Saved draft text.' : ' \n',
        })),
        drafts: [{ chapterId: 'chapter-0', content: 'Unsaved text' }],
        analyses: [],
        files: [],
    };
}
function model(S) {
    const context = vm.createContext({ S, window: {} });
    loadScript(context, 'research-progress');
    return {
        context,
        summarize(studyId = 'study') {
            const value = vm.runInContext(`summarizeResearchProgress(${JSON.stringify(studyId)}, S, '2026-12-13')`, context);
            return structuredClone(value);
        },
    };
}
test('task completion is 3 of 7 and the unchanged overall formula gives 10 percent', () => {
    const fixture = progressFixture();
    const original = structuredClone(fixture);
    const { overall, tasks, chapters, datasets } = model(fixture).summarize();
    assert.deepEqual([overall.n, overall.total, overall.pct], [3, 30, 10]);
    assert.ok(Math.abs(tasks.percent - 42.857142857) < 1e-8);
    assert.equal(Math.round(tasks.percent), 43);
    assert.deepEqual(tasks, {
        total: 7, percent: 3 / 7 * 100, completed: 3, inProgress: 1, waiting: 1, pending: 2, overdue: 1, unscheduled: 2,
    });
    assert.deepEqual(chapters, { total: 23, completed: 0, draft: 1, revision: 0, notStarted: 22, withText: 1 });
    assert.equal(datasets, 0);
    assert.deepEqual(fixture, original);
});
test('chapter completion and revision use stored status and each chapter contributes its own saved body once', () => {
    const chapters = [
        { id: 'parent', paperId: 'study', content: 'Parent text', status: 'דרוש עדכון או תיקון' },
        { id: 'child', paperId: 'study', parentId: 'parent', content: 'Child text', status: 'נדרשת עבודה משמעותית' },
        { id: 'empty-child', paperId: 'study', parentId: 'parent', content: '\n  ', status: 'טרם התחיל' },
        { id: 'done', paperId: 'study', status: 'הושלם' },
        { id: 'foreign', paperId: 'other', parentId: 'parent', content: 'Other research', status: 'הושלם' },
    ];
    const { chapters: counts, overall } = model({ ...progressFixture(), chapters }).summarize();
    assert.deepEqual(counts, { total: 4, completed: 1, revision: 1, draft: 1, notStarted: 1, withText: 2 });
    assert.deepEqual([overall.n, overall.total, overall.pct], [4, 11, 36]);
    assert.equal(overall.completed.chapters[0].id, 'done');
    assert.equal(chapters[1].parentId, 'parent');
});
test('empty studies and missing dates have a defined, scoped display', () => {
    const { overall, tasks, chapters, datasets, analysis } = model(progressFixture()).summarize('empty');
    assert.deepEqual([overall.pct, overall.total, tasks.total, tasks.percent, tasks.overdue, tasks.unscheduled], [0, 0, 0, null, 0, 0]);
    assert.equal(chapters.withText + chapters.total + datasets, 0);
    assert.deepEqual(analysis, { planned: 0, inProgress: 0, withResults: 0 });
    assert.equal(model(progressFixture()).summarize('other').overall.pct, 100);
});
test('collection evidence requires an active quantitative dataset with rows and a file in the selected study', () => {
    const dataset = { type: 'statistics_dataset', paperId: 'study', approach: 'quant', rowCount: 30, columnCount: 4 };
    const analyses = [
        { ...dataset, id: 'original', fileId: 'active' },
        { ...dataset, id: 'duplicate-link', fileId: 'active' },
        { ...dataset, id: 'empty', fileId: 'empty', rowCount: 0 },
        { ...dataset, id: 'archive', fileId: 'archive', archivedAt: '2026-01-01' },
        { ...dataset, id: 'deleted', fileId: 'deleted' },
        { ...dataset, id: 'cross-file', fileId: 'foreign' },
        { ...dataset, id: 'foreign-row', paperId: 'other', fileId: 'active' },
        { ...dataset, id: 'deleted-link', fileId: 'missing' },
        { ...dataset, id: 'approach', fileId: 'labelled', approach: 'qual' },
        { ...dataset, id: 'attachment', fileId: 'attachment', type: 'statistics_attachment' },
    ];
    const files = ['active', 'empty', 'archive', 'labelled', 'attachment'].map(id => ({ id, paperId: 'study' }));
    const scoped = model({ ...progressFixture(), analyses, files: [
            ...files, { id: 'foreign', paperId: 'other' }, { id: 'deleted', paperId: 'study', deletedAt: '2026-12-12' },
        ] });
    assert.equal(scoped.summarize().datasets, 1);
    assert.equal(scoped.summarize('other').datasets, 0);
    assert.equal(scoped.summarize().overall.pct, 10);
});
test('plans and setup are separate from completed saved analysis outputs', () => {
    const plan = { id: 'plan', paperId: 'study', type: 'analysis_plan', title: 'Pearson plan' };
    assert.deepEqual(model({ ...progressFixture(), analyses: [plan] }).summarize().analysis, { planned: 1, inProgress: 0, withResults: 0 });
    const workbench = { paperId: 'study', type: 'analysis_workbench_state' };
    const guided = { paperId: 'study', type: 'statistics_result', method: 'pearson', completeCases: 8, result: { r: 0.6 } };
    const analyses = [
        plan,
        { ...guided, id: 'saved' },
        { ...guided, id: 'archived', archivedAt: '2026-12-01' },
        { ...guided, id: 'foreign', paperId: 'other' },
        { ...guided, id: 'incomplete', result: { p: 0.05, n: 8 } },
        { id: 'variables', paperId: 'study', type: 'statistics_mapping', mappings: [{ name: 'Score' }] },
        { ...workbench, id: 'analysis-draft', mapping: [{ selected: true }], inferentialResult: { error: 'Insufficient data' } },
        { ...workbench, id: 'measures', fileId: 'foreign-file', results: [{ valid: 3, mean: 5 }] },
        { ...workbench, id: 'error-only', results: [{ valid: 0, mean: null }], inferentialResult: { error: 'Bad input', stats: [['r', 0.1]] } },
        { ...workbench, id: 'reliability', reliabilityResults: [{ validN: 5, alpha: 0.7 }] },
        { ...workbench, id: 'anova', inferentialHistory: [{ outcomes: [{ error: 'Missing data' }, { stats: [['F', '3.25']] }] }] },
        { ...workbench, id: 'tables', outputTables: { correlation: { n: 5, rho: 0.2 } } },
        { id: 'transcript', paperId: 'study', type: 'transcript', status: 'approved' },
    ];
    const saved = model({ ...progressFixture(), analyses, files: [{ id: 'foreign-file', paperId: 'other' }] });
    assert.deepEqual(saved.summarize().analysis, { planned: 1, inProgress: 2, withResults: 5 });
    assert.deepEqual(saved.summarize('other').analysis, { planned: 0, inProgress: 0, withResults: 1 });
});
function progressView(language, S = progressFixture()) {
    const { context } = model(S);
    context.window = context;
    context.document = {
        readyState: 'loading',
        documentElement: { style: { setProperty() { } }, dataset: {}, toggleAttribute() { } },
        querySelector: () => null,
        addEventListener() { },
    };
    context.matchMedia = () => ({ matches: false, addEventListener() { } });
    context.addEventListener = () => { };
    context.localStorage = { getItem: (key) => key === 'merhav-language' ? language : null };
    context.uiText = (source) => context.MerhavUI.t(source);
    context.uiLocale = () => ({ en: 'en', he: 'he-IL', ar: 'ar' })[language];
    context.esc = (source) => source.replaceAll('"', '&quot;');
    context.today = () => '2026-12-13';
    context.workspaceIcon = () => '';
    for (const script of ['studio-core-locales', 'studio-module-locales', 'studio-preferences', 'research-progress-view']) {
        loadScript(context, script);
    }
    return { context, view: vm.runInContext('researchProgressView', context) };
}
test('the dashboard distinguishes the displayed measurements and uses the active language and direction', () => {
    const titles = {
        he: ['התקדמות המחקר הכוללת', 'השלמת משימות', 'ללא אימות'],
        ar: ['التقدّم الإجمالي للبحث', 'إنجاز المهام', 'غير متحقق منه'],
        en: ['Overall research progress', 'Task completion', 'Not verified'],
    };
    for (const language of ['en', 'he', 'ar']) {
        const { context, view } = progressView(language);
        const html = view.render('study');
        assert.equal(context.document.documentElement.dir, language === 'en' ? 'ltr' : 'rtl');
        for (const title of titles[language])
            assert.ok(html.includes(title), language + ' ' + title);
        const localizedPercent = (value) => new Intl.NumberFormat(context.uiLocale(), { style: 'percent' }).format(value);
        assert.ok(html.includes(`<bdi>${localizedPercent(0.10)}</bdi>`));
        assert.ok(html.includes(`<bdi>${localizedPercent(3 / 7)}</bdi>`));
        assert.match(html, /aria-valuemax="7"\s*aria-valuenow="3"/);
        assert.match(html, /aria-valuemax="23"\s*aria-valuenow="1"/);
        assert.equal(html.match(/class="research-progress-card"/g)?.length, 4);
        const empty = view.render('empty');
        assert.equal(empty.match(/role="progressbar"/g)?.length, 1);
        assert.match(empty, /aria-valuemax="100"\s*aria-valuenow="0"/);
        assert.doesNotMatch(html, /foreign-task|Unsaved text|aria-valuemax="0"/);
    }
});
test('the interview inventory uses one scoped read and a late response cannot change the selected study', async () => {
    const { context, view } = progressView('en');
    const calls = [];
    const responses = new Map();
    context.api = (url) => {
        calls.push(url);
        return new Promise(resolve => responses.set(url, resolve));
    };
    const initial = { innerHTML: '', isConnected: true }, selected = { innerHTML: '', isConnected: true };
    let slot = initial;
    const file = { dataset: { galleryCurrent: 'study' }, querySelector: () => slot };
    const opened = view.loadInterviews(file);
    const shared = view.loadInterviews(file);
    initial.isConnected = false;
    slot = selected;
    file.dataset.galleryCurrent = 'other';
    const switched = view.loadInterviews(file);
    const firstRequest = '/api/qualitative-interviews?paperId=study';
    const secondRequest = '/api/qualitative-interviews?paperId=other';
    assert.deepEqual(calls, [firstRequest, secondRequest]);
    const current = { status: 'approved', segmentCount: 4 };
    responses.get(secondRequest)({ interviews: [
            { id: 'first', paperId: 'other', current }, { id: 'first', paperId: 'other', current },
            { id: 'foreign', paperId: 'study', current }, { id: 'empty', paperId: 'other', current: { ...current, segmentCount: 0 } },
        ] });
    await switched;
    assert.match(selected.innerHTML, /Evidence recorded[\s\S]+Documented interviews <strong><bdi>1<\/bdi>/);
    responses.get(firstRequest)({ interviews: [] });
    await Promise.all([opened, shared]);
    assert.equal(initial.innerHTML, '');
    assert.match(selected.innerHTML, /Evidence recorded/);
    const unavailable = { innerHTML: '', isConnected: true };
    context.S = { ...context.S };
    context.api = () => Promise.reject(new Error('Access unavailable'));
    slot = unavailable;
    await view.loadInterviews(file);
    assert.match(unavailable.innerHTML, /Not verified[\s\S]+Interview records are currently unavailable/);
});
