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
        AbortSignal,
        Blob,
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
        'progress(S.papers[0]).pct',
        'dashboard().slice(dashboard().indexOf(\'<section class="writing-workbench"\'))',
    ])
        assert.equal(active(expr), old(expr), expr);
    assert.equal(active("importantActivity({message:'גיבוי הושלם'})"), 'backup');
    assert.equal(active("importantActivity({message:'טיוטה'})"), '');
    assert.equal(active('orderTaskFocus(S.tasks.slice(0,2),S.tasks,today())[0].task.id'), 'b');
    // Compare the task actions and their order across the two presentations.
    const taskIds = (html, action) => Array.from(html.matchAll(new RegExp('data-task-' + action + '="([^"]+)"', 'g')), match => match[1]);
    const previousCards = old("tasks('p1')");
    const cards = active("tasks('p1')");
    assert.deepEqual(taskIds(cards, 'mode'), ['agenda', ...taskIds(previousCards, 'mode')]);
    for (const action of ['open', 'status'])
        assert.deepEqual(taskIds(cards, action), taskIds(previousCards, action));
    assert.deepEqual(taskIds(cards, 'status'), ['t', 'b']);
    assert.doesNotMatch(cards, /Outside/);
    assert.doesNotMatch(active('dashboard()'), /Private attachment/);
    assert.equal(active('JSON.stringify(S)'), before);
});
test('the task list remains localized and editable without a reveal step', () => {
    for (const [lang, labels] of [
        ['he', ['רשימה', 'חיפוש משימות', 'עדיפות', 'הוספת משימה', 'ללא אחראי']],
        ['ar', ['قائمة', 'البحث في المهام', 'الأولوية', 'إضافة مهمة', 'دون مسؤول']],
        ['en', ['List', 'Search tasks', 'Priority', 'Add task', 'Unassigned']],
    ]) {
        const run = workspace(false, lang);
        run(`taskViewState().mode = 'cards';
         S.tasks[0].owner = 'A & <B>';
         S.tasks[0].title = 'One "study" <draft>';
         S.tasks[0].start = '2025-12-01';`);
        const before = run('JSON.stringify(S)');
        const html = run('taskWorkspace()');
        for (const label of labels)
            assert.ok(html.includes(label), lang + ' ' + label);
        assert.match(html, /<table class="task-table"/);
        assert.match(html, /data-task-mode="cards" aria-pressed="true"/);
        assert.match(html, /data-task-open="t"[^>]*><bdi>One &quot;study&quot; &lt;draft&gt;/);
        assert.match(html, /A &amp; &lt;B&gt;/);
        assert.match(html, /data-task-start datetime="2025-12-01"/);
        assert.match(html, /data-task-due datetime="2026-01-01"/);
        assert.match(html, /data-resolved="false"/);
        assert.match(html, /aria-controls="task-filter-options"/);
        assert.deepEqual([...html.matchAll(/data-task-status="([^"]+)"/g)].map(m => m[1]), ['t', 'b', 'foreign']);
        assert.deepEqual([...html.matchAll(/data-task-mode="([^"]+)"/g)].map(m => m[1]), ['agenda', 'cards', 'board', 'deck', 'focus', 'timeline']);
        assert.deepEqual([...html.matchAll(/data-task-metric="([^"]+)"/g)].map(m => m[1]), ['pending', 'overdue', 'high', 'completed']);
        assert.equal(run('JSON.stringify(S)'), before);
    }
});
test('list, study cards and board retain their filters, task order, and recovery actions', () => {
    const run = workspace(false, 'en');
    const before = run('JSON.stringify(S)');
    run("Object.assign(taskViewState(), {mode:'cards',study:'p1',sort:'title',filtersOpen:true})");
    const html = run('taskWorkspace()');
    assert.match(html, /aria-expanded="true" aria-controls="task-filter-options"/);
    assert.doesNotMatch(html, /Outside/);
    assert.deepEqual([...html.matchAll(/data-task-status="([^"]+)"/g)].map(m => m[1]), ['b', 't']);
    run("taskViewState().query = 'missing'");
    assert.match(run('taskWorkspace()'), /No tasks match these filters/);
    assert.match(run('taskWorkspace()'), /data-task-action="clear"/);
    assert.match(run("tasks('p2')"), /data-task-status="foreign"/);
    run("taskViewState('p1').mode = 'board'");
    const board = run("tasks('p1')");
    assert.match(board, /draggable="true" data-task="t" data-task-open="t" tabindex="0" role="button"/);
    assert.equal(board.match(/data-status=/g)?.length, 4);
    assert.doesNotMatch(board, /Outside/);
    assert.equal(run('JSON.stringify(S)'), before);
    run('S.tasks = []');
    assert.match(run("tasks('p2')"), /No tasks yet/);
    assert.match(run("tasks('p2')"), /data-task-action="add"/);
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
test('server failures, recovery and a retry use the active language without changing the response', async () => {
    const app = path.resolve(__dirname, '../app');
    const files = [
        ...fs.readdirSync(app).filter((name) => name.endsWith('.cts') && !name.startsWith('test')),
        '../worker.mts', '../routes/workspace.mts', '../server/supabase-bucket.mts',
    ];
    const labels = new Set();
    for (const file of files) {
        const source = fs.readFileSync(path.join(app, file), 'utf8');
        for (const match of source.matchAll(/\b(?:Error|fail)\(\s*'([^'\n]*[א-ת][^'\n]*)'\s*[,)]/g))
            labels.add(match[1].trim());
    }
    assert.ok(labels.size > 100);
    for (const language of ['he', 'en', 'ar']) {
        const read = workspace(false, language);
        read(fs.readFileSync(require.resolve('../app/analysis-workbench.js'), 'utf8'));
        const translated = read(JSON.stringify([...labels]) + '.map(workspaceError)');
        for (const [index, label] of [...labels].entries()) {
            if (label.includes('הטיוטה') && label.includes('בחלון אחר')) {
                assert.doesNotMatch(translated[index], /נשמרה|draft was saved|حُفظت المسودة/i);
                assert.notEqual(translated[index], label);
            }
            else if (language === 'he')
                assert.equal(translated[index], label);
            if (language !== 'he')
                assert.doesNotMatch(translated[index], /[א-ת]/);
        }
        read(`
      const failed = Object.freeze({error: 'גיבוי לא תקין'});
      fetch = async () => ({ok:false,json:async () => failed});
    `);
        const expected = { he: 'גיבוי לא תקין', en: 'Invalid backup.', ar: 'النسخة الاحتياطية غير صالحة.' };
        assert.equal(await read("api('/api/restore',{}).catch(e=>e.message)"), expected[language]);
        assert.equal(read('failed.error'), 'גיבוי לא תקין');
        for (const [failure, label] of [
            ["throw Object.assign(Error(),{name:'TimeoutError'})", 'הבקשה התעכבה. נסו שוב.'],
            ["throw TypeError('offline')", 'לא ניתן להתחבר לשרת. בדקו את החיבור ונסו שוב.'],
            ["return {ok:true,json:async()=>{throw SyntaxError()}}", 'התקבלה תשובה לא תקינה מהשרת. נסו שוב.'],
        ]) {
            read('fetch=async()=>{' + failure + '}');
            assert.equal(await read("queuedMutation('/api/draft',{}).catch(e=>e.message)"), read('uiText(' + JSON.stringify(label) + ')'));
        }
        read("fetch=async()=>({ok:true,json:async()=>({title:'ממוצע'})})");
        assert.equal(await read("queuedMutation('/api/draft',{}).then(record=>record.title)"), 'ממוצע');
    }
});
test('generated text preserves filenames, manual activity, CSV line numbers and study wording', () => {
    const name = 'מחקר $& {name} <A> اختبار.docx';
    for (const language of ['he', 'en', 'ar']) {
        const read = workspace(false, language);
        read(`
      const originalName = ${JSON.stringify(name)};
      S.files.push({name:originalName, paperId:'p1', generated:true, format:'docx'});
      const event = {paperId:'p1',message:'יוצא ונשמר קובץ docx: '+originalName};
      const study = {question:'Q? מחקר',variables:originalName,dataDescription:'Test',approach:'mixed',mixedGoal:'explain'};
    `);
        const uploaded = read("uiFormat('מעלה {index} מתוך {total} — {name}',{index:2,total:5,name:originalName})");
        assert.ok(uploaded.endsWith(name));
        assert.match(uploaded, /2.*5/);
        assert.ok(read('activityDisplayMessage(event)').endsWith(name));
        assert.equal(read('activityDisplayMessage({...event,manual:true})'), read('event.message'));
        assert.equal(read("activityDisplayMessage({...event,paperId:'p2'})"), read('event.message'));
        assert.equal(read('workspaceError(originalName)'), name);
        const why = read('ResearchPlanner.recommend(study,uiText)[0].why');
        assert.ok(why.includes(name));
        assert.equal(read('study.variables'), name);
        assert.throws(() => read("parseResearchCsv('x,y\\n1,2\\n2,3,4')"), /3/);
        if (language === 'he')
            continue;
        assert.notEqual(read('activityDisplayMessage(event)'), read('event.message'));
        assert.doesNotMatch(why.replace(name, ''), /[א-ת]/);
        assert.doesNotMatch(read('statisticsMethodGuideHtml()').replace(/<[^>]+>/g, ''), /[א-ת]/);
        const prose = read(`statisticsDraftParagraph({method:'pearson',question:'Test?',xName:originalName,yName:'Y',
      stats:{p:0.1,r:0.2,n:9}})`);
        assert.ok(prose.includes(name));
        assert.doesNotMatch(prose.replace(name, ''), /[א-ת]/);
    }
});
test('CSV rows with a different length are listed and need approval before loading', async () => {
    for (const language of ['he', 'en', 'ar']) {
        const read = workspace(false, language);
        // Row 3 is blank. Spreadsheet numbering still counts it.
        const parse = (csv) => structuredClone(read('parseResearchCsv(' + JSON.stringify(csv) + ')'));
        const parsed = parse('a,b,c\n1,2,3\n\n4,5\n6,,7,\n8,"x\ny",9\n');
        assert.deepEqual(parsed.quality.irregularRows, [4, 5]);
        assert.deepEqual(parsed.rows[1], ['4', '5', '']);
        assert.deepEqual(parse('a,b\n1,\n2,3').quality.irregularRows, []);
        assert.throws(() => parse('a,b\n\n1,2,3'), /3/);
        read('var asked=[],answer=false; confirm=message=>{asked.push(message);return answer}');
        read('requireCsvApproval([])');
        assert.equal(read('asked.length'), 0);
        assert.throws(() => read('requireCsvApproval([4,5])'), /4, 5/);
        read('answer=true; requireCsvApproval([4,5])');
        assert.equal(read('asked.length'), 2);
        const long = read('irregularCsvNotice(Array.from({length:14},(_,i)=>i+2))');
        assert.match(long, /11\D+4/);
        if (language !== 'he')
            assert.doesNotMatch(read('asked[0]') + long, /[א-ת]/);
        // Declining keeps the draft empty. Accepting keeps a visible notice.
        read(`renderBody=()=>{};
      var file={name:'x.csv',size:20,type:'text/csv',text:async()=>'a,b\\n1,2\\n3'};
      statisticsDraft=createStatisticsDraft('p1','quant','');answer=false;`);
        await read('previewResearchCsv(file)');
        assert.equal(read('statisticsDraft.analysis'), null);
        assert.match(read('statisticsDraft.parseError'), /3/);
        read('answer=true');
        await read('previewResearchCsv(file)');
        assert.equal(read('statisticsDraft.rows.length'), 2);
        assert.match(read('statisticsPage()'), /data-irregular-csv/);
    }
});
test('print and HTML follow the export choice, keep edited text and align variance with its header', async () => {
    const workbench = fs.readFileSync(require.resolve('../app/analysis-workbench.js'), 'utf8');
    for (const [language, target, heading, missing] of [
        ['en', 'ar', 'تقرير تحليل البيانات', 'عدد الإجابات الصالحة لا يقل عن 2'],
        ['ar', 'he', 'דוח ניתוח נתונים', 'לפחות 2 תשובות תקפות'],
        ['he', 'en', 'Data analysis report', 'At least 2 valid responses'],
    ]) {
        const read = workspace(false, language);
        read(workbench);
        read(`
      let selectReport, printed, savedBlob, afterPrint;
      const control = {value:'${target}',addEventListener(_,handler){selectReport=handler}};
      document.querySelector = selector => selector === '[data-analysis-report-language]' ? control : null;
      document.body = {append(node){printed=node}};
      document.createElement = () => ({click(){},remove(){this.removed=true}});
      window.addEventListener = (type,handler) => {if(type==='afterprint') afterPrint=handler};
      window.removeEventListener = () => {};
      window.print = () => {};
      window.URL = {createObjectURL(b){savedBlob=b;return 'blob:test'}};
      renderDataAnalysisSurface = () => {};
      view = 'statistics';
      hostedStatisticsView.render();
      selectReport();
      const score = {name:'<b> A & B',valid:3,missing:0,mean:3,median:2,sd:2.65,variance:7,min:1,max:6,range:5,
        items:['q1'],reverse:[],rule:'mean',missingRule:'לפחות 2 תשובות תקפות',scores:[1,2,6]};
      Object.assign(analysisWorkbench,{paperId:'p1',name:'Original.csv',headers:['q1'],rows:[['1'],['2'],['6']],
        mapping:[{name:'q1',scale:'interval'}],results:[score,score],paragraphs:{'0':'ממוצע & نص <draft>'}});
      analysisPrintConsolidation();
    `);
        const direction = target === 'en' ? 'ltr' : 'rtl';
        assert.equal(read('printed.lang'), target);
        assert.equal(read('printed.dir'), direction);
        assert.ok(read('printed.innerHTML').includes(read("MerhavUI.t('ריכוז נתונים',control.value)")));
        assert.equal(read('printed.innerHTML.match(/<th>/g).length'), 16);
        read('afterPrint()');
        assert.equal(read('printed.removed'), true);
        read('analysisDownloadReport()');
        const html = await read('savedBlob.text()');
        assert.ok(html.includes('<html lang="' + target + '" dir="' + direction + '">'));
        assert.ok(html.includes('<h1>' + heading + '</h1>'));
        for (const value of ['ממוצע &amp; نص &lt;draft&gt;', '&lt;b&gt; A &amp; B', missing])
            assert.ok(html.includes(value));
        const rows = [...html.matchAll(/<tr[^>]*>(.*?)<\/tr>/g)].map(m => m[1]);
        assert.equal(rows.length, 6);
        for (const row of rows) {
            assert.equal(row.match(/<t[hd]>/g)?.length, 10);
            if (row.includes('<td>'))
                assert.ok(row.includes('<td>2.65</td><td>7.00</td><td>2.00</td>'));
        }
        assert.equal(read('MerhavUI.language'), language);
        assert.equal(read("analysisWorkbench.paragraphs['0']"), 'ממוצע & نص <draft>');
        // The report names each recorded scale. Older results keep the fixed formula they used.
        const exported = async (ranges) => {
            read(`Object.assign(analysisWorkbench,{paragraphs:{},results:[{...score,reverse:['q1'],reverseRanges:${ranges}}]});
        analysisDownloadReport()`);
            return read('savedBlob.text()');
        };
        const [scale, fixed] = {
            he: ['q1 (סולם 1 עד 7)', 'כ־6 פחות הערך המקורי (q1)'],
            en: ['q1 (scale 1 to 7)', '6 minus the original value (q1)'],
            ar: ['q1 (المقياس من 1 إلى 7)', 'بطرح القيمة الأصلية من 6 (q1)'],
        }[target];
        const recorded = await exported('[[1,7]]');
        assert.equal(recorded.split(scale).length, 3);
        assert.ok(!recorded.includes(fixed));
        assert.ok((await exported('undefined')).includes(fixed));
    }
});
function setSyntheticFramework(draft) {
    Object.assign(draft.method, {
        name: 'framework', justification: 'Compare cases', approach: 'hybrid', depth: 'semantic',
        adaptation: 'Map accounts in a case-by-topic matrix with source references',
    });
    draft.context.openIssues = 'Pilot data only. Limit interpretation to these cases.';
}
test('Q0 coverage requires each qualitative description and a fresh researcher confirmation in both loaders', () => {
    const setupModules = [
        require('../app/qualitative-setup.cjs'), workspace()('QualitativeSetup'),
    ];
    for (const setup of setupModules) {
        const draft = setup.createDraft({ id: 'study', goal: 'هدف', questions: 'שאלה\nQuestion\nOther\nUnknown' });
        const [first, mixed, insufficient, quantitative, unresolved] = draft.items;
        for (const item of draft.items)
            Object.assign(item, {
                classification: 'qualitative', scope: 'complete', requiredEvidence: 'Interview', rationale: 'Context',
            });
        Object.assign(mixed, { classification: 'mixed', scope: 'partial', qualitativeComponent: 'Experience', quantitativeComponent: 'Change in score' });
        insufficient.scope = 'not-answerable';
        quantitative.classification = 'quantitative';
        unresolved.classification = 'undetermined';
        setSyntheticFramework(draft);
        const confirmations = [first.id, mixed.id];
        first.availableEvidence = ' \n ';
        assert.equal(setup.approvalIssue(draft, confirmations)?.itemId, first.id);
        assert.equal(setup.approvalError(draft, confirmations), setup.validationMessages.availableEvidence);
        first.availableEvidence = 'Synthetic field note';
        assert.equal(setup.approvalIssue(draft, confirmations)?.itemId, mixed.id);
        mixed.availableEvidence = 'Synthetic interview';
        assert.equal(setup.approvalError(draft, [first.id]), setup.validationMessages.confirmEvidence);
        assert.equal(setup.approvalError(draft, confirmations), '');
        assert.equal(setup.claimsCoverage(insufficient), false);
        assert.equal(setup.claimsCoverage(quantitative), false);
        assert.equal(setup.claimsCoverage(unresolved), false);
        mixed.qualitativeComponent = ' ';
        assert.equal(setup.approvalIssue(draft, confirmations)?.field, 'qualitativeComponent');
        mixed.qualitativeComponent = 'Experience';
        mixed.quantitativeComponent = '';
        assert.equal(setup.approvalIssue(draft, confirmations)?.field, 'quantitativeComponent');
    }
});
test('Q0 binds repeated wording and IDs to a study and preserves the previous approval on rejected saves', () => {
    const setup = require('../app/qualitative-setup.cjs');
    const paper = { id: 'one', questions: '  שאלה  \n  שאלה  ' };
    const other = { ...paper, id: 'two' };
    const state = { papers: [paper, other], activity: [] };
    const draft = setup.createDraft(paper);
    const ids = draft.items.map(item => item.id);
    for (const item of draft.items)
        Object.assign(item, {
            classification: 'qualitative', scope: 'partial', requiredEvidence: 'Observations',
            rationale: 'Context', availableEvidence: '  Synthetic observation  ',
        });
    setSyntheticFramework(draft);
    const command = { paperId: paper.id, expectedRevision: 0, draft, approve: true, confirmedEvidence: ids, researcherName: 'AA' };
    const reject = (request, message) => {
        const before = structuredClone(state);
        assert.throws(() => setup.save(state, request, 'later'), { message });
        assert.deepEqual(state, before);
    };
    reject({ ...command, paperId: other.id }, setup.validationMessages.wrongStudy);
    reject({ ...command, confirmedEvidence: [...ids, ids[0]] }, setup.validationMessages.invalidDecision);
    reject({ ...command, confirmedEvidence: ids.join(',') }, setup.validationMessages.invalidDecision);
    setup.save(state, command, 'first');
    const approved = structuredClone(paper.qualitativeSetup.current);
    reject({ ...command, paperId: other.id, draft: { ...draft, paperId: other.id } }, setup.validationMessages.wrongStudy);
    const replacement = structuredClone(draft);
    replacement.items[0].id = 'replacement';
    reject({ ...command, expectedRevision: 1, draft: replacement, approve: false }, setup.validationMessages.invalidItem);
    reject(command, setup.validationMessages.staleRevision);
    const revised = setup.createDraft(paper, approved);
    assert.equal(Object.hasOwn(revised, 'confirmedEvidence'), false);
    revised.items[0].availableEvidence = 'Revised notes';
    const update = { ...command, draft: revised, expectedRevision: 1 };
    reject({ ...update, confirmedEvidence: [] }, setup.validationMessages.confirmEvidence);
    reject({ ...update, draft: { ...revised, items: [...revised.items].reverse() } }, setup.validationMessages.invalidItem);
    setup.save(state, { ...update, approve: false }, 'second');
    assert.deepEqual(paper.qualitativeSetup.history, [approved]);
    assert.equal(paper.qualitativeSetup.current.confirmedEvidence, undefined);
    assert.equal(paper.qualitativeSetup.current.items[0].availableEvidence, 'Revised notes');
    assert.equal(state.activity.length, 1);
});
test('Q0 readiness excludes insufficient and unconfirmed legacy records without modifying interview access', () => {
    const setup = require('../app/qualitative-setup.cjs');
    const interviews = require('../app/qualitative-interviews.cjs');
    const paper = { id: 'study', questions: 'What changed?' };
    const state = { papers: [paper], activity: [] };
    const draft = setup.createDraft(paper);
    const item = draft.items[0];
    Object.assign(item, { classification: 'qualitative', scope: 'not-answerable', requiredEvidence: 'Notes', rationale: 'Context' });
    Object.assign(draft.method, { name: 'content', justification: 'Compare categories', approach: 'inductive',
        depth: 'semantic', adaptation: 'Use complete responses as units of analysis' });
    draft.context.openIssues = 'Pilot only. No inference about other research sites.';
    const command = { paperId: paper.id, expectedRevision: 0, draft, approve: true, researcherName: 'AA' };
    setup.save(state, command, 'first');
    const ready = () => interviews.read(state, { paperId: paper.id }).setupApproved;
    assert.equal(ready(), false);
    Object.assign(item, { scope: 'complete', availableEvidence: 'Synthetic observation' });
    setup.save(state, { ...command, expectedRevision: 1, confirmedEvidence: [item.id], reviewedVersionId: paper.qualitativeSetup.current.id }, 'second');
    assert.equal(ready(), true);
    paper.questions = 'A different question';
    assert.equal(ready(), false);
    paper.questions = item.original;
    const legacy = paper.qualitativeSetup.current;
    delete legacy.confirmedEvidence;
    delete legacy.paperId;
    const before = structuredClone(state);
    assert.equal(ready(), false);
    const copy = setup.createDraft(paper, legacy);
    assert.equal(copy.paperId, paper.id);
    assert.deepEqual(copy.items, legacy.items);
    assert.deepEqual(state, before);
    setup.save(state, { ...command, draft: copy, expectedRevision: 2, confirmedEvidence: [item.id] }, 'third');
    assert.equal(ready(), true);
    assert.deepEqual(paper.qualitativeSetup.history.at(-1), before.papers[0].qualitativeSetup.current);
});
test('Q0 method review distinguishes omitted decisions from explained exceptions in both loaders', () => {
    const modules = [
        require('../app/qualitative-setup.cjs'), workspace()('QualitativeSetup'),
    ];
    for (const setup of modules) {
        const draft = setup.createDraft({ id: 'study', questions: 'How?' });
        const item = draft.items[0];
        const issue = () => setup.methodIssue(draft)?.field;
        for (const classification of ['quantitative', 'undetermined']) {
            item.classification = classification;
            assert.equal(issue(), undefined);
        }
        item.classification = 'mixed';
        assert.equal(issue(), 'name');
        const method = draft.method;
        method.name = 'other';
        assert.equal(issue(), 'otherName');
        method.otherName = '  Synthetic case study  ';
        assert.equal(issue(), 'approach');
        method.approach = 'not-applicable';
        method.approachReason = '   ';
        assert.equal(issue(), 'approachReason');
        method.approachReason = 'Trace events chronologically';
        assert.equal(issue(), 'depth');
        method.depth = 'not-applicable';
        assert.equal(issue(), 'depthReason');
        method.depthReason = 'Keep each account in sequence';
        assert.equal(issue(), 'justification');
        method.justification = 'Compare cases';
        method.adaptation = '  ';
        assert.equal(issue(), 'adaptation');
        method.adaptation = 'Preserve turning points and changes in perspective';
        assert.equal(issue(), 'openIssues');
        draft.context.openIssues = '   ';
        assert.equal(issue(), 'openIssues');
        draft.context.openIssues = '  Synthetic cases only. Other settings are outside the scope.  ';
        assert.equal(issue(), undefined);
        for (const name of setup.methods) {
            method.name = name;
            assert.equal(issue(), undefined);
        }
    }
});
test('Q0 identifies context gaps by method and approach without requiring irrelevant material', () => {
    const setup = require('../app/qualitative-setup.cjs');
    const draft = setup.createDraft({ id: 'study', questions: 'How?', language: 'ar' });
    draft.items[0].classification = 'qualitative';
    Object.assign(draft.method, { name: 'narrative', justification: 'Sequence matters', approach: 'inductive',
        depth: 'semantic', adaptation: 'Retain full accounts' });
    Object.assign(draft.context, { problem: 'Problem', rationale: 'Why', design: 'Design', sampling: 'Sampling',
        interviewProtocol: 'Protocol', analysisLanguage: 'he', ethics: 'Synthetic only' });
    assert.deepEqual(setup.contextGaps(draft), []);
    assert.equal(setup.methodIssue(draft), undefined);
    draft.context.interviewProtocol = ' ';
    assert.deepEqual(setup.contextGaps(draft), ['collection']);
    draft.context.instruments = 'Observation guide';
    draft.method.name = 'framework';
    assert.deepEqual(setup.contextGaps(draft), ['basis']);
    draft.context.concepts = 'Emerging framework';
    assert.deepEqual(setup.contextGaps(draft), []);
    draft.method.name = 'content';
    draft.context.concepts = '';
    for (const approach of ['hybrid', 'deductive']) {
        draft.method.approach = approach;
        assert.deepEqual(setup.contextGaps(draft), ['basis']);
    }
    draft.context.theory = 'Conceptual model';
    assert.equal(setup.methodIssue(draft), undefined);
    draft.context.ethics = ' ';
    assert.deepEqual(setup.contextGaps(draft), ['ethics']);
    assert.equal(setup.methodIssue(draft)?.field, 'openIssues');
    draft.context.openIssues = 'No use of participant material until permissions are verified.';
    assert.equal(setup.methodIssue(draft), undefined);
    assert.deepEqual(setup.contextGaps(draft), ['ethics']);
});
test('Q0 incomplete method drafts round-trip and method reviews preserve prior approvals and readiness', () => {
    const setup = require('../app/qualitative-setup.cjs');
    const interviews = require('../app/qualitative-interviews.cjs');
    const paper = { id: 'study', questions: '  How?  ' };
    const state = { papers: [paper], activity: [] };
    const draft = setup.createDraft(paper);
    const item = draft.items[0];
    Object.assign(item, { classification: 'qualitative', scope: 'partial', rationale: 'Practice',
        requiredEvidence: 'Notes', availableEvidence: 'Synthetic observation' });
    setSyntheticFramework(draft);
    Object.assign(draft.method, { name: 'other', otherName: '  שיטה · طريقة  ', depth: 'not-applicable', depthReason: ' ' });
    const command = { paperId: paper.id, draft, expectedRevision: 0, approve: false };
    setup.save(state, command, 'draft');
    const opened = setup.createDraft(paper, paper.qualitativeSetup.current);
    assert.deepEqual(opened.method, draft.method);
    const submit = { ...command, draft: opened, expectedRevision: 1, approve: true, confirmedEvidence: [item.id], researcherName: 'AA' };
    const before = structuredClone(state);
    assert.throws(() => setup.save(state, submit, 'invalid'), { message: setup.validationMessages.depthReason });
    for (const invalid of [{ otherName: 45 }, { approachReason: null }, { depthReason: 'x'.repeat(20001) }]) {
        const malformed = { ...opened, method: { ...opened.method, ...invalid } };
        assert.throws(() => setup.save(state, { ...submit, draft: malformed }, 'invalid'), { message: setup.validationMessages.invalidField });
    }
    assert.deepEqual(state, before);
    opened.method.depthReason = '  Preserve case-level chronological order  ';
    setup.save(state, submit, 'approved');
    const ready = () => interviews.read(state, { paperId: paper.id }).setupApproved;
    assert.equal(ready(), true);
    const current = paper.qualitativeSetup.current;
    assert.deepEqual(current.method, opened.method);
    current.method.adaptation = '';
    const legacy = structuredClone(current);
    assert.equal(ready(), false);
    const replacement = setup.createDraft(paper, current);
    replacement.method.name = 'narrative';
    replacement.method.depth = 'semantic';
    const revise = { ...submit, draft: replacement, expectedRevision: 2 };
    assert.throws(() => setup.save(state, revise, 'invalid'), { message: setup.validationMessages.adaptation });
    assert.deepEqual(paper.qualitativeSetup.current, legacy);
    assert.equal(state.activity.length, 1);
    replacement.method.adaptation = 'Describe the sequence of each narrative';
    setup.save(state, { ...revise, reviewedVersionId: legacy.id }, 'reapproved');
    assert.equal(ready(), true);
    assert.deepEqual(paper.qualitativeSetup.history, [legacy]);
    assert.equal(paper.qualitativeSetup.current.method.otherName, undefined);
    assert.equal(paper.qualitativeSetup.current.method.depthReason, undefined);
    assert.equal(paper.qualitativeSetup.current.items[0].id, item.id);
    assert.equal(state.activity.length, 2);
});
test('Q0 renders separate guidance for all eight methods and keeps user text escaped in three languages', () => {
    const setup = require('../app/qualitative-setup.cjs');
    const all = new Set();
    for (const lang of ['he', 'ar', 'en']) {
        const read = workspace(false, lang);
        for (const name of setup.methods) {
            const hint = read('qualitativeMethodHint(' + JSON.stringify(name) + ')');
            assert.ok(hint.length > 30);
            assert.match(hint, lang === 'he' ? /[א-ת]/ : lang === 'ar' ? /[ء-ي]/ : /^[A-Z]/);
            all.add(hint);
        }
        const html = read(`(()=>{
      const draft=QualitativeSetup.createDraft({id:'q',questions:'How?'});
      draft.items[0].classification='qualitative';
      Object.assign(draft.method,{name:'other',otherName:'</textarea><script>bad</script>',
        depth:'not-applicable',depthReason:'  טקסט مهم  '});
      return qualitativeMethodSection(draft,false);
    })()`);
        assert.ok(html.includes('  טקסט مهم  '));
        assert.ok(!html.includes('<script>'));
        assert.ok(html.includes('data-qual-gap-list'));
    }
    assert.equal(all.size, 24);
});
test('Q0 approvals derive every item link from that version and reject a forged account', () => {
    const setup = require('../app/qualitative-setup.cjs');
    const paper = { id: 'one', goal: 'Objective', questions: 'How?\nHow many?\nUnknown?' };
    const state = { papers: [paper], activity: [] };
    const draft = setup.createDraft(paper);
    setSyntheticFramework(draft);
    const tracks = ['qualitative', 'mixed', 'quantitative', 'undetermined'];
    draft.items.forEach((item, i) => Object.assign(item, {
        classification: tracks[i], scope: 'partial', rationale: 'Research design', requiredEvidence: 'Synthetic material',
        availableEvidence: 'Synthetic notes', qualitativeComponent: 'Accounts', quantitativeComponent: 'Survey scores',
    }));
    const ids = draft.items.map(item => item.id);
    const command = { paperId: paper.id, draft, expectedRevision: 0, approve: true, confirmedEvidence: ids.slice(0, 2),
        approvedBy: { source: 'account', reference: 'a'.repeat(43) }, analysisLinks: [{ itemId: 'foreign' }] };
    for (const name of ['', '   ', 'x'.repeat(81), 'a\u202eb']) {
        assert.throws(() => setup.save(state, { ...command, researcherName: name }, 'now'), { message: setup.validationMessages.researcherName });
    }
    assert.equal(paper.qualitativeSetup, undefined);
    assert.equal(state.activity.length, 0);
    setup.save(state, { ...command, researcherName: '  أ · ח  ' }, 'now');
    const current = paper.qualitativeSetup.current;
    assert.deepEqual(current.approvedBy, { source: 'self', name: 'أ · ח' });
    assert.deepEqual(current.analysisLinks, tracks.map((track, i) => ({
        itemId: ids[i], track, method: i < 2 ? 'framework' : null,
    })));
    const copy = setup.createDraft(paper, current);
    assert.equal(Object.hasOwn(copy, 'approvedBy'), false);
    assert.equal(Object.hasOwn(copy, 'analysisLinks'), false);
    for (const language of ['he', 'ar', 'en']) {
        const read = workspace(false, language);
        const older = read('qualitativeAttribution({status:"approved"})');
        assert.ok(!older.includes('أ · ח'));
        const actor = read('qualitativeAttribution({approvedBy:{source:"self",name:"<x>"}})');
        assert.ok(actor.includes('&lt;x&gt;') && !actor.includes('<x>'));
        const labels = current.analysisLinks.map(link => read('qualitativeLinkLabel(' + JSON.stringify(current.method) + ',' + JSON.stringify(link) + ')'));
        assert.equal(new Set(labels).size, 4);
        assert.ok(labels[1].includes(labels[0]) && labels[1].includes(labels[2]));
    }
});
test('Q0 compares specific items against the last approval across draft saves and rejects stale review receipts', () => {
    const setup = require('../app/qualitative-setup.cjs');
    const paper = { id: 'study', questions: 'One\nTwo\nThree' };
    const state = { papers: [paper], activity: [] };
    const draft = setup.createDraft(paper);
    setSyntheticFramework(draft);
    draft.items.forEach((item, i) => Object.assign(item, { classification: i === 2 ? 'quantitative' : 'qualitative',
        rationale: 'Context', requiredEvidence: 'Observations', availableEvidence: 'Synthetic notes', scope: 'partial' }));
    const [first, second, third] = draft.items.map(item => item.id);
    const initial = { paperId: paper.id, expectedRevision: 0, draft, approve: true, confirmedEvidence: [first, second], researcherName: 'A' };
    setup.save(state, initial, 'first');
    const original = structuredClone(paper.qualitativeSetup.current);
    const next = setup.createDraft(paper, original);
    assert.equal(setup.pendingReview(paper, next), undefined);
    next.method.name = 'content';
    assert.deepEqual(setup.pendingReview(paper, next)?.affectedIds, [first, second]);
    next.method.name = original.method.name;
    next.context.sampling = 'Revised sample';
    assert.deepEqual(setup.pendingReview(paper, next)?.affectedIds, [first, second, third]);
    next.context.sampling = original.context.sampling;
    next.items[1].rationale = 'Revised classification rationale';
    assert.deepEqual(setup.pendingReview(paper, next)?.changes, ['classification']);
    next.items[1].rationale = original.items[1].rationale;
    next.items[1].availableEvidence = 'Additional synthetic note';
    const impact = { previousId: original.id, previousVersion: 1, changes: ['evidence'], affectedIds: [second], removedIds: [] };
    assert.deepEqual(setup.pendingReview(paper, next), impact);
    setup.save(state, { ...initial, draft: next, approve: false, expectedRevision: 1 }, 'draft');
    assert.deepEqual(setup.pendingReview(paper), impact);
    assert.equal(paper.qualitativeSetup.current.approvedBy, undefined);
    assert.equal(paper.qualitativeSetup.current.review, undefined);
    const saved = structuredClone(state);
    const approve = { ...initial, expectedRevision: 2, draft: next, researcherName: 'B' };
    for (const reviewedVersionId of [undefined, 'other-study', paper.qualitativeSetup.current.id]) {
        assert.throws(() => setup.save(state, { ...approve, reviewedVersionId }, 'bad'), { message: setup.validationMessages.review });
        assert.deepEqual(state, saved);
    }
    setup.save(state, { ...approve, reviewedVersionId: original.id }, 'second');
    assert.deepEqual(paper.qualitativeSetup.history, [original]);
    assert.deepEqual(paper.qualitativeSetup.current.review, impact);
    assert.deepEqual(paper.qualitativeSetup.current.approvedBy, { source: 'self', name: 'B' });
    assert.equal(setup.pendingReview(paper), undefined);
    assert.equal(state.activity.length, 2);
});
test('Q0 detects source and design changes while retaining researcher overrides and original transcripts', () => {
    const setup = require('../app/qualitative-setup.cjs');
    const interviews = require('../app/qualitative-interviews.cjs');
    const paper = { id: 'q', goal: 'Goal', questions: 'One\nTwo', method: 'Cases', language: 'en' };
    const state = { papers: [paper], activity: [] };
    const draft = setup.createDraft(paper);
    assert.equal(draft.items.length, 3);
    setSyntheticFramework(draft);
    draft.context.reportLanguage = 'ar';
    for (const item of draft.items)
        Object.assign(item, { classification: 'qualitative', rationale: 'Cases',
            requiredEvidence: 'Observations', availableEvidence: 'Synthetic notes', scope: 'partial' });
    const ids = draft.items.map(item => item.id);
    const save = { paperId: 'q', draft, expectedRevision: 0, approve: true, confirmedEvidence: ids, researcherName: 'AA' };
    setup.save(state, save, 'first');
    const original = structuredClone(paper.qualitativeSetup.current);
    const query = { paperId: paper.id, interviewId: '12345678-1234-4123-9234-123456789abc' };
    interviews.save(state, { ...query, action: 'import', language: 'en', date: '', participantCode: 'T01',
        sourceText: 'Synthetic transcript', consent: true }, 'imported');
    const before = structuredClone(state.qualitativeInterviews);
    assert.equal(interviews.read(state, query).setupApproved, true);
    paper.questions = 'Changed\nTwo';
    assert.deepEqual(setup.pendingReview(paper)?.affectedIds, [ids[1]]);
    assert.equal(interviews.read(state, query).setupApproved, false);
    assert.equal(interviews.read(state, query).setupReviewPending, true);
    assert.equal(interviews.read(state, query).interview.sourceText, 'Synthetic transcript');
    const synced = setup.syncSource(setup.createDraft(paper, original), paper);
    assert.deepEqual(setup.pendingReview(paper, synced)?.removedIds, [ids[1]]);
    assert.deepEqual(setup.pendingReview(paper, synced)?.affectedIds, [synced.items[1].id]);
    paper.questions = 'One\nTwo';
    assert.equal(setup.pendingReview(paper), undefined);
    paper.method = 'New design';
    paper.language = 'he';
    assert.deepEqual(setup.pendingReview(paper)?.changes, ['context']);
    assert.throws(() => setup.save(state, { ...save, expectedRevision: 1 }, 'stale'), { message: setup.validationMessages.staleWording });
    const updated = setup.syncSource(setup.createDraft(paper, original), paper);
    assert.equal(updated.context.design, 'New design');
    assert.equal(updated.context.reportLanguage, 'ar');
    assert.deepEqual(updated.items.map(item => item.id), ids);
    assert.deepEqual(state.qualitativeInterviews, before);
    assert.deepEqual(paper.qualitativeSetup.current, original);
});
test('project calendar filters indicators, progress and cards by study and day in all three languages', () => {
    for (const lang of ['he', 'ar', 'en']) {
        const run = workspace(false, lang);
        run(`S.tasks[2].due='2026-01-01'; S.papers[0].title='Mixed מחקר <study>';
         S.tasks[0].title='Code "one" <interview>';
         Object.assign(taskViewState(),{agendaDay:'2026-01-01',agendaPeriod:'day'});`);
        const before = run('JSON.stringify(S)');
        const ids = (html) => [...html.matchAll(/data-task-status="([^"]+)"/g)].map(match => match[1]);
        const page = run('taskWorkspace()');
        assert.match(page, /data-task-mode="agenda" aria-pressed="true"/);
        assert.ok(page.includes({ he: 'לפי תאריך', ar: 'حسب التاريخ', en: 'By date' }[lang]));
        assert.match(page, /data-agenda-due="2026-01-01"/);
        assert.deepEqual(ids(page), ['t', 'foreign']);
        assert.equal((page.match(/data-agenda-day="/g) || []).length, 7);
        run("taskViewState().study='p1'");
        const first = run('taskWorkspace()');
        assert.deepEqual(ids(first), ['t']);
        assert.equal((first.match(/<i data-tone=/g) || []).length, 1);
        assert.match(first, /0 \/ 2/);
        assert.match(first, /Mixed מחקר &lt;study&gt;/);
        assert.match(first, /Code &quot;one&quot; &lt;interview&gt;/);
        assert.doesNotMatch(first, /Outside/);
        run("taskViewState().study='p2'");
        const second = run('taskWorkspace()');
        assert.deepEqual(ids(second), ['foreign']);
        assert.match(second, /1 \/ 1/);
        run("Object.assign(taskViewState('p1'),{mode:'agenda',study:'p2',agendaPeriod:'all'})");
        const pinned = run("tasks('p1')");
        assert.deepEqual(ids(pinned), ['t', 'b']);
        assert.doesNotMatch(pinned, /data-agenda-study|Outside/);
        assert.equal(run('JSON.stringify(S)'), before);
    }
});
test('project calendar handles leap days, weeks spanning years and missing or invalid dates', () => {
    const run = workspace(false, 'en');
    run(`S.tasks = ['2027-01-03','2027-01-02','2026-12-27','2026-12-26','2028-02-29','2027-02-29',undefined]
      .map((due,i)=>({id:'a'+i,title:'Title '+i,paperId:i===6?'':'p1',due,start:'2026-12-31'}));
    const modelFor=(period,anchor)=>taskAgenda.model(S.tasks,'',{study:'',agendaPeriod:period,agendaDay:anchor},'2026-12-31');
    const agendaDates=(period,day)=>modelFor(period,day).visible.join(',');`);
    assert.equal(run("agendaDates('week','2026-12-31')"), '2026-12-27,2027-01-02');
    assert.equal(run("agendaDates('all')"), '2026-12-26,2026-12-27,2027-01-02,2027-01-03,2028-02-29,');
    assert.equal(run("agendaDates('day','2028-02-29')"), '2028-02-29');
    for (const day of ['0001-01-01', '9999-12-31']) {
        const edge = run(`taskAgenda.render(S.papers,S.tasks,'',{study:'',agendaDay:'${day}',agendaPeriod:'day'},'2026-12-31')`);
        assert.ok(edge.includes(`data-agenda-day="${day}" aria-pressed="true"`));
        assert.doesNotMatch(edge, /data-agenda-day="(0000|\+010000)|Invalid Date/);
    }
    assert.equal(run("modelFor('day','2026-12-31').visible.length"), 0);
    assert.equal(run("modelFor('undated').groups.get('').map(item=>item.id).join(',')"), 'a5,a6');
    run("taskViewState().agendaPeriod='undated'");
    const undated = run('taskWorkspace()');
    assert.match(undated, /data-task-status="a6"/);
    assert.match(undated, /data-task-status="a5"/);
    assert.doesNotMatch(undated, /data-task-status="a4"|data-agenda-due=/);
    run("taskViewState().study='p1'");
    assert.doesNotMatch(run('taskWorkspace()'), /data-task-status="a6"/);
});
test('the animated deck uses exactly the calendar selection and leaves the standalone deck independent', () => {
    for (const lang of ['he', 'ar', 'en']) {
        const run = workspace(false, lang);
        run(`S.tasks[2].due='2026-01-01';
      S.tasks.push({id:'next',title:'Next',paperId:'p1',due:'2026-01-02'},
                   {id:'later',title:'Later',paperId:'p1',due:'2026-01-10'},
                   {id:'unknown',title:'No date',paperId:'p1',due:'2026-02-31'});
      Object.assign(taskViewState(), {study:'p1',agendaDay:'2026-01-01'});
      taskMotionPaused=true;`);
        const before = run('JSON.stringify(S)');
        const ids = (html) => Array.from(html.matchAll(/data-focus-task="([^"]+)"/g), match => match[1]).sort();
        for (const [period, expected] of Object.entries({
            day: ['t'], week: ['next', 't'], undated: ['b', 'unknown'], all: ['b', 'later', 'next', 't', 'unknown']
        })) {
            run(`Object.assign(taskViewState(), {agendaPeriod:'${period}',agendaDeck:undefined})`);
            const normal = run('taskWorkspace()');
            assert.ok(normal.includes({ he: 'פריסת כרטיסים', ar: 'عرض البطاقات', en: 'Spread cards' }[lang]));
            assert.deepEqual(Array.from(normal.matchAll(/data-task-status="([^"]+)"/g), (m) => m[1]).sort(), expected);
            run("taskViewState().agendaDeck='spread'");
            const spread = run('taskWorkspace()');
            assert.deepEqual(ids(spread), expected);
            assert.match(spread, /data-motion-paused/);
            assert.match(spread, /class="task-motion-toggle"[^>]*aria-pressed="true"/);
            assert.match(spread, /aria-expanded="true"\s+aria-controls="task-orbit-cards" data-agenda-hub/);
            assert.doesNotMatch(spread, /Outside|data-task-status=|Invalid Date/);
            assert.equal(run('taskOrbitOpen'), false);
        }
        run(`taskViewState().agendaDeck='stack';taskOrbitOpen=true;
         Object.assign(taskViewState('p1'),{mode:'agenda',agendaDeck:'spread',study:'p2',agendaPeriod:'day',agendaDay:'2026-01-01'})`);
        assert.match(run('taskWorkspace()'), /id="task-orbit-cards" hidden/);
        assert.deepEqual(ids(run("tasks('p1')")), ['t']);
        assert.equal(run('taskOrbitOpen'), true);
        run("taskViewState().study='p2';taskViewState().agendaDeck='spread'");
        assert.deepEqual(ids(run('taskWorkspace()')), ['foreign']);
        run("taskViewState().agendaPeriod='undated'");
        assert.deepEqual(ids(run('taskWorkspace()')), []);
        assert.equal(run('JSON.stringify(S)'), before);
    }
});
test('hosted storage status preserves the interactive sidebar footer', () => {
    const run = workspace(false, 'en');
    run(`
    const footerNode = {innerHTML:'<details>More</details><button>Sign out</button><button>Pin</button>'};
    const savedNode = {textContent:'before'};
    document.querySelector = key => key === 'aside footer' ? footerNode : key === '#saved' ? savedNode : null;
    location.hostname = 'workspace.example.test';
    updateHostedStorageLabel();
  `);
    assert.equal(run('savedNode.textContent'), run("uiText('נתונים שמורים באתר הפרטי')"));
    assert.equal(run('footerNode.innerHTML'), '<details>More</details><button>Sign out</button><button>Pin</button>');
    run("location.hostname='localhost'; savedNode.textContent='local'; updateHostedStorageLabel()");
    assert.equal(run('savedNode.textContent'), 'local');
});
test('sidebar, calendar and timeline share one selection and an explicit all-studies option', () => {
    for (const lang of ['he', 'ar', 'en']) {
        const run = workspace(false, lang);
        run(`
      const projectSlot = {innerHTML:''};
      document.querySelector = key => key === '#workspace-project' ? projectSlot : null;
      view='tasks'; paperId='';
      function studyShortcut() { renderWorkspaceProject(); return projectSlot.innerHTML; }
    `);
        const all = run('studyShortcut()');
        assert.ok(all.includes('<option value="">' + run("uiText('כל המחקרים')") + '</option>'));
        assert.match(all, /onchange="switchWorkspaceStudy\(this.value\)"/);
        assert.match(run("rememberWorkspaceStudy('p2'); studyShortcut()"), /value="p2" selected>Other/);
        assert.equal(run("taskViewState().study"), 'p2');
        assert.equal(run("ganttView.selectedStudy()"), 'p2');
        assert.match(run("taskViewState().mode='timeline'; studyShortcut()"), /value="p2" selected>Other/);
        assert.match(run("taskViewState().mode='agenda'; S.papers[1].archived=true; studyShortcut()"), /value="p2" selected>Other/);
        assert.equal(run("rememberWorkspaceStudy('missing')"), false);
        assert.equal(run("rememberWorkspaceStudy(''); studyShortcut()"), all);
        assert.equal(run("S.papers=[]; studyShortcut()"), '');
    }
});
test('instrument suggestions narrow authorized candidates before any external call', async () => {
    const match = require('../app/instrument-match.cjs');
    const tools = [{ id: 'a', name: 'First' }, { id: 'b', name: 'Second' }];
    const fetchBefore = globalThis.fetch;
    const requested = [];
    try {
        globalThis.fetch = async (_url, init) => {
            const payload = JSON.parse(JSON.parse(String(init?.body)).input);
            requested.push(payload.questionnaireCandidates.map((tool) => tool.id));
            return Response.json({ output: [{ type: 'message', content: [{ type: 'output_text', text: '{"variables":[]}' }] }] });
        };
        for (const toolIds of [[], ['missing'], null]) {
            await assert.rejects(match({ input: { purpose: 'sample', toolIds }, tools, apiKey: 'fixture' }), /לא נמצאו שאלונים/);
        }
        await match({ input: { purpose: 'sample', toolIds: ['b', 'missing'] }, tools, apiKey: 'fixture' });
        await match({ input: { purpose: 'sample' }, tools, apiKey: 'fixture' });
        assert.deepEqual(requested, [['b'], ['a', 'b']]);
    }
    finally {
        globalThis.fetch = fetchBefore;
    }
});
test('analysis stages add and remove model layers with the active core on top', () => {
    const render = workspace();
    const stages = ['plan', 'data', 'analysis', 'results'];
    const titles = ['תוכנית', 'נתונים', 'ניתוח', 'תוצאות'];
    for (const index of [0, 1, 2, 3, 1, 0, 3]) {
        const phase = stages[index];
        const html = render(`
      renderDataAnalysisSurface('', {phase: '${phase}', studyId: 'p1', onStage() {}});
      $('#body').innerHTML;
    `);
        assert.deepEqual(Array.from(html.matchAll(/data-layer="([^"]+)"/g), m => m[1]), stages.slice(0, index + 1));
        assert.equal(html.match(/class="prism-core"/g)?.length, 1);
        assert.ok(html.includes(`data-layer="${phase}"><i class="prism-core">`));
        assert.ok(html.includes(`class="spectral-readout">${titles[index]}</span>`));
        assert.doesNotMatch(html, /data-spectral-motion/);
    }
});
test('an ID inside an inline handler stays one string argument', () => {
    const read = workspace(false, 'he');
    for (const id of ["x');alert(1);('", '"><img src=x>', 'x&#39;y', "\\');", '$&', 'line\nbreak', '\u2028', '😀']) {
        const literal = read('inlineId(' + JSON.stringify(id) + ')');
        assert.doesNotMatch(literal, /['"<>&$\n\u2028]/);
        assert.equal(read("'" + literal + "'"), id);
    }
    for (const id of ['3f0c-9a_b', 'legacy-paper-1', 'פרק 1', 'فصل:2'])
        assert.equal(read('inlineId(' + JSON.stringify(id) + ')'), id);
});
