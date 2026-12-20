// Generated from app/materials-library.ts by npm run compile.
const materialsLibrarySections = ['sources', 'files', 'tools'];
let libraryStudyId = '';
Object.assign(window.MerhavMessages ||= {}, {
    'ספריית המחקר': ['Research library', 'مكتبة الأبحاث']
});
function materialsLibraryHash(section, study = '') {
    return '#library/' + section + (study ? '/' + encodeURIComponent(study) : '');
}
function openMaterialsLibrary(studyId = activeStudyId) {
    go('sources', studyId);
    document.querySelector('[data-study-trigger=library]')?.focus({ preventScroll: true });
}
function openMaterialsSection(section) {
    if (!materialsLibrarySections.includes(section) || section === view)
        return;
    go(section, libraryStudyId);
    document.querySelector('[data-library-tab][aria-current="page"]')?.focus({ preventScroll: true });
}
function selectMaterialsStudy(id) {
    if (id === libraryStudyId || !materialsLibrarySections.includes(view))
        return;
    go(view, id);
    document.querySelector('[data-study-trigger=library]')?.focus({ preventScroll: true });
}
function renderMaterialsNavigation(section) {
    return `<div class="materials-navigation">
    <nav aria-label="${esc(uiText('ספריית המחקר'))}">
      ${materialsLibrarySections.map(key => `<button type="button" data-library-tab="${key}" ${key === section ? 'aria-current="page"' : ''}
        onclick="openMaterialsSection(this.dataset.libraryTab)">${workspaceIcon(key)} <span>${esc(uiText(menus[key].slice(3)))}</span></button>`).join('')}
    </nav>
    <div class="library-study">
      <select hidden data-library-study onchange="selectMaterialsStudy(this.value)">
        <option value="">${esc(uiText('כל המחקרים'))}</option>
        ${S.papers.map(paper => `<option value="${esc(paper.id)}" ${String(paper.id) === libraryStudyId ? 'selected' : ''}>${esc(paper.title)}</option>`).join('')}
      </select>
      ${studyPickerButton('library', S.papers.find(p => p.id === libraryStudyId)?.title || uiText('כל המחקרים'))}
    </div>
  </div>`;
}
function materialsLibraryRoute(hash) {
    const route = hash.match(/^#library(?:\/(sources|files|tools)(?:\/([^/]+))?)?\/?$/);
    if (!route)
        return '';
    const section = route[1] || 'sources';
    const study = route[2] && S.papers.find(paper => encodeURIComponent(paper.id) === route[2]);
    if (route[2] && !study)
        return '';
    go(section, study ? study.id : undefined);
    return section;
}
