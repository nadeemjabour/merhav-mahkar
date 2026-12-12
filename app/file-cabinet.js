// Generated from app/file-cabinet.ts by npm run compile.
Object.assign(window.MerhavMessages ||= {}, {
    'בחרו קובץ מהרשימה כדי לראות את היסטוריית הגרסאות שלו.': ['Choose a file to see its version history.', 'اختاروا ملفًا للاطّلاع على سجل إصداراته.'],
    'מיקום': ['Location', 'الموقع'],
    'כל הקבצים': ['All files', 'جميع الملفات'],
    'מסמכי המחקר וגרסאות קודמות, עם שיוך למחקר ולפרק.': ['Research documents and earlier versions, linked to studies and chapters.', 'ملفات البحث والإصدارات السابقة، مرتبطة بالأبحاث والفصول.'],
    'ייצוא גרסה חדשה': ['Export a new version', 'تصدير إصدار جديد'],
    'העלאת קובץ': ['Upload file', 'رفع ملف'],
    'הוספת גרסה': ['Add version', 'إضافة إصدار'],
    'שמירת גרסה': ['Save version', 'حفظ الإصدار'],
    'פתיחת גרסה': ['Open version', 'فتح الإصدار'],
    'גרסת הקובץ נשמרה': ['File version saved', 'تم حفظ إصدار الملف'],
    'חזרה לקבצים': ['Back to files', 'العودة إلى الملفات'],
    'שיוך ופרטי הקובץ': ['File details and associations', 'تفاصيل الملف والارتباطات'],
    'הורדת הגרסה': ['Download version', 'تنزيل الإصدار'],
    'טוען תצוגה מקדימה…': ['Loading preview…', 'جارٍ تحميل المعاينة…'],
    'אפשר להוריד את הגרסה ולפתוח אותה במכשיר.': ['Download this version to open it on your device.', 'يمكنك تنزيل هذا الإصدار وفتحه على جهازك.']
});
const fileCabinet = (() => {
    const states = new Map();
    const filterFields = ['paper', 'chapter', 'type', 'version', 'date'];
    let libraryState;
    let libraryStudy;
    function freshState() {
        return { name: '', paper: '', chapter: '', type: '', version: '', date: '', selected: '',
            showInternal: false, reading: false, listTop: 0, windowTop: 0, openerId: '' };
    }
    function stateFor({ scope, study }) {
        if (study !== undefined) {
            if (!libraryState || study !== libraryStudy) {
                libraryStudy = study;
                libraryState = freshState();
            }
            return libraryState;
        }
        if (!states.has(scope))
            states.set(scope, freshState());
        return states.get(scope);
    }
    function fileStudy(file, chapters) {
        return file.paperId || (file.chapterId && chapters.find(chapter => chapter.id === file.chapterId)?.paperId) || '';
    }
    function visibleFiles({ files, scope, study, chapters }, state) {
        const filterStudy = scope || study;
        return files.filter(file => (!filterStudy || fileStudy(file, chapters) === filterStudy) &&
            (!file.sensitive || (scope && state.showInternal)));
    }
    function extension(file) {
        return file.name?.includes('.') ? file.name.split('.').pop().toLowerCase() : 'none';
    }
    function fileKey(file) {
        // Attachments use an explicit identity; chapter exports retain their existing family.
        if (file.versionGroupId)
            return JSON.stringify(['file', file.versionGroupId]);
        if (file.generated && file.paperId && file.chapterId && file.category === 'טיוטות ופרקים') {
            return JSON.stringify(['export', file.paperId, file.chapterId, file.format || extension(file)]);
        }
        return JSON.stringify(['file', file.id]);
    }
    function paperName(papers, id) {
        return id ? papers.find(paper => paper.id === id)?.title || uiText('כללי') : uiText('אזור כללי');
    }
    function sizeLabel(bytes) {
        if (!Number.isFinite(Number(bytes)) || bytes == null)
            return '—';
        const n = Number(bytes);
        const unit = n >= 1048576 ? 'MB' : n >= 1024 ? 'KB' : 'B';
        const divisor = { MB: 1048576, KB: 1024, B: 1 }[unit];
        return new Intl.NumberFormat(uiLocale(), { maximumFractionDigits: 1 }).format(n / divisor) + ' ' + unit;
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
        if (language === 'en')
            return `${number} ${count === 1 ? 'version' : 'versions'}`;
        if (language === 'ar')
            return count === 1 ? 'إصدار واحد' : count === 2 ? 'إصداران' : `${number} إصدارات`;
        return count === 1 ? 'גרסה אחת' : `${number} גרסאות`;
    }
    function cabinetIcon(name) {
        const paths = {
            search: 'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0m-1.5 4.5 5 5',
            layers: 'm12 3 9 5-9 5-9-5zm-9 9 9 5 9-5M3 16l9 5 9-5',
            upload: 'M12 16V4m-4 4 4-4 4 4M5 14v6h14v-6',
            download: 'M12 4v12m-4-4 4 4 4-4M5 18v2h14v-2'
        };
        return `<svg class="cab-icon cab-icon-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
    }
    function controls() {
        return `<div class="cab-actions"><button class="cab-primary orbital-library-primary" type="button" data-cab-action="upload">${cabinetIcon('upload')}${uiText('העלאת קובץ')}</button>
      <button type="button" data-cab-action="folder">${workspaceIcon('files')}${uiText('העלאת תיקייה')}</button></div>`;
    }
    function heading(scope, state) {
        const level = scope ? 'h3' : 'h1';
        return `<div class="cab-topline">
      <${level}>${uiText('קבצים וגרסאות')}</${level}>
      <div class="cab-toolbar">${controls()}${privateToggle(scope, state)}</div>
    </div>`;
    }
    function fileArt(file) {
        const type = extension(file);
        return `<div class="cab-art" aria-hidden="true">
      <div class="cab-folio">
        <span class="cab-orbit cab-orbit-secondary"></span>
        <span class="cab-folio-shadow"></span>
        <span class="cab-sheet cab-sheet-back"></span><span class="cab-sheet cab-sheet-middle"></span>
        <span class="cab-sheet cab-sheet-front"><bdi class="cab-art-format">${type === 'none' ? '' : esc(type.toUpperCase().slice(0, 7))}</bdi><i></i><i></i><i></i></span>
        <span class="cab-orbit cab-orbit-main"><span class="cab-satellite"></span></span>
      </div>
    </div>`;
    }
    function privateToggle(scope, state) {
        return scope ? `<button type="button" class="cab-private" aria-pressed="${state.showInternal}" data-cab-action="internal">${uiText(state.showInternal ? 'הסתרת חומרים פנימיים' : 'הצגת חומרים פנימיים')}</button>` : '';
    }
    function filterSelect(key, label, all, options, state) {
        return `<label><span>${esc(uiText(label))}</span><select data-field="${key}">
      <option value="">${uiText(all)}</option>${options.map(([value, text]) => `<option value="${esc(value)}" ${value === state[key] ? 'selected' : ''}>${esc(text)}</option>`).join('')}</select></label>`;
    }
    function filterCount(state) {
        return filterFields.filter(key => state[key]).length || '';
    }
    function content(data, state) {
        const files = visibleFiles(data, state);
        const { scope, study, papers, chapters } = data;
        const availableTypes = new Set(files.map(extension));
        const linkedChapters = new Set(files.map(file => file.chapterId));
        if (state.type && !availableTypes.has(state.type))
            state.type = '';
        if (state.chapter && !linkedChapters.has(state.chapter))
            state.chapter = '';
        const types = [...availableTypes].sort().map(ext => [ext, ext === 'none' ? uiText('ללא סיומת') : ext.toUpperCase()]);
        const studyFilter = scope || study !== undefined ? '' : filterSelect('paper', 'מאמר', 'כל המאמרים', [['general', uiText('קבצים כלליים')], ...papers.map(paper => [paper.id, paper.title])], state);
        const typeFilter = filterSelect('type', 'סוג קובץ', 'כל סוגי הקבצים', types, state);
        const filters = [
            study === '' ? filterSelect('paper', 'מיקום', 'כל הקבצים', [['general', uiText('קבצים כלליים')]], state) : '',
            filterSelect('chapter', 'פרק', 'כל הפרקים', chapters.filter(chapter => linkedChapters.has(chapter.id)).map(chapter => [chapter.id, chapter.title]), state),
            filterSelect('version', 'גרסה', 'כל הגרסאות', [['current', uiText('עדכנית')], ['previous', uiText('גרסה קודמת')]], state),
            `<label>${uiText('תאריך')}<input type="date" data-field="date" value="${esc(state.date)}"></label>`
        ].join('');
        const result = results(data, state);
        return `${heading(scope, state)}
      <div id="cab-results" class="cab-browse"><div class="cab-columns orbital-library-columns">
        <section class="cab-inspector orbital-library-surface orbital-library-detail" aria-label="${uiText('פרטי הקובץ')}" tabindex="-1">
          <button type="button" class="cab-back" data-cab-action="back"><span aria-hidden="true"></span>${uiText('חזרה לקבצים')}</button>
          <div class="cab-inspector-content">${result.detail}</div>
        </section>
        <section class="cab-index orbital-library-surface" aria-labelledby="cab-index-title">
          <div class="cab-index-header">
            <h2 id="cab-index-title">${uiText('הקבצים שלי')} <span data-cab-count role="status">${formatCount(result.count)}</span></h2>
            <div class="cab-search${studyFilter ? '' : ' cab-scoped-search'}">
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
      </div></div>`;
    }
    function render(data) {
        const state = stateFor(data);
        const body = content(data, state);
        return `<section class="file-cabinet orbital-library-workspace"${state.reading && state.selected ? ' data-cab-reading' : ''}>${body}</section>`;
    }
    function matchesFilters(file, state, term, chapters) {
        const owner = fileStudy(file, chapters);
        if (state.paper && (state.paper === 'general' ? owner : owner !== state.paper))
            return false;
        if (state.chapter && file.chapterId !== state.chapter)
            return false;
        if (state.date && file.date?.slice(0, 10) !== state.date)
            return false;
        if (state.type && extension(file) !== state.type)
            return false;
        if (state.version && file.latest !== (state.version === 'current'))
            return false;
        return !term || [file.name, file.versionGroupName].some(name => String(name || '').normalize().toLocaleLowerCase().includes(term));
    }
    function formatMark(file) {
        const type = extension(file);
        const label = type === 'docx' ? 'Word' : type === 'none' || type.length > 5 ? '' : type.toUpperCase();
        return `<span class="cab-mark" data-format="${esc(type)}" aria-hidden="true">${label ? esc(label) : workspaceIcon('papers')}</span>`;
    }
    function results(data, state) {
        const files = visibleFiles(data, state).sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')) ||
            (Number(b.versionNumber) || 0) - (Number(a.versionNumber) || 0) ||
            Number(b.latest === true) - Number(a.latest === true));
        const families = new Map();
        const matches = new Map();
        const term = state.name.trim().normalize().toLocaleLowerCase();
        for (const file of files) {
            const key = fileKey(file);
            if (!families.has(key))
                families.set(key, []);
            families.get(key).push(file);
            if (!matches.has(key) && matchesFilters(file, state, term, data.chapters))
                matches.set(key, file);
        }
        if (!matches.size) {
            state.selected = '';
            state.reading = false;
            return {
                count: 0,
                list: files.length
                    ? `<div class="cab-nothing"><p role="status">${uiText('לא נמצאו קבצים מתאימים')}</p><button type="button" data-cab-action="reset">${uiText('ניקוי סינון')}</button></div>`
                    : `<div class="cab-nothing"><h3>${uiText('הוסיפו את הקובץ הראשון')}</h3><p>${uiText('גררו לכאן קובץ, או בחרו תיקייה שלמה. בזמן ההעלאה אפשר לשייך את החומר למחקר ולפרק.')}</p><small>${uiText('עד 50MB לקובץ')}</small></div>`,
                detail: `<div class="cab-detail-head"><h2>${cabinetIcon('layers')}${uiText('היסטוריית גרסאות')}</h2></div><div class="cab-nothing"><p>${uiText('בחרו קובץ מהרשימה כדי לראות את היסטוריית הגרסאות שלו.')}</p></div>`
            };
        }
        const selected = files.find(file => file.id === state.selected);
        const chosen = selected && matches.has(fileKey(selected)) ? selected : matches.values().next().value;
        const chosenKey = fileKey(chosen);
        state.selected = chosen.id;
        const rows = Array.from(matches, ([key, file]) => `<li><button type="button" class="cab-file" data-file="${esc(file.id)}" aria-pressed="${chosenKey === key}">
        ${formatMark(file)}
        <span class="cab-file-title"><strong><bdi>${esc(file.versionGroupName || file.name)}</bdi></strong><small><bdi>${esc(paperName(data.papers, fileStudy(file, data.chapters)))}</bdi></small></span>
        <span class="cab-file-side"><small class="cab-file-date"><bdi>${esc(date(file.date))}</bdi></small><span class="cab-version-count">${esc(versionCount(families.get(key).length))}</span></span>
      </button></li>`).join('');
        return { count: matches.size, list: `<ul class="cab-file-list">${rows}</ul>`, detail: fileDetail(chosen, families.get(chosenKey), data) };
    }
    function fileDetail(file, versions, { papers, chapters }) {
        versions = versions.slice().sort((a, b) => (Number(b.versionNumber) || 0) - (Number(a.versionNumber) || 0));
        const latest = versions.find(version => version.latest === true);
        const versionNumber = (version) => version.versionNumber || versions.length - versions.indexOf(version);
        const owner = fileStudy(file, chapters);
        const chapterOptions = chapters.filter(chapter => chapter.paperId === owner).sort((a, b) => a.order - b.order);
        const context = [paperName(papers, owner), chapterOptions.find(chapter => chapter.id === file.chapterId)?.title]
            .filter(Boolean).map(value => `<bdi>${esc(value)}</bdi>`).join(' · ');
        const type = extension(file);
        const exportFormat = file.format || type;
        const canExport = file.generated && file.category === 'טיוטות ופרקים' &&
            ['md', 'docx'].includes(exportFormat) && file.paperId &&
            (file.chapterId === 'full' || chapterOptions.some(chapter => chapter.id === file.chapterId));
        const list = versions.map(version => {
            const number = formatCount(versionNumber(version));
            const timestamp = new Date(version.date);
            const time = Number.isFinite(timestamp.getTime()) ? timestamp.toLocaleTimeString(uiLocale(), { hour: '2-digit', minute: '2-digit' }) : '';
            const current = version === latest;
            return `<li data-current="${current}">
        <button type="button" class="cab-version-select" data-file="${esc(version.id)}" aria-pressed="${version.id === file.id}" data-latest="${current}" title="${esc(version.name)}">
          <span class="cab-version-pin" aria-hidden="true"></span>
          <span class="cab-version-info"><b>${uiText('גרסה')} ${number}</b>
            <small><bdi>${esc(date(version.date))}</bdi>${time ? ` · <bdi>${esc(time)}</bdi>` : ''}
              ${version.versionGroupName && version.name !== version.versionGroupName ? ` · <bdi>${esc(version.name)}</bdi>` : ''}</small>
          </span>
          <span class="cab-version-label">${esc(versionLabel(version))}</span>
        </button>
        <button type="button" class="cab-open-version" data-cab-action="open" data-id="${esc(version.id)}" data-number="${versionNumber(version)}"
          aria-label="${esc(uiText('פתיחת גרסה'))} ${number}">${uiText('פתיחה')}</button>
      </li>`;
        }).join('');
        return `<div class="cab-detail-head cab-selected-file">
        <div class="cab-file-main">${formatMark(file)}
          <h2 class="cab-name" tabindex="-1"><bdi>${esc(file.versionGroupName || file.name)}</bdi></h2><p>${context}</p>
        </div>
        ${fileArt(file)}
      </div>
      <div class="cab-detail-body">
        <div class="cab-history-head">
          <h3>${uiText('היסטוריית גרסאות')}</h3>
          <div class="cab-history-actions">
            ${!file.generated ? `<button type="button" class="cab-add-version" data-cab-action="version" data-id="${esc((latest || file).id)}"><span aria-hidden="true">＋</span> ${uiText('הוספת גרסה')}</button>` : ''}
            ${canExport ? `<button type="button" data-cab-action="export" data-id="${esc(file.id)}">${cabinetIcon('layers')}${uiText('ייצוא גרסה חדשה')}</button>` : ''}
          </div>
        </div>
        <ol class="cab-history" aria-label="${esc(uiText('היסטוריית גרסאות'))}">${list}</ol>
        <div class="cab-version-summary"${file.latest === false ? ' data-previous' : ''}>
          <div role="status"><b>${uiText('גרסה')} ${formatCount(versionNumber(file))}</b>
            <span><bdi>${esc(type === 'none' ? uiText('קובץ') : type.toUpperCase())}</bdi> · <bdi>${esc(sizeLabel(file.size))}</bdi></span>
          </div>
          <a class="cab-download" href="/api/file/${encodeURIComponent(file.id)}" download>${cabinetIcon('download')}${uiText('הורדת הגרסה')}</a>
        </div>
        <details class="cab-file-properties">
          <summary>${uiText('שיוך ופרטי הקובץ')}</summary>
          <div class="cab-assign"><label>${uiText('פרק')}
            <select class="file-chapter-select" aria-label="${esc(uiText('פרק עבור') + ' ' + file.name)}" data-assign-chapter="${esc(file.id)}" ${file.paperId ? '' : 'disabled'}>
              <option value="">${uiText('ללא שיוך לפרק')}</option>${chapterOptions.map(chapter => `<option value="${esc(chapter.id)}" ${chapter.id === file.chapterId ? 'selected' : ''}>${esc((chapter.parentId ? '↳ ' : '') + chapter.title)}</option>`).join('')}
            </select></label>
            <button type="button" data-cab-action="assign" data-id="${esc(file.id)}">${uiText('שינוי מאמר')}</button>
          </div>
          <dl class="cab-metadata"><div><dt>${uiText('קטגוריה')}</dt><dd dir="auto">${esc(uiText(file.category || 'לא הוזן'))}</dd></div>
            ${file.relativePath ? `<div><dt>${uiText('תיקייה')}</dt><dd dir="auto">${esc(file.relativePath)}</dd></div>` : ''}
          </dl>
        </details>
      </div>`;
    }
    function bind(root, data, actions) {
        const state = stateFor(data);
        const selectedPaper = () => data.scope || data.study || (state.paper === 'general' ? '' : state.paper);
        function updateResults({ resetScroll = false } = {}) {
            const { count, list, detail } = results(data, state);
            const rail = root.querySelector('[data-cab-list]');
            const top = resetScroll ? 0 : rail.scrollTop;
            rail.innerHTML = list;
            root.querySelector('.cab-inspector-content').innerHTML = detail;
            root.querySelector('[data-cab-count]').textContent = formatCount(count);
            root.querySelector('[data-filter-count]').textContent = String(filterCount(state));
            root.toggleAttribute('data-cab-reading', state.reading);
            if (!state.reading)
                rail.scrollTop = state.listTop = top;
        }
        function returnToFiles() {
            state.reading = false;
            root.removeAttribute('data-cab-reading');
            const rail = root.querySelector('[data-cab-list]');
            const row = [...rail.querySelectorAll('[data-file]')].find(button => button.dataset.file === state.openerId);
            (row || root.querySelector('[data-field="name"]')).focus({ preventScroll: true });
            rail.scrollTop = state.listTop;
            window.scrollTo(0, state.windowTop);
        }
        function selectUploaded(file) {
            if (!file || !root.isConnected || !visibleFiles({ ...data, files: [file] }, state).length)
                return;
            state.selected = file.id;
            if (!state.reading && orbitalLibraryIsStacked(root)) {
                state.listTop = 0;
                state.windowTop = window.scrollY;
                state.openerId = file.id;
                state.reading = true;
            }
        }
        function setFilter(control) {
            state[control.dataset.field] = control.value;
            state.selected = '';
            updateResults({ resetScroll: true });
        }
        const rail = root.querySelector('[data-cab-list]');
        rail.scrollTop = state.listTop;
        root.addEventListener('scroll', event => {
            if (!state.reading && event.target.matches?.('[data-cab-list]'))
                state.listTop = event.target.scrollTop;
        }, { capture: true, passive: true });
        root.addEventListener('keydown', event => {
            if (event.key === 'Escape' && state.reading && orbitalLibraryIsStacked(root))
                returnToFiles();
        });
        root.addEventListener('input', (event) => {
            const target = event.target;
            if (target.dataset.field === 'name')
                setFilter(target);
        });
        root.addEventListener('change', (event) => {
            const target = event.target;
            if (filterFields.includes(target.dataset.field))
                setFilter(target);
            if (target.dataset.assignChapter)
                actions.assignChapter(target.dataset.assignChapter, target.value);
        });
        root.addEventListener('click', event => {
            const button = event.target.closest('button');
            if (!button || !root.contains(button))
                return;
            switch (button.dataset.cabAction) {
                case 'upload':
                    actions.upload(selectedPaper(), undefined, { onSaved: selectUploaded });
                    return;
                case 'folder':
                    actions.uploadFolder(selectedPaper());
                    return;
                case 'assign':
                    actions.assign(button.dataset.id);
                    return;
                case 'back':
                    returnToFiles();
                    return;
                case 'open': {
                    const file = visibleFiles(data, state).find(item => item.id === button.dataset.id);
                    if (file)
                        actions.preview(file, Number(button.dataset.number));
                    return;
                }
                case 'version': {
                    const file = visibleFiles(data, state).find(item => item.id === button.dataset.id);
                    if (!file || file.generated)
                        return;
                    actions.upload(file.paperId, undefined, { versionOf: file.id, onSaved: selectUploaded });
                    return;
                }
                case 'export': {
                    const file = visibleFiles(data, state).find(item => item.id === button.dataset.id);
                    if (file)
                        actions.export(file.format || extension(file), file.chapterId === 'full' ? '' : file.chapterId, file.paperId);
                    return;
                }
                case 'internal':
                    state.showInternal = !state.showInternal;
                    root.innerHTML = content(data, state);
                    root.toggleAttribute('data-cab-reading', state.reading);
                    if (!state.reading)
                        root.querySelector('[data-cab-list]').scrollTop = state.listTop;
                    root.querySelector('.cab-private').focus({ preventScroll: true });
                    return;
                case 'reset':
                    for (const control of root.querySelectorAll('[data-field]')) {
                        state[control.dataset.field] = control.value = '';
                    }
                    for (const key of filterFields)
                        state[key] = '';
                    state.selected = '';
                    updateResults({ resetScroll: true });
                    root.querySelector('[data-field="name"]').focus({ preventScroll: true });
                    return;
            }
            if (button.dataset.file) {
                const inHistory = Boolean(button.closest('.cab-history'));
                const stacked = !inHistory && orbitalLibraryIsStacked(root);
                if (stacked) {
                    state.listTop = root.querySelector('[data-cab-list]').scrollTop;
                    state.windowTop = window.scrollY;
                    state.openerId = button.dataset.file;
                    state.reading = true;
                }
                state.selected = button.dataset.file;
                updateResults();
                if (stacked) {
                    window.scrollTo(0, 0);
                    root.querySelector('.cab-name')?.focus({ preventScroll: true });
                }
                else {
                    const rows = inHistory ? '.cab-history' : '.cab-file-list';
                    root.querySelector(`${rows} [aria-pressed="true"]`)?.focus({ preventScroll: true });
                }
            }
        });
        root.addEventListener('dragover', event => {
            if (!Array.from(event.dataTransfer.types).includes('Files'))
                return;
            event.preventDefault();
            event.dataTransfer.dropEffect = 'copy';
            root.classList.add('cab-dragging');
        });
        root.addEventListener('dragleave', event => {
            if (!root.contains(event.relatedTarget))
                root.classList.remove('cab-dragging');
        });
        root.addEventListener('drop', event => {
            event.preventDefault();
            root.classList.remove('cab-dragging');
            const transfer = event.dataTransfer;
            if (Array.from(transfer.items || []).some(item => item.webkitGetAsEntry?.()?.isDirectory)) {
                actions.uploadFolder(selectedPaper());
                return;
            }
            if (transfer.files.length !== 1)
                return actions.error(uiText('גררו קובץ אחד או בחרו העלאת תיקייה.'));
            if (transfer.files[0].size > attachmentLimit)
                return actions.error(uiText('עד 50MB לקובץ'));
            actions.upload(selectedPaper(), transfer.files[0], { onSaved: selectUploaded });
        });
    }
    function hideInternal(scope) {
        if (states.has(scope))
            states.get(scope).showInternal = false;
    }
    return { render, bind, hideInternal };
})();
