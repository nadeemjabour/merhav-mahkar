// Generated from app/research-gantt.ts by npm run compile.
const ganttView = (() => {
    const states = new Map();
    function stateFor(scope) {
        if (!states.has(scope))
            states.set(scope, { study: '', mode: 'month', offsets: { week: 0, month: 0 } });
        return states.get(scope);
    }
    const ganttLabels = {
        'כל המחקרים': ['All studies', 'جميع الأبحاث'],
        'תקופה קודמת': ['Previous period', 'الفترة السابقة'],
        'תקופה הבאה': ['Next period', 'الفترة التالية'],
        'היום': ['Today', 'اليوم'], 'שבועי': ['Weekly', 'أسبوعي'], 'חודשי': ['Monthly', 'شهري'],
        'תצוגת ציר הזמן': ['Timeline view', 'عرض الخط الزمني'],
        'הוספת משימה': ['Add task', 'إضافة مهمة'], 'משימות מתוזמנות': ['Scheduled tasks', 'مهام مجدولة'],
        'באיחור': ['Overdue', 'متأخرة'], 'להשלמת תאריכים': ['Need dates', 'تحتاج إلى تواريخ'],
        'משימה / מחקר': ['Task / study', 'المهمة / البحث'], 'משימות': ['Tasks', 'مهام'],
        'הושלמו': ['Completed', 'مكتملة'], 'כללי': ['General', 'عام'],
        'תלויה ב': ['Depends on', 'تعتمد على'], 'משימת התלות אינה זמינה': ['Prerequisite unavailable', 'المهمة المطلوبة غير متاحة'],
        'פתיחת משימה': ['Open task', 'فتح المهمة'], 'מקרא צבעים': ['Color legend', 'دليل الألوان'],
        'השלמת תאריכים': ['Complete dates', 'استكمال التواريخ'],
        'חסרים תאריכים': ['Missing dates', 'التواريخ مفقودة'], 'חסר מועד התחלה': ['Missing start date', 'تاريخ البداية مفقود'],
        'חסר מועד יעד': ['Missing due date', 'الموعد النهائي مفقود'], 'טווח תאריכים לא תקין': ['Invalid date range', 'نطاق التواريخ غير صالح'],
        'התחלה': ['Start', 'البداية'], 'יעד': ['Due', 'الموعد النهائي'], 'שמירה': ['Save', 'حفظ'], 'ביטול': ['Cancel', 'إلغاء'],
        'התאריכים נשמרו': ['Dates saved', 'تم حفظ التواريخ'],
        'יש להזין תאריכי התחלה ויעד תקינים.': ['Enter valid start and due dates.', 'أدخل تاريخَي بداية وموعد نهائي صالحين.'],
        'מועד היעד חייב להיות ביום ההתחלה או אחריו.': ['The due date must be on or after the start date.', 'يجب أن يكون الموعد النهائي في تاريخ البداية أو بعده.'],
        'לא ניתן היה לשמור את התאריכים.': ['Could not save the dates.', 'تعذّر حفظ التواريخ.'],
        'אין משימות מתוזמנות בתקופה הזאת': ['No scheduled tasks in this period', 'لا توجد مهام مجدولة في هذه الفترة'],
        'אפשר לעבור לתקופה אחרת או להוסיף משימה עם תאריך התחלה ויעד.': ['Browse another period or add a task with start and due dates.', 'انتقل إلى فترة أخرى أو أضف مهمة بتاريخ بداية وموعد نهائي.'],
        'השלימו את התאריכים בכרטיסים שלמטה כדי להציג את המשימות כאן.': ['Complete the dates on the cards below to show the tasks here.', 'استكمل التواريخ في البطاقات أدناه لعرض المهام هنا.'],
        'המשימות האלה צריכות תאריך התחלה ויעד תקינים כדי להופיע בציר הזמן.': ['These tasks need valid start and due dates to appear on the timeline.', 'تحتاج هذه المهام إلى تاريخ بداية وموعد نهائي صحيحين للظهور على الخط الزمني.'],
        'לחצו על פס לפתיחת המשימה ולעריכת התאריכים והתלות.': ['Select a bar to open its task and edit dates or prerequisites.', 'اختر شريطًا لفتح المهمة وتعديل التواريخ أو المهام المطلوبة.']
    };
    function ganttText(label) {
        const language = document.documentElement.lang.split('-')[0];
        return ganttLabels[label]?.[{ en: 0, ar: 1 }[language]] ?? uiText(label);
    }
    function ganttDate(value) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value || ''))
            return NaN;
        const stamp = Date.parse(value + 'T00:00:00Z');
        return Number.isFinite(stamp) && new Date(stamp).toISOString().slice(0, 10) === value ? stamp : NaN;
    }
    function ganttWindow(mode, offset, todayStamp) {
        const start = new Date(todayStamp);
        let end;
        if (mode === 'week') {
            // Previous, current and next week, aligned to the local Sunday week start.
            start.setUTCDate(start.getUTCDate() - start.getUTCDay() - 7 + offset * 7);
            end = new Date(start.getTime() + 21 * 864e5);
        }
        else {
            start.setUTCDate(1);
            start.setUTCMonth(start.getUTCMonth() - 1 + offset);
            end = new Date(start);
            end.setUTCMonth(end.getUTCMonth() + 3);
        }
        return { start: start.getTime(), end: end.getTime(), days: (end.getTime() - start.getTime()) / 864e5 };
    }
    function ganttFormat(stamp, options) {
        return new Intl.DateTimeFormat(uiLocale(), { timeZone: 'UTC', ...options }).format(new Date(stamp));
    }
    function ganttTicks(range, mode, todayStamp) {
        const ticks = [];
        if (mode === 'week') {
            for (let day = 0; day < range.days; day++) {
                const stamp = range.start + day * 864e5;
                ticks.push(`<span class="gantt-day ${stamp === todayStamp ? 'is-today' : ''}" style="inset-inline-start:${day / range.days * 100}%;width:${100 / range.days}%"><b>${ganttFormat(stamp, { day: 'numeric', month: 'numeric' })}</b><small>${ganttFormat(stamp, { weekday: 'short' })}</small></span>`);
            }
        }
        else {
            for (let day = 0; day < range.days; day += 7) {
                const stamp = range.start + day * 864e5;
                ticks.push(`<span class="gantt-week-tick" style="inset-inline-start:${day / range.days * 100}%">${ganttFormat(stamp, { day: 'numeric', month: 'numeric' })}</span>`);
            }
        }
        const months = [];
        let cursor = range.start;
        while (cursor < range.end) {
            const next = new Date(cursor);
            next.setUTCDate(1);
            next.setUTCMonth(next.getUTCMonth() + 1);
            const end = Math.min(next.getTime(), range.end);
            months.push(`<span style="inset-inline-start:${(cursor - range.start) / (range.end - range.start) * 100}%;width:${(end - cursor) / (range.end - range.start) * 100}%">${ganttFormat(cursor, { month: 'long', year: 'numeric' })}</span>`);
            cursor = end;
        }
        return `<div class="gantt-months">${months.join('')}</div><div class="gantt-ticks">${ticks.join('')}</div>`;
    }
    function ganttRow(entry, range) {
        const { task, tone, dependency } = entry;
        const start = ganttDate(task.start), end = ganttDate(task.due) + 864e5;
        const barStart = (Math.max(start, range.start) - range.start) / (range.end - range.start) * 100;
        const width = (Math.min(end, range.end) - Math.max(start, range.start)) / (range.end - range.start) * 100;
        const dates = date(task.start) + ' – ' + date(task.due);
        const label = `${task.title} · ${dates} · ${focusText(taskToneLabels[tone])}`;
        const isLate = overdue(task);
        return `<div class="gantt-task-row" data-gantt-task="${esc(task.id)}" data-tone="${tone}">
      <div class="gantt-task-label">
        <button type="button" data-task-id="${esc(task.id)}"  dir="auto">${esc(task.title)}</button>
        <small><bdi>${esc(dates)}</bdi>${isLate ? `<span class="gantt-late">${ganttText('באיחור')}</span>` : ''}</small>
        ${task.dependency ? `<small class="gantt-dependency" dir="auto">${dependency ? `${ganttText('תלויה ב')} · ${esc(dependency.title)}` : ganttText('משימת התלות אינה זמינה')}</small>` : ''}
      </div>
      <div class="gantt-lane">
        <button type="button" class="gantt-task-bar ${isLate ? 'is-late' : ''}" style="inset-inline-start:${barStart}%;width:${width}%" data-task-id="${esc(task.id)}"  aria-label="${esc(label)}" title="${esc(label)}">
          <span class="gantt-bar-dot" aria-hidden="true"></span><span dir="auto">${esc(task.title)}</span>
          <span class="gantt-bar-status">${esc(displayChoice(task.status, taskstates, 'לביצוע'))}</span>
        </button>
      </div>
    </div>`;
    }
    function ganttDateCard(task, papers, scope) {
        const start = Number.isFinite(ganttDate(task.start)) ? task.start : '';
        const due = Number.isFinite(ganttDate(task.due)) ? task.due : '';
        const reason = start && due ? 'טווח תאריכים לא תקין' : start ? 'חסר מועד יעד' : due ? 'חסר מועד התחלה' : 'חסרים תאריכים';
        const editorId = 'gantt-dates-' + encodeURIComponent(scope + '\u0000' + task.id);
        const paper = papers.find(item => item.id === task.paperId);
        return `<article class="gantt-date-card" data-gantt-unscheduled-task="${esc(task.id)}">
      <div class="gantt-date-card-head"><div><h3 dir="auto">${esc(task.title)}</h3>
        <span class="gantt-date-status">${ganttText(reason)}</span></div><span class="gantt-date-icon" aria-hidden="true">${workspaceIcon('gantt')}</span></div>
      ${paper ? `<small class="gantt-date-study" dir="auto">${esc(paper.title)}</small>` : ''}
      <button type="button" data-gantt-edit-dates="${esc(task.id)}" aria-expanded="false" aria-controls="${esc(editorId)}">${ganttText('השלמת תאריכים')}</button>
      <form id="${esc(editorId)}" class="gantt-date-form" data-gantt-dates="${esc(task.id)}" hidden>
        <div class="gantt-date-fields">
          <label>${ganttText('התחלה')}<input type="date" name="start" value="${esc(start)}" required></label>
          <label>${ganttText('יעד')}<input type="date" name="due" value="${esc(due)}" required></label>
        </div>
        <p class="gantt-date-error" data-gantt-date-error role="alert" hidden></p>
        <button type="submit" data-gantt-save-dates>${ganttText('שמירה')}</button>
        <button type="button" data-gantt-cancel-dates>${ganttText('ביטול')}</button>
      </form>
    </article>`;
    }
    function revealSavedDates(state, start, due) {
        const todayStamp = ganttDate(today());
        const mode = state.mode;
        const window = ganttWindow(mode, state.offsets[mode], todayStamp);
        if (start < window.end && due >= window.start)
            return false;
        const center = (start + due) / 2;
        if (mode === 'week') {
            const baseline = ganttWindow(mode, 0, todayStamp);
            state.offsets.week = Math.floor((center - baseline.start) / (7 * 864e5)) - 1;
        }
        else {
            const target = new Date(center);
            const current = new Date(todayStamp);
            state.offsets.month = (target.getUTCFullYear() - current.getUTCFullYear()) * 12 + target.getUTCMonth() - current.getUTCMonth();
        }
        return true;
    }
    function ganttContent({ scope, tasks, papers }, state) {
        if (!scope && state.study && !papers.some(paper => paper.id === state.study))
            state.study = '';
        const selected = scope || state.study;
        const { mode, offsets } = state;
        const todayDate = today();
        const todayStamp = ganttDate(todayDate);
        const range = ganttWindow(mode, offsets[mode], todayStamp);
        const scheduled = [];
        const unscheduled = [];
        for (const task of tasks) {
            if (selected && task.paperId !== selected)
                continue;
            const start = ganttDate(task.start);
            const due = ganttDate(task.due);
            (Number.isFinite(start) && Number.isFinite(due) && start <= due ? scheduled : unscheduled).push(task);
        }
        const entries = orderTaskFocus(scheduled, tasks, todayDate)
            .filter(({ task }) => ganttDate(task.start) < range.end && ganttDate(task.due) + 864e5 > range.start)
            .sort((a, b) => a.task.start.localeCompare(b.task.start) || a.task.due.localeCompare(b.task.due));
        const groups = new Map();
        for (const entry of entries) {
            const key = entry.task.paperId || '';
            if (!groups.has(key))
                groups.set(key, []);
            groups.get(key).push(entry);
        }
        const todayPosition = (todayStamp - range.start) / (range.end - range.start) * 100;
        const rangeLabel = ganttFormat(range.start, { day: 'numeric', month: 'short', year: 'numeric' }) + ' – ' + ganttFormat(range.end - 864e5, { day: 'numeric', month: 'short', year: 'numeric' });
        const chart = [...groups].map(([id, rows]) => {
            const paper = papers.find(p => p.id === id);
            const done = rows.filter(entry => entry.task.status === 'הושלם').length;
            return `<section class="gantt-study">
        <div class="gantt-study-heading"><div>${workspaceIcon('papers')}<strong dir="auto">${esc(paper?.title || ganttText('כללי'))}</strong>${paper?.code ? `<small>${esc(paper.code)}</small>` : ''}</div><span>${rows.length} ${ganttText('משימות')}<span class="gantt-study-progress" role="img" aria-label="${done}/${rows.length} ${ganttText('הושלמו')}" style="--completed:${done / rows.length * 100}%"></span></span></div>
        ${rows.map(entry => ganttRow(entry, range)).join('')}
      </section>`;
        }).join('');
        return `
      <div class="gantt-toolbar"><div class="gantt-controls">
        ${!scope ? `<div class="gantt-study-filter">
          <select hidden data-gantt-study><option value="">${ganttText('כל המחקרים')}</option>
            ${papers.map(p => `<option value="${esc(p.id)}" ${p.id === selected ? 'selected' : ''}>${esc([p.code, p.title].filter(Boolean).join(' — '))}</option>`).join('')}
          </select>
          ${studyPickerButton('timeline', papers.find(p => p.id === selected)?.title || ganttText('כל המחקרים'))}
        </div>` : ''}
        <div class="gantt-mode" role="group" aria-label="${ganttText('תצוגת ציר הזמן')}">${['week', 'month'].map(choice => `<button type="button" data-gantt-mode="${choice}" aria-pressed="${mode === choice}">${ganttText(choice === 'week' ? 'שבועי' : 'חודשי')}</button>`).join('')}</div>
      </div>
      <div class="gantt-period"><div class="gantt-period-navigation">
        <button type="button" aria-label="${ganttText('תקופה קודמת')}" data-gantt-step="-1">‹</button>
        <bdi>${esc(rangeLabel)}</bdi><button type="button" aria-label="${ganttText('תקופה הבאה')}" data-gantt-step="1">›</button>
        <button type="button" data-gantt-step="0">${ganttText('היום')}</button>
      </div></div></div>
      <div class="gantt-surface">
        <header class="gantt-section-heading"><h2>${ganttText('משימות מתוזמנות')} <b data-gantt-count="scheduled">${entries.length}</b></h2>
          <div class="gantt-counts"><span class="gantt-late"><b>${entries.filter(e => overdue(e.task)).length}</b> ${ganttText('באיחור')}</span><button type="button" class="gantt-create" data-gantt-add>＋ ${ganttText('הוספת משימה')}</button></div></header>
        <div class="gantt-scroll" role="region" tabindex="0" aria-label="${ganttText('תצוגת ציר הזמן')}">
          <div class="gantt-chart" data-mode="${mode}" style="--gantt-grid:${(mode === 'week' ? 1 : 7) / range.days * 100}%">
            <div class="gantt-axis"><div class="gantt-axis-label">${ganttText('משימה / מחקר')}</div><div class="gantt-axis-time">${ganttTicks(range, mode, todayStamp)}</div></div>
            <div class="gantt-chart-body">
              ${chart}
              ${todayPosition >= 0 && todayPosition < 100 ? `<div class="gantt-today-overlay" aria-hidden="true"><span style="inset-inline-start:${todayPosition}%"><b>${ganttText('היום')}</b></span></div>` : ''}
            </div>
          </div>
        </div>
        ${!entries.length ? `<div class="gantt-empty"><span aria-hidden="true">${workspaceIcon('gantt')}</span><h3>${ganttText('אין משימות מתוזמנות בתקופה הזאת')}</h3><p>${ganttText(unscheduled.length ? 'השלימו את התאריכים בכרטיסים שלמטה כדי להציג את המשימות כאן.' : 'אפשר לעבור לתקופה אחרת או להוסיף משימה עם תאריך התחלה ויעד.')}</p></div>` : ''}
        <div class="gantt-bottom"><ul class="gantt-legend" aria-label="${ganttText('מקרא צבעים')}">${taskFocusTones.map(tone => `<li data-tone="${tone}"><i aria-hidden="true"></i>${focusText(taskToneLabels[tone])}</li>`).join('')}</ul><small>${ganttText('לחצו על פס לפתיחת המשימה ולעריכת התאריכים והתלות.')}</small></div>
      </div>
      ${unscheduled.length ? `<section class="gantt-unscheduled" aria-label="${ganttText('להשלמת תאריכים')}">
        <header class="gantt-section-heading"><h2>${ganttText('להשלמת תאריכים')} <b data-gantt-count="unscheduled">${unscheduled.length}</b></h2></header>
        <div class="gantt-date-cards">${unscheduled.map(task => ganttDateCard(task, papers, scope)).join('')}</div>
      </section>` : ''}
      <div class="task-sr" role="status" data-gantt-announcement></div>
  `;
    }
    function render(data) {
        return `<section class="research-gantt" data-gantt-scope="${esc(data.scope)}" aria-label="${esc(uiText('גאנט מחקרים'))}">
      ${ganttContent(data, stateFor(data.scope))}
    </section>`;
    }
    function bind(root, data, { openTask, addTask, saveDates }) {
        const state = stateFor(data.scope);
        let saving = false;
        const redraw = (selector, resetScroll = false) => {
            const scrollLeft = resetScroll ? 0 : root.querySelector('.gantt-scroll').scrollLeft;
            root.innerHTML = ganttContent(data, state);
            root.querySelector('.gantt-scroll').scrollLeft = scrollLeft;
            if (selector)
                root.querySelector(selector)?.focus({ preventScroll: true });
        };
        root.addEventListener('change', event => {
            const target = event.target;
            if (!target.hasAttribute('data-gantt-study'))
                return;
            if (saving) {
                target.value = state.study;
                return;
            }
            state.study = target.value;
            if (!data.scope)
                selectInlineStudy(target.value);
            redraw('[data-study-trigger=timeline]');
        });
        root.addEventListener('click', event => {
            const button = event.target.closest('button');
            if (!button || !root.contains(button) || saving)
                return;
            if (button.hasAttribute('data-gantt-edit-dates')) {
                const form = button.closest('.gantt-date-card').querySelector('form');
                form.hidden = false;
                button.setAttribute('aria-expanded', 'true');
                button.hidden = true;
                const { start, due } = form.elements;
                (start.value && !due.value ? due : start).focus();
                return;
            }
            if (button.hasAttribute('data-gantt-cancel-dates')) {
                const form = button.form;
                form.reset();
                form.querySelector('[data-gantt-date-error]').hidden = true;
                form.hidden = true;
                const toggle = form.closest('.gantt-date-card').querySelector('[data-gantt-edit-dates]');
                toggle.hidden = false;
                toggle.setAttribute('aria-expanded', 'false');
                toggle.focus();
                return;
            }
            if (button.hasAttribute('data-gantt-add')) {
                addTask(data.scope || state.study);
                return;
            }
            const { taskId, ganttMode, ganttStep } = button.dataset;
            if (taskId) {
                openTask(taskId);
            }
            else if (ganttMode) {
                state.mode = ganttMode;
                redraw('[data-gantt-mode="' + ganttMode + '"]');
            }
            else if (ganttStep !== undefined) {
                const step = Number(ganttStep);
                state.offsets[state.mode] = step === 0 ? 0 : state.offsets[state.mode] + step;
                redraw('[data-gantt-step="' + ganttStep + '"]');
            }
        });
        root.addEventListener('submit', async (event) => {
            const form = event.target;
            if (!form.hasAttribute('data-gantt-dates'))
                return;
            event.preventDefault();
            if (saving)
                return;
            const id = form.dataset.ganttDates;
            const dates = { start: form.elements.start.value, due: form.elements.due.value };
            const start = ganttDate(dates.start);
            const due = ganttDate(dates.due);
            const error = form.querySelector('[data-gantt-date-error]');
            const showError = (message) => {
                error.textContent = message;
                error.hidden = false;
            };
            if (!Number.isFinite(start) || !Number.isFinite(due)) {
                showError(ganttText('יש להזין תאריכי התחלה ויעד תקינים.'));
                return;
            }
            if (start > due) {
                showError(ganttText('מועד היעד חייב להיות ביום ההתחלה או אחריו.'));
                form.elements.due.focus();
                return;
            }
            if (!saveDates) {
                showError(ganttText('לא ניתן היה לשמור את התאריכים.'));
                return;
            }
            error.hidden = true;
            saving = true;
            form.setAttribute('aria-busy', 'true');
            const disabled = [...root.querySelectorAll('button:not(:disabled),select:not(:disabled),input:not(:disabled)')];
            disabled.forEach(control => { control.disabled = true; });
            try {
                data = await saveDates(id, dates);
                if (!root.isConnected)
                    return;
                const updated = data.tasks.find(task => String(task.id) === id);
                const savedStart = ganttDate(updated?.start);
                const savedDue = ganttDate(updated?.due);
                const shifted = Number.isFinite(savedStart) && Number.isFinite(savedDue) &&
                    savedStart <= savedDue && revealSavedDates(state, savedStart, savedDue);
                redraw(undefined, shifted);
                const row = Array.from(root.querySelectorAll('[data-gantt-task]')).find(node => node.dataset.ganttTask === id);
                row?.querySelector('.gantt-task-bar').scrollIntoView({ block: 'nearest', inline: 'nearest' });
                row?.querySelector('.gantt-task-label button').focus({ preventScroll: true });
                root.querySelector('[data-gantt-announcement]').textContent = ganttText('התאריכים נשמרו');
            }
            catch (failure) {
                showError(failure?.message || ganttText('לא ניתן היה לשמור את התאריכים.'));
            }
            finally {
                saving = false;
                form.removeAttribute('aria-busy');
                disabled.forEach(control => { control.disabled = false; });
            }
        });
    }
    return { render, bind, setStudy: (id) => { stateFor('').study = id; }, selectedStudy: () => stateFor('').study };
})();
