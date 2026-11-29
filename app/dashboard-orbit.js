const deskLibrary = (() => {
  const state = {query:'', filter:'', order:'saved'};
  const sortOptions = [['saved','סדר שמור'], ['updated','עדכון אחרון'], ['title','שם'], ['due','מועד יעד']];
  const knownFilters = [...new Set([...statuses, ...work, ...priority])];

  function filterValues(paper) {
    const partners = Array.isArray(paper.partners) ? paper.partners : String(paper.partners ?? '').split(',');
    return [paper.status, paper.work, paper.priority, paper.topic, ...partners]
      .map(value => String(value ?? '').trim()).filter(Boolean);
  }

  function filterOptions(papers) {
    const otherValues = [...new Set(papers.flatMap(filterValues))].filter(value => !knownFilters.includes(value));
    return [...knownFilters, ...otherValues].map(value =>
      `<option value="${esc(value)}" ${state.filter === value ? 'selected' : ''}>${esc(knownFilters.includes(value) ? uiText(value) : value)}</option>`).join('');
  }

  function filteredPapers() {
    const query = state.query.trim().normalize().toLocaleLowerCase();
    const searchFields = ['code', ...schemas.papers.map(([field]) => field)];
    const papers = state.order === 'saved' ? articleOrder() : S.papers;
    const rows = papers.filter(paper =>
      (!state.filter || filterValues(paper).includes(state.filter)) &&
      (!query || searchFields.some(field => String(paper[field] ?? '').normalize().toLocaleLowerCase().includes(query)))
    );
    if (state.order === 'title') {
      rows.sort((a,b) => String(a.title || '').localeCompare(String(b.title || ''), uiLocale()));
    } else if (state.order === 'due') {
      rows.sort((a,b) => String(a.due || '9999').localeCompare(String(b.due || '9999')));
    } else if (state.order === 'updated') {
      rows.sort((a,b) => String(b.updated || b.date || '').localeCompare(String(a.updated || a.date || '')));
    }
    return rows;
  }

  function render() {
    if (state.filter && !knownFilters.includes(state.filter) && !S.papers.some(paper => filterValues(paper).includes(state.filter))) state.filter = '';
    return `<section class="desk-library" aria-labelledby="desk-library-title" data-motion="${deskMotionEnabled()?'on':'off'}">
      <h1 id="desk-library-title">${esc(uiText('כל המחקרים'))}</h1>
      <div class="desk-library-filters">
        <input type="search" data-library-search aria-label="${esc(uiText('חיפוש במחקרים'))}" placeholder="${esc(uiText('חיפוש ברשומות…'))}" value="${esc(state.query)}">
        <select data-library-filter aria-label="${esc(uiText('סינון'))}"><option value="">${esc(uiText('כל הרשומות'))}</option>${filterOptions(S.papers)}</select>
        <select data-library-sort aria-label="${esc(uiText('מיון'))}">
          ${sortOptions.map(([key,label]) => `<option value="${key}" ${state.order === key ? 'selected' : ''}>${esc(uiText(label))}</option>`).join('')}
        </select>
      </div>
      <div class="desk-library-results">${researchLibrary(filteredPapers())}</div>
      ${deskPaperOrder()}
    </section>`;
  }

  function bind(library) {
    if (!library) return;
    const results = library.querySelector('.desk-library-results');
    const redraw = () => {
      const from = deskGlobeFill(results.querySelector('.desk-dial'));
      results.innerHTML = researchLibrary(filteredPapers());
      animateDeskGlobe(results.querySelector('.desk-dial'), from);
      bindPaperDrag(results);
    };
    library.querySelector('[data-library-search]').addEventListener('input', ({target}) => {
      state.query = target.value;
      redraw();
    });
    library.querySelector('[data-library-filter]').addEventListener('change', ({target}) => {
      state.filter = target.value;
      redraw();
    });
    library.querySelector('[data-library-sort]').addEventListener('change', ({target}) => {
      state.order = target.value;
      redraw();
    });
    bindDeskDepth(library);
  }

  return {render, bind, filteredPapers};
})();


function bindDeskDepth(library) {
  if (!library) return;
  let frame = 0, x = 0, y = 0, stage = null;
  library.addEventListener('pointermove', event => {
    const surface = event.target.closest('.desk-instrument');
    if (!surface || event.pointerType !== 'mouse' || !deskMotionEnabled()) return;
    stage = surface.querySelector('.desk-depth');
    if (!stage) return;
    const bounds = surface.getBoundingClientRect();
    x = ((event.clientX - bounds.left) / bounds.width - .5) * 10;
    y = ((event.clientY - bounds.top) / bounds.height - .5) * -10;
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0;
      if (!stage?.isConnected || !deskMotionEnabled()) return;
      stage.style.setProperty('--desk-tilt-x', y.toFixed(1) + 'deg');
      stage.style.setProperty('--desk-tilt-y', x.toFixed(1) + 'deg');
    });
  }, {passive:true});
  library.addEventListener('pointerout', event => {
    const surface = event.target.closest('.desk-instrument');
    if (!surface || surface.contains(event.relatedTarget)) return;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    const current = surface.querySelector('.desk-depth');
    current?.style.removeProperty('--desk-tilt-x');
    current?.style.removeProperty('--desk-tilt-y');
  });
}
