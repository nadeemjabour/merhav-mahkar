// Generated from app/views/tasks.ts by npm run compile.
Object.assign(window.MerhavMessages ||= {}, {
    'תצוגת משימות': ['Task view', 'عرض المهام'],
});
const taskRanges = ['הכול', 'היום', 'השבוע', 'באיחור', 'ממתין לשותף'];
const taskViewStates = new Map();
function emptyTaskFilters() {
    return { study: '', query: '', range: 'הכול', priority: '', category: '', sort: 'updated' };
}
function taskViewState(scope = '') {
    if (!taskViewStates.has(scope)) {
        taskViewStates.set(scope, { ...emptyTaskFilters(), mode: scope ? 'cards' : 'deck' });
    }
    return taskViewStates.get(scope);
}
function taskViewRows(allTasks, scope, state) {
    const study = scope || state.study;
    const todayDate = today();
    const end = dayPlus(todayDate, 7);
    const term = state.query.trim().normalize().toLocaleLowerCase();
    const open = (task) => task.status !== 'הושלם';
    const important = (task) => open(task) && ['גבוהה', 'דחופה'].includes(task.priority);
    const scoped = allTasks.filter(task => {
        if (study && task.paperId !== study)
            return false;
        if (state.priority && task.priority !== state.priority)
            return false;
        if (term && !JSON.stringify(task).normalize().toLocaleLowerCase().includes(term))
            return false;
        if (state.range === 'היום')
            return task.due === todayDate;
        if (state.range === 'השבוע')
            return open(task) && task.due >= todayDate && task.due <= end;
        if (state.range === 'באיחור')
            return overdue(task);
        if (state.range === 'ממתין לשותף')
            return task.status === state.range;
        return true;
    });
    const groups = {
        pending: scoped.filter(open),
        high: scoped.filter(important),
        completed: scoped.filter(task => !open(task)),
        overdue: scoped.filter(overdue)
    };
    const rows = groups[state.category] || scoped;
    rows.sort((a, b) => state.sort === 'title'
        ? String(a.title || '').localeCompare(String(b.title || ''), uiLocale())
        : state.sort === 'due'
            ? String(a.due || '9999').localeCompare(String(b.due || '9999'))
            : String(b.updated || b.date || '').localeCompare(String(a.updated || a.date || '')));
    return { rows, count: Object.fromEntries(Object.entries(groups).map(([key, list]) => [key, list.length])) };
}
function taskOptions(values, current) {
    return values.map(value => `<option value="${esc(value)}" ${value === current ? 'selected' : ''}>${esc(uiText(value))}</option>`).join('');
}
function taskStudyOptions(current) {
    return S.papers.map(paper => `<option value="${esc(paper.id)}" ${paper.id === current ? 'selected' : ''}>${esc([paper.code, paper.title].filter(Boolean).join(' — '))}</option>`).join('');
}
function taskCard(task, draggable = true) {
    const dependency = S.tasks.find(item => item.id === task.dependency);
    return `<div class="task${urgentNear(task) ? ' urgent-near' : ''}"${draggable ? ' draggable="true" data-task="' + esc(task.id) + '"' : ''} data-task-open="${esc(task.id)}" tabindex="0" role="button">
    ${urgentTag(task)}<strong dir="auto">${esc(task.title)}</strong><p class="muted">${esc(pname(task.paperId))} · ${esc(task.owner || uiText('אחראי לא הוזן'))}</p>
    <span class="tag">${esc(displayChoice(task.priority, priority, 'רגילה'))}</span>${badge(task.work)}${late(task)}
    <p class="muted">${esc(date(task.start))} – ${esc(date(task.due))}<br>${uiText('תלות:')} ${esc(dependency?.title || uiText('אין'))}</p></div>`;
}
function taskBoard(rows) {
    return `<div class="kanban task-board">${taskstates.map(status => `<section class="column" data-status="${esc(status)}"><h3>${esc(uiText(status))}</h3>${rows.filter(task => task.status === status).map(task => taskCard(task)).join('')}</section>`).join('')}</div>`;
}
function researchTaskCard(task, index) {
    const paper = S.papers.find(item => item.id === task.paperId);
    const dependency = S.tasks.find(item => item.id === task.dependency);
    return `<article class="research-task-card${urgentNear(task) ? ' urgent-near' : ''}">
    ${urgentTag(task)}<div class="chapter-topline"><span class="chapter-number">${uiText('משימה')} ${String(index + 1).padStart(2, '0')}</span><span class="tag">${esc(displayChoice(task.priority, priority, 'רגילה'))}</span></div>
    <h3>${esc(task.title)}</h3><p class="task-article" title="${esc(pname(task.paperId))}">${esc(paper?.code || uiText('כללי'))}</p>
    <div class="task-facts"><span>${uiText('אחראי:')} ${esc(task.owner || uiText('לא הוזן'))}</span><span>${uiText('יעד:')} ${esc(date(task.due))} ${late(task)}</span></div>
    <div class="row">${badge(task.work)}<span class="muted">${uiText('תלות:')} ${esc(dependency?.title || uiText('אין'))}</span></div>
    <div class="task-card-footer"><button type="button" class="primary" data-task-open="${esc(task.id)}">${uiText('פתיחת המשימה ←')}</button>
    <select aria-label="${esc(uiText('מצב משימה') + ' ' + task.title)}" data-task-status="${esc(task.id)}">${taskOptions(taskstates, task.status)}</select></div>
  </article>`;
}
function tasks(scope) {
    const state = taskViewState(scope);
    const viewSwitch = `<div class="task-view-switch" role="group" aria-label="${uiText('תצוגת משימות')}">
    ${[['cards', 'כרטיסים'], ['board', 'לוח'], ['timeline', 'ציר זמן']].map(([mode, label]) => `<button type="button" data-task-mode="${mode}" aria-pressed="${mode === state.mode}">${uiText(label)}</button>`).join('')}
  </div>`;
    if (state.mode === 'timeline')
        return `<section class="task-workspace" data-task-scope="${esc(scope)}" data-mode="timeline">
    <div class="task-summary-row">${viewSwitch}</div>
    ${ganttView.render(ganttWorkspaceData(scope))}
  </section>`;
    const { rows, count } = taskViewRows(S.tasks, scope, state);
    return `<section class="task-workspace" data-task-scope="${esc(scope)}" data-mode="${state.mode}">
    <div class="task-page-heading"><button type="button" class="primary task-add" data-task-action="add">${uiText('＋ הוסף משימה')}</button></div>
    <div class="task-summary-row" aria-label="${uiText('שורת בקרת משימות')}">
      <select aria-label="${uiText('משימות לפי מאמר')}" data-task-field="study"><option value="">${uiText('משימות לפי מאמר')}</option>${taskStudyOptions(scope)}</select>
      <label class="task-search"><span class="task-sr">${uiText('חיפוש משימות')}</span><input id="task-search" type="search" dir="auto" placeholder="${uiText('חיפוש משימות')}" value="${esc(state.query)}" data-task-field="query"></label>
      <select aria-label="${uiText('למתי')}" data-task-field="range">${taskOptions(taskRanges, state.range)}</select>
      <select aria-label="${uiText('עדיפויות')}" data-task-field="priority"><option value="">${uiText('כל העדיפויות')}</option>${taskOptions(priority, state.priority)}</select>
      <button type="button" data-task-action="clear" class="${state.category ? '' : 'selected'}">${uiText('כל המשימות')}</button>
      ${[['pending', 'לטיפול'], ['high', 'חשיבות גבוהה'], ['completed', 'הושלמו']].map(([key, label]) => `<button type="button" class="task-mini-filter ${key}${state.category === key ? ' selected' : ''}" data-task-metric="${key}" aria-pressed="${state.category === key}"><b>${count[key]}</b> <span>${uiText(label)}</span></button>`).join('')}
      ${viewSwitch}
    </div>
    ${state.mode === 'board' ? taskBoard(rows) : `<div class="task-card-grid">${rows.map(researchTaskCard).join('')}</div>`}
    ${rows.length ? '' : empty('אין משימות המתאימות לבחירה. אפשר להוסיף משימה חדשה למאמר.')}
  </section>`;
}
