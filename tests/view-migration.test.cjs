// Generated from tests/view-migration.test.cts by npm run compile.
'use strict';
Object.defineProperty(exports, "__esModule", { value: true });
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
function workspace(original = false, language) {
    const render = require('../app/render-workspace.cjs');
    let html;
    if (original) {
        // Substitute files before composition so nested markers and startup run in the same order.
        const read = fs.readFileSync;
        const app = path.resolve(__dirname, '../app');
        fs.readFileSync = (file, ...args) => {
            if (typeof file === 'string' && file.startsWith(app + path.sep) && file.endsWith('.js')) {
                const old = path.join(__dirname, '../compat', path.relative(app, file));
                if (fs.existsSync(old))
                    return read(old, ...args);
            }
            return read(file, ...args);
        };
        try {
            html = render();
        }
        finally {
            fs.readFileSync = read;
        }
    }
    else
        html = render();
    const script = html.split('<script>')[1].split('</script>')[0];
    const stop = script.lastIndexOf('load().then(');
    assert.ok(stop > 0);
    const code = script.slice(0, stop);
    const node = {
        addEventListener() { },
        style: {},
        dataset: {},
        classList: { add() { }, toggle() { } },
        append() { },
        setAttribute() { },
    };
    const ctx = vm.createContext({
        document: {
            documentElement: { lang: 'he', dir: 'rtl' },
            querySelector: () => node,
            querySelectorAll: () => [],
            createElement: () => ({ ...node }),
            addEventListener() { },
            head: node,
            body: node,
        },
        window: { matchMedia: () => ({ matches: false, addEventListener() { } }) },
        crypto: require('node:crypto').webcrypto,
        location: { hash: '' },
        history: { replaceState() { } },
        localStorage: { getItem: () => null },
        setTimeout() { },
        clearTimeout() { },
        setInterval() { },
        clearInterval() { },
        Intl,
        URL,
        FormData,
        fetch() {
            throw Error('No network expected');
        },
    });
    if (language) {
        const document = ctx.document;
        document.readyState = 'loading';
        Object.assign(document.documentElement, { dataset: {}, style: { setProperty() { } }, toggleAttribute() { } });
        document.querySelector = (selector) => selector === '.studio-type' ? null : node;
        ctx.matchMedia = ctx.window.matchMedia;
        ctx.addEventListener = () => { };
        ctx.window = ctx;
        ctx.localStorage.getItem = (key) => key === 'merhav-language' ? language : null;
        for (const headScript of html.matchAll(/<script id="studio-(?:core-locales|module-locales|preferences)">([\s\S]*?)<\/script>/g))
            vm.runInContext(headScript[1], ctx);
    }
    vm.runInContext(code, ctx);
    vm.runInContext(`
    S={papers:[{id:'p1',title:'Research · מחקר · بحث',code:'A'}, {id:'p2',title:'Other'}],
      chapters:[{id:'c',paperId:'p1',order:1,title:'Chapter',content:'Original',status:'הושלם'}],
      tasks:[{id:'t',paperId:'p1',title:'One',due:'2026-01-01',status:'לביצוע',dependency:'b'},
        {id:'b',paperId:'p1',title:'Blocker',status:'לביצוע'},
        {id:'foreign',paperId:'p2',title:'Outside',status:'הושלם'}],
      files:[{id:'f',name:'Private attachment',sensitive:true,paperId:'p1'}],
      sources:[{id:'s',title:'<Title>',paperIds:['p1'],authors:'Author'}],
      drafts:[],notes:[],analyses:[],tools:[],opportunities:[],submissions:[],activity:[],rev:42};
  `, ctx);
    return (expression) => vm.runInContext(expression, ctx);
}
test('literal UI messages and marked labels resolve in Arabic and English', () => {
    const html = require('../app/render-workspace.cjs')();
    const hosted = fs.readFileSync(require.resolve('../app/analysis-workbench.js'), 'utf8');
    const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(match => match[1]);
    scripts.push(hosted);
    // Capture plain quoted arguments only. Trimming matches the preference
    // lookup. Runtime substitutions and generated prose have separate tests.
    const calls = scripts.flatMap(script => [...script.matchAll(/\buiText\s*\(\s*("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')\s*\)/g)].map(match => match[1]));
    const literals = vm.runInNewContext('[' + calls.join(',\n') + ']');
    const marked = [...fs.readFileSync(require.resolve('../app/index.html'), 'utf8').matchAll(/\bdata-ui-(?:text|aria|title|placeholder)="([^"]+)"/g)].map(match => match[1]);
    const labels = [...new Set([...literals, ...marked].map(s => s.trim()))].filter(s => /[\u0590-\u05ff]/u.test(s));
    assert.ok(labels.length > 850, 'the check must cover the workspace and hosted workbench');
    for (const language of ['en', 'ar']) {
        const read = workspace(false, language);
        read(hosted);
        const translated = read(JSON.stringify(labels) + '.map(uiText)');
        for (const [index, label] of labels.entries())
            assert.notEqual(translated[index], label, language + ': ' + label);
        const category = read("attachmentCategoryOptions('נתונים וניתוח')");
        const values = [...category.matchAll(/<option value="([^"]+)"/g)].map(match => match[1]);
        assert.deepEqual(values, ['טיוטות ופרקים', 'מקורות', 'כלי מחקר', 'נתונים וניתוח', 'הגשות']);
        assert.ok(category.includes(language === 'en' ? '>Data and analysis</option>' : '>البيانات والتحليل</option>'));
        assert.equal(read("MerhavUI.t('ריכוז נתונים', 'ar')"), 'ملخص البيانات');
        assert.equal(read('MerhavUI.language'), language);
    }
});
test('migration preserves task scope, prerequisite ranking, original research and activity classification', (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2026, 11, 12) });
    const old = workspace(true), active = workspace();
    const before = active('JSON.stringify(S)');
    for (const expr of [
        "importantActivity({message:'גיבוי הושלם'})",
        "importantActivity({message:'טיוטה'})",
        'JSON.stringify(schemas.opportunities)',
        "JSON.stringify(taskViewRows(S.tasks,'p1',taskViewState('p1')))",
        'JSON.stringify(orderTaskFocus(S.tasks.slice(0,2),S.tasks,today()))',
        'dashboardWritingWorkbench()',
        'sourceCredit(S.sources[0])',
        'sourcePick(S.sources[0])',
        "tasks('p1')",
        'progress(S.papers[0]).pct',
        'dashboard().slice(dashboard().indexOf(\'<section class="writing-workbench"\'))',
    ])
        assert.equal(active(expr), old(expr), expr);
    assert.equal(active("importantActivity({message:'גיבוי הושלם'})"), 'backup');
    assert.equal(active("importantActivity({message:'טיוטה'})"), '');
    assert.equal(active('orderTaskFocus(S.tasks.slice(0,2),S.tasks,today())[0].task.id'), 'b');
    assert.doesNotMatch(active("tasks('p1')"), /Outside/);
    assert.doesNotMatch(active('dashboard()'), /Private attachment/);
    assert.equal(active('JSON.stringify(S)'), before);
});
test('classic planner, questionnaire, directory and layout outputs match preserved implementations', () => {
    const old = workspace(true), active = workspace();
    for (const run of [old, active])
        run(`
    S.tools = [{id:'tool',name:'Memory questionnaire',type:'scale',measures:'memory',paperIds:['p1']}];
    S.opportunities = [{id:'op',title:'Conference',paperId:'p1',due:'2027-03-01'}];
    S.analyses = [{id:'saved',paperId:'p1',title:'ניתוח',questionText:'بحث?',type:'analysis_plan'}];
  `);
    const before = active('JSON.stringify(S)');
    for (const expr of [
        'analysisWizardForm("builder","p1")',
        "ResearchPlanner.suggest(S.tools,'memory')",
        'instrumentLinkedStudies(S.tools[0])',
        "ResearchPlanner.recommend({approach:'qual',question:'Why?',variables:'Context',dataDescription:'Text',qualGoal:'theory'})",
        "plannerMethodsFor({outcomeScale:'ratio',predictorScale:'ordinal'})",
        'renderAnalysisPlanCard(S.analyses[0])',
        'visiblePublicationOpportunities()',
        'publicationDeadline(S.opportunities[0])',
        'taskOrbitArrange(4,850,110,75,170,100,true)',
        'taskOrbitArrange(3,390,110,75,120,80,false)',
    ])
        assert.equal(active('JSON.stringify(' + expr + ')'), old('JSON.stringify(' + expr + ')'), expr);
    assert.equal(active("ResearchPlanner.suggest(S.tools,'memory')[0].tool.id"), 'tool');
    assert.equal(active('JSON.stringify(S)'), before);
});
test('reader scope, draft conflicts and deep links preserve the original decisions', () => {
    const old = workspace(true), active = workspace();
    for (const run of [old, active])
        run(`
    chatPaperId='p1';
    S.sources.push({id:'outside',paperId:'p2',title:'Outside'},
      {id:'private',paperId:'p1',title:'Private',sensitive:true});
    const navigation = [];
    go = (...args) => navigation.push(args);
    edit = (...args) => navigation.push(args);
    openPaperTab = (...args) => navigation.push(args);
    const field = {value:'newer'};
    const restore = accept => {
      window.confirm = () => accept;
      restoreDraftFields({elements:{title:field}},
        {initialValues:{title:'older'},data:{title:'draft'}},[['title','Title']],{title:'newer'});
      return field.value;
    };
  `);
    for (const run of [old, active]) {
        assert.equal(run('chatSources().map(s=>s.id).join()'), 's');
        assert.equal(run("chatRecord({kind:'task',id:'foreign'})"), undefined);
        assert.equal(run("chatRecord({kind:'file',id:'f'})"), undefined);
        assert.equal(run('restore(false)'), 'newer');
        assert.equal(run('restore(true)'), 'draft');
        assert.equal(run("location.hash='#paper/p1/tasks/t';applyWorkspaceDeepRoute()"), 'papers');
        assert.equal(run("location.hash='#analyses/qualitative/p1/interviews/i/v/s';applyWorkspaceDeepRoute()"), 'qualitative');
        assert.equal(run("location.hash='#paper/missing';applyWorkspaceDeepRoute()"), '');
    }
    assert.equal(active('JSON.stringify(navigation)'), old('JSON.stringify(navigation)'));
    assert.equal(active('navigation[2][2].interviews.segmentId'), 's');
});
test('setup and interview review agree in Node and the classic viewer', () => {
    const paper = { id: 'p', questions: 'سؤال\nשאלה' };
    const read = workspace();
    const summary = (setup) => {
        const draft = setup.createDraft(paper);
        return JSON.stringify([draft.source, draft.items.map((i) => i.original), setup.approvalError(draft)]);
    };
    assert.equal(summary(require('../app/qualitative-setup.cjs')), summary(require('../compat/qualitative-setup.cjs')));
    assert.equal(summary(read('QualitativeSetup')), summary(require('../app/qualitative-setup.cjs')));
    for (const folder of ['compat', 'app']) {
        const domain = require('../' + folder + '/qualitative-interviews.cjs');
        const state = { papers: [paper] };
        const command = {
            action: 'import',
            paperId: 'p',
            participantCode: 'A',
            date: '',
            language: 'ar',
            interviewId: 'a1234567-1234-1234-1234-123456789abc',
            sourceText: 'א\r\n[غير واضح]',
        };
        assert.throws(() => domain.save(state, command, 'stamp'));
        assert.equal(state.qualitativeInterviews, undefined);
        domain.save(state, { ...command, consent: true }, 'stamp');
        const detail = domain.read(state, command).interview;
        assert.equal(detail.sourceText, command.sourceText);
        assert.equal(detail.current.reviewCount, 1);
        assert.equal('qualitativeInterviews' in domain.publicResponse({ state }).state, false);
        const before = structuredClone(state);
        assert.throws(() => domain.save(state, {
            ...command,
            action: 'save-version',
            expectedRevision: 1,
            segments: detail.selected.segments,
            approve: true,
            memo: '',
        }, 'next'));
        assert.deepEqual(state, before);
    }
});
