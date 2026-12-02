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

const sourceReadingTones = new Map([
  ['טרם נקרא', 'unread'], ['בקריאה', 'reading'],
  ['נקרא', 'read'], ['נותח', 'analyzed']
]);

function sourceStatusBadge(status) {
  if (!status) return '';
  return `<span class="evidence-status" data-reading-tone="${sourceReadingTones.get(status) || 'unread'}">${esc(sourceStatusLabel(status))}</span>`;
}

function sourcePick(source, selected = false, inLibrary = false) {
  const credit = sourceCredit(source);
  return `<button type="button" class="evidence-item" data-source-id="${esc(source.id)}" aria-current="${selected}"${inLibrary ? ' aria-controls="source-library-preview"' : ''}>
    <span class="evidence-icon" aria-hidden="true">${workspaceIcon('sources')}</span>
    <span class="evidence-item-text"><strong dir="auto">${esc(source.title || uiText('מקור ללא כותרת'))}</strong>
    ${credit ? `<small dir="auto">${esc(credit)}</small>` : ''}</span>
    ${sourceStatusBadge(source.status)}
  </button>`;
}

function sourceStudyContext(source) {
  const paperIds = new Set(Array.isArray(source.paperIds) ? source.paperIds : []);
  if (source.paperId) paperIds.add(source.paperId);
  const chapter = source.chapterId && S.chapters.find(record =>
    record.id === source.chapterId && (!paperIds.size || paperIds.has(record.paperId)));
  if (chapter) paperIds.add(chapter.paperId);
  return {
    papers: S.papers.filter(paper => paperIds.has(paper.id)).map(paper => paper.title).filter(Boolean),
    chapter: chapter?.title || ''
  };
}

