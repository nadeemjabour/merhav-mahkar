// Generated from app/test-ui.cts by npm run compile.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Template and view unit checks; this does not replace browser QA.
const vm = require('node:vm'), assert = require('node:assert/strict');
const nodes = new Map();
function element() {
    return {
        innerHTML: '',
        textContent: '',
        dataset: {},
        elements: {},
        style: {},
        open: false,
        classList: {
            toggle() { },
            add() { },
            remove() { },
            contains() {
                return false;
            },
        },
        append() { },
        prepend() { },
        setAttribute() { },
        hasAttribute() {
            return false;
        },
        remove() { },
        addEventListener() { },
        insertAdjacentElement() { },
        insertAdjacentHTML() { },
        querySelector() {
            return null;
        },
        querySelectorAll() {
            return [];
        },
        showModal() {
            this.open = true;
        },
        close() {
            this.open = false;
        },
    };
}
function node(selector) {
    if (!nodes.has(selector))
        nodes.set(selector, element());
    return nodes.get(selector);
}
const slots = new Set([
    '#nav',
    '#title',
    '#saved',
    '#app',
    '#body',
    '#toolsbar',
    '#modal',
    '#editor',
    '#upload',
    '#restore',
    '#workspace-project',
    '#workspace-nav-toggle',
    '#quickAdd',
]);
const doc = {
    documentElement: { lang: 'he', dir: 'rtl' },
    querySelector: (s) => (slots.has(s) ? node(s) : null),
    querySelectorAll: () => [],
    getElementById: (id) => doc.querySelector('#' + id),
    createElement: element,
    addEventListener() { },
    head: element(),
    body: element(),
};
let source = require('./render-workspace.cjs')().split('<script>')[1].split('</script>')[0];
source = source.slice(0, source.lastIndexOf('load().then('));
const ctx = vm.createContext({
    console,
    crypto: require('node:crypto').webcrypto,
    document: doc,
    location: { hostname: 'localhost', hash: '' },
    history: { replaceState() { } },
    window: { matchMedia: () => ({ matches: false, addEventListener() { } }) },
    localStorage: { getItem: () => null },
    setTimeout: () => 0,
    clearTimeout() { },
    setInterval: () => 0,
    clearInterval() { },
    Intl,
    Date,
    URL,
    FormData,
    fetch: () => {
        throw Error('Unexpected network');
    },
});
vm.runInContext(source, ctx);
vm.runInContext(`S={papers:[{id:'p1',title:'מחקר בדיקה',code:'מאמר01',language:'עברית',status:'כתיבה',work:'דרוש עדכון או תיקון',updated:now(),due:today()}],chapters:[{id:'c1',paperId:'p1',title:'מבוא',status:'הושלם',content:'תוכן',order:1}],tasks:[{id:'t1',paperId:'p1',title:'משימה',status:'לביצוע',work:'טרם התחיל',start:today(),due:today()}],notes:[{id:'n1',paperId:'p1',title:'הערה',content:'תוכן'}],files:[],tools:[],analyses:[],sources:[],opportunities:[],submissions:[],activity:[],drafts:[],rev:0};`, ctx);
for (let view of [
    'dashboard',
    'papers',
    'tasks',
    'gantt',
    'tools',
    'sources',
    'opportunities',
    'files',
    'activity',
    'settings',
    'chat',
    'analyses',
    'statistics',
]) {
    vm.runInContext(`view='${view}';paperId='';render()`, ctx);
    assert.ok(node('#body').innerHTML.length > 50, view);
}
for (let tab of ['overview', 'chapters', 'tasks', 'gantt', 'notes', 'files', 'submissions']) {
    vm.runInContext(`view='papers';paperId='p1';tab='${tab}';render()`, ctx);
    assert.ok(node('#body').innerHTML.length > 50, tab);
}
for (let k of ['papers', 'chapters', 'tasks', 'notes', 'tools', 'sources', 'opportunities', 'submissions']) {
    vm.runInContext(`edit('${k}')`, ctx);
    assert.ok(node('#modal').innerHTML.includes('שמירה'), k);
}
vm.runInContext(`S.sources=[{id:'s1',title:'מקור א',paperIds:['p1']},{id:'s2',title:'מקור ב',chapterId:'c1'}];view='sources';paperId='';render()`, ctx);
assert.ok(node('#body').innerHTML.includes('evidence-list'));
assert.ok(vm.runInContext("chapterEvidence('p1','c1').length===2", ctx));
assert.ok(vm.runInContext("chapterEvidence('other','other').length===0", ctx));
assert.ok(!source.includes('type="button" class="${cls}"') || source.includes('function action'));
console.log('PASS: all 13 workspace routes, 7 paper tabs and 8 record editor templates render. Browser interaction remains unverified.');
const run = (script) => vm.runInContext(script, ctx);
for (const slot of [
    '#chat-evidence-body',
    '#archive-bin-results',
    '#archive-export-body',
    '#backup-paper',
    '#download-paper-backup',
])
    slots.add(slot);
