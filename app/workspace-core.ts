// Only pass interface copy or a controlled option label here. Research records keep their own language.
function uiText(source: string) {
  return window.MerhavUI ? window.MerhavUI.t(source) : source;
}
function uiLocale() {
  return { he: 'he-IL', ar: 'ar', en: 'en' }[window.MerhavUI?.language] || 'he-IL';
}
let workspaceMonitor: ReturnType<typeof startWorkspaceMonitor>;
// A tab keeps the account that rendered it, even after another tab changes the session cookie.
const privateSessionChannel = (() => {
  if (typeof document === 'undefined') return;
  const scope = document.querySelector<HTMLElement>('[data-private-workspace]')?.dataset?.writingDraftScope;
  if (!scope) return;
  const request = window.fetch.bind(window);
  const resetAccount = () => {
    workspaceMonitor?.stop();
    location.replace('/');
  };
  window.fetch = async (input, options) => {
    const url = new URL(input instanceof Request ? input.url : input, location.href);
    if (url.origin === location.origin && url.pathname === '/auth/logout') workspaceMonitor?.stop();
    if (url.origin !== location.origin || !url.pathname.startsWith('/api/')) return request(input, options);
    const headers = new Headers(options?.headers ?? (input instanceof Request ? input.headers : undefined));
    headers.set('X-Research-Scope', scope);
    const method = options?.method ?? (input instanceof Request ? input.method : 'GET');
    const release = method.toUpperCase() === 'POST' ? workspaceMonitor?.holdWrite() : undefined;
    try {
      const response = await request(input, { ...options, headers, redirect: 'error' });
      if (!options?.signal?.aborted && response.headers.get('X-Research-Account-Changed') === '1')
        resetAccount();
      return response;
    } finally {
      release?.();
    }
  };
  window.addEventListener('pageshow', event => { if (event.persisted) location.replace('/'); });
  if (typeof BroadcastChannel === 'undefined') return;
  const channel = new BroadcastChannel('research-workspace-session');
  channel.onmessage = event => {
    if (event.data !== scope) resetAccount();
  };
  channel.postMessage(scope);
  return channel;
})();

function recordDraftPrefix() {
  const scope = document.querySelector<HTMLElement>('[data-writing-draft-scope]')?.dataset?.writingDraftScope;
  return 'postdoc-draft:' + (scope ? scope + ':' : '');
}

let S: WorkspaceState,
  view = 'dashboard',
  paperId = '',
  tab = 'overview',
  q = '',
  filter = '',
  sort = 'updated',
  storage = '';
