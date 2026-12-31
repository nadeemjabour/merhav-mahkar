// Generated from app/dashboard-workflow.ts by npm run compile.
function articleOrder() {
    const order = S.dashboard?.paperOrder || [];
    return [...S.papers].sort((a, b) => {
        const ai = order.indexOf(a.id), bi = order.indexOf(b.id);
        return (ai < 0 ? 1e6 : ai) - (bi < 0 ? 1e6 : bi);
    });
}
const novemberPaperCard = paperCard;
paperCard = function (p) {
    return novemberPaperCard(p)
        .replace('<article class="card research-card">', 
    // A replacement function keeps "$" sequences in an ID or code literal.
    () => '<article class="card research-card" data-paper="' + esc(p.id) + '">')
        .replace('<div class="row">', () => '<div class="paper-move-controls"><button draggable="true" class="paper-drag-handle" data-paper-handle="' +
        esc(p.id) +
        '" aria-label="' +
        esc(uiFormat('גרירת {code} לשינוי עדיפות', { code: String(p.code ?? '') })) +
        ('">' + uiText('⠿ גרירה') + '</button>') +
        action('→', "movePaper('" + inlineId(p.id) + "',-1)") +
        action('←', "movePaper('" + inlineId(p.id) + "',1)") +
        '</div><div class="row">');
};
async function storePaperOrder(ids) {
    try {
        await workspaceMutation({ action: 'paper-order', ids });
        renderBody();
        toast(uiText('סדר המאמרים נשמר'));
    }
    catch (e) {
        toast(e.message, true);
    }
}
function movePaper(id, delta) {
    const ids = articleOrder().map((p) => p.id), i = ids.indexOf(id), j = i + delta;
    if (i < 0 || j < 0 || j >= ids.length)
        return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    storePaperOrder(ids);
}
function bindPaperDrag(root = document) {
    root.querySelectorAll('[data-paper-handle]').forEach((h) => {
        h.ondragstart = (e) => {
            e.dataTransfer.setData('application/x-research-paper', h.dataset.paperHandle);
            e.dataTransfer.effectAllowed = 'move';
        };
    });
    root.querySelectorAll('[data-paper]').forEach((card) => {
        card.ondragover = (e) => {
            if ([...e.dataTransfer.types].includes('application/x-research-paper')) {
                e.preventDefault();
                card.classList.add('drag-over');
            }
        };
        card.ondragleave = () => card.classList.remove('drag-over');
        card.ondrop = (e) => {
            card.classList.remove('drag-over');
            const id = e.dataTransfer.getData('application/x-research-paper');
            if (!id)
                return;
            e.preventDefault();
            const ids = articleOrder().map((p) => p.id), from = ids.indexOf(id), to = ids.indexOf(card.dataset.paper);
            if (from < 0 || to < 0 || from === to)
                return;
            ids.splice(from, 1);
            ids.splice(to, 0, id);
            storePaperOrder(ids);
        };
    });
}
let reminderIndex = 0, reminderPaused = false, reminderTimer;
function reminderItems() {
    const items = [], end = dayPlus(today(), 7);
    for (const t of S.tasks
        .filter((t) => (!activeStudyId || t.paperId === activeStudyId) && t.status !== 'הושלם')
        .sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999'))) {
        if (overdue(t) || t.priority === 'דחופה' || (t.due && t.due <= end))
            items.push({
                key: t.id,
                title: uiText(overdue(t) ? 'משימה באיחור:' : 'משימה קרובה:') + ' ' + t.title,
                detail: pname(t.paperId) + ' · ' + uiText('יעד:') + ' ' + date(t.due),
                kind: 'task',
                id: t.id,
                paperId: t.paperId,
            });
    }
    for (const p of articleOrder().filter(p => !activeStudyId || p.id === activeStudyId))
        if (p.due && p.due <= end && p.status !== 'פורסם')
            items.push({
                key: p.id,
                title: uiText('מועד מאמר:') + ' ' + p.title,
                detail: uiText('יעד:') + ' ' + date(p.due),
                kind: 'paper',
                id: p.id,
            });
    for (const a of S.activity.filter((a) => (!activeStudyId || a.paperId === activeStudyId) && importantActivity(a)).slice(0, 6))
        items.push({
            key: a.id,
            title: activityDisplayMessage(a),
            detail: date(a.date) + ' · ' + pname(a.paperId),
            kind: a.paperId ? 'paper' : 'activity',
            id: a.paperId,
        });
    return items.length
        ? items
        : [
            {
                key: 'empty',
                title: uiText('אין כרגע משימות דחופות או מועדים קרובים'),
                detail: uiText('אפשר לפתוח מאמר ולהגדיר את הצעד הבא.'),
                kind: 'none',
            },
        ];
}
function reminderBox() {
    const a = reminderItems();
    reminderIndex %= a.length;
    const item = a[reminderIndex];
    if (item.kind === 'none')
        return '';
    return ('<section class="reminder-box" aria-label="' +
        uiText('עדכונים ותזכורות') +
        '"><div class="reminder-heading"><strong>' +
        uiText('עדכונים ותזכורות') +
        '</strong><span id="reminder-count">' +
        (reminderIndex + 1) +
        ' / ' +
        a.length +
        '</span></div><div id="reminder-content" aria-live="' +
        (reminderPaused ? 'polite' : 'off') +
        '"><b>' +
        esc(item.title) +
        '</b><small>' +
        esc(item.detail) +
        '</small></div><div class="reminder-controls">' +
        (a.length > 1
            ? action(uiText('הקודם'), 'stepReminder(-1)') +
                action(reminderPaused ? uiText('המשך החלפה') : uiText('עצירת החלפה'), 'toggleReminders()') +
                action(uiText('הבא'), 'stepReminder(1)')
            : '') +
        (item.kind !== 'none'
            ? action(item.kind === 'task' ? uiText('פתיחת המשימה') : uiText('פתיחת הפרטים'), 'openReminder()', 'primary')
            : '') +
        '</div></section>');
}
function redrawReminder() {
    const box = $('.reminder-box');
    if (box)
        box.outerHTML = reminderBox();
}
function stepReminder(delta) {
    const a = reminderItems();
    reminderIndex = (reminderIndex + delta + a.length) % a.length;
    redrawReminder();
}
function toggleReminders() {
    reminderPaused = !reminderPaused;
    try {
        localStorage.setItem('research-reminders-paused', String(reminderPaused));
    }
    catch { }
    redrawReminder();
}
try {
    reminderPaused = localStorage.getItem('research-reminders-paused') === 'true';
}
catch { }
function startReminderTimer() {
    clearInterval(reminderTimer);
    if (!$('.reminder-box'))
        return;
    reminderTimer = setInterval(() => {
        const box = $('.reminder-box');
        if (!box) {
            clearInterval(reminderTimer);
            return;
        }
        if (!reminderPaused &&
            !document.hidden &&
            !box.matches(':hover') &&
            !box.contains(document.activeElement))
            stepReminder(1);
    }, 8000);
}
function openReminder() {
    const x = reminderItems()[reminderIndex % reminderItems().length];
    if (x.kind === 'task') {
        if (x.paperId)
            openPaper(x.paperId);
        else
            go('tasks');
        edit('tasks', x.id);
    }
    else if (x.kind === 'paper')
        openPaper(x.id);
    else
        go('activity');
}
function mountResearchDashboard() {
    const body = $('#body');
    const top = document.createElement('div');
    top.className = 'workspace-top';
    for (const selector of ['.desk-library', '.writing-workbench', '.metric-strip']) {
        const section = body.querySelector(selector);
        if (section)
            top.append(section);
    }
    body.prepend(top);
    const more = body.querySelector('[data-show-tasks]');
    more?.addEventListener('click', () => {
        const previous = more.previousElementSibling;
        more.insertAdjacentHTML('beforebegin', remainingDashboardTasks.map(task => taskCard(task, false)).join(''));
        more.remove();
        remainingDashboardTasks = [];
        previous?.nextElementSibling?.focus();
    }, { once: true });
    bindTaskCardActions(body.querySelector('.dashboard-upcoming'));
    top.insertAdjacentHTML('beforeend', reminderBox());
}
