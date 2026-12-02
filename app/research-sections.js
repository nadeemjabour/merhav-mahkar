// Keep the original registry actions and metadata available in a more readable card layout.
function enhanceResearchRegistry() {
  if (paperId || view !== 'opportunities') return;
  const table = document.querySelector('#body .registry-heading ~ .panel.scroll table');
  if (!table) return;
  const headings = Array.from(table.querySelectorAll('thead th'), cell => cell.textContent.trim());
  table.classList.add('research-registry-cards');
  const rows = Array.from(table.querySelectorAll('tbody tr'));
  rows.forEach(row => {
    Array.from(row.cells).forEach((cell, index) => {
      if (headings[index]) cell.dataset.label = headings[index];
    });
  });
}

const activityCategories = {
  research:'מחקרים וייבוא', documents:'מסמכים וגרסאות', files:'קבצים ושיוכים',
  backup:'גיבוי ושחזור', milestone:'אבני דרך'
};

function activityCopy() {
  const labels = {
    he:{title:'יומן פעילות',heading:'פעילות אחרונה',list:'יומן',calendar:'לוח שנה',all:'כל המחקרים',type:'כל סוגי הפעילות',add:'הוספת פעילות',empty:'אין פעילויות חשובות להצגה',more:'הצגת פעילויות נוספות',study:'מחקר',open:'פתיחת המחקר',detail:'פרטי הפעילות',when:'מועד הפעילות',choose:'בחרו אירוע כדי לראות את פרטיו.'},
    en:{title:'Activity log',heading:'Recent activity',list:'Timeline',calendar:'Calendar',all:'All studies',type:'All activity',add:'Add activity',empty:'No important activity to display',more:'Show more activity',study:'Study',open:'Open study',detail:'Activity details',when:'Activity date',choose:'Select an event to see its details.'},
    ar:{title:'سجل النشاط',heading:'آخر الأنشطة',list:'السجل',calendar:'التقويم',all:'جميع الأبحاث',type:'كل الأنشطة',add:'إضافة نشاط',empty:'لا توجد أنشطة مهمة لعرضها',more:'عرض المزيد من الأنشطة',study:'البحث',open:'فتح البحث',detail:'تفاصيل النشاط',when:'تاريخ النشاط',choose:'اختر نشاطًا لعرض تفاصيله.'}
  };
  return labels[document.documentElement.lang.split('-')[0]] || labels.he;
}

function filteredActivity() {
  return S.activity.filter(item => {
    const type = importantActivity(item);
    return type && (!window.activityPaper || item.paperId === window.activityPaper) &&
      (!window.activityType || type === window.activityType);
  }).sort((a,b) => String(b.date || '').localeCompare(String(a.date || '')));
}

function activityViewControls(text, calendar = false) {
  return `<div class="research-list-toolbar activity-page-controls">
    <div class="activity-view-switch" role="group" aria-label="${esc(text.title)}">
      <button type="button" aria-pressed="${!calendar}" onclick="changeActivityView('timeline')">${esc(text.list)}</button>
      <button type="button" aria-pressed="${calendar}" onclick="changeActivityView('calendar')">${esc(text.calendar)}</button>
    </div>
    <select aria-label="${esc(text.study)}" onchange="window.activityPaper=this.value;renderBody()"><option value="">${esc(text.all)}</option>
      ${S.papers.map(p => `<option value="${esc(p.id)}" ${p.id===window.activityPaper?'selected':''}>${esc([p.code,p.title].filter(Boolean).join(' — '))}</option>`).join('')}</select>
    <select aria-label="${esc(text.type)}" onchange="window.activityType=this.value;renderBody()"><option value="">${esc(text.type)}</option>
      ${Object.entries(activityCategories).map(([key,label]) => `<option value="${key}" ${key===window.activityType?'selected':''}>${esc(uiText(label))}</option>`).join('')}</select>
  </div>`;
}

function changeActivityView(mode) {
  if ((window.activityView || 'timeline') === mode) return;
  window.activityView = mode;
  renderBody();
  $('.activity-view-switch [aria-pressed="true"]')?.focus();
}

function activityItemKey(item) {
  return item.id || 'legacy-' + S.activity.indexOf(item);
}

