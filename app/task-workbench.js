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
function taskMotionToggle() {
    const pause = focusText('השהיית תנועת הרקע');
    return `<button type="button" class="task-motion-toggle" aria-label="${pause}" aria-pressed="${taskMotionPaused}"
    title="${taskMotionPaused ? uiText('הפעלת תנועה') : pause}" onclick="toggleTaskBackground(this)">
    ${taskIcon(taskMotionPaused ? 'play' : 'pause')}</button>`;
}
function toggleTaskBackground(button) {
    taskMotionPaused = !taskMotionPaused;
    button.closest('.task-workbench').toggleAttribute('data-motion-paused', taskMotionPaused);
    button.setAttribute('aria-pressed', String(taskMotionPaused));
    button.title = taskMotionPaused ? uiText('הפעלת תנועה') : focusText('השהיית תנועת הרקע');
    button.innerHTML = taskIcon(taskMotionPaused ? 'play' : 'pause');
}
function openTaskDeck() {
    taskViewState().mode = 'deck';
    taskOrbitOpen = true;
    taskOrbitIntro = true;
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
          onclick="${canStart ? 'startTaskFocus(this)' : "edit('tasks',this.dataset.taskId)"}">${focusText(action)} <span class="task-advance" aria-hidden="true">→</span></button>
        <small>${esc(tone === 'waiting' ? focusText('ממתינות') : displayChoice(task.status, taskstates, 'לביצוע'))}</small>
      </div>
    </div></article>`;
}
function renderTaskDeck(rows, agendaLayout) {
    // The calendar and the standalone deck keep their own open/collapsed state.
    const open = agendaLayout ? agendaLayout === 'spread' : taskOrbitOpen;
    const entries = open ? orderTaskFocus(rows, S.tasks, today()) : [];
    const intro = !agendaLayout && taskOrbitIntro;
    if (!agendaLayout)
        taskOrbitIntro = false;
    return `<section class="task-focus-area task-orbit" aria-label="${focusText('כל הכרטיסים')}">
    <div class="task-orbit-stage" ${open ? 'data-orbit-open' : ''} ${intro ? 'data-dealing' : ''}>
      <div class="task-orbit-traces" aria-hidden="true"></div>
      <button class="task-orbit-hub" id="task-orbit-hub" type="button" aria-expanded="${open}"
        aria-controls="task-orbit-cards" ${agendaLayout ? 'data-agenda-hub' : 'onclick="toggleTaskOrbit()"'}>
        ${open
        ? `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/></svg>
            <strong>${focusText('החזרה לחפיסה')}</strong>`
        : `${workspaceIcon('tasks')}<strong>${esc(uiText('משימות'))}</strong>
            <span>${focusText('פתיחת כל המשימות')}</span><small>${rows.length} ${esc(uiText('משימות'))}</small>`}
      </button>
      <div class="task-orbit-cards" id="task-orbit-cards" ${open ? '' : 'hidden'}>
        ${entries.map((entry, index) => `<div class="task-orbit-slot" style="--card-order:${Math.min(index, 10)}">${taskOrbitCard(entry)}</div>`).join('')}
      </div>
      ${open && !entries.length ? `<p class="task-orbit-empty">${focusText('אין כרטיסים התואמים לסינון')}</p>` : ''}
    </div>
    ${open ? `<ul class="task-focus-legend" aria-label="${focusText('מקרא צבעים')}">${taskFocusTones.map(tone => `<li data-tone="${tone}"><span aria-hidden="true"></span>${focusText(taskToneLabels[tone])}</li>`).join('')}</ul>` : ''}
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
        // A grid keeps full-size cards readable when two rings would be too narrow.
        if (width < 620) {
            stage.dataset.stacked = '';
            stage.dataset.positioned = '';
            lastMeasurements = '';
            return;
        }
        delete stage.dataset.stacked;
        const cardWidth = Math.floor(Math.min(214, Math.max(140, width * .14)));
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
function disposeTaskOrbit() {
    taskOrbitObserver?.disconnect();
}
function renderTaskWorkbench() {
    $('#body').innerHTML = taskWorkspace();
    bindTaskWorkbench();
}
function bindTaskWorkbench() {
    const root = document.querySelector('.task-workbench');
    bindTaskWorkspace(root);
    mountTaskTimeline(root?.querySelector('.research-gantt'));
    bindTaskFocusDepth(root);
    bindTaskFocusNavigation(root);
}
// The global list and the study cards have historically shared the "cards" mode key.
function taskModeSwitch(mode, scoped) {
    const copy = taskCopy();
    const modes = [
        ['agenda', 'calendar', taskAgenda.label()],
        ['cards', scoped ? 'cards' : 'list', scoped ? copy.cards : copy.list],
        ['board', 'board', copy.board],
    ];
    if (!scoped)
        modes.push(['deck', 'cards', copy.cards], ['focus', 'focus', focusText('פוקוס')]);
    modes.push(['timeline', 'timeline', uiText('ציר זמן')]);
    return `<div class="task-view-switch" role="group" aria-label="${copy.view}">${modes.map(([id, icon, label]) => `<button type="button" data-task-mode="${id}" aria-pressed="${mode === id}">${taskIcon(icon)}<span>${esc(label)}</span></button>`).join('')}</div>`;
}
function taskSummary(state, count, scoped) {
    const copy = taskCopy();
    const metric = (key, label) => {
        const active = key === 'overdue' ? state.range === 'באיחור' : state.category === key;
        return `<button type="button" class="task-stat" aria-pressed="${active}" data-task-metric="${key}">
      <span class="task-stat-icon">${taskIcon(key)}</span>
      <span class="task-stat-copy"><strong>${count[key]}</strong><span>${label}</span></span>
    </button>`;
    };
    return `<div class="task-summary" role="group" aria-label="${esc(uiText('שורת בקרת משימות'))}">
    ${scoped ? '' : taskLandscape()}
    <div class="task-metrics">
      ${metric('pending', copy.open)}${metric('overdue', copy.overdue)}
      ${metric('high', copy.high)}${metric('completed', copy.completed)}
    </div></div>`;
}
function taskFilters(state, scope, matches) {
    const copy = taskCopy();
    const { study, priority: selectedPriority, range, category, sort: order, query, mode } = state;
    const sortable = mode === 'board' || mode === 'cards';
    const filterCount = [study, selectedPriority, range !== 'הכול', category].filter(Boolean).length;
    const filtered = filterCount || query;
    const selected = (value) => value === order ? 'selected' : '';
    const field = (id, label, options) => `<label><span>${label}</span><select data-task-field="${id}">${options}</select></label>`;
    return `<div class="task-tools">
    <label class="task-search">${taskIcon('search')}<input id="task-search" type="search" dir="auto" aria-label="${copy.search}" placeholder="${copy.search}" value="${esc(query)}" data-task-field="query"></label>
    <button type="button" class="task-filter-toggle" data-task-action="filters" aria-expanded="${!!state.filtersOpen}" aria-controls="task-filter-options">
      ${taskIcon('filter')}<span>${copy.filters}</span>${filterCount ? `<b>${filterCount}</b>` : ''}
    </button>
    ${sortable ? `<label class="task-sort" data-changed="${order !== 'updated'}">${taskIcon('sort')}
      <span>${order === 'updated' ? copy.sort : order === 'due' ? copy.due : uiText('שם')}</span>
      <select data-task-field="sort" aria-label="${copy.sort}"><option value="updated" ${selected('updated')}>${uiText('עדכון אחרון')}</option>
        <option value="title" ${selected('title')}>${uiText('שם')}</option><option value="due" ${selected('due')}>${copy.due}</option></select>
      </label>` : ''}
  </div>
  <div id="task-filter-options" class="task-filter-bar" ${state.filtersOpen ? '' : 'hidden'}>
    <div class="task-study-filter"><span>${copy.project}</span>
      <select hidden data-task-field="study"><option value="">${copy.study}</option>${taskStudyOptions(scope || study)}</select>
      ${studyPickerButton('filters', S.papers.find(p => p.id === (scope || study))?.title || copy.study)}
    </div>
    ${field('range', uiText('טווח משימות'), taskOptions(taskRanges, range))}
    ${field('priority', copy.priority, `<option value="">${uiText('כל העדיפויות')}</option>` + taskOptions(priority, selectedPriority))}
  </div>
  ${filtered ? `<div class="task-applied"><span role="status">${copy.match} · ${matches}</span>
    <button type="button" data-task-action="clear">${taskIcon('close')}${copy.clear}</button></div>` : ''}`;
}
function taskWorkspace(scope = '') {
    const state = taskViewState(scope);
    const { mode, study, query, priority, range, category } = state;
    const copy = taskCopy();
    const timeline = mode === 'timeline';
    const now = today();
    if (mode === 'agenda') {
        return `<section class="task-workspace task-workbench" data-task-scope="${esc(scope)}" data-mode="agenda" ${taskMotionPaused ? 'data-motion-paused' : ''}>
      <div class="task-workbench-head">
        <h2>${esc(uiText('משימות'))}</h2>
        ${taskModeSwitch(mode, !!scope)}
      </div>
      ${taskAgenda.render(S.papers, S.tasks, scope, state, now)}
    </section>`;
    }
    const { rows, count } = taskViewRows(S.tasks, scope, state, now);
    const filtered = !!(study || query || priority || category || range !== 'הכול');
    let content;
    if (timeline)
        content = ganttView.render(ganttWorkspaceData(scope));
    else if (!rows.length)
        content = `<div class="task-empty">${taskIcon(filtered ? 'search' : 'pending')}
    <h3>${filtered ? copy.empty : copy.first}</h3>
    <button type="button" data-task-action="${filtered ? 'clear' : 'add'}">${filtered ? copy.clear : copy.add}</button></div>`;
    else if (mode === 'deck')
        content = renderTaskDeck(rows);
    else if (mode === 'focus')
        content = renderTaskFocus(rows);
    else if (mode === 'board')
        content = taskBoard(rows, now);
    else if (scope)
        content = `<div class="task-card-grid">${rows.map(task => taskTile(task, false, now)).join('')}</div>`;
    else
        content = taskList(rows, now);
    return `<section class="task-workspace task-workbench" data-task-scope="${esc(scope)}" data-mode="${mode}" ${taskMotionPaused ? 'data-motion-paused' : ''}>
    <div class="task-workbench-head">
      <h2>${esc(uiText('משימות'))}${timeline ? '' : `<span>${rows.length}</span>`}</h2>
      <div class="task-workbench-actions">
        ${mode === 'deck' ? taskMotionToggle() : ''}
        ${timeline ? '' : `<button type="button" class="primary task-create" data-task-action="add">${taskIcon('add')}${copy.add}</button>`}
      </div>
    </div>
    ${timeline ? '' : taskSummary(state, count, !!scope)}
    <div class="task-results">
      <div class="task-toolbar">${taskModeSwitch(mode, !!scope)}${timeline ? '' : taskFilters(state, scope, rows.length)}</div>
      ${content}
    </div>
  </section>`;
}
// Decorative landscape shared by all workspace filters. No requests or animation.
function taskLandscape() {
    return `<svg class="task-landscape" viewBox="0 0 560 144" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="task-sky" x2="0" y2="1">
        <stop stop-color="var(--sky-top)"/><stop offset=".56" stop-color="var(--sky-glow)"/><stop offset="1" stop-color="var(--sky-base)"/>
      </linearGradient>
      <linearGradient id="task-lake" x2=".3" y2="1">
        <stop stop-color="var(--sky-glow)"/><stop offset="1" stop-color="var(--water)"/>
      </linearGradient>
      <path id="task-pine" d="M0 0l-3 11 1.7-.7-4 8.5 3.2-1.4-5.5 9.3 4.2-1.3-6.3 10 5.4-1.7-6 9.3H-1v4h2v-4h9.3l-6-9.3 5.4 1.7-6.3-10 4.2 1.3-5.5-9.3 3.2 1.4-4-8.5L3 11z"/>
      <g id="task-forest">
        <use href="#task-pine" transform="translate(0 8) scale(.45)"/><use href="#task-pine" transform="translate(6 1) scale(.67)"/>
        <use href="#task-pine" transform="translate(13 13) scale(.39)"/><use href="#task-pine" transform="translate(17 8) scale(.52)"/>
        <use href="#task-pine" transform="translate(24 4) scale(.6)"/><use href="#task-pine" transform="translate(30 14) scale(.39)"/>
      </g>
    </defs>
    <path fill="url(#task-sky)" d="M0 0h560v144H0z"/>
    <circle cx="330" cy="54" r="43" fill="var(--sun)" opacity=".17"/>
    <circle cx="330" cy="54" r="30" fill="var(--sun)"/>
    <path fill="var(--sun)" opacity=".62" d="M220 40q8-3 15-3 9-11 20-3 10-1 17 4l24 2zM342 46l23-3q11-8 22-1l22 4zM441 18l19-3q10-7 18-2 12-1 19 3l17 2z"/>
    <g stroke="var(--pine)" stroke-width="1.65" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M277 23q5 0 8 4 1-4 7-6m-33 12q4 0 6 3 2-4 6-4m27-21q3 0 5 3 1-3 5-4"/>
    </g>
    <path fill="var(--ridge-back)" d="M0 73l58-6 44-21 39 9 29-15 40 9 19-3 32 13 23 9 23 3 29 10 35-16 15-1 45-26 28 8 32-21 32 7 37-12v104H0z"/>
    <path fill="var(--ridge-mid)" d="M0 82l93-7 46-17 42 6 30-9 32 7 29 15 20 4 34 12 25-8 14-2 22-14 11 1 24-13 20-3 19-10 28 10 30-5 41-12v82H0z"/>
    <path fill="var(--ridge-front)" d="M0 65q61-21 132 3l63 4 32 10 54 7 34 11 63-13 28-15 49-4 32-16 31 4 42-16v84H0z"/>
    <path fill="url(#task-lake)" d="M0 99h560v45H0z"/>
    <path fill="var(--sun)" opacity=".85" d="M302 100h65l-30 2h-27zm13 4h49l-45 2zm-12 4h41l-20 2h-17zm24 5h36l-32 1zm-34 6h45l-30 2zm29 6h18l-13 2z"/>
    <path fill="var(--hills)" d="M0 70l103-8 56 17 39 3 35 9 32 3 38 8-115 3 78 9-123 15L0 121zm560-16-66 16-47 16-33 4-49 13 82 2-47 6 160 3z"/>
    <g fill="var(--hills)"><use href="#task-forest" transform="translate(422 74) scale(.56)"/><use href="#task-forest" transform="translate(447 68) scale(.65)"/><use href="#task-forest" transform="translate(467 53) scale(.92)"/><use href="#task-forest" transform="translate(180 64) scale(.7)"/><use href="#task-forest" transform="translate(208 72) scale(.55)"/></g>
    <g fill="var(--pine)">
      <path d="M560 65q-37 4-67 21l-18 10-35 10-39 8-16 8-46 9-36 13h257zM0 144V78l112 7 57 25 44 6 26 11 58 8 33 9z"/>
      <use href="#task-forest" transform="translate(405 97) scale(.65)"/><use href="#task-forest" transform="translate(425 84) scale(.96)"/>
      <use href="#task-forest" transform="translate(454 70) scale(1.18)"/><use href="#task-forest" transform="translate(497 41) scale(1.36)"/>
      <use href="#task-pine" transform="translate(544 21) scale(1.55)"/><use href="#task-pine" transform="translate(489 42) scale(1.25)"/>
      <use href="#task-forest" transform="translate(159 79) scale(1.45)"/><use href="#task-pine" transform="translate(202 86) scale(.95)"/>
    </g>
    <g fill="var(--near)">
      <path d="M560 90l-48 12-43 18-53 11-35 13h179z"/>
      <use href="#task-pine" transform="translate(525 25) scale(2.25)"/><use href="#task-pine" transform="translate(552 50) scale(1.5)"/>
      <use href="#task-pine" transform="translate(495 54) scale(1.75)"/><use href="#task-forest" transform="translate(439 91) scale(1.25)"/>
    </g>
  </svg>`;
}
