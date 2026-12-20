// Generated from app/task-workflow.ts by npm run compile.
function urgentNear(task) {
    const date = today();
    return task.priority === 'דחופה' && task.status !== 'הושלם' && task.due >= date && task.due <= dayPlus(date, 7);
}
function urgentTag(task) {
    return urgentNear(task) ? `<span class="urgent-label">${uiText('דחוף — מועד קרוב')}</span>` : '';
}
function clearLocalTaskDrafts(taskId) {
    if (taskId === 'new')
        return;
    try {
        const prefix = recordDraftPrefix() + 'tasks:' + taskId + ':';
        for (let index = localStorage.length - 1; index >= 0; index--) {
            const key = localStorage.key(index);
            if (key?.startsWith(prefix) && !key.slice(prefix.length).includes(':'))
                localStorage.removeItem(key);
        }
    }
    catch { }
}
function bindTaskDeletion(form, task, runDeletion) {
    const footer = form.querySelector('.modalfoot');
    if (!footer)
        return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'danger';
    button.dataset.deleteTask = '';
    button.textContent = uiText('מחיקת משימה');
    footer.prepend(button);
    const feedback = document.createElement('p');
    feedback.className = 'late';
    feedback.hidden = true;
    feedback.setAttribute('role', 'alert');
    footer.after(feedback);
    button.addEventListener('click', async () => {
        const ask = () => confirm(uiText('למחוק לצמיתות את המשימה ״{title}״?').replace('{title}', () => task.title ?? ''));
        const remove = async () => {
            feedback.hidden = true;
            const controls = [...footer.querySelectorAll('button:not(:disabled)')];
            controls.forEach(control => { control.disabled = true; });
            try {
                await workspaceMutation({
                    action: 'delete-task',
                    taskId: task.id,
                    expectedTitle: task.title ?? '',
                    expectedUpdated: task.updated ?? ''
                });
            }
            finally {
                controls.forEach(control => { control.disabled = false; });
            }
        };
        try {
            if (!await runDeletion(ask, remove))
                return;
            clearLocalTaskDrafts(task.id);
            const closeEditor = $('#editor') === form && $('#modal').open;
            if (closeEditor)
                $('#modal').close();
            renderBody();
            if (closeEditor) {
                const target = $('[data-task-mode][aria-pressed="true"]') || $('#nav [aria-current="page"]');
                target?.focus({ preventScroll: true });
            }
            toast(uiText('המשימה נמחקה'));
        }
        catch (error) {
            const message = uiText(error.message);
            if ($('#editor') === form && $('#modal').open) {
                feedback.hidden = false;
                feedback.textContent = message;
                button.focus({ preventScroll: true });
            }
            else {
                toast(message, true);
            }
        }
    });
}
async function changeTaskStatus(id, status, source) {
    const task = S.tasks.find(item => item.id === id);
    if (!task || !taskstates.includes(status) || status === task.status)
        return;
    const refresh = () => {
        const restore = source && source === document.activeElement;
        renderBody();
        if (!restore)
            return;
        const control = [...document.querySelectorAll('.task-workspace [data-task-status]')]
            .find(item => item.dataset.taskStatus === id);
        (control ?? document.querySelector('.task-view-switch [aria-pressed="true"]'))?.focus({ preventScroll: true });
    };
    if (status === 'הושלם' && task.dependency && S.tasks.find(item => item.id === task.dependency)?.status !== 'הושלם') {
        toast(uiText('יש להשלים קודם את המשימה התלויה'), true);
        refresh();
        return;
    }
    const data = { id, status, ...(status === 'הושלם' ? { work: 'הושלם' } : {}) };
    try {
        acceptSavedState(await queuedMutation('/api/save-record', { kind: 'tasks', baseline: task, data }));
        toast(uiText('מצב המשימה עודכן'));
    }
    catch (error) {
        toast(error.message, true);
    }
    refresh();
}
function openTaskRange(range) {
    Object.assign(taskViewState(), emptyTaskFilters(), { range });
    go('tasks');
}
function mountTaskTimeline(root, scope = '') {
    if (!root)
        return;
    ganttView.bind(root, ganttWorkspaceData(scope), {
        openTask: id => edit('tasks', id),
        addTask: study => edit('tasks', undefined, { paperId: study }),
        saveDates: async (id, { start, due }) => {
            const task = S.tasks.find(item => item.id === id && (!scope || item.paperId === scope));
            if (!task)
                throw Error(uiText('המשימה לא נמצאה'));
            const saved = await queuedMutation('/api/save-record', {
                kind: 'tasks',
                baseline: task,
                data: { id, start, due },
                expectExisting: true
            });
            acceptSavedState(saved);
            if (!root.isConnected && $('.task-workspace')?.dataset.taskScope === scope)
                renderBody();
            return ganttWorkspaceData(scope);
        }
    });
}
function bindTaskCardActions(root) {
    if (!root)
        return;
    root.addEventListener('click', event => {
        const trigger = event.target.closest('[data-task-open]');
        if (trigger)
            edit('tasks', trigger.dataset.taskOpen);
    });
    root.addEventListener('keydown', event => {
        const card = event.target.closest('[role="button"][data-task-open]');
        if (card && (event.key === 'Enter' || event.key === ' ')) {
            event.preventDefault();
            edit('tasks', card.dataset.taskOpen);
        }
    });
}
function bindTaskWorkspace(root) {
    if (!root)
        return;
    bindTaskCardActions(root);
    const scope = root.dataset.taskScope;
    const state = taskViewState(scope);
    if (state.mode === 'agenda')
        taskAgenda.bind(root, state, renderBody);
    if (state.mode === 'agenda' || state.mode === 'deck')
        bindTaskOrbit(root);
    const activeWorkspace = () => {
        const active = document.querySelector('.task-workspace');
        return active?.dataset.taskScope === scope ? active : null;
    };
    const refocus = (selector) => activeWorkspace()?.querySelector(selector)?.focus({ preventScroll: true });
    root.addEventListener('input', (event) => {
        const target = event.target;
        if (target.dataset.taskField !== 'query')
            return;
        const { selectionStart, selectionEnd, selectionDirection } = target;
        state.query = target.value;
        renderBody();
        const field = activeWorkspace()?.querySelector('[data-task-field="query"]');
        field?.focus({ preventScroll: true });
        field?.setSelectionRange(selectionStart, selectionEnd, selectionDirection);
    });
    root.addEventListener('change', (event) => {
        const target = event.target;
        if (target.dataset.taskStatus) {
            changeTaskStatus(target.dataset.taskStatus, target.value, target);
            return;
        }
        const field = target.dataset.taskField;
        if (!['study', 'range', 'priority', 'sort'].includes(field))
            return;
        if (scope && field === 'study') {
            go('tasks', target.value);
            return;
        }
        if (field === 'study')
            selectInlineStudy(target.value);
        state[field] = target.value;
        renderBody();
        refocus(field === 'study' ? '[data-study-trigger=filters]' : '[data-task-field="' + field + '"]');
    });
    root.addEventListener('click', event => {
        const control = event.target.closest('[data-task-mode],[data-task-action],[data-task-metric]');
        if (!control || !root.contains(control))
            return;
        const { taskMode, taskAction, taskMetric } = control.dataset;
        if (taskAction === 'add') {
            const due = control.dataset.agendaDue;
            return edit('tasks', undefined, { paperId: scope || state.study, ...(due ? { due } : {}) });
        }
        if (taskMode) {
            if (taskMode === 'deck')
                openTaskDeck();
            else
                state.mode = taskMode;
            const taskRoute = scope ? '#paper/' + scope + '/tasks' : '#tasks';
            history.replaceState(null, '', taskRoute + (taskMode === 'timeline' ? '/timeline' : ''));
            renderBody();
            refocus('[data-task-mode="' + taskMode + '"]');
            return;
        }
        if (taskAction === 'filters') {
            state.filtersOpen = !state.filtersOpen;
            control.setAttribute('aria-expanded', String(state.filtersOpen));
            root.querySelector('#task-filter-options').hidden = !state.filtersOpen;
            return;
        }
        if (taskAction === 'clear') {
            Object.assign(state, emptyTaskFilters(), { study: state.study });
            renderBody();
            refocus('[data-task-field="query"]');
            return;
        }
        if (!taskMetric)
            return;
        if (taskMetric === 'overdue') {
            state.range = state.range === 'באיחור' ? 'הכול' : 'באיחור';
            state.category = '';
        }
        else {
            if (!scope || state.range === 'באיחור')
                state.range = 'הכול';
            state.category = state.category === taskMetric ? '' : taskMetric;
        }
        renderBody();
        refocus('[data-task-metric="' + taskMetric + '"]');
    });
    root.addEventListener('dragstart', event => {
        const card = event.target.closest('[data-task]');
        if (card)
            event.dataTransfer.setData('text/plain', card.dataset.task);
    });
    root.addEventListener('dragover', event => {
        if (event.target.closest('.task-board [data-status]'))
            event.preventDefault();
    });
    root.addEventListener('drop', event => {
        const column = event.target.closest('.task-board [data-status]');
        if (!column)
            return;
        event.preventDefault();
        const id = event.dataTransfer.getData('text/plain');
        const card = [...root.querySelectorAll('[data-task]')].find(item => item.dataset.task === id);
        if (card)
            changeTaskStatus(id, column.dataset.status);
    });
}
