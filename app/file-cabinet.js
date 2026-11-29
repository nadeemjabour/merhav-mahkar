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

  function fileMark(file) {
    const ext = extension(file);
    const label = ext === 'none' ? uiText('קובץ') : ext.toUpperCase();
    return `<span class="cab-mark" aria-hidden="true"><b>${esc(label.slice(0,7))}</b></span>`;
  }

  function controls() {
    return `<div class="cab-actions"><button class="cab-primary" type="button" data-cab-action="upload">${workspaceIcon('files')} ${uiText('＋ צירוף קובץ')}</button>
      <button type="button" data-cab-action="folder">${uiText('העלאת תיקייה')}</button></div>`;
  }

  function privateToggle(scope, state) {
    return scope ? `<button type="button" class="cab-private" aria-pressed="${state.showInternal}" data-cab-action="internal">${uiText(state.showInternal ? 'הסתרת חומרים פנימיים' : 'הצגת חומרים פנימיים')}</button>` : '';
  }

  function filterSelect(key, label, all, options, state) {
    return `<label>${uiText(label)}<select data-field="${key}">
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
    if (!files.length) return `<div class="cab-first">
      <div class="cab-first-copy"><h2>${uiText('הוסיפו את הקובץ הראשון')}</h2>
      <p>${uiText('גררו לכאן קובץ, או בחרו תיקייה שלמה. בזמן ההעלאה אפשר לשייך את החומר למחקר ולפרק.')}</p>
      ${controls()}<small>${uiText('עד 50MB לקובץ')}</small></div>
      <div class="cab-illustration" aria-hidden="true"><div class="cab-drawing"><i class="cab-folder-back"></i><i class="cab-sheet-one"></i><i class="cab-sheet-two"></i><i class="cab-folder-front"></i></div></div></div>${privateToggle(scope, state)}`;

    const types = [...availableTypes].sort().map(ext => [ext, ext === 'none' ? uiText('ללא סיומת') : ext.toUpperCase()]);
    const filters = [
      scope ? '' : filterSelect('paper', 'מאמר', 'כל המאמרים', [['general', uiText('קבצים כלליים')], ...papers.map(paper => [paper.id, paper.title])], state),
      filterSelect('chapter', 'פרק', 'כל הפרקים', chapters.filter(chapter => linkedChapters.has(chapter.id)).map(chapter => [chapter.id, chapter.title]), state),
      filterSelect('type', 'סוג קובץ', 'כל סוגי הקבצים', types, state),
      filterSelect('version', 'גרסה', 'כל הגרסאות', [['current', uiText('עדכנית')], ['previous', uiText('גרסה קודמת')]], state),
      `<label>${uiText('תאריך')}<input type="date" data-field="date" value="${esc(state.date)}"></label>`
    ].join('');
    return `<div class="cab-tools">${controls()}${privateToggle(scope, state)}</div>
      <div class="cab-browse"><div class="cab-search"><label>${uiText('חיפוש לפי שם קובץ')}<input type="search" dir="auto" data-field="name" value="${esc(state.name)}"></label>
      <details class="cab-filters"><summary>${uiText('סינון')} <span data-filter-count>${filterCount(state)}</span></summary><div>${filters}<button type="button" data-cab-action="reset">${uiText('ניקוי סינון')}</button></div></details></div>
      <div id="cab-results">${results(data, state)}</div></div>`;
  }

  function render(data) {
    return `<section class="file-cabinet">${content(data, stateFor(data.scope))}</section>`;
  }

  function matchesFilters(file, state, term) {
    if (state.paper && (state.paper === 'general' ? file.paperId : file.paperId !== state.paper)) return false;
    if (state.chapter && file.chapterId !== state.chapter) return false;
    if (state.date && file.date?.slice(0,10) !== state.date) return false;
    if (state.type && extension(file) !== state.type) return false;
    if (state.version && file.latest !== (state.version === 'current')) return false;
    return !term || String(file.name || '').normalize().toLocaleLowerCase().includes(term);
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

    if (!matches.size) return `<div class="cab-nothing" role="status"><h3>${uiText('לא נמצאו קבצים מתאימים')}</h3><button type="button" data-cab-action="reset">${uiText('ניקוי סינון')}</button></div>`;

    const selected = files.find(file => file.id === state.selected);
    const chosen = selected && matches.has(fileKey(selected)) ? selected : matches.values().next().value;
    const chosenKey = fileKey(chosen);
    state.selected = chosen.id;
    const rows = Array.from(matches, ([key, file]) =>
      `<button type="button" class="cab-file" data-file="${esc(file.id)}" aria-pressed="${chosenKey === key}">
        ${fileMark(file)}<span class="cab-file-title"><strong dir="auto">${esc(file.name)}</strong><small dir="auto">${esc(paperName(data.papers, file.paperId))}</small></span>
        <span class="cab-file-date">${esc(date(file.date))}</span></button>`).join('');
    return `<div class="cab-columns"><div class="cab-index"><div class="cab-section-title"><h3>${uiText('הקבצים שלי')}</h3><span>${matches.size}</span></div>${rows}</div>
      <section class="cab-inspector" aria-label="${uiText('פרטי הקובץ')}" tabindex="-1">${fileDetail(chosen, families.get(chosenKey), data)}</section></div>`;
  }

  function fileDetail(file, versions, {papers, chapters}) {
    const details = [
      ['מאמר', paperName(papers, file.paperId)], ['קטגוריה', uiText(file.category || 'לא הוזן')],
      ['תאריך', date(file.date)], ['נפח', sizeLabel(file.size)]
    ];
    if (file.relativePath) details.push(['תיקייה', file.relativePath]);
    const chapterOptions = chapters.filter(chapter => chapter.paperId === file.paperId).sort((a,b) => a.order - b.order);
    return `<div class="cab-section-title"><h3>${uiText('פרטי הקובץ')}</h3><span>${esc(versionLabel(file))}</span></div>
      <h4 class="cab-name" dir="auto">${esc(file.name)}</h4>
      <a class="cab-download" href="/api/file/${encodeURIComponent(file.id)}" download>${uiText('הורדת הקובץ')} ↓</a>
      <dl class="cab-metadata">${details.map(([label,value]) => `<div><dt>${esc(uiText(label))}</dt><dd dir="auto">${esc(value)}</dd></div>`).join('')}</dl>
      <div class="cab-assign"><label>${uiText('פרק')}
      <select class="file-chapter-select" aria-label="${esc(uiText('פרק עבור') + ' ' + file.name)}" data-assign-chapter="${esc(file.id)}" ${file.paperId ? '' : 'disabled'}>
      <option value="">${uiText('ללא שיוך לפרק')}</option>${chapterOptions.map(chapter =>
        `<option value="${esc(chapter.id)}" ${chapter.id === file.chapterId ? 'selected' : ''}>${esc((chapter.parentId ? '↳ ' : '') + chapter.title)}</option>`).join('')}</select></label>
      <button type="button" data-cab-action="assign" data-id="${esc(file.id)}">${uiText('שינוי מאמר')}</button></div>
      ${versions.length > 1 ? `<h4>${uiText('היסטוריית גרסאות')}</h4><ol class="cab-history">${versions.map(version =>
        `<li><button type="button" data-file="${esc(version.id)}" aria-pressed="${version.id === file.id}"><b dir="auto">${esc(version.name)}</b><small>${esc(date(version.date))} · ${esc(versionLabel(version))}</small></button></li>`).join('')}</ol>` : ''}`;
  }

  function bind(root, data, actions) {
    const state = stateFor(data.scope);
    const selectedPaper = () => data.scope || (state.paper === 'general' ? '' : state.paper);
    const updateResults = () => {
      root.querySelector('#cab-results').innerHTML = results(data, state);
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
        state.selected = button.dataset.file;
        updateResults();
        root.querySelector('.cab-inspector')?.focus({preventScroll:!window.matchMedia('(max-width:800px)').matches});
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