run(`S.sources=[
  {id:'book-1',paperId:'p1',title:'First reference'},
  {id:'book-2',paperIds:['p1'],title:'Second reference'},
  {id:'book-3',chapterId:'c1',title:'Third reference'},
  {id:'book-4',paperIds:['p1'],title:'Fourth <reference>'},
  {id:'other',paperIds:['p2'],title:'Unrelated reference'}];
  chatPaperId='p1'; chatConversation={messages:[]}; view='chat'; paperId=''; render()`);
let chatHtml = node('#body').innerHTML;
assert.match(chatHtml, /Third reference/);
assert.doesNotMatch(chatHtml, /Fourth|Unrelated/);
run('toggleChatLibrary()');
let evidence = node('#chat-evidence-body').innerHTML;
assert.match(evidence, /Fourth &lt;reference&gt;/);
assert.doesNotMatch(evidence, /Unrelated reference/);
run('toggleChatLibrary()');
assert.doesNotMatch(node('#chat-evidence-body').innerHTML, /Fourth/);
// Keep normal Enter for newlines and let IMEs commit text without accidentally sending it.
const shortcutHandler = chatHtml.match(/<textarea\b[^>]*\bonkeydown="([^"]+)"/)?.[1];
assert.ok(shortcutHandler, 'chat composer keyboard handler');
const onKey = vm.runInContext('(function(event){' + shortcutHandler + '})', ctx);
for (const [key, ctrlKey, metaKey, isComposing, shouldSend] of [
    ['Enter', false, false, false, false],
    ['Enter', true, false, false, true],
    ['Enter', false, true, false, true],
    ['Enter', true, false, true, false],
    ['a', true, false, false, false],
]) {
    let sent = false, prevented = false;
    onKey.call({
        form: {
            requestSubmit() {
                sent = true;
            },
        },
    }, {
        key,
        ctrlKey,
        metaKey,
        isComposing,
        preventDefault() {
            prevented = true;
        },
    });
    assert.equal(sent, shouldSend);
    assert.equal(prevented, shouldSend);
}
doc.documentElement.lang = 'en';
run(`S.deletedFiles=[
  {id:'deleted-1',paperId:'p1',name:'Journal <draft>.txt',deletedAt:'2026-11-01'},
  {id:'deleted-2',paperId:'p2',name:'Other notes.csv',deletedAt:'2026-11-03'}];
  S.papers.push({id:'p2',title:'Interviews'});
  view='settings'; paperId=''; render()`);
