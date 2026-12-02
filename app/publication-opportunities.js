schemas.opportunities.push(['description','הסבר על כתב העת','text'],['guidelinesLink','הנחיות למחברים','url'],['submissionLink','קישור להגשת מאמר'],['rankingYear','שנת הדירוג'],['rankingCategory','תחום הדירוג'],['verificationStatus','מצב אימות'],['verificationNotes','מגבלות ואימות התנאים','text']);

Object.assign(window.MerhavMessages ||= {}, {
  'הוספת הזדמנות': ['Add opportunity', 'إضافة فرصة'],
  'חיפוש בהזדמנויות': ['Search opportunities', 'البحث في الفرص'],
  'מועדי הגשה': ['Submission deadlines', 'مواعيد التقديم'],
  'פרטי הזדמנות': ['Opportunity details', 'تفاصيل الفرصة'],
  'טרם נקבע מועד': ['No deadline set', 'لم يُحدد موعد'],
  'אין הזדמנויות התואמות לחיפוש ולסינון.': ['No opportunities match these filters.', 'لا توجد فرص تطابق عوامل التصفية.'],
  'בחרו הזדמנות כדי לראות את דרישות ההגשה ואת מקורות האימות.': ['Choose an opportunity to see the submission requirements and verification sources.', 'اختر فرصة لعرض متطلبات التقديم ومصادر التحقق.'],
  'סינון הזדמנויות': ['Filter opportunities', 'تصفية الفرص'],
  'תנאי הגשה ומועדים': ['Submission requirements and dates', 'متطلبات التقديم والمواعيد'],
  'התאמה למחקר': ['Research fit', 'ملاءمة البحث']
});

const publicationDirectory = {query:'', filter:'', sort:'due', selected:''};

function renderPublicationOpportunities() {
  const filters = [...new Set([publicationDirectory.filter, ...S.opportunities.flatMap(item =>
    [item.type, item.status, item.priority, item.field]
  )].filter(Boolean))].sort((a, b) => String(a).localeCompare(String(b), uiLocale()));
  const rows = visiblePublicationOpportunities();
  const selected = selectedPublicationOpportunity(rows);
  return `<section class="publication-workspace research-list-detail">
    <section class="research-list-surface" aria-labelledby="publication-list-title">
      <header class="research-list-header">
        <h2 id="publication-list-title">${esc(uiText('מועדי הגשה'))}</h2>
        ${action('＋ ' + uiText('הוספת הזדמנות'), "edit('opportunities')", 'primary')}
      </header>
      <div class="research-list-toolbar">
        <input type="search" aria-label="${esc(uiText('חיפוש בהזדמנויות'))}" placeholder="${esc(uiText('חיפוש בהזדמנויות'))}" value="${esc(publicationDirectory.query)}" oninput="updatePublicationDirectory('query',this.value)">
        <select aria-label="${esc(uiText('סינון הזדמנויות'))}" onchange="updatePublicationDirectory('filter',this.value)">
          <option value="">${esc(uiText('כל הרשומות'))}</option>
          ${filters.map(filter => `<option value="${esc(filter)}" ${filter===publicationDirectory.filter?'selected':''}>${esc(uiText(filter))}</option>`).join('')}
        </select>
        <select aria-label="${esc(uiText('מיון'))}" onchange="updatePublicationDirectory('sort',this.value)">
          ${[['due','מועד אחרון'],['updated','עדכון אחרון'],['title','שם']].map(([key,label]) => `<option value="${key}" ${key===publicationDirectory.sort?'selected':''}>${esc(uiText(label))}</option>`).join('')}
        </select>
      </div>
      <div id="publication-results">${renderPublicationRows(rows, selected)}</div>
    </section>
    <section id="publication-detail" class="research-detail-surface" tabindex="-1" aria-label="${esc(uiText('פרטי הזדמנות'))}">
      ${renderPublicationDetail(selected)}
    </section>
  </section>`;
}

function visiblePublicationOpportunities() {
  const keyword = publicationDirectory.query.trim().toLocaleLowerCase(uiLocale());
  const filter = publicationDirectory.filter;
  return S.opportunities.filter(item => {
    const matchesFilter = !filter || [item.type, item.status, item.priority, item.field].includes(filter);
    return matchesFilter && (!keyword || JSON.stringify(item).toLocaleLowerCase(uiLocale()).includes(keyword));
  }).sort((a, b) => {
    if (publicationDirectory.sort === 'title') return String(a.title || '').localeCompare(String(b.title || ''), uiLocale());
    if (publicationDirectory.sort === 'updated') {
      return String(b.updated || b.date || '').localeCompare(String(a.updated || a.date || ''));
    }
    return String(a.due || '9999').localeCompare(String(b.due || '9999'))
      || String(a.title || '').localeCompare(String(b.title || ''), uiLocale());
  });
}

function selectedPublicationOpportunity(rows) {
  const item = rows.find(row => row.id === publicationDirectory.selected) || rows[0];
  publicationDirectory.selected = item?.id || '';
  return item;
}

function updatePublicationDirectory(field, value) {
  publicationDirectory[field] = value;
  const rows = visiblePublicationOpportunities();
  const selected = selectedPublicationOpportunity(rows);
  $('#publication-results').innerHTML = renderPublicationRows(rows, selected);
  $('#publication-detail').innerHTML = renderPublicationDetail(selected);
}