const $: WorkspaceSelector = ((s: string) => document.querySelector(s)) as WorkspaceSelector,
  esc = (s: unknown) =>
    String(s ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
    ),
  // An ID inside a quoted string in an inline handler. HTML escaping is not enough there:
  // the browser decodes &#39; back to a quote before it runs the handler.
  inlineId = (id: unknown) =>
    String(id ?? '').replace(
      /[^A-Za-z0-9 _.:@/\-\u0590-\u05ff\u0600-\u06ff]/g,
      (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'),
    ),
  uid = () => crypto.randomUUID(),
  now = () => new Date().toISOString(),
  calendarOptions: Intl.DateTimeFormatOptions = {
    timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit',
  },
  optimizedOpening = typeof workspaceOpening !== 'undefined',
  calendarFormatter = optimizedOpening ? new Intl.DateTimeFormat('en-CA', calendarOptions) : undefined,
  dateFormatters = new Map<string, Intl.DateTimeFormat>(),
  today = () => (calendarFormatter ?? new Intl.DateTimeFormat('en-CA', calendarOptions)).format(new Date()),
  date = (value?: string) => {
    if (!value) return uiText('לא הוזן');
    const instant = new Date(value);
    const locale = uiLocale();
    if (!optimizedOpening || !Number.isFinite(instant.getTime()))
      return instant.toLocaleDateString(locale, { timeZone: 'Asia/Jerusalem' });
    let formatter = dateFormatters.get(locale);
    if (!formatter) {
      formatter = new Intl.DateTimeFormat(locale, { timeZone: 'Asia/Jerusalem' });
      dateFormatters.set(locale, formatter);
    }
    return formatter.format(instant);
  };
const statuses = [
    'רעיון',
    'תכנון',
    'איסוף נתונים',
    'ניתוח',
    'כתיבה',
    'בבדיקת שותפים',
    'הוגש',
    'בתיקונים',
    'התקבל',
    'פורסם',
  ],
  work = ['טרם התחיל', 'נדרשת עבודה משמעותית', 'דרוש עדכון או תיקון', 'הושלם'],
  colors = ['gray', 'red', 'orange', 'green'],
  taskstates = ['לביצוע', 'בעבודה', 'ממתין לשותף', 'הושלם'],
  priority = ['רגילה', 'גבוהה', 'דחופה'],
  cats = ['טיוטות ופרקים', 'מקורות', 'כלי מחקר', 'נתונים וניתוח', 'הגשות'];
const menus: Record<string, string> = {
  dashboard: '◫  שולחן המחקר',
  papers: '▤  המחקרים שלי',
  tasks: '☑  משימות',
  gantt: '▥  גאנט מחקרים',
  tools: '⚒  מאגר כלי מחקר',
  sources: '▧  מקורות וקריאה',
  opportunities: '◎  הזדמנויות לפרסום',
  files: '▱  קבצים וגרסאות',
  activity: '◷  יומן פעילות',
  settings: '⚙  שמירה וגיבוי',
};
function api(url: `/api/qualitative-categories?${string}`):Promise<import('../contracts/qualitative-categories.js').CategoryResult>;
function api(url: `/api/qualitative-themes?${string}`):Promise<import('../contracts/qualitative-themes.js').ThemeResult>;
function api(url: `/api/qualitative-reports?${string}`):Promise<import('../contracts/qualitative-reports.js').ReportResult>;
function api(url: `/api/qualitative-coding?${string}`):Promise<import('../contracts/qualitative-coding.js').CodingResult>;
function api(url: `/api/qualitative-interviews?${string}`):Promise<InterviewResult>;
function api(url: '/api/chat' | `/api/chat?paperId=${string}`, data?: object): Promise<ChatConversation>;
function api(url: '/api/session', data: object): Promise<{ state: WorkspaceState; outputs: WorkspaceFile[] }>;
function api(
  url: '/api/export-writing',
  data: object,
): Promise<{ state: WorkspaceState; file: WorkspaceFile }>;
function api(url: '/auth/logout', data: object): Promise<{redirect?:string}>;
function api(url: '/api/open-window', data: object): Promise<{ browser: string }>;
function api(url: string, data?: object): Promise<WorkspaceState>;
async function api(url: string, data?: object): Promise<unknown> {
  return workspaceRequest(url, {
    ...(data
      ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }
      : {}),
    signal: AbortSignal.timeout(30000),
  }, 'השמירה נכשלה');
}
let mutationQueue: Promise<void | WorkspaceState> = Promise.resolve();
function queuedMutation(url:'/api/qualitative-categories',data:import('../contracts/qualitative-categories.js').CategorySave):
  Promise<import('../contracts/qualitative-categories.js').CategoryResult & {state:WorkspaceState}>;
function queuedMutation(url:'/api/qualitative-themes',data:import('../contracts/qualitative-themes.js').ThemeSave):
  Promise<import('../contracts/qualitative-themes.js').ThemeResult & {state:WorkspaceState}>;
function queuedMutation(url:'/api/qualitative-reports',data:import('../contracts/qualitative-reports.js').ReportSave):
  Promise<import('../contracts/qualitative-reports.js').ReportResult & {state:WorkspaceState}>;
function queuedMutation(url:'/api/qualitative-coding',data:import('../contracts/qualitative-coding.js').CodingSave):
  Promise<import('../contracts/qualitative-coding.js').CodingResult & {state:WorkspaceState}>;