function activityTimeline() {
  const text = activityCopy();
  const events = filteredActivity();
  const limit = window.activityLimit || 20;
  const visible = events.slice(0, limit);
  const selected = visible.find(item => activityItemKey(item) === window.activitySelection) || visible[0];
  return `<section class="activity-timeline-workspace research-list-detail">
    <section class="research-list-surface" aria-labelledby="activity-list-title">
      <header class="research-list-header">
        <h2 id="activity-list-title">${esc(text.heading)}</h2>
        <button type="button" class="primary" onclick="addCalendarActivity(today())">＋ ${esc(text.add)}</button>
      </header>
      ${activityViewControls(text)}
      <div id="activity-results" class="research-list-rows">
        ${visible.map(item => renderActivityListItem(item, item===selected)).join('') || `<p class="empty">${esc(text.empty)}</p>`}
      </div>
      ${events.length > limit ? `<button class="activity-more" type="button" onclick="window.activityLimit=${limit+20};renderBody()">${esc(text.more)}</button>` : ''}
    </section>
    <section id="activity-detail" class="research-detail-surface" tabindex="-1" aria-label="${esc(text.detail)}">${renderActivityDetail(selected, text)}</section>
  </section>`;
}

function activityDisplayDate(item) {
  const date = new Date(item.date || '');
  return Number.isFinite(date.getTime()) ? date : null;
}

function renderActivityListItem(item, selected) {
  const date = activityDisplayDate(item);
  const dateFormat = {timeZone:'Asia/Jerusalem'};
  const kind = uiText(activityCategories[importantActivity(item)] || 'אבני דרך');
  return `<article class="activity-timeline-item">
    <button type="button" class="research-list-row activity-entry" data-activity-id="${esc(activityItemKey(item))}"
      aria-controls="activity-detail" aria-pressed="${selected}" onclick="selectActivityItem(this)">
      ${date ? `<time datetime="${esc(item.date)}" class="research-list-date"><strong>${esc(date.toLocaleDateString(uiLocale(), {...dateFormat,day:'numeric'}))}</strong>
        <span>${esc(date.toLocaleDateString(uiLocale(), {...dateFormat,month:'short'}))}</span></time>` : `<span class="research-list-date no-date">—</span>`}
      <span class="research-list-copy"><strong dir="auto">${esc(item.message || '')}</strong>
        <small dir="auto">${esc(pname(item.paperId))}</small></span>
      <span class="research-list-tag">${esc(kind)}</span>
    </button>
  </article>`;
}

function renderActivityDetail(item, text) {
  if (!item) return `<p class="empty">${esc(text.choose)}</p>`;
  const date = activityDisplayDate(item);
  const type = uiText(activityCategories[importantActivity(item)] || 'אבני דרך');
  const when = date ? date.toLocaleString(uiLocale(), {timeZone:'Asia/Jerusalem', dateStyle:'medium', ...(item.manual ? {} : {timeStyle:'short'})}) : '';
  const study = S.papers.find(p => p.id === item.paperId);
  return `<header class="research-detail-header">
    <span class="research-list-tag">${esc(type)}</span>
    <h2>${esc(text.detail)}</h2>
    <p class="activity-detail-message" dir="auto">${esc(item.message || '')}</p>
  </header>
  <dl class="research-detail-fields">
    <div><dt>${esc(text.study)}</dt><dd dir="auto">${esc(pname(item.paperId))}</dd></div>
    ${when ? `<div><dt>${esc(text.when)}</dt><dd><time datetime="${esc(item.date)}">${esc(when)}</time></dd></div>` : ''}
  </dl>
  ${study ? `<button type="button" data-paper-id="${esc(study.id)}" onclick="openPaper(this.dataset.paperId)">${esc(text.open)}</button>` : ''}`;
}

function selectActivityItem(button) {
  const selected = S.activity.find(item => activityItemKey(item) === button.dataset.activityId);
  if (!selected) return;
  window.activitySelection = activityItemKey(selected);
  document.querySelectorAll('#activity-results [data-activity-id]').forEach(row => {
    row.setAttribute('aria-pressed', String(row === button));
  });
  $('#activity-detail').innerHTML = renderActivityDetail(selected, activityCopy());
}

function renderActivityTab() {
  return window.activityView === 'calendar' ? activity() : activityTimeline();
}
