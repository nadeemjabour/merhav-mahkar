function sourceById(id) {
  return S.sources.find(source => String(source.id) === String(id));
}

function sourceCredit(source) {
  return [source.authors, source.year, source.journal].filter(Boolean).join(' · ');
}

function sourceStatusLabel(status) {
  const statuses = schemas.sources.find(([key]) => key === 'status')[2];
  return statuses.includes(status) ? uiText(status) : status;
}

function sourcePick(source, selected = false) {
  const credit = sourceCredit(source);
  return `<button type="button" class="evidence-item" data-source-id="${esc(source.id)}" aria-current="${selected}">
    <span class="evidence-icon" aria-hidden="true">${workspaceIcon('sources')}</span>
    <span class="evidence-item-text"><strong dir="auto">${esc(source.title || uiText('מקור ללא כותרת'))}</strong>
    ${credit ? `<small dir="auto">${esc(credit)}</small>` : ''}</span>
    ${source.status ? `<span class="evidence-status">${esc(sourceStatusLabel(source.status))}</span>` : ''}
  </button>`;
}

function sourceDetail(source, files = S.files) {
  const credit = sourceCredit(source);
  const details = [
    ['פרטים ביבליוגרפיים', source.bibliography], ['DOI', source.doi],
    ['מטרות המקור', source.goals], ['אוכלוסייה', source.population], ['שיטה', source.method],
    ['ממצאים', source.findings], ['מגבלות', source.limitations], ['תרומה למחקר', source.contribution],
    ['ציטוטים ומספרי עמודים', source.quotes], ['שינויים בעקבות הקריאה', source.changes]
  ].filter(([, value]) => value);
  const file = source.fileId && files.find(file => file.id === source.fileId && !file.sensitive);
  const external = /^https?:\/\//i.test(source.link || '');
  return `<article class="evidence-reading">
    <h3 dir="auto">${esc(source.title || uiText('מקור ללא כותרת'))}</h3>
    ${credit ? `<p class="evidence-credit" dir="auto">${esc(credit)}</p>` : ''}
    ${source.status ? `<span class="evidence-status">${esc(sourceStatusLabel(source.status))}</span>` : ''}
    ${details.length ? `<dl>${details.map(([label, value]) =>
      `<div><dt>${esc(uiText(label))}</dt><dd dir="auto">${esc(value)}</dd></div>`).join('')}</dl>` : ''}
    ${external || file ? `<div class="evidence-links">
      ${external ? `<a href="${esc(source.link)}" target="_blank" rel="noopener noreferrer">${uiText("פתיחת המקור החיצוני ↗")}</a>` : ''}
      ${file ? `<a href="/api/file/${encodeURIComponent(file.id)}">${esc(file.name || uiText('הורדת הקובץ'))}</a>` : ''}
    </div>` : ''}
  </article>`;
}

function sourceEditButton(source) {
  return `<button type="button" class="evidence-edit" data-edit-source="${esc(source.id)}">${workspaceIcon('writing')} ${uiText("עריכת מקור")}</button>`;
}