function sourceDetail(source, files = S.files, {inLibrary = false} = {}) {
  const credit = sourceCredit(source);
  const details = [
    ['פרטים ביבליוגרפיים', source.bibliography], ['DOI', source.doi],
    ['מטרות המקור', source.goals], ['אוכלוסייה', source.population], ['שיטה', source.method],
    ['ממצאים', source.findings], ['מגבלות', source.limitations], ['תרומה למחקר', source.contribution],
    ['ציטוטים ומספרי עמודים', source.quotes], ['שינויים בעקבות הקריאה', source.changes]
  ].filter(([, value]) => value);
  const file = source.fileId && files.find(file => file.id === source.fileId && !file.sensitive);
  const external = /^https?:\/\//i.test(source.link || '');
  const title = esc(source.title || uiText('מקור ללא כותרת'));
  const status = sourceStatusBadge(source.status);
  const bibliographyFields = new Set(['פרטים ביבליוגרפיים', 'DOI']);
  const readingDetails = inLibrary ? details.filter(([label]) => !bibliographyFields.has(label)) : details;
  const notes = readingDetails.length ? `<dl>${readingDetails.map(([label, value]) =>
    `<div ${label === 'ציטוטים ומספרי עמודים' ? 'data-source-quote' : ''}><dt>${esc(uiText(label))}</dt><dd dir="auto">${esc(value)}</dd></div>`).join('')}</dl>` : '';
  const links = external || file ? `<div class="evidence-links">
    ${external ? `<a href="${esc(source.link)}" target="_blank" rel="noopener noreferrer">${uiText("פתיחת המקור החיצוני ↗")}</a>` : ''}
    ${file ? `<a href="/api/file/${encodeURIComponent(file.id)}">${esc(file.name || uiText('הורדת הקובץ'))}</a>` : ''}
  </div>` : '';
  if (inLibrary) {
    const expand = esc(uiText('הרחבת תצוגת המקור'));
    const context = sourceStudyContext(source);
    const bibliography = details.filter(([label]) => bibliographyFields.has(label));
    const related = context.papers.length || context.chapter ? `<dl class="source-association">
      ${context.papers.length ? `<div><dt>${uiText(context.papers.length === 1 ? 'מחקר' : 'מחקרים')}</dt><dd dir="auto">${esc(context.papers.join(' · '))}</dd></div>` : ''}
      ${context.chapter ? `<div><dt>${uiText('פרק')}</dt><dd dir="auto">${esc(context.chapter)}</dd></div>` : ''}
    </dl>` : '';
    const reference = bibliography.length ? `<details class="source-reference">
      <summary>${uiText('פרטים ביבליוגרפיים')}</summary>
      <dl>${bibliography.map(([label, value]) => `<div><dt>${uiText(label)}</dt><dd dir="auto">${esc(value)}</dd></div>`).join('')}</dl>
    </details>` : '';
    return `<article class="evidence-reading">
      <header class="source-preview-head">
        <div class="source-preview-bar">
          <div class="source-kind">${workspaceIcon('papers')} ${uiText('מקור')} ${status}</div>
          <div class="source-preview-actions">${sourceEditButton(source)}
            <button type="button" class="source-expand" data-open-source="${esc(source.id)}" aria-label="${expand}" title="${expand}">
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6m-6 0 6-6M10 20H4v-6m6 0-6 6"/></svg>
            </button>
          </div>
        </div>
        <h3 dir="auto" tabindex="-1">${title}</h3>
        ${credit ? `<div class="evidence-credit">${credit ? `<span dir="auto">${esc(credit)}</span>` : ''}</div>` : ''}
      </header>
      <div class="source-preview-notes">${related}${notes || `<p class="source-empty-note">${uiText('טרם נוספו הערות לקריאה.')}</p>`}${reference}${links}</div>
    </article>`;
  }
  return `<article class="evidence-reading">
    <h3 dir="auto">${title}</h3>
    ${credit ? `<p class="evidence-credit" dir="auto">${esc(credit)}</p>` : ''}
    ${status}${notes}${links}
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
  let motionPreference;
  let motionOverride = null;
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
      const matches = value => String(value ?? '').normalize().toLocaleLowerCase().includes(term);
      if (searchFields.some(field => matches(source[field]))) return true;
      const context = sourceStudyContext(source);
      return matches(context.chapter) || context.papers.some(matches);
    });
    return rows.sort(order === 'title'
      ? (a, b) => String(a.title || '').localeCompare(String(b.title || ''), 'he')
      : (a, b) => String(b.updated || b.date || '').localeCompare(String(a.updated || a.date || '')));
  }

  function readingFilters() {
    const statuses = schemas.sources.find(([key]) => key === 'status')[2];
    const options = statuses.map(status =>
      `<option value="${esc(status)}" ${readingStatus === status ? 'selected' : ''}>${esc(uiText(status))}</option>`
    ).join('');
    return `<div class="evidence-filters">
      <input type="search" data-source-query dir="auto" aria-label="${esc(uiText('חיפוש במקורות'))}"
        value="${esc(query)}" placeholder="${esc(uiText('כותרת, מחבר או מילת מפתח'))}">
      <select data-source-filter aria-label="${uiText('מצב קריאה')}"><option value="">${uiText('כל מצבי הקריאה')}</option>${options}</select>
      <select data-source-order aria-label="${uiText('מיון')}"><option value="updated" ${order === 'updated' ? 'selected' : ''}>${uiText('עדכון אחרון')}</option><option value="title" ${order === 'title' ? 'selected' : ''}>${uiText('לפי כותרת')}</option></select>
    </div>`;
  }

  function sourceHero() {
    const motionLabel = esc(uiText('השהיית תנועה'));
    return `<section class="source-hero orbital-library-hero" aria-labelledby="source-hero-title">
      <div class="source-hero-content orbital-library-copy">
        <h2 id="source-hero-title">${uiText('מקורות וקריאה')}</h2>
        <p>${uiText('חפשו מקורות ושמרו ממצאים וציטוטים לצד כל מקור.')}</p>
        <button type="button" class="primary orbital-library-primary" data-add-source><span aria-hidden="true">＋</span> ${uiText('הוספת מקור')}</button>
      </div>
      <div class="source-art orbital-library-art">
        <div class="source-orbit-stage" aria-hidden="true">
          <i class="source-orbit source-orbit-back"></i><i class="source-orbit source-orbit-forward"></i>
          <div class="source-volume">
            <i class="source-volume-base"></i><i class="source-volume-paper"></i>
            <div class="source-cover"><i class="source-cover-mark"></i><i class="source-cover-lines"></i></div>
            <i class="source-bookmark"></i>
          </div>
        </div>
        <button type="button" class="source-motion-toggle" data-source-motion aria-label="${motionLabel}" title="${motionLabel}">
          <svg class="source-motion-pause" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" aria-hidden="true"><path d="M9 5v14m6-14v14"/></svg>
          <svg class="source-motion-play" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 11 7-11 7z"/></svg>
        </button>
      </div>
    </section>`;
  }

  function results(rows, current, hasSources) {
    if (!current) return empty(hasSources
      ? 'אין מקורות התואמים לחיפוש או לסינון.'
      : 'ספריית המקורות ריקה. אפשר להוסיף את המקור הראשון.');
    return rows.map(source => sourcePick(source, source === current, true)).join('');
  }

  function readingPreview(current, files, animate = false) {
    const content = current ? sourceDetail(current, files, {inLibrary:true}) : empty('בחרו מקור מהרשימה כדי לראות את הפרטים שלו.');
    return `<div class="source-preview-content"${animate ? ' data-source-reveal' : ''}>${content}</div>`;
  }

  function currentSource(rows) {
    return rows.find(source => String(source.id) === selectedId) || rows[0];
  }

  function render(sources, files) {
    const rows = rowsFor(sources);
    const current = currentSource(rows);
    return `<div class="source-library-workspace orbital-library-workspace">
      ${sourceHero()}
      <section class="evidence-library" aria-labelledby="evidence-library-title">
        <div class="evidence-columns orbital-library-columns">
          <div class="evidence-list orbital-library-surface">
            <div class="source-list-head">
              <div class="source-list-title"><h3 id="evidence-library-title">${uiText('ספריית המקורות')}</h3>
                <span class="source-count" role="status" data-source-count>${rows.length} ${uiText('מקורות')}</span>
              </div>
            </div>
            ${readingFilters()}
            <div data-source-results aria-label="${uiText('רשימת המקורות')}">${results(rows, current, sources.length > 0)}</div>
          </div>
          <section class="evidence-preview orbital-library-surface orbital-library-detail" id="source-library-preview" aria-label="${uiText('פרטי המקור')}">${readingPreview(current, files)}</section>
        </div>
      </section>
    </div>`;
  }

  function syncMotion() {
    const art = document.querySelector('.source-library-workspace .source-art');
    if (!art) return;
    const paused = motionOverride ?? motionPreference.matches;
    const label = uiText(paused ? 'הפעלת תנועה' : 'השהיית תנועה');
    art.toggleAttribute('data-paused', paused);
    art.toggleAttribute('data-user-motion', motionOverride === false);
    const button = art.querySelector('[data-source-motion]');
    button.setAttribute('aria-label', label);
    button.title = label;
  }

  function bind(root, {sources, files, openEditor, openPreview}) {
    if (!root) return;
    if (!motionPreference) {
      motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
      motionPreference.addEventListener('change', () => {
        motionOverride = null;
        syncMotion();
      });
    }
    syncMotion();
    const count = root.querySelector('[data-source-count]');
    const list = root.querySelector('[data-source-results]');
    const preview = root.querySelector('.evidence-preview');
    const updateResults = () => {
      const rows = rowsFor(sources);
      const current = currentSource(rows);
      count.textContent = `${rows.length} ${uiText('מקורות')}`;
      list.innerHTML = results(rows, current, sources.length > 0);
      preview.innerHTML = readingPreview(current, files);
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
      if (button.hasAttribute('data-source-motion')) {
        motionOverride = !(motionOverride ?? motionPreference.matches);
        syncMotion();
        return;
      }
      const id = button.dataset.editSource ?? button.dataset.openSource ?? button.dataset.sourceId;
      if (id === undefined) return;
      const source = sources.find(record => String(record.id) === id);
      if (!source) return;
      if (button.hasAttribute('data-edit-source')) {
        openEditor(source.id);
        return;
      }
      if (button.hasAttribute('data-open-source')) {
        openPreview(button, source);
        return;
      }
      const changed = button.getAttribute('aria-current') !== 'true';
      selectedId = id;
      if (changed) {
        list.querySelector('.evidence-item[aria-current="true"]')?.setAttribute('aria-current', 'false');
        button.setAttribute('aria-current', 'true');
        preview.innerHTML = readingPreview(source, files, true);
        preview.scrollTop = 0;
      }
      if (orbitalLibraryIsStacked(root)) {
        preview.querySelector('h3')?.focus({preventScroll:true});
        preview.scrollIntoView({block:'start', behavior:motionPreference.matches ? 'instant' : 'smooth'});
      }
    });
  }

  return {render, bind};
})();

schemas.sources.push(['verification','מצב אימות המקור',['טרם אומת','אימות חלקי','מאומת']],['checked','מועד אימות','date'],['verificationNotes','מה אומת ומגבלות הבדיקה','text']);
