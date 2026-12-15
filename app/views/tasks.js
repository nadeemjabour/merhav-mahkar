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
        taskViewStates.set(scope, { ...emptyTaskFilters(), mode: scope ? 'cards' : 'agenda' });
    }
    return taskViewStates.get(scope);
}
function taskViewRows(allTasks, scope, state, todayDate = today()) {
    const study = scope || state.study;
    const late = (task) => taskOverdueAt(task, todayDate);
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
            return late(task);
        if (state.range === 'ממתין לשותף')
            return task.status === state.range;
        return true;
    });
    const groups = {
        pending: scoped.filter(open),
        high: scoped.filter(important),
        completed: scoped.filter(task => !open(task)),
        overdue: scoped.filter(late)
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
// Both entry points use the same task vocabulary. Stored choices keep their original values.
const taskStrings = {
    he: {
        open: 'משימות פתוחות', overdue: 'באיחור', high: 'עדיפות גבוהה', completed: 'הושלמו', study: 'כל המחקרים',
        search: 'חיפוש משימות', sort: 'מיון', view: 'תצוגת משימות', list: 'רשימה', board: 'לוח', cards: 'כרטיסים',
        task: 'משימה', priority: 'עדיפות', due: 'מועד יעד', project: 'מחקר', status: 'מצב', owner: 'אחראי', edit: 'עריכת משימה',
        empty: 'אין משימות התואמות לבחירה', first: 'אין עדיין משימות', clear: 'ניקוי מסננים', add: 'הוספת משימה',
        filters: 'מסננים', tomorrow: 'מחר', unassigned: 'ללא אחראי', all: 'כל המשימות', none: 'אין משימות', match: 'משימות בתצוגה'
    },
    en: {
        open: 'Open tasks', overdue: 'Overdue', high: 'High priority', completed: 'Completed', study: 'All studies',
        search: 'Search tasks', sort: 'Sort', view: 'Task view', list: 'List', board: 'Board', cards: 'Cards',
        task: 'Task', priority: 'Priority', due: 'Due date', project: 'Study', status: 'Status', owner: 'Assignee', edit: 'Edit task',
        empty: 'No tasks match these filters', first: 'No tasks yet', clear: 'Clear filters', add: 'Add task',
        filters: 'Filters', tomorrow: 'Tomorrow', unassigned: 'Unassigned', all: 'All tasks', none: 'No tasks', match: 'Tasks shown'
    },
    ar: {
        open: 'المهام المفتوحة', overdue: 'متأخرة', high: 'أولوية عالية', completed: 'مكتملة', study: 'جميع الأبحاث',
        search: 'البحث في المهام', sort: 'ترتيب', view: 'عرض المهام', list: 'قائمة', board: 'لوحة', cards: 'بطاقات',
        task: 'المهمة', priority: 'الأولوية', due: 'الموعد النهائي', project: 'البحث', status: 'الحالة', owner: 'المسؤول', edit: 'تعديل المهمة',
        empty: 'لا توجد مهام تطابق التصفية', first: 'لا توجد مهام بعد', clear: 'مسح التصفية', add: 'إضافة مهمة',
        filters: 'تصفية', tomorrow: 'غدًا', unassigned: 'دون مسؤول', all: 'جميع المهام', none: 'لا توجد مهام', match: 'المهام المعروضة'
    }
};
function taskCopy() {
    const language = document.documentElement.lang.split('-')[0];
    return taskStrings[language] ?? taskStrings.he;
}
const taskGlyphs = {
    add: 'M12 5v14M5 12h14',
    pending: 'M9 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3M9 3h6v4H9zM8.5 14l2.3 2.3 4.7-5',
    overdue: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3.3 2.1',
    high: 'M5 21V4c6-4 8 4 15 0v10c-7 4-9-4-15 0',
    completed: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM8 12l2.7 2.7L16 9.4',
    cards: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
    list: 'M3 5h.7m4.3 0h13M3 12h.7m4.3 0h13M3 19h.7m4.3 0h13',
    board: 'M3 4h4v16H3zM10 4h4v10h-4zM17 4h4v13h-4z',
    focus: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Zm-4.5 0a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0ZM12 12h.01',
    timeline: 'M3 3v18h18M7 6h7M10 11h10M7 16h5',
    search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
    filter: 'M3 7h3m4 0h11M3 17h11m4 0h3M6 7a2 2 0 1 1 4 0 2 2 0 1 1-4 0ZM14 17a2 2 0 1 1 4 0 2 2 0 1 1-4 0Z',
    sort: 'M7 20V4m-4 4 4-4 4 4m6-4v16m-4-4 4 4 4-4',
    book: 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
    calendar: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M7 3v4m10-4v4',
    down: 'm6 9 6 6 6-6',
    edit: 'm4 15 12-12q1-1 2 0l3 3q1 1 0 2L9 20l-6 1ZM14 5l5 5M4 15l5 5',
    user: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 7 0 0 1 16 0',
    dependency: 'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
    close: 'm6 6 12 12M6 18 18 6',
    stack: 'M12 3 2 8l10 5 10-5-10-5ZM2 12l10 5 10-5M2 16l10 5 10-5',
    pause: 'M9 6v12m6-12v12',
    play: 'M7 4v16l12-8z'
};
function taskIcon(name) {
    return `<svg class="task-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${taskGlyphs[name]}"/></svg>`;
}
function taskAssignee(task) {
    const name = task.owner?.trim();
    if (!name)
        return `<span class="task-assignee unassigned"><span aria-hidden="true">${taskIcon('user')}</span>${taskCopy().unassigned}</span>`;
    const words = name.split(/\s+/u);
    const initials = (words.length > 1 ? [words[0], words.at(-1)] : words)
        .map(part => Array.from(part)[0]).join('').toLocaleUpperCase(uiLocale());
    const color = name.codePointAt(0) % 5;
    return `<span class="task-assignee"><span data-avatar="${color}" aria-hidden="true"><bdi>${esc(initials)}</bdi></span><bdi>${esc(name)}</bdi></span>`;
}
function taskPriorityMark(task) {
    const level = priority.indexOf(task.priority ?? '');
    return `<span class="task-priority-mark" data-priority="${level}">${taskIcon('high')}<bdi>${esc(displayChoice(task.priority, priority, 'רגילה'))}</bdi></span>`;
}
function taskStatusControl(task) {
    const label = displayChoice(task.status, taskstates, 'לביצוע');
    return `<label class="task-status-control" data-state="${taskstates.indexOf(task.status ?? '')}">
    <span aria-hidden="true" class="task-status-text"><i></i>${esc(label)}${taskIcon('down')}</span>
    <select aria-label="${esc(taskCopy().status + ' · ' + task.title)}" data-task-status="${esc(task.id)}">${taskOptions(taskstates, task.status)}</select>
  </label>`;
}
// Reuse formatters across rows and search keystrokes. Cache no record values.
const taskDateFormats = new Map();
function formatTaskDate(value, style) {
    const key = uiLocale() + ':' + style;
    let formatter = taskDateFormats.get(key);
    if (!formatter) {
        formatter = new Intl.DateTimeFormat(uiLocale(), {
            timeZone: 'Asia/Jerusalem', day: 'numeric', month: style === 'full' ? 'numeric' : 'short',
            year: style === 'short' ? undefined : 'numeric',
        });
        taskDateFormats.set(key, formatter);
    }
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? value : formatter.format(parsed);
}
function taskDateLabel(task, now) {
    const due = task.due;
    const late = due && taskOverdueAt(task, now);
    const relative = due && task.status !== 'הושלם' && (due === now ? uiText('היום') :
        due === dayPlus(now, 1) ? taskCopy().tomorrow : '');
    const format = (value) => formatTaskDate(value, value.slice(0, 4) === now.slice(0, 4) ? 'short' : 'year');
    return `<div class="task-when" data-due="${late ? 'late' : due === now && relative ? 'today' : ''}">
    ${due ? `<time data-task-due datetime="${esc(due)}" title="${esc(formatTaskDate(due, 'full'))}">${taskIcon('calendar')}<bdi>${esc(relative || format(due))}</bdi></time>` : `<span class="task-no-date">${focusText('ללא יעד')}</span>`}
    ${late ? `<span class="task-late">${taskCopy().overdue}</span>` : ''}
    ${task.start ? `<small>${uiText('התחלה')} <time data-task-start datetime="${esc(task.start)}" title="${esc(formatTaskDate(task.start, 'full'))}">${esc(format(task.start))}</time></small>` : ''}
  </div>`;
}
function taskStudyLine(task) {
    return `<span class="task-study-line">${taskIcon('book')}<bdi>${esc(pname(task.paperId))}</bdi></span>`;
}
function taskPrerequisite(task) {
    if (!task.dependency)
        return '';
    const dependency = S.tasks.find(item => item.id === task.dependency);
    return `<span class="task-prerequisite" data-resolved="${dependency?.status === 'הושלם'}">${taskIcon('dependency')}
    <span>${dependency ? `${focusText('תלויה במשימה')} · <bdi>${esc(dependency.title)}</bdi>` : focusText('משימת התלות אינה זמינה')}</span></span>`;
}
function taskTitleButton(task) {
    return `<button type="button" class="task-title-link" data-task-open="${esc(task.id)}"><bdi>${esc(task.title || taskCopy().edit)}</bdi></button>`;
}
function taskList(rows, now) {
    const copy = taskCopy();
    return `<table class="task-table" aria-label="${copy.all}">
    <thead><tr>${[copy.task, copy.owner, copy.due, copy.priority, copy.status].map(s => `<th scope="col">${s}</th>`).join('')}<th scope="col"><span class="task-sr">${copy.edit}</span></th></tr></thead>
    <tbody>${rows.map(task => `<tr>
      <td>${taskTitleButton(task)}${taskStudyLine(task)}${taskPrerequisite(task)}</td>
      <td>${taskAssignee(task)}</td>
      <td>${taskDateLabel(task, now)}</td>
      <td>${taskPriorityMark(task)}</td>
      <td>${taskStatusControl(task)}</td>
      <td><button type="button" class="task-edit" data-task-open="${esc(task.id)}" aria-label="${esc(copy.edit + ' · ' + task.title)}" title="${copy.edit}">${taskIcon('edit')}</button></td>
    </tr>`).join('')}</tbody></table>`;
}
function taskTile(task, board, now) {
    const id = esc(task.id);
    return `<article class="task-tile" ${board ? `draggable="true" data-task="${id}" data-task-open="${id}" tabindex="0" role="button"` : ''}>
    <div class="task-tile-meta">${taskPriorityMark(task)}${taskDateLabel(task, now)}</div>
    ${urgentTag(task)}
    <h3>${board ? `<bdi>${esc(task.title)}</bdi>` : taskTitleButton(task)}</h3>
    ${taskStudyLine(task)}
    ${taskPrerequisite(task)}
    ${task.work ? `<span class="task-work-state">${uiText('מצב עבודה')} · ${esc(displayChoice(task.work, work))}</span>` : ''}
    <div class="task-tile-footer">${taskAssignee(task)}${board ? '' : taskStatusControl(task)}</div>
  </article>`;
}
function taskBoard(rows, now) {
    return `<div class="task-board">${taskstates.map((status, index) => {
        const items = rows.filter(task => task.status === status);
        return `<section class="task-lane" data-state="${index}" data-status="${esc(status)}">
      <h3><i aria-hidden="true"></i>${esc(uiText(status))}<span>${items.length}</span></h3>
      ${items.map(task => taskTile(task, true, now)).join('') || `<p>${taskCopy().none}</p>`}
    </section>`;
    }).join('')}</div>`;
}
function tasks(scope) {
    return taskWorkspace(scope);
}