function queuedMutation(url:"/api/qualitative-interviews",data:object):Promise<InterviewResult & {state:WorkspaceState}>;
function queuedMutation(url:'/api/upload', data:object):Promise<WorkspaceState | AttachmentReply>;
function queuedMutation(url:string,data:object):Promise<WorkspaceState>;
function queuedMutation(url: string, data: object):Promise<unknown> {
  let job = mutationQueue.catch(() => {}).then(() => api(url, data));
  mutationQueue = job;
  return job;
}
function acceptSavedState(state: WorkspaceState) {
  if (!S || state.rev >= S.rev) S = state;
}
function toast(s: string, error = false) {
  let t = document.createElement('div');
  t.className = 'toast' + (error ? ' error' : '');
  t.textContent = s;
  document.body.append(t);
  setTimeout(() => t.remove(), error ? 12000 : 4500);
}
async function load() {
  const opening = typeof workspaceOpening !== 'undefined' ? workspaceOpening.takeSnapshot() : undefined;
  try {
    let version: string | null = null;
    let hasProgress = false;
    const reply = await workspaceRequest<WorkspaceState | {state:WorkspaceState; interviewCounts:unknown}>(
      '/api/state', { signal: AbortSignal.timeout(30000) }, 'השמירה נכשלה',
      response => {
        version = response.headers.get('X-Research-State-Version');
        hasProgress = !!opening && response.headers.get('X-Research-Progress') === '1';
      },
      opening,
    );
    let r: WorkspaceState;
    if (hasProgress && 'state' in reply) {
      r = workspaceOpening.unpack(reply);
    } else if ('papers' in reply && Array.isArray(reply.papers)) {
      r = reply;
    } else throw Error(uiText('התקבלה תשובה לא תקינה מהשרת. נסו שוב.'));
    storage = r.storage!;
    delete r.storage;
    S = r;
    restoreWorkspaceStudy();
    unsavedWorkspace = false;
    if (!optimizedOpening || !location.hash) render();
    workspaceMonitor?.stop();
    if (version) workspaceMonitor = startWorkspaceMonitor(version, () => S.rev, presentWorkspaceChange);
  } catch (e) {
    toast((e as Error).message, true);
    if (opening && !S) workspaceOpening.retry($('#app'), () => location.reload());
  }
}
let saving = false;
let unsavedWorkspace = false;
async function persist() {
  if (saving) throw Error(uiText('שמירה קודמת עדיין מתבצעת'));
  saving = true;
  unsavedWorkspace = true;
  try {
    S = await api('/api/state', { state: S, rev: S.rev });
    unsavedWorkspace = false;
    $('#saved').textContent = uiText('נשמר במחשב · ') + new Date().toLocaleTimeString(uiLocale());
    return true;
  } catch (e) {
    toast((e as Error).message + uiText(' התוכן נשאר בחלון זה. ניתן לנסות שוב.'), true);
    throw e;
  } finally {
    saving = false;
  }
}
function go(v: string, studyId?: string, options?: NavigationOptions): void | Promise<void>;
function go(v: string) {
  if (v === 'papers') v = 'dashboard';
  if (v === 'gantt') {
    v = 'tasks';
    taskViewState().mode = 'timeline';
  } else if (v === 'tasks') {
    // Dashboard shortcuts open a pre-filtered list.
    const tasks = taskViewState();
    tasks.mode = tasks.range === 'הכול' ? 'agenda' : 'cards';
  }
  if (v === 'chat') return openResearchChat();
  view = v;
  paperId = '';
  q = '';
  filter = '';
  render();
}
function openPaper(id: string, section = 'overview') {
  galleryPaperId = paperId = id;
  view = 'papers';
  tab = section;
  q = filter = '';
  render();
}
function displayChoice(value: string | undefined, choices: readonly string[], fallback = 'לא הוזן') {
  return value ? (choices.includes(value) ? uiText(value) : value) : uiText(fallback);
}
function badge(s: string | undefined) {
  return `<span class="tag ${colors[work.indexOf(s!)] || 'gray'}">${esc(displayChoice(s, work))}</span>`;
}
function overdue(t: Pick<WorkspaceTask, 'status' | 'due'>) {
  return t.due && taskOverdueAt(t, today());
}
function late(t: Pick<WorkspaceTask, 'status' | 'due'>) {
  return overdue(t) ? '<span class="late">' + uiText('◷ באיחור') + '</span>' : '';
}
function pname(id?: string) {
  return S.papers.find((p) => p.id === id)?.title || uiText('כללי');
}
function researchProgress(paper: DashboardPaper) {
  return summarizeOverallProgress(paper.id, S);
}

function progress(paper: DashboardPaper) {
  const { n, total, pct } = researchProgress(paper);
  return { n, total, pct };
}

