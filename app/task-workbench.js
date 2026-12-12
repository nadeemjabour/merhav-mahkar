// Generated from app/task-workbench.ts by npm run compile.
// Selection is a browsing choice; task edits use the existing workspace actions.
let taskFocusPick = '';
let taskOrbitOpen = false;
let taskOrbitIntro = false;
let taskOrbitObserver;
let taskMotionPaused = false;
let taskFocusEntries = [];
let taskFocusWheelDelta = 0;
let taskFocusWheelUntil = 0;
function toggleTaskBackground(button) {
    taskMotionPaused = !taskMotionPaused;
    button.closest('.task-workbench').toggleAttribute('data-motion-paused', taskMotionPaused);
    button.setAttribute('aria-pressed', String(taskMotionPaused));
}
function openTaskDeck() {
    taskViewState().mode = 'deck';
    taskOrbitOpen = false;
}
function taskFocusReason(entry) {
    if (entry.tone === 'done')
        return focusText('המשימה הושלמה');
    if (entry.task.status === 'ממתין לשותף')
        return focusText('ממתינה לשותף');
    if (entry.tone === 'waiting')
        return entry.dependency
            ? focusText('תלויה במשימה') + ' · ' + entry.dependency.title
            : focusText('משימת התלות אינה זמינה');
    if (entry.unblocks)
        return focusText('מאפשרת להתחיל') + ' · ' + entry.unblocks.title;
    if (entry.late)
        return focusText('מועד היעד עבר');
    if (entry.dueToday)
        return focusText('מועד היעד חל היום');
    if (entry.task.priority === 'דחופה')
        return focusText('סומנה כדחופה');
    if (entry.task.status === 'בעבודה')
        return focusText('אפשר להמשיך מהנקודה שבה עצרת');
    return focusText(entry.task.priority === 'גבוהה' ? 'הוגדרה בעדיפות גבוהה' : 'זאת המשימה הבאה שאפשר לבצע');
}
function taskFocusDue(entry) {
    if (entry.dueToday && entry.tone !== 'done')
        return focusText('יעד היום');
    return entry.task.due ? date(entry.task.due) : focusText('ללא יעד');
}
function taskOrbitCard(entry) {
    const { task, tone } = entry;
    const study = S.papers.find(paper => paper.id === task.paperId);
    return `<button type="button" class="task-focus-card" data-tone="${tone}" data-focus-task="${esc(task.id)}"
    title="${esc(task.title)}" onclick="openDeckTask(this)">
    <span class="task-focus-card-meta"><span class="task-focus-status">${focusText(taskToneLabels[tone])}</span><bdi>${esc(taskFocusDue(entry))}</bdi></span>
    <strong dir="auto">${esc(task.title)}</strong>
    ${study ? `<small class="task-orbit-study" dir="auto">${esc(study.title)}</small>` : ''}
  </button>`;
}
function taskFocusHero(current, recommended) {
    if (!current)
        return `<div class="task-focus-empty">${focusText('אין כרגע משימות שאפשר להתחיל')}</div>`;
    const { task, tone } = current;
    const actionable = tone !== 'waiting' && tone !== 'done';
    const canStart = actionable && task.status !== 'בעבודה';
    const action = canStart ? 'התחלת משימה' : actionable ? 'המשך משימה' : 'פתיחת משימה';
    return `<article class="task-focus-main" id="task-focus-main" data-tone="${tone}" aria-labelledby="task-focus-title">
    <div class="task-focus-depth" aria-hidden="true"><span></span><span></span><span></span></div>
    <div class="task-focus-copy">
      <div class="task-focus-meta"><span>${workspaceIcon('tasks')} ${focusText(current === recommended ? 'מומלצת עכשיו' : 'משימה נבחרת')}</span>
        <span class="task-focus-deadline"><span class="task-focus-status">${focusText(taskToneLabels[tone])}</span><bdi>${esc(taskFocusDue(current))}</bdi></span></div>
      <div><h3 id="task-focus-title" dir="auto" tabindex="-1">${esc(task.title)}</h3><p class="task-focus-study" dir="auto">${esc(pname(task.paperId))}</p>
        <p class="task-focus-reason" dir="auto">${esc(taskFocusReason(current))}</p></div>
      <div class="task-focus-footer">
        <button type="button" class="task-focus-action" data-task-id="${esc(task.id)}"
          onclick="${canStart ? 'startTaskFocus(this)' : "edit('tasks',this.dataset.taskId)"}">${focusText(action)} <span aria-hidden="true">←</span></button>
        <small>${esc(tone === 'waiting' ? focusText('ממתינות') : displayChoice(task.status, taskstates, 'לביצוע'))}</small>
      </div>
    </div></article>`;
}
function renderTaskDeck(rows) {
    const entries = taskOrbitOpen ? orderTaskFocus(rows, S.tasks, today()) : [];
    const intro = taskOrbitIntro;
    taskOrbitIntro = false;
    return `<section class="task-focus-area task-orbit" aria-label="${focusText('כל הכרטיסים')}">
    <div class="task-orbit-stage" ${taskOrbitOpen ? 'data-orbit-open' : ''} ${intro ? 'data-dealing' : ''}>
      <div class="task-orbit-traces" aria-hidden="true"></div>
      <button class="task-orbit-hub" id="task-orbit-hub" type="button" aria-expanded="${taskOrbitOpen}"
        aria-controls="task-orbit-cards" onclick="toggleTaskOrbit()">
        ${taskOrbitOpen
        ? `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/></svg>
            <strong>${focusText('החזרה לחפיסה')}</strong>`
        : `${workspaceIcon('tasks')}<strong>${esc(uiText('משימות'))}</strong>
            <span>${focusText('פתיחת כל המשימות')}</span><small>${rows.length} ${esc(uiText('משימות'))}</small>`}
      </button>
      <div class="task-orbit-cards" id="task-orbit-cards" ${taskOrbitOpen ? '' : 'hidden'}>
        ${entries.map((entry, index) => `<div class="task-orbit-slot" style="--card-order:${Math.min(index, 10)}">${taskOrbitCard(entry)}</div>`).join('')}
      </div>
      ${taskOrbitOpen && !entries.length ? `<p class="task-orbit-empty">${focusText('אין כרטיסים התואמים לסינון')}</p>` : ''}
    </div>
    ${taskOrbitOpen ? `<ul class="task-focus-legend" aria-label="${focusText('מקרא צבעים')}">${taskFocusTones.map(tone => `<li data-tone="${tone}"><span aria-hidden="true"></span>${focusText(taskToneLabels[tone])}</li>`).join('')}</ul>` : ''}
  </section>`;
}
function toggleTaskOrbit() {
    taskOrbitOpen = !taskOrbitOpen;
    taskOrbitIntro = taskOrbitOpen;
    renderBody();
    document.querySelector('#task-orbit-hub')?.focus({ preventScroll: true });
}
// Choose an oval with room for both the central control and the readable cards.
function taskOrbitRing(count, width, cardWidth, cardHeight, hubWidth, hubHeight) {
    const gap = 26, rx = (width - cardWidth) / 2 - 27;
    const nearX = (hubWidth + cardWidth) / 2 + gap, nearY = (hubHeight + cardHeight) / 2 + gap;
    const firstRadius = Math.max(162, nearY * 1.18);
    for (let ry = firstRadius; ry <= Math.max(355, firstRadius + 100); ry += 16) {
        let distance = 0;
        const path = [{ x: 0, y: -ry, distance }];
        for (let step = 1; step <= 180; step++) {
            const angle = -Math.PI / 2 + step * Math.PI / 90;
            const x = Math.cos(angle) * rx, y = Math.sin(angle) * ry;
            const previous = path.at(-1);
            distance += Math.hypot((x - previous.x) / (cardWidth + gap), (y - previous.y) / (cardHeight + gap));
            path.push({ x, y, distance });
        }
        for (let attempt = 0; attempt < 16; attempt++) {
            const phase = ((attempt * 7) % 16) / 16;
            const points = Array.from({ length: count }, (_, i) => {
                const point = path.find(node => node.distance >= (i + phase) * distance / count);
                return { x: point.x * (1 - .019 * ((i + 2) % 3)), y: point.y * (1 - .045 * ((i + 1) % 3)) };
            });
            const fits = points.every((point, i) => (Math.abs(point.x) >= nearX || Math.abs(point.y) >= nearY) &&
                points.slice(0, i).every(other => Math.abs(point.x - other.x) >= cardWidth + gap || Math.abs(point.y - other.y) >= cardHeight + gap));
            if (fits)
                return { points, rx, ry };
        }
    }
    return null;
}
function taskOrbitArrange(count, width, cardWidth, cardHeight, hubWidth, hubHeight, rtl) {
    if (width < 620) {
        const hubY = 30 + hubHeight / 2;
        const firstY = hubY + hubHeight / 2 + cardHeight / 2 + 41;
        const step = cardHeight / 2 + 20;
        const offset = (width - cardWidth) / 2 - 18;
        const points = Array.from({ length: count }, (_, i) => ({
            x: width / 2 + offset * (i % 2 === Number(rtl) ? -1 : 1) * (1 - .025 * (i % 3)),
            y: firstY + i * step
        }));
        return { points, hubY, rx: width * .42, ry: Math.max(100, (points.at(-1).y - hubY) * .39),
            height: points.at(-1).y + cardHeight / 2 + 24 };
    }
    const layouts = new Map();
    const ring = (size) => {
        if (!layouts.has(size))
            layouts.set(size, taskOrbitRing(size, width, cardWidth, cardHeight, hubWidth, hubHeight));
        return layouts.get(size);
    };
    let rings;
    for (let bands = Math.ceil(count / 16); bands <= count; bands++) {
        const largest = Math.ceil(count / bands), smallest = Math.floor(count / bands);
        if (ring(largest) && ring(smallest)) {
            const extras = count % bands;
            rings = Array.from({ length: bands }, (_, i) => ring(smallest + (i < extras ? 1 : 0)));
            break;
        }
    }
    // A single card fits above the hub; additional rings extend the stage vertically.
    const points = [];
    let height = 18, hubY = 0;
    for (const item of rings) {
        const center = height + item.ry + cardHeight / 2 + 15;
        if (!hubY)
            hubY = center;
        const sorted = [...item.points].sort((a, b) => a.y - b.y || (rtl ? b.x - a.x : a.x - b.x));
        sorted.forEach(point => points.push({ x: width / 2 + point.x, y: center + point.y }));
        height = center + item.ry + cardHeight / 2 + 22;
    }
    return { points, hubY, rx: rings[0].rx, ry: rings[0].ry, height };
}
function bindTaskOrbit(root) {
    const stage = root?.querySelector('.task-orbit-stage[data-orbit-open]');
    const slots = stage ? Array.from(stage.querySelectorAll('.task-orbit-slot')) : [];
    if (!slots.length)
        return;
    const hub = stage.querySelector('.task-orbit-hub');
    let lastMeasurements = '';
    const layout = () => {
        const width = stage.clientWidth;
        if (!width)
            return;
        const cardWidth = width < 620
            ? Math.floor(Math.min(225, (width - 84) / 2))
            : Math.floor(Math.min(214, Math.max(140, width * .14)));
        stage.style.setProperty('--orbit-card-width', cardWidth + 'px');
        const cardHeight = slots.reduce((height, slot) => Math.max(height, slot.offsetHeight), 0);
        const hubWidth = hub.offsetWidth, hubHeight = hub.offsetHeight;
        const measurements = [width, cardHeight, hubWidth, hubHeight].join(':');
        if (measurements === lastMeasurements)
            return;
        lastMeasurements = measurements;
        const geometry = taskOrbitArrange(slots.length, width, cardWidth, cardHeight, hubWidth, hubHeight, document.documentElement.dir === 'rtl');
        stage.style.setProperty('--orbit-hub-y', geometry.hubY + 'px');
        stage.style.setProperty('--orbit-height', geometry.height + 'px');
        stage.style.setProperty('--orbit-rx', geometry.rx + 'px');
        stage.style.setProperty('--orbit-ry', geometry.ry + 'px');
        const tilt = [-4, 3, 5, -2, 2, -5, 4, -3];
        slots.forEach((slot, i) => {
            const point = geometry.points[i];
            slot.style.left = point.x + 'px';
            slot.style.top = point.y + 'px';
            slot.style.setProperty('--orbit-tilt', tilt[i % tilt.length] + 'deg');
            slot.style.setProperty('--orbit-origin-x', Math.max(-220, Math.min(220, (width / 2 - point.x) * .38)) + 'px');
            slot.style.setProperty('--orbit-origin-y', Math.max(-180, Math.min(180, (geometry.hubY - point.y) * .38)) + 'px');
        });
        stage.dataset.positioned = '';
    };
    layout();
    taskOrbitObserver = new ResizeObserver(layout);
    taskOrbitObserver.observe(stage);
    taskOrbitObserver.observe(hub);
    slots.forEach(slot => taskOrbitObserver.observe(slot));
}
function openDeckTask(button) {
    taskFocusPick = button.dataset.focusTask;
    edit('tasks', taskFocusPick);
}
function renderTaskFocus(rows) {
    const entries = orderTaskFocus(rows, S.tasks, today());
    taskFocusEntries = entries;
    const actionable = entries.filter(entry => entry.tone !== 'waiting' && entry.tone !== 'done');
    const recommended = actionable[0];
    const current = entries.find(entry => entry.task.id === taskFocusPick) || recommended || entries[0];
    const index = entries.indexOf(current);
    const navigation = entries.length < 2 ? 'none' : index === 0 ? 'next' : index === entries.length - 1 ? 'previous' : 'both';
    return `<section class="task-focus-area" aria-label="${focusText('פוקוס')}">
    <div class="task-focus-stage" id="task-focus-stage" data-focus-index="${index}" data-focus-navigation="${navigation}" ${current ? `tabindex="0" role="region" aria-label="${esc(focusText('פוקוס') + ' · ' + current.task.title)}"` : ''}>
      ${taskFocusHero(current, recommended)}
      ${entries.length > 1 ? `<div class="task-focus-paging"><div>
        <button type="button" aria-label="${focusText('משימה קודמת')}" ${index === 0 ? 'disabled' : ''} onclick="stepTaskFocus(-1,true)">↑</button>
        <output aria-live="polite" aria-atomic="true"><bdi>${index + 1} / ${entries.length}</bdi></output>
        <button type="button" aria-label="${focusText('משימה הבאה')}" ${index === entries.length - 1 ? 'disabled' : ''} onclick="stepTaskFocus(1,true)">↓</button>
      </div><small>${focusText('גלילה או החלקה למעלה ולמטה להחלפת משימה')}</small></div>` : ''}
    </div>
  </section>`;
}
function stepTaskFocus(step, moveFocus = false) {
    const stage = document.querySelector('#task-focus-stage');
    if (!stage)
        return false;
    const index = Number(stage.dataset.focusIndex) + step;
    const next = taskFocusEntries[index];
    if (!next)
        return false;
    taskFocusPick = next.task.id;
    renderBody();
    if (moveFocus)
        document.querySelector('#task-focus-stage')?.focus({ preventScroll: true });
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.querySelector('.task-focus-main')?.animate([
            { opacity: .2, transform: `perspective(1000px) translateY(${step * 35}px) rotateX(${-step * 5}deg) scale(.97)` },
            { opacity: 1, transform: 'none' }
        ], { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
    return true;
}
function bindTaskFocusNavigation(root) {
    const stage = root?.querySelector('#task-focus-stage');
    if (!stage || taskFocusEntries.length < 2)
        return;
    const isControl = (target) => target.closest('button,input,select,textarea,a,[contenteditable="true"]');
    const canStep = (step) => Boolean(taskFocusEntries[Number(stage.dataset.focusIndex) + step]);
    stage.addEventListener('wheel', event => {
        if (event.ctrlKey || event.shiftKey || isControl(event.target) || Math.abs(event.deltaY) <= Math.abs(event.deltaX))
            return;
        const step = Math.sign(event.deltaY);
        if (!canStep(step))
            return;
        event.preventDefault();
        if (performance.now() < taskFocusWheelUntil)
            return;
        const amount = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage.clientHeight : 1);
        if (Math.sign(taskFocusWheelDelta) !== step)
            taskFocusWheelDelta = 0;
        taskFocusWheelDelta += amount;
        if (Math.abs(taskFocusWheelDelta) < 40)
            return;
        taskFocusWheelDelta = 0;
        taskFocusWheelUntil = performance.now() + 460;
        stepTaskFocus(step);
    }, { passive: false });
    let touch;
    stage.addEventListener('touchstart', event => {
        touch = event.touches.length === 1 && !isControl(event.target)
            ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null;
    }, { passive: true });
    stage.addEventListener('touchmove', event => {
        if (!touch || event.touches.length !== 1) {
            touch = null;
            return;
        }
        const dx = event.touches[0].clientX - touch.x, dy = event.touches[0].clientY - touch.y;
        if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx) && canStep(-Math.sign(dy)))
            event.preventDefault();
    }, { passive: false });
    stage.addEventListener('touchend', event => {
        if (!touch || event.touches.length || !event.changedTouches.length)
            return;
        const dx = event.changedTouches[0].clientX - touch.x, dy = event.changedTouches[0].clientY - touch.y;
        touch = null;
        if (Math.abs(dy) >= 45 && Math.abs(dy) > Math.abs(dx) * 1.2)
            stepTaskFocus(-Math.sign(dy));
    }, { passive: true });
    stage.addEventListener('touchcancel', () => { touch = null; }, { passive: true });
    stage.addEventListener('keydown', event => {
        if (isControl(event.target) || event.altKey || event.ctrlKey || event.metaKey)
            return;
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            if (stepTaskFocus(event.key === 'ArrowDown' ? 1 : -1, true))
                event.preventDefault();
        }
    });
}
async function startTaskFocus(button) {
    taskFocusPick = button.dataset.taskId;
    button.disabled = true;
    await changeTaskStatus(taskFocusPick, 'בעבודה');
    if (button.isConnected)
        button.disabled = false;
    else
        document.querySelector('.task-focus-action')?.focus({ preventScroll: true });
}
function bindTaskFocusDepth(root) {
    const card = root?.querySelector('.task-focus-main');
    if (!card)
        return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    card.addEventListener('pointermove', event => {
        if (reduced.matches || event.pointerType !== 'mouse')
            return;
        const box = card.getBoundingClientRect();
        card.style.setProperty('--focus-light-x', (event.clientX - box.left) / box.width * 100 + '%');
        card.style.setProperty('--focus-light-y', (event.clientY - box.top) / box.height * 100 + '%');
    }, { passive: true });
    card.addEventListener('pointerleave', () => {
        card.style.removeProperty('--focus-light-x');
        card.style.removeProperty('--focus-light-y');
    });
}
// The workspace task list uses the same task records, filters, and status actions as the existing board.
function taskWorkspace() {
    const state = taskViewState();
    const { study: selectedPaper, range, category, query, priority: selectedPriority, sort: order, mode } = state;
    const isTimeline = mode === 'timeline';
    const isOverview = mode === 'deck' || mode === 'focus';
    const copy = {
        he: { open: 'משימות פתוחות', late: 'באיחור', high: 'עדיפות גבוהה', done: 'הושלמו', study: 'כל המחקרים', search: 'חיפוש משימות', sort: 'מיון', view: 'תצוגת משימות', list: 'רשימה', board: 'לוח', task: 'משימה', priority: 'עדיפות', due: 'מועד יעד', project: 'מחקר', status: 'מצב', owner: 'אחראי', actions: 'פעולות', edit: 'פתיחה', empty: 'אין משימות התואמות לבחירה', clear: 'ניקוי מסננים', add: 'הוספת משימה', all: 'כל המשימות' },
        en: { open: 'Open tasks', late: 'Overdue', high: 'High priority', done: 'Completed', study: 'All studies', search: 'Search tasks', sort: 'Sort', view: 'Task view', list: 'List', board: 'Board', task: 'Task', priority: 'Priority', due: 'Due date', project: 'Study', status: 'Status', owner: 'Owner', actions: 'Actions', edit: 'Open', empty: 'No tasks match your selection', clear: 'Clear filters', add: 'Add task', all: 'All tasks' },
        ar: { open: 'المهام المفتوحة', late: 'المتأخرة', high: 'أولوية عالية', done: 'المكتملة', study: 'جميع الأبحاث', search: 'البحث في المهام', sort: 'ترتيب', view: 'عرض المهام', list: 'قائمة', board: 'لوحة', task: 'المهمة', priority: 'الأولوية', due: 'الموعد', project: 'البحث', status: 'الحالة', owner: 'المسؤول', actions: 'الإجراءات', edit: 'فتح', empty: 'لا توجد مهام تطابق اختيارك', clear: 'مسح عوامل التصفية', add: 'إضافة مهمة', all: 'كل المهام' }
    }[document.documentElement.lang.split('-')[0]] || {};
    const viewSwitch = `<div class="task-view-switch" role="group" aria-label="${copy.view}">
    ${[['deck', uiText('כרטיסים')], ['focus', focusText('פוקוס')], ['cards', copy.list], ['board', copy.board], ['timeline', uiText('ציר זמן')]].map(([id, label]) => `<button type="button" data-task-mode="${id}" aria-pressed="${id === mode}">${esc(label)}</button>`).join('')}
  </div>`;
    if (isTimeline)
        return `<div class="task-workspace task-workbench" data-task-scope="" data-mode="timeline">
    <header class="task-workbench-head"><h2>${uiText('משימות')}</h2>${viewSwitch}</header>
    ${ganttView.render(ganttWorkspaceData())}
  </div>`;
    const { rows, count } = taskViewRows(S.tasks, '', state);
    const metric = (key, icon, label, value, pressed) => `<button type="button" class="task-stat ${key}" aria-pressed="${pressed}" data-task-metric="${key}"><span class="task-stat-icon" aria-hidden="true">${workspaceIcon(icon)}</span><span><small>${label}</small><strong>${value}</strong></span></button>`;
    const selected = (value, current) => value === current ? 'selected' : '';
    const tableRows = mode === 'cards' ? rows.map(task => `<tr>
    <td data-label="${copy.task}"><button type="button" class="task-title-link" data-task-open="${esc(task.id)}" dir="auto">${esc(task.title)}</button><small dir="auto">${esc(task.owner || uiText('אחראי לא הוזן'))}</small></td>
    <td data-label="${copy.priority}"><span class="task-priority ${['גבוהה', 'דחופה'].includes(task.priority) ? 'is-high' : ''}">${esc(displayChoice(task.priority, priority, 'רגילה'))}</span></td>
    <td data-label="${copy.due}">
      ${task.due ? `<time class="${overdue(task) ? 'task-overdue' : ''}" data-task-due datetime="${esc(task.due)}">${date(task.due)}</time>` : uiText('לא הוזן')}
      ${task.start ? `<small>${uiText('התחלה')} · <time data-task-start datetime="${esc(task.start)}">${date(task.start)}</time></small>` : ''}
      ${overdue(task) ? `<small class="task-overdue">${copy.late}</small>` : ''}
    </td>
    <td data-label="${copy.project}" dir="auto">${esc(pname(task.paperId))}</td>
    <td data-label="${copy.status}"><select aria-label="${esc(copy.status + ' ' + task.title)}" data-task-status="${esc(task.id)}">${taskOptions(taskstates, task.status)}</select></td>
    <td data-label="${copy.actions}"><button type="button" data-task-open="${esc(task.id)}">${copy.edit}</button></td>
  </tr>`).join('') : '';
    return `<div class="task-workspace task-workbench" data-task-scope="" data-mode="${mode}" ${taskMotionPaused ? 'data-motion-paused' : ''}>
    <header class="task-workbench-head"><h2>${uiText('משימות')}</h2>
      <div class="task-workbench-controls">
        ${viewSwitch}
        <div class="task-workbench-actions">
          <button type="button" class="task-motion-toggle" aria-label="${focusText('השהיית תנועת הרקע')}" title="${focusText('השהיית תנועת הרקע')}" aria-pressed="${taskMotionPaused}" onclick="toggleTaskBackground(this)"><span aria-hidden="true">Ⅱ</span></button>
          <button type="button" class="primary task-create" data-task-action="add">＋ ${copy.add}</button>
        </div>
      </div></header>
    ${!isOverview ? `<div class="task-metrics">
      ${metric('pending', 'tasks', copy.open, count.pending, category === 'pending')}
      ${metric('overdue', 'gantt', copy.late, count.overdue, range === 'באיחור')}
      ${metric('high', 'tasks', copy.high, count.high, category === 'high')}
      ${metric('completed', 'tasks', copy.done, count.completed, category === 'completed')}
    </div>` : ''}
    <div class="task-filter-bar">
      <label class="task-search"><span class="task-sr">${copy.search}</span><input id="task-search" type="search" dir="auto" placeholder="${copy.search}" value="${esc(query)}" data-task-field="query"></label>
      <label><span class="task-sr">${copy.project}</span><select data-task-field="study"><option value="">${copy.study}</option>${taskStudyOptions(selectedPaper)}</select></label>
      <label><span class="task-sr">${uiText('טווח משימות')}</span><select data-task-field="range">${taskOptions(taskRanges, range)}</select></label>
      <label><span class="task-sr">${copy.priority}</span><select data-task-field="priority"><option value="">${uiText('כל העדיפויות')}</option>${taskOptions(priority, selectedPriority)}</select></label>
      ${!isOverview ? `<label><span class="task-sr">${copy.sort}</span><select data-task-field="sort"><option value="updated" ${selected('updated', order)}>${uiText('עדכון אחרון')}</option><option value="title" ${selected('title', order)}>${uiText('שם')}</option><option value="due" ${selected('due', order)}>${copy.due}</option></select></label>` : ''}
      ${isOverview && (selectedPaper || query || selectedPriority || category || range !== 'הכול') ?
        `<button class="task-clear-focus" type="button" data-task-action="clear">${esc(copy.clear)}</button>` : ''}
    </div>
    ${mode === 'deck' ? renderTaskDeck(rows) : mode === 'focus' ? renderTaskFocus(rows) : `<div class="task-results"><div class="task-results-title"><b>${copy.all}</b><span>${rows.length}</span><button type="button" data-task-action="clear">${copy.clear}</button></div>
      ${rows.length ? mode === 'board' ? taskBoard(rows) : `<div class="task-table-scroll"><table class="task-table"><thead><tr><th>${copy.task}</th><th>${copy.priority}</th><th>${copy.due}</th><th>${copy.project}</th><th>${copy.status}</th><th>${copy.actions}</th></tr></thead><tbody>${tableRows}</tbody></table></div>` : `<p class="task-empty">${copy.empty}</p>`}
    </div>`}
  </div>`;
}
function disposeTaskOrbit() {
    taskOrbitObserver?.disconnect();
}
function renderTaskWorkbench() {
    $('#body').innerHTML = taskWorkspace();
    const root = document.querySelector('.task-workbench');
    bindTaskWorkspace(root);
    mountTaskTimeline(root?.querySelector('.research-gantt'));
    bindTaskFocusDepth(root);
    bindTaskFocusNavigation(root);
    bindTaskOrbit(root);
}
