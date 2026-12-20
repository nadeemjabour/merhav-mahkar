// Generated from app/publication-opportunities.ts by npm run compile.
schemas.opportunities.push(['description', 'הסבר על כתב העת', 'text'], ['guidelinesLink', 'הנחיות למחברים', 'url'], ['submissionLink', 'קישור להגשת מאמר'], ['rankingYear', 'שנת הדירוג'], ['rankingCategory', 'תחום הדירוג'], ['verificationStatus', 'מצב אימות'], ['verificationNotes', 'מגבלות ואימות התנאים', 'text']);
Object.assign(window.MerhavMessages ||= {}, {
    'הוספת הזדמנות': ['Add opportunity', 'إضافة فرصة'],
    'חיפוש בהזדמנויות': ['Search opportunities', 'البحث في الفرص'],
    'מועדי הגשה': ['Submission deadlines', 'مواعيد التقديم'],
    'פרטי הזדמנות': ['Opportunity details', 'تفاصيل الفرصة'],
    'ללא מועד': ['No deadline', 'بلا موعد'],
    'טרם נקבע מועד': ['No deadline set', 'لم يُحدد موعد'],
    'אין הזדמנויות התואמות לחיפוש ולסינון.': ['No opportunities match these filters.', 'لا توجد فرص تطابق عوامل التصفية.'],
    'סינון הזדמנויות': ['Filter opportunities', 'تصفية الفرص'],
    'תנאי הגשה ומועדים': ['Submission requirements and dates', 'متطلبات التقديم والمواعيد'],
    'התאמה למחקר': ['Research fit', 'ملاءمة البحث'],
    'מצאו יעד לפרסום ובדקו את מועד ההגשה ואת המחקרים המקושרים.': ['Find a publication opportunity and review its deadline and linked studies.', 'ابحثوا عن فرصة للنشر وراجعوا موعدها والدراسات المرتبطة بها.'],
    'סינון לפי מחקר': ['Filter by study', 'تصفية حسب الدراسة'],
    'פתיחת הזדמנות': ['Open opportunity', 'فتح الفرصة'],
    'חזרה להזדמנויות': ['Back to opportunities', 'العودة إلى الفرص'],
    'מחקר מקושר': ['Linked study', 'الدراسة المرتبطة'],
    'מחקרים מקושרים': ['Linked studies', 'الدراسات المرتبطة'],
    'טרם שויך מחקר': ['No linked study yet', 'لم تُربط دراسة بعد'],
    'מועד אחרון להגשה': ['Submission deadline', 'الموعد النهائي للتقديم'],
    'המועד חלף': ['Deadline passed', 'انتهى الموعد'],
    'להגשה היום': ['Due today', 'آخر موعد اليوم'],
    'יום אחד להגשה': ['1 day until the deadline', 'يوم واحد حتى الموعد'],
    'ימים להגשה': ['days until the deadline', 'أيام حتى الموعد'],
    'טרם נוספו הזדמנויות לפרסום.': ['No publication opportunities have been added yet.', 'لم تُضف فرص للنشر بعد.'],
    'למה זה מתאים למחקר': ['Why it suits the study', 'لماذا تناسب هذه الفرصة الدراسة'],
    'מה מגישים': ['What to submit', 'ما الذي يجب تقديمه'],
    'הזדמנות אחת': ['1 opportunity', 'فرصة واحدة'],
    'הזדמנויות': ['opportunities', 'فرص']
});
const publicationDirectory = { query: '', filter: '', sort: 'due', study: 'all', selected: '' };
const publicationSortLabels = { due: 'מועד אחרון', updated: 'עדכון אחרון', title: 'שם' };
const publicationDefaultZone = 'Asia/Jerusalem';
const publicationMotionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
let publicationMotionOverride = null;
function publicationText(label) {
    return esc(uiText(label));
}
function publicationLinkedStudies(item) {
    const ids = new Set([item.paperId, ...(Array.isArray(item.paperIds) ? item.paperIds : [])]
        .filter(id => id != null && id !== '').map(String));
    return S.papers.filter(paper => ids.has(String(paper.id)));
}
function publicationStudyLabel(studies) {
    return studies.length > 1 ? 'מחקרים מקושרים' : 'מחקר מקושר';
}
function publicationStudyNames(studies) {
    return studies.map(paper => paper.title).filter(Boolean).join(' · ');
}
function publicationZone(zone) {
    const value = String(zone || '').trim();
    if (!value)
        return publicationDefaultZone;
    try {
        new Intl.DateTimeFormat('en-CA', { timeZone: value });
        return value;
    }
    catch {
        return publicationDefaultZone;
    }
}
function publicationCalendarDay(instant, zone) {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' })
        .formatToParts(instant);
    return ['year', 'month', 'day'].map(type => parts.find(part => part.type === type).value).join('-');
}
function publicationDeadline(item) {
    const value = String(item.due ?? '').trim();
    const date = new Date(value);
    if (!value || !Number.isFinite(date.getTime()))
        return null;
    const zone = publicationZone(item.timezone);
    const calendarDate = value.match(/^(\d{4}-\d{2}-\d{2})(?:$|T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$)/i)?.[1];
    // A date without an offset is a calendar value, not an instant in the viewer's time zone.
    if (calendarDate && new Date(calendarDate).toISOString().slice(0, 10) !== calendarDate)
        return null;
    const day = calendarDate || publicationCalendarDay(date, zone);
    const [, month, dayOfMonth] = day.split('-');
    const label = new Intl.DateTimeFormat(uiLocale(), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
        .format(new Date(day));
    return { day, short: dayOfMonth + '.' + month, label, zone };
}
function publicationRolling(item) {
    return item.rolling === true || ['כן', 'yes', 'true'].includes(String(item.rolling || '').trim().toLowerCase());
}
function publicationDeadlineMarkup(item, marker, deadline) {
    if (deadline)
        return `<time ${marker} datetime="${esc(deadline.day)}">${esc(deadline.label)}</time>`;
    return `<span ${marker}>${publicationText(publicationRolling(item) ? 'הגשה מתמשכת' : 'טרם נקבע מועד')}</span>`;
}
function publicationDaysLabel(deadline) {
    if (!deadline)
        return '';
    const current = publicationCalendarDay(new Date(), deadline.zone);
    const days = (Date.parse(deadline.day) - Date.parse(current)) / 86400000;
    if (days < 0)
        return uiText('המועד חלף');
    if (days === 0)
        return uiText('להגשה היום');
    if (days === 1)
        return uiText('יום אחד להגשה');
    return new Intl.NumberFormat(uiLocale()).format(days) + ' ' + uiText('ימים להגשה');
}
function visiblePublicationOpportunities() {
    const keyword = publicationDirectory.query.trim().toLocaleLowerCase(uiLocale());
    const { filter, study, sort } = publicationDirectory;
    const rows = S.opportunities.filter(item => {
        const studies = publicationLinkedStudies(item);
        const matchesStudy = study === 'all' || studies.some(paper => String(paper.id) === study);
        const matchesFilter = !filter || [item.type, item.status, item.priority, item.field].includes(filter);
        return matchesStudy && matchesFilter && (!keyword ||
            [JSON.stringify(item), publicationStudyNames(studies)].join(' ').toLocaleLowerCase(uiLocale()).includes(keyword));
    });
    const byTitle = (a, b) => String(a.title || '').localeCompare(String(b.title || ''), uiLocale());
    if (sort === 'title')
        return rows.sort(byTitle);
    if (sort === 'updated') {
        return rows.sort((a, b) => String(b.updated || b.date || '').localeCompare(String(a.updated || a.date || '')));
    }
    const dueDays = new Map(rows.map(item => [item.id, publicationDeadline(item)?.day || '9999']));
    return rows.sort((a, b) => dueDays.get(a.id).localeCompare(dueDays.get(b.id)) || byTitle(a, b));
}
function selectedPublicationOpportunity(rows) {
    const item = rows.find(row => String(row.id) === publicationDirectory.selected) || rows[0];
    publicationDirectory.selected = item ? String(item.id) : '';
    return item;
}
function publicationEmptyMessage() {
    return S.opportunities.length ? 'אין הזדמנויות התואמות לחיפוש ולסינון.' : 'טרם נוספו הזדמנויות לפרסום.';
}
function publicationResultsMeta(rows) {
    const count = rows.length === 1 ? uiText('הזדמנות אחת') :
        new Intl.NumberFormat(uiLocale()).format(rows.length) + ' ' + uiText('הזדמנויות');
    return esc(count) + ' · ' + publicationText(publicationSortLabels[publicationDirectory.sort]);
}
function renderPublicationOpportunities() {
    const filters = [...new Set([publicationDirectory.filter, ...S.opportunities.flatMap(item => [item.type, item.status, item.priority, item.field])].filter(Boolean))].sort((a, b) => String(a).localeCompare(String(b), uiLocale()));
    if (!S.papers.some(paper => String(paper.id) === publicationDirectory.study))
        publicationDirectory.study = 'all';
    const rows = visiblePublicationOpportunities();
    const selected = selectedPublicationOpportunity(rows);
    const search = publicationText('חיפוש בהזדמנויות');
    return `<section class="publication-workspace" aria-labelledby="publication-page-title">
    <header class="head">
      <div><h2 id="publication-page-title">${publicationText('הזדמנויות לפרסום')}</h2>
        <p>${publicationText('מצאו יעד לפרסום ובדקו את מועד ההגשה ואת המחקרים המקושרים.')}</p></div>
      <div class="publication-tools">
        <label class="filter" for="publication-study"><span>${publicationText('סינון לפי מחקר')}</span>
          <select id="publication-study" data-publication-control="study" aria-controls="publication-results">
            <option value="all">${publicationText('כל המחקרים')}</option>
            ${S.papers.map(paper => `<option value="${esc(paper.id)}" ${String(paper.id) === publicationDirectory.study ? 'selected' : ''}>${esc(paper.title)}</option>`).join('')}
          </select></label>
        <button type="button" class="primary" data-add-opportunity>＋ ${publicationText('הוספת הזדמנות')}</button>
      </div>
    </header>
    <div class="workspace">
      <article class="feature ${selected ? '' : 'publication-feature-empty'}" data-publication-hero>${renderPublicationFeature(selected)}</article>
      <section class="queue" aria-labelledby="publication-list-title">
        <header class="queue-head"><h3 id="publication-list-title">${publicationText('מועדי הגשה')}</h3>
          <span data-publication-count aria-live="polite">${publicationResultsMeta(rows)}</span></header>
        <div class="publication-filters">
          <input type="search" aria-label="${search}" placeholder="${search}" value="${esc(publicationDirectory.query)}" data-publication-control="query" aria-controls="publication-results">
          <select aria-label="${publicationText('סינון הזדמנויות')}" data-publication-control="filter" aria-controls="publication-results">
            <option value="">${publicationText('כל הרשומות')}</option>
            ${filters.map(filter => `<option value="${esc(filter)}" ${filter === publicationDirectory.filter ? 'selected' : ''}>${publicationText(filter)}</option>`).join('')}
          </select>
          <select aria-label="${publicationText('מיון')}" data-publication-control="sort" aria-controls="publication-results">
            ${Object.entries(publicationSortLabels).map(([key, label]) => `<option value="${key}" ${key === publicationDirectory.sort ? 'selected' : ''}>${publicationText(label)}</option>`).join('')}
          </select>
        </div>
        <div class="list" id="publication-results" data-opportunity-list>${renderPublicationRows(rows, selected)}</div>
      </section>
    </div>
    <dialog class="detail" id="publication-detail" aria-labelledby="publication-detail-title"></dialog>
  </section>`;
}
function renderPublicationRows(rows, selected) {
    if (!rows.length)
        return empty(publicationEmptyMessage());
    return rows.map(item => {
        const deadline = publicationDeadline(item);
        const studies = publicationStudyNames(publicationLinkedStudies(item));
        return `<button type="button" class="row publication-row" data-opportunity-id="${esc(item.id)}"
      aria-controls="publication-feature-title" aria-current="${item === selected}">
      ${deadline ? `<time datetime="${esc(deadline.day)}" dir="ltr" aria-label="${esc(deadline.label)}">${esc(deadline.short)}</time>`
            : `<span class="no-date" aria-label="${publicationText(publicationRolling(item) ? 'הגשה מתמשכת' : 'טרם נקבע מועד')}">${publicationText(publicationRolling(item) ? 'פתוח' : 'ללא מועד')}</span>`}
      <span class="row-copy"><b dir="auto">${esc(item.title)}</b>
        <small dir="auto">${esc(studies || uiText('טרם שויך מחקר'))}</small></span>
      <span class="row-arrow" aria-hidden="true">←</span>
    </button>`;
    }).join('');
}
function renderPublicationFeature(item) {
    if (!item)
        return `<div class="publication-feature-empty-copy"><p>${publicationText(publicationEmptyMessage())}</p></div>`;
    const deadline = publicationDeadline(item);
    const studies = publicationLinkedStudies(item);
    const rolling = publicationRolling(item);
    return `<header class="feature-top">
    <span class="type-pill">${publicationText(item.type || 'פרטי הזדמנות')}</span>
    <button class="motion" type="button" data-publication-motion><i aria-hidden="true"></i><b>${publicationText('השהיית תנועה')}</b></button>
  </header>
  <div class="feature-main">
    <div class="copy">
      <h3 id="publication-feature-title" data-feature-title tabindex="-1" dir="auto">${esc(item.title)}</h3>
      ${item.publisher ? `<p class="organizer" dir="auto">${esc(item.publisher)}</p>` : ''}
      <p class="study"><span>${publicationText(publicationStudyLabel(studies))}</span>
        <b data-feature-study dir="auto">${esc(publicationStudyNames(studies) || uiText('טרם שויך מחקר'))}</b></p>
    </div>
    <div class="time-scene" aria-hidden="true">
      <div class="ring"></div><div class="ring r2"></div><div class="ring r3"></div>
      <div class="globe"><b>${esc(deadline?.short || (rolling ? '∞' : '—'))}</b>
        <span dir="auto">${publicationText(deadline ? 'מועד אחרון' : rolling ? 'הגשה מתמשכת' : 'טרם נקבע מועד')}</span></div>
      <div class="track"><span class="moon"></span></div>
    </div>
  </div>
  <footer class="feature-bottom">
    <div class="deadline"><span>${publicationText('מועד אחרון להגשה')}</span><b>
      ${publicationDeadlineMarkup(item, 'data-feature-deadline', deadline)}
      ${deadline ? `<span data-feature-days class="days">${esc(publicationDaysLabel(deadline))}</span>` : ''}</b></div>
    <button class="open" type="button" data-open-opportunity aria-haspopup="dialog" aria-controls="publication-detail">
      ${publicationText('פתיחת הזדמנות')} <span aria-hidden="true">←</span></button>
  </footer>`;
}
function publicationDetailFields(entries) {
    return `<dl class="publication-extra-fields">${entries.filter(([, value]) => value).map(([label, value]) => `<div><dt>${publicationText(label)}</dt><dd dir="auto">${esc(value)}</dd></div>`).join('')}</dl>`;
}
function renderPublicationDetail(item) {
    const deadline = publicationDeadline(item);
    const studies = publicationLinkedStudies(item);
    const links = [[item.link, 'אתר / עמוד רשמי'], [item.guidelinesLink, 'הנחיות למחברים'], [item.submissionLink, 'הגשת מאמר']]
        .map(([url, label]) => externalLink(url, uiText(label))).join('');
    return `<header class="detail-top">
    <button class="back" type="button" data-close-opportunity autofocus><span aria-hidden="true">→</span> ${publicationText('חזרה להזדמנויות')}</button>
    <p class="type">${publicationText(item.type || 'פרטי הזדמנות')}</p>
    <h2 id="publication-detail-title" data-detail-title dir="auto">${esc(item.title)}</h2>
  </header>
  <div class="detail-grid">
    <dl class="detail-facts">
      <div><dt>${publicationText('מועד אחרון להגשה')}</dt><dd>${publicationDeadlineMarkup(item, 'data-detail-deadline', deadline)}</dd>
        ${item.timezone ? `<small data-detail-time dir="auto">${esc(item.timezone)}</small>` : ''}</div>
      <div><dt>${publicationText(publicationStudyLabel(studies))}</dt><dd dir="auto" data-detail-study>${esc(publicationStudyNames(studies) || uiText('טרם שויך מחקר'))}</dd></div>
    </dl>
    ${item.description || item.topic ? `<p dir="auto">${esc(item.description || item.topic)}</p>` : ''}
    <section><h3>${publicationText('למה זה מתאים למחקר')}</h3>
      <p dir="auto">${esc(item.fit || uiText('רלוונטיות לא נמסרה'))}</p></section>
    <section><h3>${publicationText('מה מגישים')}</h3>
      <p dir="auto">${esc(item.requirements || uiText('יש לבדוק בהנחיות הרשמיות'))}</p></section>
    <div class="publication-actions">
      ${links || `<span>${publicationText('אתר רשמי טרם אומת')}</span>`}
      <button type="button" class="primary" data-edit-opportunity="${esc(item.id)}">${publicationText('פרטים ועריכה')}</button>
    </div>
    <details class="publication-extra"><summary>${publicationText('תנאי הגשה ומועדים')}</summary>
      ${publicationDetailFields([
        ['פתיחת הגשה', item.start && date(item.start)], ['הגשה מתמשכת', uiText(item.rolling === true ? 'כן' : item.rolling || '')],
        ['קהל יעד ותנאי זכאות', item.eligibility], ['עלויות ומטבע', item.cost],
        ['איש קשר', item.contact], ['תאריך תזכורת בתוך האפליקציה', item.reminder && date(item.reminder)]
    ])}
    </details>
    <details class="publication-extra"><summary>${publicationText('דירוג ורלוונטיות')}</summary>
      ${publicationDetailFields([
        ['גוף מפרסם', item.publisher], ['תחום', item.field], ['תתי תחומים', item.subfields],
        ['שפה', item.language || uiText('שפות לא אומתו')], ['שיפוט עמיתים', uiText(item.peerReview || '')],
        ['דירוג', item.ranking || uiText('לא אומת')], ['שנת הדירוג', item.rankingYear],
        ['תחום הדירוג', item.rankingCategory], ['מצב', uiText(item.status || '')]
    ])}
    </details>
    <div class="publication-verification">
      ${publicationDetailFields([
        ['מצב אימות', item.verificationStatus || uiText('טרם אומת')],
        ['מועד בדיקה אחרון', item.checked && date(item.checked)]
    ])}
      ${registrySources(item)}
    </div>
  </div>`;
}
function updatePublicationMotion(feature) {
    const button = feature?.querySelector('[data-publication-motion]');
    if (!button)
        return;
    const paused = publicationMotionOverride ?? publicationMotionPreference.matches;
    feature.toggleAttribute('data-paused', paused);
    feature.toggleAttribute('data-motion-override', publicationMotionOverride === false);
    button.querySelector('b').textContent = uiText(paused ? 'הפעלת תנועה' : 'השהיית תנועה');
}
publicationMotionPreference.addEventListener('change', () => {
    publicationMotionOverride = null;
    updatePublicationMotion(document.querySelector('.publication-workspace [data-publication-hero]'));
});
function editPublicationOpportunity(item) {
    edit('opportunities', item.id);
    if (!item.paperId)
        return;
    const editor = document.querySelector('#editor');
    const legacy = [...editor.elements.paperIds.options].find(option => option.value === String(item.paperId));
    if (legacy)
        legacy.selected = true;
    // Saving the multi-select replaces the legacy link, including when it is cleared.
    editor.addEventListener('formdata', event => event.formData.set('paperId', ''));
}
function bindPublicationOpportunities(root) {
    if (!root)
        return;
    const feature = root.querySelector('[data-publication-hero]');
    const results = root.querySelector('[data-opportunity-list]');
    const detail = root.querySelector('#publication-detail');
    const count = root.querySelector('[data-publication-count]');
    let detailOrigin = null;
    function showFeature(item) {
        feature.classList.toggle('publication-feature-empty', !item);
        feature.innerHTML = renderPublicationFeature(item);
        updatePublicationMotion(feature);
    }
    function filterResults(event) {
        const control = event.target.dataset.publicationControl;
        if (!control)
            return;
        publicationDirectory[control] = event.target.value;
        if (control === 'study')
            selectInlineStudy(publicationDirectory.study === 'all' ? '' : publicationDirectory.study);
        const rows = visiblePublicationOpportunities();
        const selected = selectedPublicationOpportunity(rows);
        results.innerHTML = renderPublicationRows(rows, selected);
        results.scrollTop = 0;
        count.innerHTML = publicationResultsMeta(rows);
        showFeature(selected);
    }
    root.querySelector('[data-publication-control="query"]').addEventListener('input', filterResults);
    root.querySelectorAll('select[data-publication-control]').forEach(select => select.addEventListener('change', filterResults));
    root.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button)
            return;
        if (button.hasAttribute('data-opportunity-id')) {
            const item = S.opportunities.find(record => String(record.id) === button.dataset.opportunityId);
            if (!item)
                return;
            publicationDirectory.selected = String(item.id);
            results.querySelector('[aria-current="true"]')?.setAttribute('aria-current', 'false');
            button.setAttribute('aria-current', 'true');
            showFeature(item);
            if (getComputedStyle(root.querySelector('.workspace')).getPropertyValue('--publication-flow').trim() === 'stacked') {
                feature.scrollIntoView({ block: 'start' });
                feature.querySelector('[data-feature-title]')?.focus({ preventScroll: true });
            }
        }
        else if (button.hasAttribute('data-open-opportunity')) {
            const item = S.opportunities.find(record => String(record.id) === publicationDirectory.selected);
            if (!item)
                return;
            detailOrigin = { button, page: window.scrollY, results: results.scrollTop };
            detail.innerHTML = renderPublicationDetail(item);
            detail.showModal();
            detail.scrollTop = 0;
        }
        else if (button.hasAttribute('data-close-opportunity')) {
            detail.close();
        }
        else if (button.hasAttribute('data-publication-motion')) {
            publicationMotionOverride = !(publicationMotionOverride ?? publicationMotionPreference.matches);
            updatePublicationMotion(feature);
        }
        else if (button.hasAttribute('data-edit-opportunity')) {
            const item = S.opportunities.find(record => String(record.id) === button.dataset.editOpportunity);
            if (!item)
                return;
            detailOrigin = null;
            detail.close();
            editPublicationOpportunity(item);
        }
        else if (button.hasAttribute('data-add-opportunity')) {
            const paperIds = publicationDirectory.study === 'all' ? [] : [publicationDirectory.study];
            edit('opportunities', null, { paperIds });
        }
    });
    detail.addEventListener('close', () => {
        if (!detailOrigin?.button.isConnected)
            return;
        const origin = detailOrigin;
        detailOrigin = null;
        results.scrollTop = origin.results;
        origin.button.focus({ preventScroll: true });
        window.scrollTo({ top: origin.page, behavior: 'instant' });
    });
    updatePublicationMotion(feature);
}