function next(p: DashboardPaper, fallback = 'טרם הוגדרה משימה הבאה') {
  return (
    S.tasks
      .filter((x) => x.paperId === p.id && x.status !== 'הושלם')
      .sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999'))[0]?.title || fallback
  );
}
function empty(s = 'אין רשומות עדיין. הוסיפו רשומה כדי להתחיל.') {
  return `<div class="empty">${uiText(s)}</div>`;
}
function action(label: string, js: string, cls = '') {
  return `<button type="button" class="${cls}" onclick="${js}">${uiText(label)}</button>`;
}
function workspaceToolbar(extra = '') {
  return `<div class="toolbar"><input aria-label="${uiText('חיפוש')}" placeholder="${uiText('חיפוש ברשומות…')}" value="${esc(q)}" oninput="q=this.value;renderBody()"><select aria-label="${uiText('סינון')}" onchange="filter=this.value;renderBody()"><option value="">${uiText('כל הרשומות')}</option>${extra}</select><select aria-label="${uiText('מיון')}" onchange="sort=this.value;renderBody()"><option value="updated">${uiText('עדכון אחרון')}</option><option value="title" ${sort === 'title' ? 'selected' : ''}>${uiText('שם')}</option><option value="due" ${sort === 'due' ? 'selected' : ''}>${uiText('מועד יעד')}</option></select></div>`;
}
function opts(values: readonly string[], localize = true) {
  return values
    .map(
      (value) =>
        `<option value="${esc(value)}" ${filter === value ? 'selected' : ''}>${esc(localize ? uiText(value) : value)}</option>`,
    )
    .join('');
}
function workspaceFilterOptions() {
  const predefined = [...statuses, ...priority];
  const custom = [
    ...new Set(
      [
        ...S.papers.map((p) => p.topic),
        ...S.papers.flatMap((p) => ((p.partners || '') as string).split(',')),
        ...S.opportunities.map((o) => o.field),
      ].filter(Boolean) as string[],
    ),
  ];
  return (
    opts(predefined) +
    opts(
      custom.filter((value) => !predefined.includes(value) || value !== uiText(value)),
      false,
    )
  );
}
function uiPaperLanguage(value: string | undefined) {
  const names: Record<string, string> = {
    'עברית': 'עברית',
    'العربية': 'ערבית',
    'ערבית': 'ערבית',
    'English': 'אנגלית',
    'אנגלית': 'אנגלית',
  };
  return window.MerhavUI && window.MerhavUI.language !== 'he' && Object.hasOwn(names, value!)
    ? uiText(names[value!])
    : value;
}
function matches(x: object) {
  return (
    JSON.stringify(x).toLowerCase().includes(q.toLowerCase()) &&
    (!filter || Object.values(x).some((v) => (Array.isArray(v) ? v.includes(filter) : v === filter)))
  );
}
function sorted<T extends { title?: string; name?: string; due?: string; date?: string; updated?: string }>(
  a: T[],
) {
  return a
    .filter(matches)
    .sort((a, b) =>
      sort === 'title'
        ? (a.title || a.name || '').localeCompare(b.title || b.name || '', 'he')
        : sort === 'due'
          ? (a.due || '9999').localeCompare(b.due || '9999')
          : (b.updated || b.date || '').localeCompare(a.updated || a.date || ''),
    );
}
menus.library = '▧  ספריית המחקר';
const workspaceNavigation = [
  'dashboard', 'tasks', 'library', 'statistics', 'chat',
  'opportunities', 'activity', 'settings',
];
let hostedStatisticsView: HostedStatistics | undefined;

function selectWorkspaceArea(key: string) {
  if (key !== 'statistics') return go(key);
  if (!['statistics', 'analyses', 'qualitative'].includes(view)) return go('analyses');
  const toggle = $('#workspace-nav-toggle');
  if (toggle?.getAttribute('aria-expanded') === 'true') toggleWorkspaceMenu(toggle);
}

