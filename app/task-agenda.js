// Generated from app/task-agenda.ts by npm run compile.
// The agenda is a view of the current workspace. No tasks or project data are cached.
const taskAgenda = (() => {
    const labels = {
        en: {
            label: 'By date', studies: 'My studies', total: 'All studies', general: 'General', taskCount: 'Tasks',
            open: 'Open', done: 'Completed', all: 'All dates', week: 'Week', month: 'Month', previousMonth: 'Previous month', nextMonth: 'Next month', emptyMonth: 'No tasks due this month', undated: 'No due date', choose: 'Choose a date',
            prev: 'Previous week', next: 'Next week', today: 'Today', empty: 'No tasks due on this day',
            emptyWeek: 'No tasks due this week', emptyDates: 'All tasks have due dates',
            emptyStudy: 'No tasks in this study yet', due: 'Due date', jump: 'Jump to a study',
            spread: 'Spread cards', regular: 'Back to tasks',
        },
        he: {
            label: 'לפי תאריך', studies: 'המחקרים שלי', total: 'כל המחקרים', general: 'כללי', taskCount: 'משימות',
            open: 'פתוחות', done: 'הושלמו', all: 'כל התאריכים', week: 'שבוע', month: 'חודש', previousMonth: 'החודש הקודם', nextMonth: 'החודש הבא', emptyMonth: 'אין משימות לחודש הזה', undated: 'ללא מועד יעד', choose: 'בחירת תאריך',
            prev: 'השבוע הקודם', next: 'השבוע הבא', today: 'היום', empty: 'אין משימות ליום הזה',
            emptyWeek: 'אין משימות לשבוע הזה', emptyDates: 'לכל המשימות יש מועד יעד',
            emptyStudy: 'אין עדיין משימות במחקר הזה', due: 'מועד יעד', jump: 'מעבר למחקר',
            spread: 'פריסת כרטיסים', regular: 'חזרה למשימות',
        },
        ar: {
            label: 'حسب التاريخ', studies: 'أبحاثي', total: 'جميع الأبحاث', general: 'عام', taskCount: 'المهام',
            open: 'مفتوحة', done: 'مكتملة', all: 'كل التواريخ', week: 'أسبوع', month: 'شهر', previousMonth: 'الشهر السابق', nextMonth: 'الشهر التالي', emptyMonth: 'لا توجد مهام مستحقة هذا الشهر', undated: 'بلا موعد', choose: 'اختيار تاريخ',
            prev: 'الأسبوع السابق', next: 'الأسبوع التالي', today: 'اليوم', empty: 'لا توجد مهام مستحقة في هذا اليوم',
            emptyWeek: 'لا توجد مهام مستحقة هذا الأسبوع', emptyDates: 'لكل المهام موعد نهائي',
            emptyStudy: 'لا توجد مهام في هذا البحث بعد', due: 'الموعد النهائي', jump: 'الانتقال إلى بحث',
            spread: 'عرض البطاقات', regular: 'العودة إلى المهام',
        },
    };
    const words = () => labels[document.documentElement.lang.split('-')[0]] ?? labels.he;
    // Invalid historical dates stay discoverable without rolling into a different day.
    function validDay(value) {
        if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000'))
            return false;
        const time = Date.parse(value + 'T00:00:00Z');
        return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value;
    }
    const layoutKey = 'merhav-task-calendar-layout';
    let layout = 'week';
    try {
        if (localStorage.getItem(layoutKey) === 'month')
            layout = 'month';
    }
    catch { }
    function stepDate(anchor, step) {
        if (layout === 'week')
            return dayPlus(anchor, 7 * step);
        const date = new Date(anchor.slice(0, 7) + '-01T12:00:00Z');
        date.setUTCMonth(date.getUTCMonth() + step);
        const last = new Date(date);
        last.setUTCMonth(last.getUTCMonth() + 1, 0);
        date.setUTCDate(Math.min(Number(anchor.slice(8)), last.getUTCDate()));
        return date.toISOString().slice(0, 10);
    }
    function model(tasks, scope, state, now) {
        const study = scope || state.study;
        const anchor = validDay(state.agendaDay) ? state.agendaDay : now;
        const start = dayPlus(anchor, -new Date(anchor + 'T12:00:00Z').getUTCDay());
        const days = Array.from({ length: 7 }, (_, i) => dayPlus(start, i));
        const open = new Map();
        const groups = new Map();
        let total = 0, done = 0;
        for (const task of tasks) {
            const id = task.paperId || '';
            const finished = task.status === 'הושלם';
            if (!finished)
                open.set(id, (open.get(id) || 0) + 1);
            if (study && id !== study)
                continue;
            total++;
            if (finished)
                done++;
            const day = validDay(task.due) ? task.due : '';
            if (!groups.has(day))
                groups.set(day, []);
            groups.get(day).push(task);
        }
        const period = state.agendaPeriod ?? (layout === 'month' ? 'month' : groups.has(anchor) ? 'day' : 'all');
        const dates = [...groups.keys()].filter(Boolean).sort();
        const visible = period === 'day' ? [anchor] : period === 'week' ? days
            : period === 'month' ? dates.filter(day => day.slice(0, 7) === anchor.slice(0, 7))
                : period === 'undated' ? [''] : [...dates, ''];
        return { study, anchor, days, period, groups, open, total, done, visible: visible.filter(day => groups.has(day)) };
    }
    const covers = [
        `<rect width="68" height="92" fill="#829ce3"/><circle cx="44" cy="31" r="14" fill="#fceac2"/>
        <path d="M0 30q21-17 36-3t32-8v73H0" fill="#364d91"/>
        ${Array.from({ length: 14 }, (_, k) => `<path d="M-10 ${27 + k * 4.4}q20 -24 41 -5T76 ${14 + k * 5}" stroke="#cadbff" stroke-width=".9" opacity=".77"/>`).join('')}`,
        `<rect width="68" height="92" fill="#efb480"/><path fill="#b15235" d="M8 92V38a30 30 0 0 1 60 0v54Z"/>
        <path d="M21 92V45a24 24 0 0 1 47 0v47Z" fill="#fbe2b8"/><path d="M34 92V59a17 17 0 0 1 34 0v33Z" fill="#733746"/>
        <circle cx="54" cy="64" r="10" fill="#f4a261"/>`,
        `<rect width="68" height="92" fill="#bab1ee"/><path d="M6 0h62L6 92z" fill="#8061b5"/>
        <circle cx="39" cy="46" r="23" fill="#e9e4fc"/><path d="M5 92L60 19q15 73-55 73Z" fill="#3b2d70"/>
        <circle cx="50" cy="68" r="12" fill="#ad90ee"/>`,
    ];
    function cover(i) {
        return `<svg class="agenda-cover" aria-hidden="true" viewBox="0 0 68 92" fill="none">
      ${covers[i % covers.length]}<path d="M0 0h7v92H0z" fill="#000" opacity=".23"/><path d="M8 0h1v92H8z" fill="#fff" opacity=".4"/>
    </svg>`;
    }
    function studyPicker(papers, data) {
        const t = words();
        const selected = data.study;
        const current = papers.find(paper => paper.id === selected);
        return `<div class="agenda-library" role="group" aria-label="${t.studies}">
      <div class="agenda-library-head">
        <h3>${t.studies}</h3>
        <span class="agenda-study-count">${papers.length}</span>
      </div>
      ${papers.length > 3 ? `<div class="agenda-jump">
        <select hidden data-agenda-jump><option value="">${t.total}</option>${taskStudyOptions(selected)}</select>
        ${studyPickerButton('agenda', String(current?.title || current?.code || t.jump))}
      </div>` : ''}
      <button type="button" data-agenda-study="" aria-pressed="${!selected}">${taskIcon('list')}${t.total}</button>
      <div class="agenda-books">
        ${papers.map((paper, i) => `<button type="button" data-agenda-study="${esc(paper.id)}" aria-pressed="${selected === paper.id}">
          ${cover(i)}<span><strong><bdi>${esc(paper.title || paper.code || t.general)}</bdi></strong>
            <small>${t.open} · ${data.open.get(paper.id) || 0}</small></span>
        </button>`).join('')}
      </div>
      <svg class="agenda-waves" aria-hidden="true" viewBox="0 0 390 148">
        ${Array.from({ length: 15 }, (_, k) => `<path d="M-25 ${10 + 5 * k}Q75 ${135 + 4 * k} 183 ${76 + 5 * k}T420 ${k * 5 + 9}" fill="none" stroke="currentColor"/>`).join('')}
      </svg>
    </div>`;
    }
    function calendar(data, now, full) {
        const t = words();
        const { days, anchor, period, groups } = data;
        const range = days.filter(validDay);
        const month = new Intl.DateTimeFormat(uiLocale(), { timeZone: 'UTC', month: 'long', year: 'numeric' });
        const weekday = new Intl.DateTimeFormat(uiLocale(), { timeZone: 'UTC', weekday: uiLocale() === 'en' ? 'short' : 'narrow' });
        const arrow = (step) => `<button type="button" class="agenda-arrow" data-agenda-step="${step}"
      aria-label="${layout === 'month' ? (step < 0 ? t.previousMonth : t.nextMonth) : (step < 0 ? t.prev : t.next)}" ${validDay(stepDate(anchor, step)) ? '' : 'disabled'}>${taskIcon('down')}</button>`;
        const monthly = layout === 'month';
        const first = new Date(anchor.slice(0, 7) + '-01T12:00:00Z');
        const last = new Date(first);
        last.setUTCMonth(last.getUTCMonth() + 1, 0);
        const cells = monthly ? Array.from({ length: last.getUTCDate() }, (_, i) => dayPlus(first.toISOString().slice(0, 10), i)) : days;
        const switcher = `<div class="agenda-layout" role="group" aria-label="${t.label}">
      ${['week', 'month'].map(mode => `<button type="button" data-agenda-layout="${mode}" aria-pressed="${mode === layout}">${t[mode]}</button>`).join('')}
    </div>`;
        return `<div class="agenda-datebar">
      <div class="agenda-picker">
        <strong>${monthly ? month.format(first) : month.formatRange(new Date(range[0]), new Date(range[range.length - 1]))}</strong>
        <label title="${t.choose}">${taskIcon('calendar')}<input type="date" min="0001-01-01" max="9999-12-31" value="${anchor}" aria-label="${t.choose}" data-agenda-jump-day></label>
      </div>
      <div class="agenda-date-actions">
        ${switcher}
        ${taskMotionToggle()}
        <button type="button" data-agenda-today>${t.today}</button>
      </div>
    </div>
    ${monthly ? `<div class="agenda-month-nav">${arrow(-1)}${arrow(1)}</div>` : ''}
    <div class="agenda-week ${monthly ? 'agenda-month' : ''}" role="group" aria-label="${t.due}">
      ${monthly ? '' : '<span class="task-orbit-traces" aria-hidden="true"></span>'}
      ${monthly ? Array.from({ length: 7 }, (_, i) => `<span class="agenda-weekday">${weekday.format(new Date(Date.UTC(2023, 0, 1 + i)))}</span>`).join('') +
            '<span aria-hidden="true"></span>'.repeat(first.getUTCDay()) : arrow(-1)}
      ${cells.map(day => {
            if (!validDay(day))
                return '<span></span>';
            const items = groups.get(day) || [];
            const label = full(day) + ' · ' + t.taskCount + ' ' + items.length;
            return `<button type="button" data-agenda-day="${day}" aria-pressed="${period === 'day' && day === anchor}"
          ${day === now ? 'aria-current="date"' : ''} aria-label="${esc(label)}" title="${esc(label)}">
          ${monthly ? '' : weekday.format(new Date(day))}<strong>${Number(day.slice(8))}</strong>
          <span class="agenda-dots" aria-hidden="true">
            ${items.slice(0, 3).map(x => `<i data-tone="${tone(x)}"></i>`).join('')}${items.length > 3 ? '<b>+</b>' : ''}
          </span>
        </button>`;
        }).join('')}
      ${monthly ? '' : arrow(1)}
    </div>`;
    }
    function tone(task) {
        return ['lilac', 'peach', 'blue', 'mint'][taskstates.indexOf(task.status ?? '')] ?? 'lilac';
    }
    function card(task, showStudy, now) {
        const late = validDay(task.due) && taskOverdueAt(task, now);
        return `<article class="agenda-card" data-tone="${tone(task)}">
      <div class="agenda-meta">${taskStatusControl(task)}${late ? `<span class="agenda-late">${taskCopy().overdue}</span>` : ''}</div>
      <div class="agenda-detail">${taskTitleButton(task)}${showStudy ? taskStudyLine(task) : ''}${taskPrerequisite(task)}</div>
      <div class="agenda-meta">${taskAssignee(task)}${taskPriorityMark(task)}</div>
    </article>`;
    }
    function render(papers, tasks, scope, state, now) {
        const data = model(tasks, scope, state, now);
        const t = words();
        const { study, anchor, period, groups, visible, total, done } = data;
        const paper = papers.find(item => item.id === study);
        const longDate = new Intl.DateTimeFormat(uiLocale(), { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric' });
        const full = (day) => longDate.format(new Date(day)) + (day.slice(0, 4) !== now.slice(0, 4) ? ' · ' + day.slice(0, 4) : '');
        const periodButton = (key, title) => `<button type="button" aria-pressed="${key === period}" data-agenda-period="${key}">${title}</button>`;
        function results() {
            if (state.agendaDeck) {
                // Do not let an invalid historical date roll into a different month on a card.
                const rows = visible.flatMap(day => {
                    const items = groups.get(day);
                    return day ? items : items.map(task => task.due ? { ...task, due: '' } : task);
                });
                const heading = period === 'day' ? full(anchor) : t[period];
                return `<section class="agenda-day-group">
          <h4>${heading}<span>${rows.length}</span></h4>
          ${renderTaskDeck(rows, state.agendaDeck)}
        </section>`;
            }
            return visible.map(day => {
                const items = groups.get(day);
                return `<section class="agenda-day-group" data-agenda-group="${day}">
          <h4>${day ? `<time datetime="${day}">${full(day)}</time>` : t.undated}<span>${items.length}</span></h4>
          <div class="agenda-cards">${items.map(task => card(task, !study, now)).join('')}</div>
        </section>`;
            }).join('');
        }
        const empty = !total ? (study ? t.emptyStudy : taskCopy().first) :
            period === 'month' ? t.emptyMonth : period === 'week' ? t.emptyWeek : period === 'undated' ? t.emptyDates : t.empty;
        return `<div class="agenda-panel" data-period="${period}" ${scope ? 'data-scoped' : ''}>
      ${scope ? '' : studyPicker(papers, data)}
      <div class="agenda-main">
        <div class="agenda-heading">
          <div><h3><bdi>${study ? esc(paper?.title || paper?.code || t.general) : t.total}</bdi></h3>
            <span>${t.done} · <bdi>${done} / ${total}</bdi></span></div>
          <button type="button" class="agenda-add" data-task-action="add" ${period === 'day' ? `data-agenda-due="${anchor}"` : ''}>
            ${taskIcon('add')}${taskCopy().add}</button>
        </div>
        <div class="agenda-meter" aria-hidden="true"><i style="width:${total ? 100 * done / total : 0}%"></i></div>
        ${calendar(data, now, full)}
        <div class="agenda-periods" role="group" aria-label="${t.label}">
          ${periodButton(layout, t[layout])}${periodButton('all', t.all)}
          ${periodButton('undated', t.undated + ' · ' + (groups.get('')?.length || 0))}
          ${visible.length || state.agendaDeck ? `<button type="button" data-agenda-deck>
            ${state.agendaDeck ? taskIcon('list') + t.regular : taskIcon('stack') + t.spread}
          </button>` : ''}
        </div>
        ${visible.length ? results() : `<div class="agenda-empty" role="status">${period === 'day' ? `<strong>${full(anchor)}</strong>` : ''}
          <p>${empty}</p>${total ? `<button type="button" data-agenda-period="all">${t.all} · ${total}</button>` : ''}
        </div>`}
      </div>
    </div>`;
    }
    function bind(root, state, refresh) {
        const books = root.querySelector('.agenda-books');
        const selected = books?.querySelector('[aria-pressed=true]');
        if (selected && books) {
            const item = selected.getBoundingClientRect(), list = books.getBoundingClientRect();
            if (item.top < list.top || item.bottom > list.bottom)
                books.scrollTop += item.top - list.top;
            if (item.left < list.left || item.right > list.right)
                books.scrollLeft += (item.left + item.right - list.left - list.right) / 2;
        }
        const chooseStudy = (id) => {
            state.study = id;
            if (state === taskViewState())
                selectInlineStudy(id);
            if (root.querySelector('.agenda-panel[data-period=day]'))
                state.agendaPeriod = 'day';
        };
        function redraw(selector, revealDeck = false) {
            const scroll = books?.scrollTop;
            refresh();
            const active = document.querySelector('.task-workspace[data-mode=agenda]');
            // Start the deal only after explicit navigation, never during a background refresh.
            const spread = active?.querySelector('.task-orbit-stage[data-orbit-open]');
            if (revealDeck)
                spread?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
            spread?.setAttribute('data-dealing', '');
            active?.querySelector('.agenda-main')?.setAttribute('data-arriving', '');
            const rail = active?.querySelector('.agenda-books');
            if (scroll && rail && selector !== '[data-study-trigger=agenda]')
                rail.scrollTop = scroll;
            active?.querySelector(selector)?.focus({ preventScroll: true });
        }
        root.addEventListener('change', event => {
            const target = event.target;
            if (target.hasAttribute('data-agenda-jump')) {
                chooseStudy(target.value);
                redraw('[data-study-trigger=agenda]');
            }
            else if (target.hasAttribute('data-agenda-jump-day') && validDay(target.value)) {
                state.agendaDay = target.value;
                state.agendaPeriod = 'day';
                redraw('[data-agenda-jump-day]');
            }
        });
        root.addEventListener('click', event => {
            const button = event.target.closest('button');
            if (!button)
                return;
            const { agendaStudy, agendaStep, agendaPeriod, agendaDay, agendaToday } = button.dataset;
            if (button.dataset.agendaLayout === 'week' || button.dataset.agendaLayout === 'month') {
                layout = button.dataset.agendaLayout;
                try {
                    localStorage.setItem(layoutKey, layout);
                }
                catch { }
                state.agendaPeriod = layout;
                redraw('[data-agenda-layout="' + layout + '"]');
            }
            else if (button.hasAttribute('data-agenda-deck')) {
                state.agendaDeck = state.agendaDeck ? undefined : 'spread';
                redraw('[data-agenda-deck]', true);
            }
            else if (button.hasAttribute('data-agenda-hub')) {
                state.agendaDeck = state.agendaDeck === 'spread' ? 'stack' : 'spread';
                redraw('[data-agenda-hub]', true);
            }
            else if (agendaStudy !== undefined) {
                chooseStudy(agendaStudy);
                redraw('[data-agenda-study][aria-pressed=true]');
            }
            else if (agendaDay || agendaToday !== undefined) {
                state.agendaDay = agendaDay || today();
                state.agendaPeriod = 'day';
                redraw(agendaDay ? '[data-agenda-day][aria-pressed=true]' : '[data-agenda-today]');
            }
            else if (agendaStep) {
                state.agendaDay = stepDate(state.agendaDay || today(), Number(agendaStep));
                state.agendaPeriod = layout;
                redraw('[data-agenda-step="' + agendaStep + '"]');
            }
            else if (agendaPeriod === 'month' || agendaPeriod === 'week' || agendaPeriod === 'all' || agendaPeriod === 'undated') {
                state.agendaPeriod = agendaPeriod;
                redraw('[data-agenda-period="' + agendaPeriod + '"]');
            }
        });
    }
    return { label: () => words().label, render, bind, model };
})();