const archiveHtml = node('#body').innerHTML;
assert.match(archiveHtml, /href="\/api\/backup"/);
assert.match(archiveHtml, /Journal &lt;draft&gt;\.txt/);
run("archiveSearch('INTERVIEWS')");
assert.match(node('#archive-bin-results').innerHTML, /Other notes\.csv/);
assert.doesNotMatch(node('#archive-bin-results').innerHTML, /Journal/);
run("archiveSearch('journal')");
assert.doesNotMatch(node('#archive-bin-results').innerHTML, /Other notes/);
assert.match(node('#archive-bin-results').innerHTML, /deleted-1/);
run("archiveSearch('unmatched')");
assert.match(node('#archive-bin-results').innerHTML, /No files match this search/);
run("archiveSetScope('paper')");
assert.match(node('#archive-export-body').innerHTML, /<button\b[^>]*id="download-paper-backup"[^>]* disabled/);
const pid = 'study/סקר & 2';
node('#backup-paper').value = pid;
run('updateBackupChoice()');
assert.equal(node('#download-paper-backup').disabled, false);
let download;
doc.createElement = () => ({
    click() {
        download = this.href;
    },
    remove() { },
});
run('downloadPaperBackup()');
assert.equal(download, '/api/backup?paperId=' + encodeURIComponent(pid));
console.log('PASS: chat evidence scope and keyboard actions, archive search and scoped ZIP downloads.');
// Task filters must scope actual records, escape titles, and retain board status actions.
doc.documentElement.lang = 'en';
run(`S.tasks=[
  {id:'work-1',paperId:'p1',title:'First <task>',status:'לביצוע',priority:'גבוהה',work:'טרם התחיל',due:'2020-01-01'},
  {id:'work-2',paperId:'p2',title:'Other study',status:'הושלם',priority:'רגילה',work:'הושלם'}];
  view='tasks';paperId='';Object.assign(taskViewState(),{...emptyTaskFilters(),study:'p1',mode:'cards'});q='elsewhere';filter='global-filter';sort='due';`);