const sourceLibrary = (() => {
  let query = '';
  let readingStatus = '';
  let order = 'updated';
  let selectedId = '';
  const searchFields = [
    'title', 'authors', 'year', 'journal', 'doi', 'bibliography', 'link',
    'status', 'keywords', 'tags', 'goals', 'population', 'method', 'findings',
    'limitations', 'contribution', 'changes', 'quotes', 'verification', 'verificationNotes'
  ];

  function rowsFor(sources) {
    const term = query.trim().normalize().toLocaleLowerCase();
    const rows = sources.filter(source => {
      if (readingStatus && source.status !== readingStatus) return false;
      if (!term) return true;
      return searchFields.some(field => String(source[field] ?? '').normalize().toLocaleLowerCase().includes(term));
    });
    return rows.sort(order === 'title'
      ? (a, b) => String(a.title || '').localeCompare(String(b.title || ''), 'he')
      : (a, b) => String(b.updated || b.date || '').localeCompare(String(a.updated || a.date || '')));
  }

  function toolbar() {
    const statuses = schemas.sources.find(([key]) => key === 'status')[2];
    const options = statuses.map(status =>
      `<option value="${esc(status)}" ${readingStatus === status ? 'selected' : ''}>${esc(uiText(status))}</option>`
    ).join('');
    return `<div class="toolbar evidence-filters">
      <label>${uiText("חיפוש במקורות")}<input type="search" data-source-query dir="auto" value="${esc(query)}" placeholder="${uiText("כותרת, מחבר או מילת מפתח")}"></label>
      <label>${uiText("מצב קריאה")}<select data-source-filter><option value="">${uiText("כל המצבים")}</option>${options}</select></label>
      <label>${uiText("מיון")}<select data-source-order><option value="updated" ${order === 'updated' ? 'selected' : ''}>${uiText("עדכון אחרון")}</option><option value="title" ${order === 'title' ? 'selected' : ''}>${uiText("כותרת")}</option></select></label>
    </div>`;
  }

  function results(rows, sources, files) {
    const current = rows.find(source => String(source.id) === selectedId) || rows[0];
    if (!current) return empty(sources.length
      ? 'אין מקורות התואמים לחיפוש או לסינון.'
      : 'ספריית המקורות ריקה. אפשר להוסיף את המקור הראשון.');
    return `<div class="evidence-columns"><div class="evidence-list" aria-label="${uiText("רשימת המקורות")}">
      ${rows.map(source => sourcePick(source, source === current)).join('')}
    </div><section class="evidence-preview" aria-label="${uiText("פרטי המקור")}">${sourceDetail(current, files)}${sourceEditButton(current)}</section></div>`;
  }

  function countLabel(rows) {
    return `${rows.length} ${uiText("מקורות")}`;
  }

  function render(sources, files) {
    const rows = rowsFor(sources);
    return `<div class="source-library-workspace">
      ${toolbar()}
      <section class="evidence-library" aria-labelledby="evidence-library-title">
        <div class="evidence-library-heading"><div><h2 id="evidence-library-title">${uiText("ספריית המקורות")}</h2>
        <span class="muted" role="status" data-source-count>${countLabel(rows)}</span></div>
        <button type="button" class="primary" data-add-source>${uiText("＋ הוספת מקור")}</button></div>
        <div data-source-results>${results(rows, sources, files)}</div>
      </section>
    </div>`;
  }

  function bind(root, {sources, files, openEditor, openPreview}) {
    if (!root) return;
    const updateResults = () => {
      const rows = rowsFor(sources);
      root.querySelector('[data-source-count]').textContent = countLabel(rows);
      root.querySelector('[data-source-results]').innerHTML = results(rows, sources, files);
    };
    root.querySelector('[data-source-query]').addEventListener('input', event => {
      query = event.target.value;
      updateResults();
    });
    root.querySelector('[data-source-filter]').addEventListener('change', event => {
      readingStatus = event.target.value;
      updateResults();
    });
    root.querySelector('[data-source-order]').addEventListener('change', event => {
      order = event.target.value;
      updateResults();
    });
    root.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.hasAttribute('data-add-source')) {
        openEditor();
        return;
      }
      const id = button.dataset.editSource ?? button.dataset.sourceId;
      if (id === undefined) return;
      const source = sources.find(record => String(record.id) === id);
      if (!source) return;
      if (button.hasAttribute('data-edit-source')) {
        openEditor(source.id);
        return;
      }
      selectedId = id;
      root.querySelector('.evidence-item[aria-current="true"]')?.setAttribute('aria-current', 'false');
      button.setAttribute('aria-current', 'true');
      root.querySelector('.evidence-preview').innerHTML = sourceDetail(source, files) + sourceEditButton(source);
      if (window.matchMedia('(max-width: 700px)').matches) openPreview(button, source);
    });
  }

  return {render, bind};
})();

schemas.sources.push(['verification','מצב אימות המקור',['טרם אומת','אימות חלקי','מאומת']],['checked','מועד אימות','date'],['verificationNotes','מה אומת ומגבלות הבדיקה','text']);
