// Generated from app/views/sources.ts by npm run compile.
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
    if (!status)
        return '';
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
    if (source.paperId)
        paperIds.add(source.paperId);
    const chapter = source.chapterId && S.chapters.find(record => record.id === source.chapterId && (!paperIds.size || paperIds.has(record.paperId)));
    if (chapter)
        paperIds.add(chapter.paperId);
    return {
        paperIds,
        papers: S.papers.filter(paper => paperIds.has(paper.id)).map(paper => paper.title).filter(Boolean),
        chapter: chapter?.title || ''
    };
}
const sourceDetailFields = [
    ['bibliography', 'פרטים ביבליוגרפיים', 'citation'], ['doi', 'DOI', 'citation'],
    ['goals', 'מטרות המקור', 'summary'], ['population', 'אוכלוסייה', 'summary'],
    ['method', 'שיטה', 'summary'], ['findings', 'ממצאים', 'summary'], ['limitations', 'מגבלות', 'summary'],
    ['contribution', 'תרומה למחקר', 'notes'], ['quotes', 'ציטוטים ומספרי עמודים', 'citation'],
    ['changes', 'שינויים בעקבות הקריאה', 'notes']
];
function sourceFieldList(source, section) {
    const fields = sourceDetailFields.filter(([key, , group]) => source[key] && (!section || group === section));
    if (!fields.length)
        return '';
    return `<dl>${fields.map(([key, label]) => `
    <div ${key === 'quotes' ? 'data-source-quote' : ''}><dt>${esc(uiText(label))}</dt><dd dir="auto">${esc(source[key])}</dd></div>`).join('')}</dl>`;
}
function sourceFileLinks(source, files) {
    const file = source.fileId && files.find(file => file.id === source.fileId && !file.sensitive);
    const external = /^https?:\/\//i.test(source.link || '');
    if (!external && !file)
        return '';
    return `<div class="evidence-links">
    ${external ? `<a href="${esc(source.link)}" target="_blank" rel="noopener noreferrer">${uiText('פתיחת המקור החיצוני ↗')}</a>` : ''}
    ${file ? `<a href="/api/file/${encodeURIComponent(file.id)}">${esc(file.name || uiText('הורדת הקובץ'))}</a>` : ''}
  </div>`;
}
function sourceDetail(source, files = S.files) {
    const credit = sourceCredit(source);
    return `<article class="evidence-reading">
    <h3 dir="auto">${esc(source.title || uiText('מקור ללא כותרת'))}</h3>
    ${credit ? `<p class="evidence-credit" dir="auto">${esc(credit)}</p>` : ''}
    ${sourceStatusBadge(source.status)}${sourceFieldList(source)}${sourceFileLinks(source, files)}
  </article>`;
}
function sourceEditButton(source) {
    return `<button type="button" class="evidence-edit" data-edit-source="${esc(source.id)}">${workspaceIcon('writing')} ${uiText('עריכת מקור')}</button>`;
}
Object.assign(window.MerhavMessages ||= {}, {
    'חזרה לספרייה': ['Back to library', 'العودة إلى المكتبة'],
    'ציטוט': ['Citation', 'الاقتباس'],
    'טרם נוספו פרטי קריאה למקור.': ['No reading details have been added to this source yet.', 'لم تُضف تفاصيل قراءة لهذا المصدر بعد.'],
    'טרם נוספו פרטי ציטוט למקור.': ['No citation details have been added to this source yet.', 'لم تُضف تفاصيل اقتباس لهذا المصدر بعد.']
});
const sourceLibrary = (() => {
    let query = '';
    let research = '';
    let renderedStudy;
    let readingStatus = '';
    let order = 'updated';
    let selectedId = '';
    let section = 'summary';
    let listScrollTop = 0;
    let windowScrollTop = 0;
    let motionPreference;
    let motionOverride = null;
    let navigationListener;
    const sections = new Map([
        ['summary', ['תקציר', 'טרם נוספו פרטי קריאה למקור.']],
        ['notes', ['הערות', 'טרם נוספו הערות לקריאה.']],
        ['citation', ['ציטוט', 'טרם נוספו פרטי ציטוט למקור.']]
    ]);
    const searchFields = [
        'title', 'authors', 'year', 'journal', 'doi', 'bibliography', 'link',
        'status', 'keywords', 'tags', 'goals', 'population', 'method', 'findings',
        'limitations', 'contribution', 'changes', 'quotes', 'verification', 'verificationNotes'
    ];
    function rowsFor(sources, study = research) {
        const term = query.trim().normalize().toLocaleLowerCase();
        const matches = (value) => String(value ?? '').normalize().toLocaleLowerCase().includes(term);
        const rows = sources.filter(source => {
            if (readingStatus && source.status !== readingStatus)
                return false;
            const context = study || term ? sourceStudyContext(source) : null;
            if (study && !context.paperIds.has(study))
                return false;
            if (!term)
                return true;
            return searchFields.some(field => matches(source[field])) ||
                matches(context.chapter) || context.papers.some(matches);
        });
        return rows.sort(order === 'title'
            ? (a, b) => String(a.title || '').localeCompare(String(b.title || ''), uiLocale())
            : (a, b) => String(b.updated || b.date || '').localeCompare(String(a.updated || a.date || '')));
    }
    function readingFilters(sharedStudy) {
        const statuses = schemas.sources.find(([key]) => key === 'status')[2];
        const options = ['', ...statuses].map(status => `
      <button type="button" data-source-filter="${esc(status)}" aria-pressed="${readingStatus === status}"
        aria-controls="source-library-results">${esc(uiText(status || 'הכול'))}</button>`).join('');
        return `<div class="evidence-filters"${sharedStudy ? ' data-shared-study' : ''}>
      <input type="search" data-source-query dir="auto" aria-label="${esc(uiText('חיפוש במקורות'))}"
        value="${esc(query)}" placeholder="${esc(uiText('כותרת, מחבר או מילת מפתח'))}">
      ${sharedStudy ? '' : `<select data-source-study aria-label="${esc(uiText('מחקר'))}">
        <option value="">${uiText('כל המחקרים')}</option>
        ${S.papers.map(paper => `<option value="${esc(paper.id)}" ${research === String(paper.id) ? 'selected' : ''}>${esc(paper.title)}</option>`).join('')}
      </select>`}
      <select data-source-order aria-label="${esc(uiText('מיון'))}">
        <option value="updated" ${order === 'updated' ? 'selected' : ''}>${uiText('עדכון אחרון')}</option>
        <option value="title" ${order === 'title' ? 'selected' : ''}>${uiText('לפי כותרת')}</option>
      </select>
    </div>
    <div class="source-status-filters" role="group" aria-label="${esc(uiText('מצב קריאה'))}">${options}</div>`;
    }
    function sourceArt() {
        const motionLabel = esc(uiText('השהיית תנועה'));
        return `<div class="source-art">
      <div class="source-orbit-stage" aria-hidden="true">
        <i class="source-orbit source-orbit-back"></i>
        <span class="source-book"><i class="source-book-page"></i><i class="source-book-page"></i><i class="source-bookmark"></i></span>
        <i class="source-orbit source-orbit-forward"><i class="source-satellite"></i></i>
      </div>
      <button type="button" class="source-motion-toggle" data-source-motion aria-label="${motionLabel}" title="${motionLabel}">
        <svg class="source-motion-pause" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" aria-hidden="true"><path d="M9 5v14m6-14v14"/></svg>
        <svg class="source-motion-play" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 12 7-12 7z"/></svg>
      </button>
    </div>`;
    }
    function readingBody(source, files) {
        const [, emptyLabel] = sections.get(section);
        const context = sourceStudyContext(source);
        const association = context.papers.length || context.chapter ? `<dl class="source-association">
      ${context.papers.length ? `<div><dt>${uiText(context.papers.length === 1 ? 'מחקר' : 'מחקרים')}</dt><dd dir="auto">${esc(context.papers.join(' · '))}</dd></div>` : ''}
      ${context.chapter ? `<div><dt>${uiText('פרק')}</dt><dd dir="auto">${esc(context.chapter)}</dd></div>` : ''}
    </dl>` : '';
        return (sourceFieldList(source, section) || `<p class="source-empty-note">${uiText(emptyLabel)}</p>`) +
            (section === 'summary' ? association : '') + sourceFileLinks(source, files);
    }
    function readingPreview(current, files, animate = false) {
        const reveal = animate ? ' data-source-reveal' : '';
        if (!current)
            return `<div class="source-preview-content">${empty('בחרו מקור מהרשימה כדי לראות את הפרטים שלו.')}</div>`;
        const credit = sourceCredit(current);
        const title = esc(current.title || uiText('מקור ללא כותרת'));
        const expand = esc(uiText('הרחבת תצוגת המקור'));
        return `<div class="source-preview-content"${reveal}><article class="evidence-reading">
      <header class="source-preview-head">
        <div class="source-preview-main">
          <div class="source-kind">${sourceStatusBadge(current.status)}</div>
          <h3 dir="auto" tabindex="-1">${title}</h3>
          ${credit ? `<p class="evidence-credit" dir="auto">${esc(credit)}</p>` : ''}
          <div class="source-preview-actions">${sourceEditButton(current)}
            <button type="button" class="source-expand" data-open-source="${esc(current.id)}" aria-label="${expand}" title="${expand}">
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6m-6 0 6-6M10 20H4v-6m6 0-6 6"/></svg>
            </button>
          </div>
        </div>
        ${sourceArt()}
      </header>
      <div class="source-reading-tabs" role="group" aria-label="${esc(uiText('פרטי המקור'))}">
        ${[...sections].map(([key, [label]]) => `<button type="button" data-source-section="${key}" aria-pressed="${key === section}" aria-controls="source-reading-content">${workspaceIcon(key === 'summary' ? 'papers' : key === 'notes' ? 'writing' : 'citation')}${uiText(label)}</button>`).join('')}
      </div>
      <div class="source-preview-notes" id="source-reading-content">${readingBody(current, files)}</div>
    </article></div>`;
    }
    function results(rows, current, hasSources) {
        if (!current)
            return empty(hasSources
                ? 'אין מקורות התואמים לחיפוש או לסינון.'
                : 'ספריית המקורות ריקה. אפשר להוסיף את המקור הראשון.');
        return rows.map(source => sourcePick(source, source === current, true)).join('');
    }
    function select(source) {
        const id = source ? String(source.id) : '';
        if (id !== selectedId)
            section = 'summary';
        selectedId = id;
        return source;
    }
    function currentSource(rows, id = selectedId) {
        return select(rows.find(source => String(source.id) === id) || rows[0]);
    }
    function countText(rows) {
        return `${new Intl.NumberFormat(uiLocale()).format(rows.length)} ${uiText('מקורות')}`;
    }
    function render(sources, files, { study } = {}) {
        const changedStudy = renderedStudy !== study;
        if (changedStudy) {
            renderedStudy = study;
            query = readingStatus = selectedId = '';
            section = 'summary';
            listScrollTop = windowScrollTop = 0;
        }
        const rows = rowsFor(sources, study);
        const readingId = changedStudy ? '' : history.state?.readingSource;
        const current = currentSource(rows, readingId || selectedId);
        const reading = readingId && readingId === selectedId ? ' data-source-reading' : '';
        return `<div class="source-library-workspace orbital-library-workspace"${reading}>
      <header class="source-library-heading">
        <h2>${uiText('מקורות וקריאה')}</h2>
        <button type="button" class="primary" data-add-source><span aria-hidden="true">＋</span> ${uiText('הוספת מקור')}</button>
      </header>
      <section class="evidence-library" aria-labelledby="evidence-library-title">
        <div class="evidence-columns orbital-library-columns">
          <section class="evidence-preview orbital-library-surface orbital-library-detail" id="source-library-preview" aria-label="${esc(uiText('פרטי המקור'))}">
            <button type="button" class="source-return" data-source-back><span aria-hidden="true"></span>${uiText('חזרה לספרייה')}</button>
            ${readingPreview(current, files)}
          </section>
          <div class="evidence-list orbital-library-surface">
            <div class="source-list-head">
              <div class="source-list-title"><h3 id="evidence-library-title">${uiText('ספריית המקורות')}</h3>
                <span class="source-count" role="status" data-source-count>${countText(rows)}</span>
              </div>
              ${readingFilters(study !== undefined)}
            </div>
            <div id="source-library-results" data-source-results aria-label="${esc(uiText('רשימת המקורות'))}">${results(rows, current, sources.length > 0)}</div>
          </div>
        </div>
      </section>
    </div>`;
    }
    function syncMotion(root) {
        const art = root?.querySelector('.source-art');
        if (!art)
            return;
        const paused = motionOverride ?? motionPreference.matches;
        const label = uiText(paused ? 'הפעלת תנועה' : 'השהיית תנועה');
        art.toggleAttribute('data-paused', paused);
        art.toggleAttribute('data-user-motion', motionOverride === false);
        const button = art.querySelector('[data-source-motion]');
        button.setAttribute('aria-label', label);
        button.title = label;
    }
    function bind(root, { sources, files, study, openEditor, openPreview }) {
        if (!root)
            return;
        if (!motionPreference) {
            motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
            motionPreference.addEventListener('change', () => {
                motionOverride = null;
                syncMotion(document.querySelector('.source-library-workspace'));
            });
        }
        const count = root.querySelector('[data-source-count]');
        const list = root.querySelector('[data-source-results]');
        const preview = root.querySelector('.evidence-preview');
        const queryInput = root.querySelector('[data-source-query]');
        const statusButtons = root.querySelectorAll('[data-source-filter]');
        const readerOpen = () => root.hasAttribute('data-source-reading');
        const rowFor = (id) => [...list.querySelectorAll('[data-source-id]')].find(row => row.dataset.sourceId === id);
        function updatePreview(source, animate) {
            preview.querySelector('.source-preview-content').outerHTML = readingPreview(source, files, animate);
            preview.scrollTop = 0;
            syncMotion(root);
        }
        function updateResults() {
            const rows = rowsFor(sources, study);
            const current = currentSource(rows);
            count.textContent = countText(rows);
            list.innerHTML = results(rows, current, sources.length > 0);
            listScrollTop = list.scrollTop = 0;
            updatePreview(current);
        }
        function showSource(source, button, stacked) {
            select(source);
            list.querySelector('[aria-current="true"]')?.setAttribute('aria-current', 'false');
            button.setAttribute('aria-current', 'true');
            if (stacked) {
                if (!readerOpen()) {
                    listScrollTop = list.scrollTop;
                    windowScrollTop = window.scrollY;
                }
                root.setAttribute('data-source-reading', '');
            }
            updatePreview(source, true);
            if (stacked) {
                window.scrollTo(0, 0);
                preview.querySelector('h3')?.focus({ preventScroll: true });
            }
        }
        function restoreLibrary() {
            if (!readerOpen())
                return;
            root.removeAttribute('data-source-reading');
            (rowFor(selectedId) || queryInput).focus({ preventScroll: true });
            list.scrollTop = listScrollTop;
            window.scrollTo(0, windowScrollTop);
        }
        function returnToLibrary() {
            if (history.state?.readingSource)
                history.back();
            else
                restoreLibrary();
        }
        if (navigationListener)
            window.removeEventListener('popstate', navigationListener);
        navigationListener = event => {
            if (!root.isConnected || view !== 'sources' || paperId)
                return;
            const id = event.state?.readingSource;
            const button = id && rowFor(id);
            const source = button && sources.find(item => String(item.id) === id);
            if (source)
                showSource(source, button, orbitalLibraryIsStacked(root));
            else
                restoreLibrary();
        };
        window.addEventListener('popstate', navigationListener);
        list.scrollTop = listScrollTop;
        list.addEventListener('scroll', () => {
            if (!readerOpen())
                listScrollTop = list.scrollTop;
        }, { passive: true });
        syncMotion(root);
        queryInput.addEventListener('input', event => {
            query = event.target.value;
            updateResults();
        });
        root.querySelector('[data-source-study]')?.addEventListener('change', event => {
            research = event.target.value;
            updateResults();
        });
        root.querySelector('[data-source-order]').addEventListener('change', event => {
            order = event.target.value;
            updateResults();
        });
        root.addEventListener('keydown', event => {
            if (event.key === 'Escape' && readerOpen() && orbitalLibraryIsStacked(root))
                returnToLibrary();
        });
        root.addEventListener('click', event => {
            const button = event.target.closest('button');
            if (!button)
                return;
            if (button.hasAttribute('data-add-source'))
                return openEditor();
            if (button.hasAttribute('data-source-back'))
                return returnToLibrary();
            if (button.hasAttribute('data-source-filter')) {
                readingStatus = button.dataset.sourceFilter;
                statusButtons.forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
                updateResults();
                return;
            }
            if (button.hasAttribute('data-source-section')) {
                const source = sources.find(record => String(record.id) === selectedId);
                if (!source)
                    return;
                section = button.dataset.sourceSection;
                preview.querySelectorAll('[data-source-section]').forEach(tab => tab.setAttribute('aria-pressed', String(tab === button)));
                preview.querySelector('#source-reading-content').innerHTML = readingBody(source, files);
                return;
            }
            if (button.hasAttribute('data-source-motion')) {
                motionOverride = !(motionOverride ?? motionPreference.matches);
                syncMotion(root);
                return;
            }
            const id = button.dataset.editSource ?? button.dataset.openSource ?? button.dataset.sourceId;
            if (id === undefined)
                return;
            const source = sources.find(record => String(record.id) === id);
            if (!source)
                return;
            if (button.hasAttribute('data-edit-source'))
                return openEditor(source.id);
            if (button.hasAttribute('data-open-source'))
                return openPreview(button, source);
            const stacked = orbitalLibraryIsStacked(root);
            if (stacked && history.state?.readingSource !== id)
                history.pushState({ readingSource: id }, '');
            showSource(source, button, stacked);
        });
    }
    return { render, bind };
})();
schemas.sources.push(['verification', 'מצב אימות המקור', ['טרם אומת', 'אימות חלקי', 'מאומת']], ['checked', 'מועד אימות', 'date'], ['verificationNotes', 'מה אומת ומגבלות הבדיקה', 'text']);
