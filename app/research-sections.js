// Generated from app/research-sections.ts by npm run compile.
// Keep the original registry actions and metadata available in a more readable card layout.
function enhanceResearchRegistry() {
    if (paperId || view !== 'opportunities')
        return;
    const table = document.querySelector('#body .registry-heading ~ .panel.scroll table');
    if (!table)
        return;
    const headings = Array.from(table.querySelectorAll('thead th'), cell => cell.textContent.trim());
    table.classList.add('research-registry-cards');
    const rows = Array.from(table.querySelectorAll('tbody tr'));
    rows.forEach(row => {
        Array.from(row.cells).forEach((cell, index) => {
            if (headings[index])
                cell.dataset.label = headings[index];
        });
    });
}
const activityCategories = {
    research: 'מחקרים וייבוא', documents: 'מסמכים וגרסאות', files: 'קבצים ושיוכים',
    backup: 'גיבוי ושחזור', milestone: 'אבני דרך'
};
const activityMotionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
let activityMotionOverride = null;
let activitySearch = '';
let activityReading = null;
Object.assign(window.MerhavMessages ||= {}, {
    'ראו מה השתנה בכל מחקר, ומתי.': ['See what changed in each study and when.', 'اطّلعوا على ما تغيّر في كل بحث ومتى.'],
    'חיפוש ביומן': ['Search the log', 'البحث في السجل'],
    'חיפוש לפי פעולה או שם מחקר': ['Search by action or study name', 'ابحثوا باسم الإجراء أو البحث'],
    'סוג פעילות': ['Activity type', 'نوع النشاط'],
    'חזרה ליומן': ['Back to activity log', 'العودة إلى سجل النشاط'],
    'מתי זה קרה': ['When it happened', 'وقت حدوث النشاط'],
    'ללא שעה': ['No time', 'بلا وقت'],
    'לא נרשם מועד': ['No date recorded', 'لم يُسجّل التاريخ'],
    'פעילות כללית': ['General activity', 'نشاط عام'],
    'מחקר לא זמין': ['Study unavailable', 'البحث غير متاح'],
    'אין פעילות שתואמת את החיפוש והסינון.': ['No activity matches the search and filters.', 'لا يوجد نشاط يطابق البحث والتصفية.'],
    'רשומה אחת': ['1 entry', 'سجل واحد'],
    'רשומות': ['entries', 'سجلات'],
    'שעון ישראל': ['Israel time', 'توقيت إسرائيل']
});
function activityCopy() {
    const labels = {
        he: { title: 'יומן פעילות', heading: 'פעילות אחרונה', list: 'יומן', calendar: 'לוח שנה', all: 'כל המחקרים', type: 'כל סוגי הפעילות', add: 'הוספת פעילות', empty: 'אין פעילויות חשובות להצגה', more: 'הצגת פעילויות נוספות', study: 'מחקר', open: 'פתיחת המחקר', detail: 'פרטי הרשומה', choose: 'בחרו אירוע כדי לראות את פרטיו.' },
        en: { title: 'Activity log', heading: 'Recent activity', list: 'Timeline', calendar: 'Calendar', all: 'All studies', type: 'All activity', add: 'Add activity', empty: 'No important activity to display', more: 'Show more activity', study: 'Study', open: 'Open study', detail: 'Activity details', choose: 'Select an event to see its details.' },
        ar: { title: 'سجل النشاط', heading: 'آخر الأنشطة', list: 'السجل', calendar: 'التقويم', all: 'جميع الأبحاث', type: 'كل الأنشطة', add: 'إضافة نشاط', empty: 'لا توجد أنشطة مهمة لعرضها', more: 'عرض المزيد من الأنشطة', study: 'البحث', open: 'فتح البحث', detail: 'تفاصيل النشاط', choose: 'اختر نشاطًا لعرض تفاصيله.' }
    };
    return labels[document.documentElement.lang.split('-')[0]] || labels.he;
}
function activityStudy(item) {
    const id = item.paperId;
    return id ? S.papers.find(paper => String(paper.id) === String(id)) : null;
}
function activityStudyLabel(item, study = activityStudy(item)) {
    return study?.title || uiText(item.paperId ? 'מחקר לא זמין' : 'פעילות כללית');
}
function activitySearchText(text) {
    return String(text || '').normalize('NFKD').replace(/\p{M}/gu, '')
        .trim().toLocaleLowerCase(uiLocale());
}
function filteredActivity(query = '') {
    const phrase = activitySearchText(query);
    return S.activity.filter(item => {
        const type = importantActivity(item);
        if (!type || (window.activityPaper && String(item.paperId) !== String(window.activityPaper)) ||
            (window.activityType && type !== window.activityType))
            return false;
        const study = activityStudy(item);
        return !phrase || activitySearchText([item.message, activityDisplayMessage(item), activityStudyLabel(item, study), study?.code,
            uiText(activityCategories[type] || type)].join(' ')).includes(phrase);
    }).sort((a, b) => (activityDisplayDate(b)?.getTime() ?? -Infinity) -
        (activityDisplayDate(a)?.getTime() ?? -Infinity));
}
function activityViewSwitch(text, calendar) {
    return `<div class="activity-view-switch" role="group" aria-label="${esc(text.title)}">
    <button type="button" aria-pressed="${!calendar}" onclick="changeActivityView('timeline')">${esc(text.list)}</button>
    <button type="button" aria-pressed="${calendar}" onclick="changeActivityView('calendar')">${esc(text.calendar)}</button>
  </div>`;
}
function activityStudyOptions(text) {
    return `<option value="">${esc(text.all)}</option>
    ${S.papers.map(paper => `<option value="${esc(paper.id)}" ${String(paper.id) === String(window.activityPaper) ? 'selected' : ''}>
      ${esc([paper.code, paper.title].filter(Boolean).join(' — '))}</option>`).join('')}`;
}
function activityCategoryOptions(text) {
    return `<option value="">${esc(text.type)}</option>
    ${Object.entries(activityCategories).map(([key, label]) => `<option value="${key}" ${key === window.activityType ? 'selected' : ''}>
      ${esc(uiText(label))}</option>`).join('')}`;
}
function activityViewControls(text, calendar = false) {
    return `<div class="research-list-toolbar activity-page-controls">
    ${activityViewSwitch(text, calendar)}
    <select data-study-options aria-label="${esc(text.study)}" onchange="selectInlineStudy(this.value);renderBody()">${activityStudyOptions(text)}</select>
    <select aria-label="${esc(text.type)}" onchange="window.activityType=this.value;renderBody()">${activityCategoryOptions(text)}</select>
  </div>`;
}
function changeActivityView(mode) {
    if ((window.activityView || 'timeline') === mode)
        return;
    activityReading = null;
    window.activityView = mode;
    renderBody();
    $('.activity-view-switch [aria-pressed="true"]')?.focus();
}
function activityItemKey(item) {
    return String(item.id || 'legacy-' + S.activity.indexOf(item));
}
function activityDisplayDate(item) {
    const date = new Date(item.date || '');
    return Number.isFinite(date.getTime()) ? date : null;
}
function activityHasTime(item) {
    return !item.manual && /[T ]\d{2}:\d{2}/.test(String(item.date || ''));
}
function activityFormattedDate(instant) {
    return instant.toLocaleDateString(uiLocale(), { timeZone: 'Asia/Jerusalem', day: 'numeric', month: 'long', year: 'numeric' });
}
function activityFormattedTime(instant, locale = uiLocale()) {
    return instant.toLocaleTimeString(locale, { timeZone: 'Asia/Jerusalem', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
}
function activityVisibleRecords() {
    const events = filteredActivity(activitySearch);
    const limit = window.activityLimit || 20;
    const visible = events.slice(0, limit);
    const selected = visible.find(item => activityItemKey(item) === window.activitySelection) || visible[0];
    window.activitySelection = selected ? activityItemKey(selected) : '';
    if (activityReading && activityReading.id !== window.activitySelection)
        activityReading = null;
    return { events, visible, selected, hasMore: events.length > limit };
}
function activityCount(count) {
    return count === 1 ? uiText('רשומה אחת') : new Intl.NumberFormat(uiLocale()).format(count) + ' ' + uiText('רשומות');
}
function activityTimeline() {
    const text = activityCopy();
    const { events, visible, selected, hasMore } = activityVisibleRecords();
    return `<section class="activity-log journal-shell" ${activityReading ? 'data-activity-reading' : ''} aria-labelledby="activity-log-title">
    <header class="hero">
      <div><h2 id="activity-log-title">${esc(text.title)}</h2><p>${esc(uiText('ראו מה השתנה בכל מחקר, ומתי.'))}</p></div>
      <div class="activity-actions">
        ${activityViewSwitch(text, false)}
        <button type="button" class="primary" data-add-activity>＋ ${esc(text.add)}</button>
      </div>
    </header>
    <div class="filters">
      <label class="filter search" for="activity-search"><span>${esc(uiText('חיפוש ביומן'))}</span>
        <span class="search-box"><input id="activity-search" type="search" value="${esc(activitySearch)}"
          placeholder="${esc(uiText('חיפוש לפי פעולה או שם מחקר'))}" autocomplete="off" aria-controls="activity-results"></span>
      </label>
      <label class="filter" for="activity-study"><span>${esc(text.study)}</span>
        <select id="activity-study" aria-controls="activity-results">${activityStudyOptions(text)}</select></label>
      <label class="filter" for="activity-kind"><span>${esc(uiText('סוג פעילות'))}</span>
        <select id="activity-kind" aria-controls="activity-results">${activityCategoryOptions(text)}</select></label>
    </div>
    <div class="journal">
      <section class="ledger" aria-labelledby="activity-list-title">
        <header class="ledger-head"><h3 id="activity-list-title">${esc(text.heading)}</h3>
          <span data-activity-count aria-live="polite">${esc(activityCount(events.length))}</span></header>
        <div id="activity-results" class="timeline" data-activity-list>${renderActivityList(visible, selected, text)}</div>
        <button class="activity-more" type="button" data-activity-more ${hasMore ? '' : 'hidden'}>${esc(text.more)}</button>
      </section>
      <div class="reader-back"><button type="button" data-activity-back>
        <span aria-hidden="true">→</span> ${esc(uiText('חזרה ליומן'))}</button></div>
      <article id="activity-detail" class="entry" data-activity-detail aria-label="${esc(text.detail)}">
        ${renderActivityDetail(selected, text)}</article>
    </div>
  </section>`;
}
function renderActivityList(items, selected, text) {
    if (!items.length) {
        const filtered = activitySearch.trim() || window.activityPaper || window.activityType;
        return `<p class="empty">${esc(filtered ? uiText('אין פעילות שתואמת את החיפוש והסינון.') : text.empty)}</p>`;
    }
    const groups = new Map();
    for (const item of items) {
        const day = activityDay(item);
        if (!groups.has(day))
            groups.set(day, []);
        groups.get(day).push(item);
    }
    return [...groups.values()].map(rows => {
        const instant = activityDisplayDate(rows[0]);
        const label = instant ? activityFormattedDate(instant) : uiText('לא נרשם מועד');
        return `<section class="day"><h4 class="day-heading">${esc(label)}</h4>
      <ol class="day-list">${rows.map(item => renderActivityListItem(item, item === selected)).join('')}</ol></section>`;
    }).join('');
}
function renderActivityListItem(item, selected) {
    const instant = activityDisplayDate(item);
    const time = instant && activityHasTime(item) ? activityFormattedTime(instant) : '';
    return `<li class="activity-timeline-item">
    <button type="button" class="event" data-activity-id="${esc(activityItemKey(item))}"
      aria-controls="activity-detail" aria-current="${selected}">
      ${time ? `<time class="event-clock" datetime="${esc(item.date)}" dir="ltr">${esc(time)}</time>` :
        `<span class="event-clock" data-date-only>${esc(uiText('ללא שעה'))}</span>`}
      <span class="event-copy"><b dir="auto">${esc(activityDisplayMessage(item))}</b>
        <span class="event-study" dir="auto">${esc(activityStudyLabel(item))}</span></span>
      <span class="read-action" aria-hidden="true"><span>${esc(uiText('פתיחה'))}</span><span>←</span></span>
    </button>
  </li>`;
}
function renderActivityDetail(item, text) {
    if (!item)
        return `<p class="empty">${esc(text.choose)}</p>`;
    const instant = activityDisplayDate(item);
    const time = instant && activityHasTime(item) ? activityFormattedTime(instant) : '';
    const type = uiText(activityCategories[importantActivity(item)] || 'אבני דרך');
    const study = activityStudy(item);
    return `<header class="entry-head">
    <span class="entry-type">${esc(type)}</span>
    <button class="motion" type="button" data-activity-motion><i aria-hidden="true"></i><b>${esc(uiText('השהיית תנועה'))}</b></button>
  </header>
  <div class="entry-main">
    <div class="entry-title"><p>${esc(text.detail)}</p>
      <h3 id="entry-title" data-event-title aria-live="polite" tabindex="-1" dir="auto">${esc(activityDisplayMessage(item))}</h3></div>
    <div class="time-stage" aria-hidden="true">
      <div class="ellipse"></div><div class="ellipse second"></div>
      <div class="dial"><i class="hand"></i><i class="hand minute"></i></div>
      <div class="track"><span class="satellite"></span></div>
    </div>
  </div>
  <dl class="facts">
    <div><dt>${esc(uiText('מתי זה קרה'))}</dt><dd>
      ${instant ? `<time data-event-date datetime="${esc(activityDay(item))}">${esc(activityFormattedDate(instant))}</time>` :
        `<span data-event-date>${esc(uiText('לא נרשם מועד'))}</span>`}
      ${time ? `<time class="event-time" data-event-time datetime="${esc(item.date)}" dir="ltr">${esc(time)}</time>
        <span class="time-zone">${esc(uiText('שעון ישראל'))}</span>` : ''}
    </dd></div>
    <div><dt>${esc(uiText('מחקר מקושר'))}</dt><dd data-event-study dir="auto">${esc(activityStudyLabel(item, study))}</dd></div>
  </dl>
  ${study ? `<div class="entry-actions"><button type="button" data-open-activity-study="${esc(study.id)}">${esc(text.open)} <span aria-hidden="true">←</span></button></div>` : ''}`;
}
function updateActivityMotion(detail) {
    const button = detail?.querySelector('[data-activity-motion]');
    if (!button)
        return;
    const paused = activityMotionOverride ?? activityMotionPreference.matches;
    detail.toggleAttribute('data-paused', paused);
    detail.toggleAttribute('data-motion-override', activityMotionOverride === false);
    button.querySelector('b').textContent = uiText(paused ? 'הפעלת תנועה' : 'השהיית תנועה');
}
function updateActivityDial(detail, item) {
    const instant = item && activityDisplayDate(item);
    const clock = instant && activityHasTime(item);
    detail.toggleAttribute('data-date-only', !clock);
    if (!clock)
        return;
    const [hours, minutes] = activityFormattedTime(instant, 'en-GB').split(':').map(Number);
    detail.style.setProperty('--hour-angle', ((hours % 12) * 30 + minutes * .5) + 'deg');
    detail.style.setProperty('--minute-angle', (minutes * 6) + 'deg');
}
function activityIsStacked(root) {
    return getComputedStyle(root.querySelector('.journal')).getPropertyValue('--activity-flow').trim() === 'stacked';
}
function returnToActivityList(root) {
    root.removeAttribute('data-activity-reading');
    if (!activityReading)
        return;
    const origin = activityReading;
    activityReading = null;
    const list = root.querySelector('[data-activity-list]');
    list.scrollTop = origin.list;
    [...list.querySelectorAll('[data-activity-id]')].find(row => row.dataset.activityId === origin.id)
        ?.focus({ preventScroll: true });
    window.scrollTo({ top: origin.page, behavior: 'instant' });
}
activityMotionPreference.addEventListener('change', () => {
    activityMotionOverride = null;
    updateActivityMotion(document.querySelector('.activity-log [data-activity-detail]'));
});
let activityViewportBound = false;
function bindActivityTimeline(root) {
    if (!root)
        return;
    if (!activityViewportBound) {
        window.addEventListener('resize', () => {
            const reader = document.querySelector('.activity-log[data-activity-reading]');
            if (reader && !activityIsStacked(reader))
                returnToActivityList(reader);
        });
        activityViewportBound = true;
    }
    const list = root.querySelector('[data-activity-list]');
    const detail = root.querySelector('[data-activity-detail]');
    const count = root.querySelector('[data-activity-count]');
    const more = root.querySelector('[data-activity-more]');
    const text = activityCopy();
    const findItem = (id) => S.activity.find(item => activityItemKey(item) === id);
    function showDetail(item) {
        detail.innerHTML = renderActivityDetail(item, text);
        updateActivityDial(detail, item);
        updateActivityMotion(detail);
    }
    function refreshList(keepScroll = false) {
        const scroll = keepScroll ? list.scrollTop : 0;
        const { events, visible, selected, hasMore } = activityVisibleRecords();
        list.innerHTML = renderActivityList(visible, selected, text);
        list.scrollTop = scroll;
        count.textContent = activityCount(events.length);
        more.hidden = !hasMore;
        showDetail(selected);
    }
    root.querySelector('#activity-search').addEventListener('input', event => {
        activitySearch = event.target.value;
        refreshList();
    });
    root.querySelector('#activity-study').addEventListener('change', event => {
        selectInlineStudy(event.target.value);
        refreshList();
    });
    root.querySelector('#activity-kind').addEventListener('change', event => {
        window.activityType = event.target.value;
        refreshList();
    });
    root.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button)
            return;
        if (button.hasAttribute('data-activity-id')) {
            const id = button.dataset.activityId;
            const item = findItem(id);
            if (!item)
                return;
            window.activitySelection = id;
            list.querySelector('[aria-current="true"]')?.setAttribute('aria-current', 'false');
            button.setAttribute('aria-current', 'true');
            showDetail(item);
            if (activityIsStacked(root)) {
                activityReading = { id, page: window.scrollY, list: list.scrollTop };
                root.setAttribute('data-activity-reading', '');
                window.scrollTo({ top: 0, behavior: 'instant' });
                detail.querySelector('[data-event-title]')?.focus({ preventScroll: true });
            }
        }
        else if (button.hasAttribute('data-activity-back')) {
            returnToActivityList(root);
        }
        else if (button.hasAttribute('data-activity-motion')) {
            activityMotionOverride = !(activityMotionOverride ?? activityMotionPreference.matches);
            updateActivityMotion(detail);
        }
        else if (button.hasAttribute('data-open-activity-study')) {
            returnToActivityList(root);
            openPaper(button.dataset.openActivityStudy);
        }
        else if (button === more) {
            const oldLimit = window.activityLimit || 20;
            window.activityLimit = oldLimit + 20;
            refreshList(true);
            if (more.hidden)
                list.querySelectorAll('[data-activity-id]')[oldLimit]?.focus({ preventScroll: true });
        }
        else if (button.hasAttribute('data-add-activity')) {
            addCalendarActivity(today());
        }
    });
    root.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || !root.hasAttribute('data-activity-reading'))
            return;
        event.preventDefault();
        returnToActivityList(root);
    });
    updateActivityDial(detail, findItem(window.activitySelection));
    updateActivityMotion(detail);
    if (activityReading && !activityIsStacked(root))
        returnToActivityList(root);
}
function renderActivityTab() {
    return window.activityView === 'calendar' ? activity() : activityTimeline();
}