function selectPublicationOpportunity(button) {
  const selected = S.opportunities.find(row => row.id === button.dataset.opportunityId);
  if (!selected) return;
  publicationDirectory.selected = selected.id;
  document.querySelectorAll('#publication-results [data-opportunity-id]').forEach(row => {
    row.setAttribute('aria-pressed', String(row === button));
  });
  $('#publication-detail').innerHTML = renderPublicationDetail(selected);
}

function renderPublicationRows(rows, selected) {
  if (!rows.length) return empty(S.opportunities.length ? 'אין הזדמנויות התואמות לחיפוש ולסינון.' : undefined);
  return `<div class="research-list-rows">${rows.map(item => {
    const deadline = new Date(item.due || '');
    const hasDeadline = Number.isFinite(deadline.getTime());
    const day = hasDeadline && deadline.toLocaleDateString(uiLocale(), {day:'numeric',timeZone:'Asia/Jerusalem'});
    const month = hasDeadline && deadline.toLocaleDateString(uiLocale(), {month:'short',year:'numeric',timeZone:'Asia/Jerusalem'});
    const label = [item.title, item.due ? date(item.due) : uiText('טרם נקבע מועד')].filter(Boolean).join(', ');
    return `<button type="button" class="research-list-row publication-row" data-opportunity-id="${esc(item.id)}"
      aria-label="${esc(label)}" aria-controls="publication-detail" aria-pressed="${item===selected}" onclick="selectPublicationOpportunity(this)">
      ${hasDeadline
        ? `<time class="research-list-date" datetime="${esc(item.due)}"><strong>${esc(day)}</strong><span>${esc(month)}</span></time>`
        : `<span class="research-list-date no-date">${esc(uiText('טרם נקבע מועד'))}</span>`}
      <span class="research-list-copy"><strong dir="auto">${esc(item.title)}</strong>
        <small dir="auto">${esc([item.publisher,item.field].filter(Boolean).join(' · ') || item.topic || '')}</small></span>
      ${item.status || item.type ? `<span class="research-list-tag">${esc(uiText(item.status || item.type))}</span>` : ''}
    </button>`;
  }).join('')}</div>`;
}

function renderPublicationDetail(item) {
  if (!item) return empty('בחרו הזדמנות כדי לראות את דרישות ההגשה ואת מקורות האימות.');
  const studies = (Array.isArray(item.paperIds) ? item.paperIds : []).map(id => S.papers.find(p => p.id === id)?.title)
    .filter(Boolean).join(', ');
  const fields = entries => `<dl class="research-detail-fields">${entries.filter(([,value]) => value).map(([label,value]) =>
    `<div><dt>${esc(uiText(label))}</dt><dd dir="auto">${esc(value)}</dd></div>`).join('')}</dl>`;
  const links = [[item.link,'אתר / עמוד רשמי'],[item.guidelinesLink,'הנחיות למחברים'],[item.submissionLink,'הגשת מאמר']]
    .map(([url,label]) => externalLink(url, uiText(label))).join('');
  return `<header class="research-detail-header">
    <span class="research-list-tag">${esc(uiText(item.type || 'פרטי הזדמנות'))}</span>
    <h2 dir="auto">${esc(item.title)}</h2>
    <p dir="auto">${esc(item.description || item.topic || uiText('תיאור לא נמסר'))}</p>
  </header>
  ${fields([
    ['מועד אחרון', item.due ? date(item.due) : uiText('טרם נקבע מועד')],
    ['אזור זמן', item.timezone],
    ['מצב', uiText(item.status || '')],
    ['מחקרים מתאימים', studies]
  ])}
  <h3>${esc(uiText('תנאי הגשה ומועדים'))}</h3>
  ${fields([
    ['פתיחת הגשה', item.start && date(item.start)], ['הגשה מתמשכת', uiText(item.rolling || '')],
    ['קהל יעד ותנאי זכאות', item.eligibility], ['דרישות ומסמכים', item.requirements || uiText('יש לבדוק בהנחיות הרשמיות')],
    ['עלויות ומטבע', item.cost], ['איש קשר', item.contact], ['תאריך תזכורת בתוך האפליקציה', item.reminder && date(item.reminder)]
  ])}
  <div class="research-detail-links">${links || `<span>${esc(uiText('אתר רשמי טרם אומת'))}</span>`}</div>
  <details class="research-detail-more"><summary>${esc(uiText('דירוג ורלוונטיות'))}</summary>
    ${fields([
      ['גוף מפרסם',item.publisher], ['תחום',item.field], ['תתי תחומים',item.subfields],
      ['שפה',item.language || uiText('שפות לא אומתו')], ['שיפוט עמיתים',uiText(item.peerReview || '')],
      ['דירוג',item.ranking || uiText('לא אומת')], ['שנת הדירוג',item.rankingYear], ['תחום הדירוג',item.rankingCategory],
      ['התאמה למחקר',item.fit || uiText('רלוונטיות לא נמסרה')]
    ])}
  </details>
  <div class="research-detail-verification">
    ${fields([['מצב אימות',item.verificationStatus || uiText('טרם אומת')], ['מועד בדיקה אחרון',item.checked && date(item.checked)]])}
    ${registrySources(item)}
  </div>
  <button type="button" class="primary" data-id="${esc(item.id)}" onclick="edit('opportunities',this.dataset.id)">${esc(uiText('פרטים ועריכה'))}</button>`;
}