function workspaceNavigationButton(key: string, inLibrary: boolean) {
  const item = menus[key];
  const label = uiText(key === 'statistics' ? 'נתונים וניתוח' : item.slice(3));
  const active =
    view === key ||
    (key === 'dashboard' && view === 'papers') ||
    (key === 'library' && inLibrary) ||
    (key === 'statistics' && ['analyses', 'qualitative'].includes(view));
  const marker = key === 'statistics' ? 'data-statistics="true"' : 'data-workspace-section="' + key + '"';
  const icon = workspaceIcon(
    key === 'library' ? 'sources' : key === 'statistics' ? 'analyses' : key,
    item[0],
  );
  return `<button type="button" ${marker} class="${active ? 'active' : ''}" ${active ? 'aria-current="page"' : ''} aria-label="${esc(label)}" onclick="selectWorkspaceArea('${key}')"><span class="nav-category-icon" aria-hidden="true">${icon}</span><span class="nav-category-label">${esc(label)}</span></button>`;
}

function render() {
  if (activeStudyId && !S.papers.some(p => p.id === activeStudyId)) rememberWorkspaceStudy('');
  releaseWorkspacePageBanner?.();
  releaseWorkspacePageBanner = undefined;
  document.body.classList.toggle('workspace-nav-open', false);
  $('#workspace-nav-toggle')?.setAttribute?.('aria-expanded', 'false');
  document.body.classList.toggle('task-page', view === 'tasks' && !paperId);
  syncWorkspaceRail?.();
  document.body.classList.toggle('dashboard-view', view === 'dashboard' && !paperId);
  if (view !== 'statistics') $('#statistics-top-assistant')?.remove();

  const inLibrary = !paperId && materialsLibrarySections.includes(view);
  $('#nav').innerHTML = workspaceNavigation
    .filter((key) => menus[key])
    .map((key) => workspaceNavigationButton(key, inLibrary))
    .join('');
  $('#title').textContent = paperId
    ? S.papers.find((paper) => paper.id === paperId)?.title!
    : uiText(menus[view].slice(3));
  $('#saved').textContent = uiText('שמירה מקומית');
  if (view !== 'tasks' || paperId) renderWorkspaceProject();
  $('#app').innerHTML =
    (inLibrary ? renderMaterialsNavigation(view) : workspacePageBanner(paperId ? '' : view)) +
    '<div id="toolsbar"></div><div id="body"></div>';
  mountWorkspacePageBanner();
  if (!paperId) {
    if (view === 'papers') $('#toolsbar').innerHTML = workspaceToolbar(workspaceFilterOptions());
  }
  renderBody();
  hostedStatisticsView?.updateChrome(view === 'statistics');
}

// Resolve the renderer at call time because some feature modules extend the
// original functions.
const workspaceViews: Record<string, () => string> = {
  dashboard: () => dashboard(),
  papers: () => researchLibrary(),
  sources: () => sourceLibrary.render(S.sources, S.files, { study: libraryStudyId }),
  files: () => files('', { study: libraryStudyId }),
  gantt: () => ganttView.render(ganttWorkspaceData()),
  tools: () => instrumentRegistry(libraryStudyId),
  analyses: () => records('analyses'),
  opportunities: () => records('opportunities'),
  activity: () => renderActivityTab(),
  chat: () => researchChat(),
  settings: () => backupCenter(),
};

function ganttWorkspaceData(scope = '') {
  return { scope, tasks: S.tasks, papers: S.papers };
}

function renderBody() {
  const topLevel = !paperId;
  disposeResearchVoicePanel();
  if ((!topLevel || view !== 'chat') && (voiceActive || voiceSession || researchSpeech)) {
    stopVoice();
    stopSpeech(false);
  }
  document.body.classList.toggle('gantt-page', topLevel && view === 'gantt');
  disposeTaskOrbit();

  if (topLevel && typeof workspaceOpening !== 'undefined' && !workspaceOpening.ensureView(view)) return;
  if (view === 'statistics') {
    document.body.classList.remove('workspace-sticky');
    updateHostedStorageLabel();
    if (hostedStatisticsView && !statisticsPlan()) hostedStatisticsView.render();
    else renderStatistics();
    return;
  }
  if (topLevel && view === 'analyses') {
    const planning = workspaceViews.analyses();
    renderDataAnalysisSurface(planning, {
      phase: 'plan',
      studyId: analysisPlanner.draft?.paperId,
      onStage: changeDataAnalysisStage,
      busy: analysisPlanner.saving,
    });
    bindAnalysisPlanning($('#body').querySelector<HTMLElement>('.analysis-planner')!);
    updateHostedStorageLabel();
    return;
  }
  if (topLevel && view === 'qualitative') {
    renderQualitativeWorkspace();
    updateHostedStorageLabel();
    return;
  }
  if (topLevel && view === 'tasks') {
    document.body.classList.remove('workspace-sticky');
    renderWorkspaceProject();
    renderTaskWorkbench();
    updateHostedStorageLabel();
    return;
  }

  S.requirements ??= [];
  const renderView = Object.hasOwn(workspaceViews, view) ? workspaceViews[view] : () => records(view);
  const writingChapter = currentWritingChapter();
  const content = $('#body');
  if (writingChapter) {
    const research = S.papers.find((item) => item.id === writingChapter.paperId);
    document.body.classList.remove('workspace-sticky');
    content.innerHTML = renderChapterWriting(
      research!,
      writingChapter,
      chapterWritingPreview(writingChapter),
    );
    bindChapterWriting(content.firstElementChild as HTMLElement, research!, writingChapter);
    updateHostedStorageLabel();
    return;
  }
  content.innerHTML = topLevel ? renderView() : paper();
  bindWorkspaceBody(content, topLevel);
}