let tasksHtml = run('taskWorkspace()');
assert.match(tasksHtml, /First &lt;task&gt;/);
assert.doesNotMatch(tasksHtml, /Other study/);
assert.match(tasksHtml, /data-task-status="work-1"/);
run("taskViewState().mode='board'");
tasksHtml = run('taskWorkspace()');
assert.match(tasksHtml, /data-task="work-1"/);
assert.match(tasksHtml, /data-status="הושלם"/);
run("Object.assign(taskViewState(), {mode:'cards',category:'completed'})");
assert.doesNotMatch(run('taskWorkspace()'), /First &lt;task&gt;/);
run("taskViewState('p1').query='only inside paper'; Object.assign(taskViewState(),emptyTaskFilters())");
assert.equal(run('taskViewState().study'), '');
assert.equal(run('taskViewState().category'), '');
assert.match(run('taskWorkspace()'), /Other study/);
assert.equal(run("taskViewState('p1').query"), 'only inside paper');
assert.doesNotMatch(run("tasks('p1')"), /Other study/);
assert.equal(run('q'), 'elsewhere');
assert.equal(run('filter'), 'global-filter');
assert.equal(run('sort'), 'due');
run(`S.activity=[{id:'event-1',paperId:'p1',type:'research',important:true,date:'2026-11-01T12:00:00Z',message:'Added <study>'}];window.activityPaper='';window.activityType='';`);
assert.match(run('activityTimeline()'), /Added &lt;study&gt;/);
run("window.activityPaper='p2'");
assert.doesNotMatch(run('activityTimeline()'), /Added &lt;study&gt;/);
console.log('PASS: scoped task filters, list and board, safe task titles, and activity timeline filtering.');
// An urgent task with a dependency must recommend work the researcher can actually start.
run(`const rankedFocus = [
  {id:'blocked',title:'Blocked deadline',priority:'דחופה',dependency:'unblock',status:'לביצוע'},
  {id:'unblock',title:'Unlock research',status:'לביצוע'},
  {id:'active',title:'Started',status:'בעבודה'},
  {id:'ready',title:'Ready',status:'לביצוע'},
  {id:'done',title:'Completed',status:'הושלם',due:'2026-11-25'},
  {id:'missing',title:'Missing prerequisite',dependency:'unknown',status:'לביצוע'}
]; const orderedFocus = orderTaskFocus(rankedFocus,rankedFocus,'2026-11-27');`);
assert.equal(run("orderedFocus.slice(0,3).map(entry=>entry.task.id).join(',')"), 'unblock,active,ready');
assert.equal(run('orderedFocus[0].unblocks.id'), 'blocked');
assert.equal(run("orderedFocus.find(entry=>entry.task.id==='blocked').tone"), 'waiting');
assert.equal(run("orderedFocus.find(entry=>entry.task.id==='missing').tone"), 'waiting');
assert.equal(run('orderedFocus.at(-1).tone'), 'done');
console.log('PASS: task focus promotes actionable prerequisites and sorts finished and waiting work separately.');
run(`window.activityPaper='';window.activityLimit=20;S.activity=Array.from({length:21},(_,i)=>({id:'activity-'+i,type:'milestone',important:true,date:'2026-11-01T12:00:00Z',message:'Example event '+i}));`);
assert.equal((run('activityTimeline()').match(/class="activity-timeline-item"/g) || []).length, 20);
assert.match(run('activityTimeline()'), /Show more activity/);
run('window.activityLimit=40');
assert.equal((run('activityTimeline()').match(/class="activity-timeline-item"/g) || []).length, 21);
// Browsing the combined library must not inherit another screen's filters or alter progress.
run(`S.papers=[
  {id:'p1',code:'R1',title:'First study',status:'כתיבה',partners:'Dana, Eli',language:'עברית',updated:'2026-11-25'},
  {id:'p2',code:'R2',title:'Second study',status:'תכנון',language:'עברית',updated:'2026-11-20'}];
  S.tasks=[{id:'t1',paperId:'p1',status:'הושלם'},{id:'t2',paperId:'p1',status:'לביצוע'}];
  S.chapters=[{id:'c1',paperId:'p1',status:'הושלם'},{id:'c2',paperId:'p1',status:'כתיבה'}];
  view='dashboard';paperId='';q='unrelated-task-filter';filter='other-status';sort='due';window.paperLayout='carousel';`);
assert.equal(run('galleryPapers().length'), 2);
assert.equal(run('q'), 'unrelated-task-filter');
assert.equal(run('filter'), 'other-status');
assert.equal(run('sort'), 'due');
assert.equal(run('progress(S.papers[0]).pct'), 50);
assert.match(run('researchLibrary()'), /50%/);
run("S.opportunities=[{id:'unrelated',field:'Publication-only category'}]");
const deskHtml = run('deskLibrary.render()');
assert.match(deskHtml, /data-gallery-action="progress"/);
assert.match(deskHtml, /data-gallery-action="tasks"/);
run("S.tasks.push({id:'outside-task',paperId:'p2',title:'Other study task',status:'הושלם'})");
const deskProgressHtml = run('deskProgressDetails(S.papers[0])');
assert.match(deskProgressHtml, /data-desk-progress-state="completed"[\s\S]*?data-desk-progress-id="t1"[\s\S]*?data-desk-progress-id="c1"[\s\S]*?data-desk-progress-state="remaining"[\s\S]*?data-desk-progress-id="t2"[\s\S]*?data-desk-progress-id="c2"/);
assert.doesNotMatch(deskProgressHtml, /outside-task|Other study task/);
assert.equal((deskProgressHtml.match(/<button[^>]*data-desk-progress-item="tasks" aria-haspopup="dialog"/g) || [])
    .length, 2);
