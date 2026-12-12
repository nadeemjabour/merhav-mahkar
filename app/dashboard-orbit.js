// Generated from app/dashboard-orbit.ts by npm run compile.
const deskLibrary = (() => {
    const state = { query: '', filter: '', order: 'saved' };
    const narrow = window.matchMedia('(max-width:760px)');
    let reading = false;
    let listPosition = { page: 0, list: 0 };
    let navigateReading;
    const sortOptions = [['saved', 'סדר שמור'], ['updated', 'עדכון אחרון'], ['title', 'שם'], ['due', 'מועד יעד']];
    const knownFilters = [...new Set([...statuses, ...work, ...priority])];
    function filterValues(paper) {
        const partners = Array.isArray(paper.partners) ? paper.partners : String(paper.partners ?? '').split(',');
        return [paper.status, paper.work, paper.priority, paper.topic, ...partners]
            .map(value => String(value ?? '').trim()).filter(Boolean);
    }
    function filterOptions(papers) {
        const otherValues = [...new Set(papers.flatMap(filterValues))].filter(value => !knownFilters.includes(value));
        return [...knownFilters, ...otherValues].map(value => `<option value="${esc(value)}" ${state.filter === value ? 'selected' : ''}>${esc(knownFilters.includes(value) ? uiText(value) : value)}</option>`).join('');
    }
    function filteredPapers() {
        const query = state.query.trim().normalize().toLocaleLowerCase();
        const searchFields = ['code', ...schemas.papers.map(([field]) => field)];
        const papers = state.order === 'saved' ? articleOrder() : S.papers;
        const rows = papers.filter(paper => (!state.filter || filterValues(paper).includes(state.filter)) &&
            (!query || searchFields.some(field => String(paper[field] ?? '').normalize().toLocaleLowerCase().includes(query))));
        if (state.order === 'title') {
            rows.sort((a, b) => String(a.title || '').localeCompare(String(b.title || ''), uiLocale()));
        }
        else if (state.order === 'due') {
            rows.sort((a, b) => String(a.due || '9999').localeCompare(String(b.due || '9999')));
        }
        else if (state.order === 'updated') {
            rows.sort((a, b) => String(b.updated || b.date || '').localeCompare(String(a.updated || a.date || '')));
        }
        return rows;
    }
    function paperDetail(paper) {
        const { n, total, pct } = progress(paper);
        const count = new Intl.NumberFormat(uiLocale());
        const metadata = [paper.status && displayChoice(paper.status, statuses),
            paper.due && uiText('יעד') + ' · ' + date(paper.due),
            paper.language && uiPaperLanguage(paper.language)].filter(Boolean);
        const controls = [
            ['open', 'פתיחת מחקר ←'], ['materials', 'חומרי המחקר'], ['chat', 'שיחה על המחקר'],
            ['edit', '✎ עריכת מחקר'], ['task', '＋ משימה']
        ];
        return `<button type="button" class="desk-reading-back" data-desk-back>${esc(uiText('חזרה לרשימת המחקרים'))}</button>
      <header class="desk-reading-heading">
        <div class="desk-reading-id"><bdi>${esc(paper.code)}</bdi>${badge(paper.work)}${late(paper)}</div>
        <h2 dir="auto" id="desk-reading-title">${esc(paper.title)}</h2>
      </header>
      <div class="desk-reading-status">
        <div class="desk-reading-status-text">
          <div>${metadata.map(item => `<span>${esc(item)}</span>`).join('')}</div>
          <strong><bdi>${count.format(n)}/${count.format(total)}</bdi> ${esc(uiText('משימות ופרקים הושלמו'))}</strong>
          <button type="button" class="desk-study-tasks" data-gallery-action="tasks">${workspaceIcon('tasks')} ${esc(uiText('משימות המחקר'))}</button>
        </div>
        <div class="gallery-progress">${deskProgressGlobe(pct)}</div>
      </div>
      <dl class="desk-reading-fields">
        ${[['הצעד הבא:', next(paper, uiText('טרם הוגדרה משימה הבאה'))], ['נושא', paper.topic], ['שותפים', paper.partners]]
            .filter(([, value]) => String(value || '').trim())
            .map(([label, value]) => `<div><dt>${esc(uiText(label))}</dt><dd dir="auto">${esc(Array.isArray(value) ? value.join(', ') : value)}</dd></div>`).join('')}
      </dl>
      <footer class="desk-reading-actions">${controls.map(([key, label]) => `<button type="button" class="${key === 'open' ? 'primary' : ''}" data-gallery-action="${key}">${esc(uiText(label))}</button>`).join('')}</footer>`;
    }
    function selectedPaper(papers = filteredPapers()) {
        return papers[gallerySelectionIndex(papers)];
    }
    function libraryResults() {
        const papers = filteredPapers();
        if (!papers.length) {
            reading = false;
            return empty(uiText(S.papers.length ? 'לא נמצאו מחקרים התואמים לסינון' :
                'המרחב מוכן למחקר הראשון שלכם. הוסיפו מאמר, פרקים ומשימות.'));
        }
        const paper = selectedPaper(papers);
        return `<div class="desk-reading-room" data-reading="${reading}">
      <div class="desk-reading-index" role="region" aria-label="${esc(uiText('המחקרים שלי'))}">
        <h2>${esc(uiText('המחקרים שלי'))}<span>${new Intl.NumberFormat(uiLocale()).format(papers.length)}</span></h2>
        <div class="desk-reading-rows">${papers.map(row => `<button type="button" data-desk-row="${esc(row.id)}"
          aria-current="${row.id === paper.id}" aria-controls="desk-reading-file">
          <small><bdi>${esc(row.code)}</bdi></small><span dir="auto">${esc(row.title)}</span></button>`).join('')}</div>
      </div>
      <article id="desk-reading-file" class="research-gallery desk-reading-file" aria-labelledby="desk-reading-title"
        data-gallery-current="${esc(paper.id)}" onclick="galleryClick(event)">${paperDetail(paper)}</article>
    </div>`;
    }
    function render() {
        if (state.filter && !knownFilters.includes(state.filter) && !S.papers.some(paper => filterValues(paper).includes(state.filter)))
            state.filter = '';
        return `<section class="desk-library" aria-labelledby="desk-library-title" data-motion="${deskMotionEnabled() ? 'on' : 'off'}">
      <div class="desk-reading-toolbar">
        <h1 id="desk-library-title">${esc(uiText('כל המחקרים'))}</h1>
        <div class="gallery-tools gallery-tools-actions">
          ${S.papers.length ? `<button type="button" data-motion-toggle ${deskReduced.matches ? 'disabled' : ''} onclick="toggleDeskMotion()">${esc(deskMotionLabel())}</button>` : ''}
          ${action(uiText('＋ מחקר חדש'), "edit('papers')", 'primary')}
        </div>
      </div>
      <div class="desk-library-filters">
        <input type="search" data-library-search aria-label="${esc(uiText('חיפוש במחקרים'))}" placeholder="${esc(uiText('חיפוש ברשומות…'))}" value="${esc(state.query)}">
        <select data-library-filter aria-label="${esc(uiText('סינון'))}"><option value="">${esc(uiText('כל הרשומות'))}</option>${filterOptions(S.papers)}</select>
        <select data-library-sort aria-label="${esc(uiText('מיון'))}">
          ${sortOptions.map(([key, label]) => `<option value="${key}" ${state.order === key ? 'selected' : ''}>${esc(uiText(label))}</option>`).join('')}
        </select>
      </div>
      <div class="desk-library-results">${libraryResults()}</div>
      ${deskPaperOrder()}
    </section>`;
    }
    function bind(library) {
        if (!library)
            return;
        const results = library.querySelector('.desk-library-results');
        const redraw = () => {
            const from = deskGlobeFill(results.querySelector('.desk-dial'));
            reading = false;
            results.innerHTML = libraryResults();
            animateDeskGlobe(results.querySelector('.desk-dial'), from);
            renderWorkspaceProject();
        };
        library.querySelector('[data-library-search]').addEventListener('input', ({ target }) => {
            state.query = target.value;
            redraw();
        });
        library.querySelector('[data-library-filter]').addEventListener('change', ({ target }) => {
            state.filter = target.value;
            redraw();
        });
        library.querySelector('[data-library-sort]').addEventListener('change', ({ target }) => {
            state.order = target.value;
            redraw();
        });
        function returnToRows(room) {
            if (!reading || !room)
                return;
            reading = false;
            room.dataset.reading = 'false';
            const rows = room.querySelector('.desk-reading-rows');
            rows.scrollTop = listPosition.list;
            rows.querySelector('[aria-current="true"]')?.focus({ preventScroll: true });
            window.scrollTo({ top: listPosition.page, behavior: 'instant' });
        }
        function chooseRow(room, row) {
            const rows = room.querySelector('.desk-reading-rows');
            const file = room.querySelector('.desk-reading-file');
            const paper = S.papers.find(item => String(item.id) === row.dataset.deskRow);
            if (!paper)
                return;
            listPosition = { page: window.scrollY, list: rows.scrollTop };
            galleryPaperId = paper.id;
            rows.querySelector('[aria-current="true"]')?.setAttribute('aria-current', 'false');
            row.setAttribute('aria-current', 'true');
            const from = deskGlobeFill(file.querySelector('.desk-dial'));
            file.dataset.galleryCurrent = paper.id;
            file.innerHTML = paperDetail(paper);
            animateDeskGlobe(file.querySelector('.desk-dial'), from);
            renderWorkspaceProject();
            if (narrow.matches) {
                reading = true;
                room.dataset.reading = 'true';
                file.scrollIntoView({ block: 'start', behavior: 'instant' });
                file.querySelector('[data-desk-back]').focus({ preventScroll: true });
            }
        }
        results.addEventListener('click', event => {
            const room = event.target.closest('.desk-reading-room');
            if (!room)
                return;
            if (event.target.closest('[data-desk-back]')) {
                if (history.state?.deskReadingId)
                    history.back();
                else
                    returnToRows(room);
                return;
            }
            const row = event.target.closest('[data-desk-row]');
            if (!row)
                return;
            if (narrow.matches && !reading)
                history.pushState({ ...history.state, deskReadingId: row.dataset.deskRow }, '');
            chooseRow(room, row);
        });
        if (navigateReading)
            window.removeEventListener('popstate', navigateReading);
        navigateReading = event => {
            if (!library.isConnected || view !== 'dashboard' || paperId)
                return;
            const room = results.querySelector('.desk-reading-room');
            const id = event.state?.deskReadingId;
            const row = id && Array.from(room?.querySelectorAll('[data-desk-row]') || []).find(item => item.dataset.deskRow === id);
            if (row)
                chooseRow(room, row);
            else
                returnToRows(room);
        };
        window.addEventListener('popstate', navigateReading);
        bindDeskDepth(library);
    }
    return { render, bind, filteredPapers, selectedPaper };
})();
function bindDeskDepth(library) {
    if (!library)
        return;
    let frame = 0, x = 0, y = 0, stage = null;
    library.addEventListener('pointermove', event => {
        const surface = event.target.closest('.desk-instrument');
        if (!surface || event.pointerType !== 'mouse' || !deskMotionEnabled())
            return;
        stage = surface.querySelector('.desk-depth');
        if (!stage)
            return;
        const bounds = surface.getBoundingClientRect();
        x = ((event.clientX - bounds.left) / bounds.width - .5) * 10;
        y = ((event.clientY - bounds.top) / bounds.height - .5) * -10;
        if (!frame)
            frame = requestAnimationFrame(() => {
                frame = 0;
                if (!stage?.isConnected || !deskMotionEnabled())
                    return;
                stage.style.setProperty('--desk-tilt-x', y.toFixed(1) + 'deg');
                stage.style.setProperty('--desk-tilt-y', x.toFixed(1) + 'deg');
            });
    }, { passive: true });
    library.addEventListener('pointerout', event => {
        const surface = event.target.closest('.desk-instrument');
        if (!surface || surface.contains(event.relatedTarget))
            return;
        if (frame)
            cancelAnimationFrame(frame);
        frame = 0;
        const current = surface.querySelector('.desk-depth');
        current?.style.removeProperty('--desk-tilt-x');
        current?.style.removeProperty('--desk-tilt-y');
    });
}
