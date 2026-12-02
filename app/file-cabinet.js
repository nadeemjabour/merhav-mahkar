Object.assign(window.MerhavMessages ||= {}, {
  'מסמכי המחקר וגרסאות קודמות, עם שיוך למחקר ולפרק.': ['Research documents and earlier versions, linked to studies and chapters.', 'ملفات البحث والإصدارات السابقة، مرتبطة بالأبحاث والفصول.'],
  'ייצוא גרסה חדשה': ['Export a new version', 'تصدير إصدار جديد']
});

const fileCabinet = (() => {
  const states = new Map();
  const filterFields = ['paper', 'chapter', 'type', 'version', 'date'];

  function stateFor(scope) {
    if (!states.has(scope)) {
      states.set(scope, { name:'', paper:'', chapter:'', type:'', version:'', date:'', selected:'', showInternal:false });
    }
    return states.get(scope);
  }

  function visibleFiles({files, scope}, state) {
    return files.filter(file => (!scope || file.paperId === scope) &&
      (!file.sensitive || (scope && state.showInternal)));
  }

  function extension(file) {
    return file.name?.includes('.') ? file.name.split('.').pop().toLowerCase() : 'none';
  }

  function fileKey(file) {
    // Chapter exports share an identity across revisions. Each uploaded attachment has its own identity.
    if (file.generated && file.paperId && file.chapterId && file.category === 'טיוטות ופרקים') {
      return JSON.stringify(['export', file.paperId, file.chapterId, file.format || extension(file)]);
    }
    return JSON.stringify(['file', file.id]);
  }

  function paperName(papers, id) {
    return id ? papers.find(paper => paper.id === id)?.title || uiText('כללי') : uiText('אזור כללי');
  }

  function sizeLabel(bytes) {
    if (!Number.isFinite(Number(bytes)) || bytes == null) return '—';
    const n = Number(bytes);
    const unit = n >= 1048576 ? 'MB' : n >= 1024 ? 'KB' : 'B';
    const divisor = { MB:1048576, KB:1024, B:1 }[unit];
    return new Intl.NumberFormat(uiLocale(), {maximumFractionDigits:1}).format(n / divisor) + ' ' + unit;
  }

  function versionLabel(file) {
    return uiText(file.latest === false ? 'גרסה קודמת' : file.latest === true ? 'עדכנית' : 'לא הוזן');
  }

  function formatCount(count) {
    return new Intl.NumberFormat(uiLocale()).format(count);
  }

  function versionCount(count) {
    const number = formatCount(count);
    const language = uiLocale().split('-')[0];
    if (language === 'en') return `${number} ${count === 1 ? 'version' : 'versions'}`;
    if (language === 'ar') return count === 1 ? 'إصدار واحد' : count === 2 ? 'إصداران' : `${number} إصدارات`;
    return count === 1 ? 'גרסה אחת' : `${number} גרסאות`;
  }

  function cabinetIcon(name) {
    const paths = {
      search:'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0m-1.5 4.5 5 5',
      layers:'m12 3 9 5-9 5-9-5zm-9 9 9 5 9-5M3 16l9 5 9-5',
      upload:'M12 16V4m-4 4 4-4 4 4M5 14v6h14v-6',
      download:'M12 4v12m-4-4 4 4 4-4M5 18v2h14v-2'
    };
    return `<svg class="cab-icon cab-icon-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
  }

  function controls() {
    return `<div class="cab-actions"><button class="cab-primary orbital-library-primary" type="button" data-cab-action="upload">${cabinetIcon('upload')}${uiText('צירוף קובץ')}</button>
      <button type="button" data-cab-action="folder">${workspaceIcon('files')}${uiText('העלאת תיקייה')}</button></div>`;
  }

  function hero(scope, state) {
    const heading = scope ? 'h3' : 'h1';
    return `<div class="orbital-library-hero">
      <div class="orbital-library-copy">
        <${heading}>${uiText('קבצים וגרסאות')}</${heading}>
        <p>${uiText('מסמכי המחקר וגרסאות קודמות, עם שיוך למחקר ולפרק.')}</p>
        <div class="cab-toolbar">${controls()}${privateToggle(scope, state)}</div>
      </div>
      <div class="orbital-library-art cab-art" aria-hidden="true">
        <div class="cab-folio">
          <span class="cab-orbit cab-orbit-main"></span><span class="cab-orbit cab-orbit-secondary"></span>
          <span class="cab-folio-shadow"></span>
          <span class="cab-sheet cab-sheet-back"></span><span class="cab-sheet cab-sheet-middle"></span>
          <span class="cab-sheet cab-sheet-front"><i></i><i></i><i></i></span>
        </div>
      </div>
    </div>`;
  }

  function privateToggle(scope, state) {
    return scope ? `<button type="button" class="cab-private" aria-pressed="${state.showInternal}" data-cab-action="internal">${uiText(state.showInternal ? 'הסתרת חומרים פנימיים' : 'הצגת חומרים פנימיים')}</button>` : '';
  }

  function filterSelect(key, label, all, options, state) {
    return `<label><span>${esc(uiText(label))}</span><select data-field="${key}">
      <option value="">${uiText(all)}</option>${options.map(([value, text]) =>
        `<option value="${esc(value)}" ${value === state[key] ? 'selected' : ''}>${esc(text)}</option>`).join('')}</select></label>`;
  }

  function filterCount(state) {
    return filterFields.filter(key => state[key]).length || '';
  }

  function content(data, state) {
    const files = visibleFiles(data, state);
    const {scope, papers, chapters} = data;
    const availableTypes = new Set(files.map(extension));
    const linkedChapters = new Set(files.map(file => file.chapterId));
    if (state.type && !availableTypes.has(state.type)) state.type = '';
    if (state.chapter && !linkedChapters.has(state.chapter)) state.chapter = '';
    const types = [...availableTypes].sort().map(ext => [ext, ext === 'none' ? uiText('ללא סיומת') : ext.toUpperCase()]);
    const studyFilter = scope ? '' : filterSelect('paper', 'מאמר', 'כל המאמרים',
      [['general', uiText('קבצים כלליים')], ...papers.map(paper => [paper.id, paper.title])], state);
    const typeFilter = filterSelect('type', 'סוג קובץ', 'כל סוגי הקבצים', types, state);
    const filters = [
      filterSelect('chapter', 'פרק', 'כל הפרקים', chapters.filter(chapter => linkedChapters.has(chapter.id)).map(chapter => [chapter.id, chapter.title]), state),
      filterSelect('version', 'גרסה', 'כל הגרסאות', [['current', uiText('עדכנית')], ['previous', uiText('גרסה קודמת')]], state),
      `<label>${uiText('תאריך')}<input type="date" data-field="date" value="${esc(state.date)}"></label>`
    ].join('');
    const result = results(data, state);
    return `${hero(scope, state)}
      <div id="cab-results" class="cab-browse"><div class="cab-columns orbital-library-columns">
        <section class="cab-index orbital-library-surface" aria-labelledby="cab-index-title">
          <div class="cab-index-header">
            <h2 id="cab-index-title">${uiText('הקבצים שלי')} <span data-cab-count role="status">${formatCount(result.count)}</span></h2>
            <div class="cab-search${scope ? ' cab-scoped-search' : ''}">
              <label class="cab-query">${cabinetIcon('search')}
                <input type="search" dir="auto" data-field="name" value="${esc(state.name)}" aria-label="${esc(uiText('חיפוש לפי שם קובץ'))}" placeholder="${esc(uiText('חיפוש לפי שם קובץ'))}" autocomplete="off">
              </label>
              ${studyFilter ? `<div class="cab-study">${studyFilter}</div>` : ''}
              <div class="cab-type">${typeFilter}</div>
              <details class="cab-filters"><summary>${uiText('סינון')} <span data-filter-count>${filterCount(state)}</span></summary><div>${filters}<button type="button" data-cab-action="reset">${uiText('ניקוי סינון')}</button></div></details>
            </div>
          </div>
          <div data-cab-list>${result.list}</div>
        </section>
        <section class="cab-inspector orbital-library-surface orbital-library-detail" aria-label="${uiText('פרטי הקובץ')}" tabindex="-1">${result.detail}</section>
      </div></div>`;
  }

  function render(data) {
    return `<section class="file-cabinet orbital-library-workspace">${content(data, stateFor(data.scope))}</section>`;
  }

  function matchesFilters(file, state, term) {
    if (state.paper && (state.paper === 'general' ? file.paperId : file.paperId !== state.paper)) return false;
    if (state.chapter && file.chapterId !== state.chapter) return false;
    if (state.date && file.date?.slice(0,10) !== state.date) return false;
    if (state.type && extension(file) !== state.type) return false;
    if (state.version && file.latest !== (state.version === 'current')) return false;
    return !term || String(file.name || '').normalize().toLocaleLowerCase().includes(term);
  }

  function formatMark(file) {
    const type = extension(file);
    const label = type === 'docx' ? 'Word' : type === 'none' || type.length > 5 ? '' : type.toUpperCase();
    return `<span class="cab-mark" data-format="${esc(type)}" aria-hidden="true">${label ? esc(label) : workspaceIcon('papers')}</span>`;
  }

  function results(data, state) {
    const files = visibleFiles(data, state).sort((a,b) =>
      String(b.date || '').localeCompare(String(a.date || '')) || Number(b.latest === true) - Number(a.latest === true));
    const families = new Map();
    const matches = new Map();
    const term = state.name.trim().normalize().toLocaleLowerCase();
    for (const file of files) {
      const key = fileKey(file);
      if (!families.has(key)) families.set(key, []);
      families.get(key).push(file);
      if (!matches.has(key) && matchesFilters(file, state, term)) matches.set(key, file);
    }

    if (!matches.size) return {
      count:0,
      list:files.length
        ? `<div class="cab-nothing"><p role="status">${uiText('לא נמצאו קבצים מתאימים')}</p><button type="button" data-cab-action="reset">${uiText('ניקוי סינון')}</button></div>`
        : `<div class="cab-nothing"><h3>${uiText('הוסיפו את הקובץ הראשון')}</h3><p>${uiText('גררו לכאן קובץ, או בחרו תיקייה שלמה. בזמן ההעלאה אפשר לשייך את החומר למחקר ולפרק.')}</p><small>${uiText('עד 50MB לקובץ')}</small></div>`,
      detail:`<div class="cab-detail-head"><h2>${cabinetIcon('layers')}${uiText('היסטוריית גרסאות')}</h2></div><div class="cab-nothing"><p>${uiText('בחרו קובץ מהרשימה כדי לראות את היסטוריית הגרסאות שלו.')}</p></div>`
    };

    const selected = files.find(file => file.id === state.selected);
    const chosen = selected && matches.has(fileKey(selected)) ? selected : matches.values().next().value;
    const chosenKey = fileKey(chosen);
    state.selected = chosen.id;
    const rows = Array.from(matches, ([key, file]) =>
      `<li><button type="button" class="cab-file" data-file="${esc(file.id)}" aria-pressed="${chosenKey === key}">
        ${formatMark(file)}
        <span class="cab-file-title"><strong><bdi>${esc(file.name)}</bdi></strong><small><bdi>${esc(paperName(data.papers, file.paperId))}</bdi></small></span>
        <span class="cab-file-side"><small class="cab-file-date"><bdi>${esc(date(file.date))}</bdi></small><span class="cab-version-count">${esc(versionCount(families.get(key).length))}</span></span>
      </button></li>`).join('');
    return {count:matches.size, list:`<ul class="cab-file-list">${rows}</ul>`, detail:fileDetail(chosen, families.get(chosenKey), data)};
  }

  function fileDetail(file, versions, {papers, chapters}) {
    const chapterOptions = chapters.filter(chapter => chapter.paperId === file.paperId).sort((a,b) => a.order - b.order);
    const context = [paperName(papers, file.paperId), chapterOptions.find(chapter => chapter.id === file.chapterId)?.title]
      .filter(Boolean).map(value => `<bdi>${esc(value)}</bdi>`).join(' · ');
    const chosenNumber = formatCount(versions.length - versions.findIndex(version => version.id === file.id));
    const type = extension(file);
    const exportFormat = file.format || type;
    const canExport = file.generated && file.category === 'טיוטות ופרקים' &&
      ['md', 'docx'].includes(exportFormat) && file.paperId &&
      (file.chapterId === 'full' || chapterOptions.some(chapter => chapter.id === file.chapterId));
    const list = versions.map((version,index) => {
      const number = formatCount(versions.length - index);
      const timestamp = new Date(version.date);
      const time = Number.isFinite(timestamp.getTime()) ? timestamp.toLocaleTimeString(uiLocale(), {hour:'2-digit',minute:'2-digit'}) : '';
      return `<li><button type="button" data-file="${esc(version.id)}" aria-pressed="${version.id === file.id}" data-latest="${version.latest === true}" title="${esc(version.name)}">
        <span class="cab-version-pin" aria-hidden="true"></span>
        <span class="cab-version-info"><b>${uiText('גרסה')} ${number}</b>
          <small><bdi>${esc(date(version.date))}</bdi>${time ? ` · <bdi>${esc(time)}</bdi>` : ''}</small>
        </span>
        <span class="cab-version-label">${esc(versionLabel(version))}</span>
      </button></li>`;
    }).join('');
    return `<div class="cab-detail-head cab-selected-file">
        <div><h2 class="cab-name"><bdi>${esc(file.name)}</bdi></h2><p>${context}</p></div>
        ${formatMark(file)}
      </div>
      <div class="cab-detail-body">
        <div class="cab-history-head">
          <h3>${uiText('היסטוריית גרסאות')}</h3>
          ${canExport ? `<button type="button" data-cab-action="export" data-id="${esc(file.id)}">${cabinetIcon('layers')}${uiText('ייצוא גרסה חדשה')}</button>` : ''}
        </div>
        <ol class="cab-history" aria-label="${esc(uiText('היסטוריית גרסאות'))}">${list}</ol>
        <div class="cab-version-summary">
          <div role="status"><b>${uiText('גרסה')} ${chosenNumber}</b>
            <span><bdi>${esc(type === 'none' ? uiText('קובץ') : type.toUpperCase())}</bdi> · <bdi>${esc(sizeLabel(file.size))}</bdi></span>
          </div>
          <a class="cab-download" href="/api/file/${encodeURIComponent(file.id)}" download>${cabinetIcon('download')}${uiText('הורדת הקובץ')}</a>
        </div>
        <div class="cab-assign"><label>${uiText('פרק')}
          <select class="file-chapter-select" aria-label="${esc(uiText('פרק עבור') + ' ' + file.name)}" data-assign-chapter="${esc(file.id)}" ${file.paperId ? '' : 'disabled'}>
            <option value="">${uiText('ללא שיוך לפרק')}</option>${chapterOptions.map(chapter =>
              `<option value="${esc(chapter.id)}" ${chapter.id === file.chapterId ? 'selected' : ''}>${esc((chapter.parentId ? '↳ ' : '') + chapter.title)}</option>`).join('')}
          </select></label>
          <button type="button" data-cab-action="assign" data-id="${esc(file.id)}">${uiText('שינוי מאמר')}</button>
        </div>
        <dl class="cab-metadata"><div><dt>${uiText('קטגוריה')}</dt><dd dir="auto">${esc(uiText(file.category || 'לא הוזן'))}</dd></div>
          ${file.relativePath ? `<div><dt>${uiText('תיקייה')}</dt><dd dir="auto">${esc(file.relativePath)}</dd></div>` : ''}
        </dl>
      </div>`;
  }

  function bind(root, data, actions) {
    const state = stateFor(data.scope);
    const selectedPaper = () => data.scope || (state.paper === 'general' ? '' : state.paper);
    const updateResults = () => {
      const {count,list,detail} = results(data, state);
      root.querySelector('[data-cab-list]').innerHTML = list;
      root.querySelector('.cab-inspector').innerHTML = detail;
      root.querySelector('[data-cab-count]').textContent = formatCount(count);
      root.querySelector('[data-filter-count]').textContent = filterCount(state);
    };
    const setFilter = control => {
      state[control.dataset.field] = control.value;
      state.selected = '';
      updateResults();
    };

    root.addEventListener('input', ({target}) => {
      if (target.dataset.field === 'name') setFilter(target);
    });
    root.addEventListener('change', ({target}) => {
      if (filterFields.includes(target.dataset.field)) setFilter(target);
      if (target.dataset.assignChapter) actions.assignChapter(target.dataset.assignChapter, target.value);
    });
    root.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button || !root.contains(button)) return;
      switch (button.dataset.cabAction) {
        case 'upload': actions.upload(selectedPaper()); return;
        case 'folder': actions.uploadFolder(selectedPaper()); return;
        case 'assign': actions.assign(button.dataset.id); return;
        case 'export': {
          const file = visibleFiles(data, state).find(item => item.id === button.dataset.id);
          if (file) actions.export(file.format || extension(file), file.chapterId === 'full' ? '' : file.chapterId, file.paperId);
          return;
        }
        case 'internal':
          state.showInternal = !state.showInternal;
          root.innerHTML = content(data, state);
          root.querySelector('.cab-private').focus();
          return;
        case 'reset':
          for (const control of root.querySelectorAll('[data-field]')) {
            state[control.dataset.field] = control.value = '';
          }
          for (const key of filterFields) state[key] = '';
          state.selected = '';
          updateResults();
          root.querySelector('[data-field="name"]').focus({preventScroll:true});
          return;
      }
      if (button.dataset.file) {
        const inHistory = Boolean(button.closest('.cab-history'));
        state.selected = button.dataset.file;
        updateResults();
        const rows = inHistory ? '.cab-history' : '.cab-file-list';
        const inspector = root.querySelector('.cab-inspector');
        if (!inHistory) inspector.scrollTop = 0;
        if (!inHistory && orbitalLibraryIsStacked(root)) {
          inspector.focus({preventScroll:true});
          inspector.scrollIntoView({block:'start'});
        } else root.querySelector(`${rows} [aria-pressed="true"]`)?.focus({preventScroll:true});
      }
    });
    root.addEventListener('dragover', event => {
      if (!Array.from(event.dataTransfer.types).includes('Files')) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
      root.classList.add('cab-dragging');
    });
    root.addEventListener('dragleave', event => {
      if (!root.contains(event.relatedTarget)) root.classList.remove('cab-dragging');
    });
    root.addEventListener('drop', event => {
      event.preventDefault();
      root.classList.remove('cab-dragging');
      const transfer = event.dataTransfer;
      if (Array.from(transfer.items || []).some(item => item.webkitGetAsEntry?.()?.isDirectory)) {
        actions.uploadFolder(selectedPaper());
        return;
      }
      if (transfer.files.length !== 1) return actions.error(uiText('גררו קובץ אחד או בחרו העלאת תיקייה.'));
      if (transfer.files[0].size > attachmentLimit) return actions.error(uiText('עד 50MB לקובץ'));
      actions.upload(selectedPaper(), transfer.files[0]);
    });
  }

  function hideInternal(scope) {
    if (states.has(scope)) states.get(scope).showInternal = false;
  }

  return {render, bind, hideInternal};
})();