assert.equal((deskProgressHtml.match(/<button[^>]*data-desk-progress-item="chapters"/g) || []).length, 2);
assert.match(deskHtml, /value="Dana"/);
assert.match(deskHtml, /value="Eli"/);
assert.doesNotMatch(deskHtml, /Publication-only category/);
console.log('PASS: unified research desk keeps library filters isolated and progress consistent.');
// Two records can have the same title. The list, detail and follow-up actions
// must all use the selected record's ID.
run("galleryPaperId='p2'; renderWorkspaceProject()");
assert.match(node('#workspace-project').innerHTML, /value="p2" selected/);
assert.match(run('deskLibrary.render()'), /data-gallery-current="p2"/);
run("galleryPaperId=''");
const selectedPlanHtml = run(`(() => {
  const first = {id:'plan-a', paperId:'p1', type:'analysis_plan', title:'Shared title', questionText:'First question'};
  const second = {...first, id:'plan-b', paperId:'p2', questionText:'Second question'};
  const previous = analysisPlanner.selectedPlanId;
  try {
    analysisPlanner.selectedPlanId = second.id;
    return renderSavedAnalysisPlans([first, second]);
  } finally {
    analysisPlanner.selectedPlanId = previous;
  }
})()`);
assert.equal((selectedPlanHtml.match(/data-plan-row=/g) || []).length, 2);
assert.equal((selectedPlanHtml.match(/data-analysis-plan-id=/g) || []).length, 1);
assert.match(selectedPlanHtml, /data-plan-row="plan-b"[^>]+aria-current="true"/);
assert.match(selectedPlanHtml, /data-analysis-plan-id="plan-b"/);
assert.match(selectedPlanHtml, /Second question/);
assert.doesNotMatch(selectedPlanHtml, /First question/);
assert.match(selectedPlanHtml, /data-open-analysis-plan="plan-b"/);
console.log('PASS: split views keep detail, active study and plan actions on the selected record.');
/* The redesigned dashboard preserves the overall progress calculation. */
for (const [completed, total, expected] of [
    [0, 0, 0],
    [0, 4, 0],
    [2, 3, 67],
    [2, 4, 50],
    [4, 4, 100],
]) {
    run(`S.tasks=Array.from({length:${total}},(_,i)=>({id:'orb-'+i,paperId:'p1',status:i<${completed}?'הושלם':'לביצוע'}));S.chapters=[];`);
    const html = run('deskLibrary.render()');
    assert.match(html, new RegExp('role="progressbar" aria-labelledby="research-progress-overall"[^>]*aria-valuenow="' + expected + '"[^>]*--progress-fill:' + expected + '%'));
}
console.log('PASS: the overall progress bar exposes and fills to the established completion percentage.');
// Resuming writing uses the latest draft for the requested study, even after its text was cleared.
run(`S.chapters=[
  {id:'root-a',paperId:'p1',title:'Methods',content:'Saved methods A',updated:'2026-11-28',order:1},
  {id:'child-a',paperId:'p1',parentId:'root-a',title:'Participants',content:'Saved participants A',updated:'2026-11-24',order:1},
  {id:'root-b',paperId:'p2',title:'Methods',content:'Saved methods B',updated:'2026-11-25',order:1},
  {id:'child-b',paperId:'p2',parentId:'root-b',title:'Participants',content:'Saved participants B',updated:'2026-11-24',order:1}
];
S.drafts=[
  {key:'chapter-writing:p1:child-a',date:'2026-11-26',data:{content:''}},
  {key:'chapter-writing:p2:child-b',date:'2026-11-27',data:{content:'Unsaved participants B'}}
];
workspaceChapterId='';`);
assert.equal(run("preferredWritingChapter('p1').id"), 'child-a');
assert.equal(run("preferredWritingChapter('p2').id"), 'child-b');
assert.equal(run('chapterWritingPreview(S.chapters[1])'), '');
const writingHtml = run('dashboardWritingWorkbench()');
assert.match(writingHtml, /Unsaved participants B/);
assert.match(writingHtml, /data-paper="p2" data-chapter="child-b"/);
run("workspaceChapterId='child-a'");
const clearedWritingHtml = run('dashboardWritingWorkbench()');
assert.match(clearedWritingHtml, /data-paper="p1" data-chapter="child-a"/);
assert.doesNotMatch(clearedWritingHtml, /Saved participants A|Unsaved participants B/);
console.log('PASS: Continue writing and the desk reopen the correct chapter drafts across studies.');
run(`S.analyses=[
  {id:'plan-a',type:'analysis_plan',paperId:'p1',updated:'2026-11-27',statisticsTest:'pearson'},
  {id:'plan-b',type:'analysis_plan',paperId:'p2',updated:'2026-11-27',statisticsTest:'welch'}
];
setStatisticsWorkspacePlan('plan-a');
statisticsDraft.savedFileId='csv-a';
setStatisticsWorkspacePlan('plan-a');`);
assert.equal(run('statisticsDraft.savedFileId'), 'csv-a');
run("S.analyses[0].updated='2026-11-28'; setStatisticsWorkspacePlan('plan-a')");
assert.equal(run('statisticsDraft.savedFileId'), '');
run("setStatisticsWorkspacePlan('plan-b')");
assert.equal(run('statisticsDraft.paperId'), 'p2');
assert.equal(run('statisticsPlan().statisticsTest'), 'welch');
run("setStatisticsWorkspacePlan('', 'p1'); view='analyses'; paperId=''; render()");
assert.equal(run('statisticsDraft.paperId'), 'p1');
const analysisNav = node('#nav').innerHTML;
assert.equal((analysisNav.match(/<button /g) || []).length, 8);
for (const area of ['opportunities', 'activity', 'settings']) {
    assert.ok(analysisNav.includes('data-workspace-section="' + area + '"'));
}
assert.match(analysisNav, /data-statistics="true"[^>]*aria-current="page"/);
assert.match(node('#body').innerHTML, /data-stage="plan"[\s\S]*data-spectral-stage="results"/);
console.log('PASS: the unified analysis entry preserves files only for the same unchanged plan.');
// The study shown in the carousel can differ from the first study in the sidebar.
slots.add('.research-gallery[data-gallery-current]');
slots.add('#workspace-project select');
node('.research-gallery[data-gallery-current]').dataset.galleryCurrent = 'p2';
node('#workspace-project select').value = 'p1';
assert.equal(run("view='dashboard';paperId='';currentChatStudy()"), 'p2');
assert.equal(run("view='papers';paperId='p1';currentChatStudy()"), 'p1');
assert.equal(run("view='chat';chatPaperId='p2';currentChatStudy()"), 'p2');
assert.equal(run("chatPaperId='';currentChatStudy()"), '');
assert.equal(run("chatAssistantPrompt(undefined,'תסכם לי')"), '');
for (const question of [
    'תעשה לי משימות',
    'תפתח לי משימה חדשה',
    'תכתוב לי מבוא',
    'Please add a task',
    'اكتب مسودة',
]) {
    assert.equal(run(`requestsChatWriting(${JSON.stringify(question)})`), true, question);
}
for (const question of ['תפתח לי את המשימות', 'תסכם לי', 'Which tasks are open?']) {
    assert.equal(run(`requestsChatWriting(${JSON.stringify(question)})`), false, question);
}
const prompt = run("chatAssistantPrompt({id:'p2',title:'Private title',abstract:'Private abstract'},'כתוב לי טיוטה')");
assert.match(prompt, /\{"research_project_id":"p2"\}/);
assert.match(prompt, /כתוב לי טיוטה/);
assert.doesNotMatch(prompt, /p1|Private/);
console.log('PASS: research assistant handoff carries only the chosen ID and request; reading and writing intents stay distinct.');
run(`S.papers=[{id:'a',title:'Study A'},{id:'b',title:'Study B'}]; S.chapters=[{id:'ca',paperId:'a',title:'Chapter A'},{id:'cb',paperId:'b',title:'Chapter B'}];
S.sources=[{id:'sa',chapterId:'ca',title:'Chapter-only citation'},{id:'sb',chapterId:'cb',title:'Study B citation'}];
S.files=[{id:'fa',chapterId:'ca',name:'Chapter-only file.csv'},{id:'fb',chapterId:'cb',name:'Study B file.csv'},{id:'internal',chapterId:'ca',name:'Internal sample.csv',sensitive:true}];`);
const overview = run('researchOverview(S.papers[0],null)');
assert.match(overview, /Chapter-only citation/);
assert.match(overview, /Chapter-only file/);
assert.doesNotMatch(overview, /Study B citation|Study B file|Internal sample/);
const cabinet = run("files('', {study:'a'})");
assert.match(cabinet, /Chapter-only file/);
assert.doesNotMatch(cabinet, /Study B file|Internal sample/);
function recoverForm(confirmOverwrite) {
    const form = {
        elements: {
            title: { value: 'Server title' },
            notes: { value: 'Original notes' },
            goal: { value: 'Updated goal' },
        },
    };
    ctx.recoveryForm = form;
    const questions = [];
    ctx.window.confirm = (message) => {
        questions.push(message);
        return confirmOverwrite;
    };
    run(`restoreDraftFields(recoveryForm,
    {data:{title:'Draft title',notes:'Draft notes',goal:'Old goal'},initialValues:{title:'Old title',notes:'Original notes',goal:'Old goal'}},
    [['title','Title'],['notes','Notes'],['goal','Goal']],{title:'Server title',notes:'Original notes',goal:'Updated goal'})`);
    assert.equal(questions.length, 1);
    assert.match(questions[0], /Server title.*Draft title/);
    assert.equal(form.elements.title.value, confirmOverwrite ? 'Draft title' : 'Server title');
    assert.equal(form.elements.notes.value, 'Draft notes');
    assert.equal(form.elements.goal.value, 'Updated goal');
}
recoverForm(false);
recoverForm(true);
console.log('PASS: chapter-linked project materials and concurrent form draft recovery.');
run("paperId=''; S.drafts=[]; articleAwareEdit('sources',null,{paperIds:['a']})");
const draftA = node('#editor').dataset.draftKey;
run("articleAwareEdit('sources',null,{paperIds:['b']})");
assert.notEqual(node('#editor').dataset.draftKey, draftA);
run("articleAwareEdit('sources',null,{})");
assert.equal(node('#editor').dataset.draftKey, 'sources:new:');
(async () => {
    // Drive the actual form submit handler through a failed save and a retry.
    run("paperId=''; S.notes=[]; S.papers=[{id:'a',title:'Example'}]; view='dashboard'; baseEdit('notes',null,{paperId:'a'})");
    const form = node('#editor');
    const fields = [
        ['title', 'Offline note'],
        ['content', 'Original wording'],
        ['paperId', 'a'],
    ];
    ctx.FormData = class extends Map {
        constructor() {
            super(fields);
        }
    };
    ctx.attempts = [];
    run(`queuedMutation = async (url,payload) => {
    attempts.push(payload.data.id);
    if (attempts.length===1) throw Error('Synthetic temporary save failure');
    return {...S,rev:S.rev+1,notes:[payload.data]};
  }; render=()=>{}; toast=()=>{};`);
    await form.onsubmit({ preventDefault() { }, target: form });
    assert.equal(run('S.notes.length'), 0);
    assert.equal(node('#modal').open, true);
    await form.onsubmit({ preventDefault() { }, target: form });
    assert.equal(ctx.attempts[0], ctx.attempts[1]);
    assert.equal(run('S.notes[0].content'), 'Original wording');
    assert.equal(node('#modal').open, false);
    console.log('PASS: scoped new-record drafts, rejected form save, stable-ID retry and server-confirmed record.');
})().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