function bindWorkspaceBody(content: HTMLElement, topLevel: boolean) {
  if (topLevel && view === 'chat') bindResearchVoicePanel(content);
  if (topLevel && view === 'sources') {
    sourceLibrary.bind($('#body').querySelector<HTMLElement>('.source-library-workspace')!, {
      sources: S.sources,
      files: S.files,
      study: libraryStudyId,
      openEditor: (id) => edit('sources', id, libraryStudyId ? { paperIds: [libraryStudyId] } : {}),
      openPreview: openEvidenceSheet,
    });
  }
  if (topLevel && view === 'activity')
    bindActivityTimeline(content.querySelector<HTMLElement>('.activity-log')!);
  if (topLevel && view === 'opportunities')
    bindPublicationOpportunities(content.querySelector<HTMLElement>('.publication-workspace')!);
  if (topLevel && view === 'tools')
    bindInstrumentRegistry(content.querySelector<HTMLElement>('.instrument-studio')!, libraryStudyId);
  const cabinet = content.querySelector<HTMLElement>('.file-cabinet');
  if (cabinet)
    mountFileCabinet(cabinet, paperId, topLevel && view === 'files' ? { study: libraryStudyId } : undefined);
  bindTaskWorkspace($('#body').querySelector<HTMLElement>('.task-workspace'));
  mountTaskTimeline($('#body').querySelector<HTMLElement>('.research-gantt'), paperId);
  applyWorkspaceWorkflows();
  enhanceResearchRegistry();
  deskLibrary.bind($('.desk-library'));
}

function paperCard(p: DashboardPaper) {
  let v = progress(p);
  return `<article class="card research-card"><div class="row"><span class="eyebrow">${esc(p.code)}</span>${badge(p.work)}${late(p)}</div><h2 title="${esc(p.title)}"><a href="#" onclick="openPaper('${inlineId(p.id)}');return false">${esc(p.title)}</a></h2><div class="muted">${esc(p.topic || uiText('נושא לא הוזן'))} · ${esc(uiPaperLanguage(p.language))}<br>${esc(p.partners || uiText('שותפים לא הוזנו'))}</div><p>${esc(displayChoice(p.status, statuses))} ${uiText('· יעד')} ${date(p.due)}</p><progress value="${v.pct}" max="100"></progress><div class="muted">${v.n}/${v.total} ${uiText('משימות ופרקים הושלמו')} ${v.total ? '· ' + v.pct + '%' : ''}</div><p>${uiText('הצעד הבא:')} ${esc(next(p, uiText('טרם הוגדרה משימה הבאה')))}</p><div class="card-actions">${action(uiText('פתיחת מחקר ←'), `openPaper('${inlineId(p.id)}')`)}${action(uiText('✎ עריכת מחקר'), `edit('papers','${inlineId(p.id)}')`, 'edit-action')}<span class="card-update">${uiText('עודכן')} ${date(p.updated)}</span></div></article>`;
}
async function openAppWindow() {
  try {
    let result = await api('/api/open-window', {});
    toast(uiText('האפליקציה נפתחה בחלון נפרד ב־') + (window.MerhavUI?.language === 'he' ? '' : ' ') + result.browser);
  } catch (e) {
    toast((e as Error).message, true);
  }
}
