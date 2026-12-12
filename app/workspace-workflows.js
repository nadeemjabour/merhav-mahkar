// Generated from app/workspace-workflows.ts by npm run compile.
schemas.tools.push(['questionnaireUrl', 'קישור לשאלון או לפריטים', 'url'], ['questionnaireLinkLabel', 'תיאור קישור השאלון'], ['questionnaireAvailability', 'זמינות השאלון'], ['verificationNotes', 'פרטים הטעונים בדיקה', 'text']);
function externalLink(url, label) {
    return /^(https?:\/\/|mailto:)/i.test(url || '')
        ? '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(label) + ' ↗</a>'
        : '';
}
function registrySources(x) {
    return ('<details><summary>' +
        uiText('מקורות ופרטי אימות') +
        '</summary><p>' +
        esc(x.source || uiText('מקור לא הוזן')) +
        '</p>' +
        (x.sourceFilename ? '<p>' + esc(x.sourceFilename) + '</p>' : '') +
        (x.verificationSources || [])
            .map((v) => typeof v === 'string'
            ? externalLink(v, 'מקור בדיקה')
            : externalLink(v.url || v.link, v.title || v.label || 'מקור רשמי'))
            .join('') +
        '<p>' +
        esc(x.verificationNotes || '') +
        '</p></details>');
}
async function workspaceMutation(data) {
    const state = await queuedMutation('/api/workspace', data);
    acceptSavedState(state);
    return state;
}
function updateHostedStorageLabel() {
    if (location.hostname === '127.0.0.1' || location.hostname === 'localhost')
        return;
    const footer = document.querySelector('aside footer');
    if (footer)
        footer.innerHTML = ['סביבת מחקר אישית', 'אחסון מקוון פרטי', 'גישה לחשבון שלך בלבד']
            .map(uiText)
            .join('<br>');
    $('#saved').textContent = uiText('נתונים שמורים באתר הפרטי');
}
function orbitalLibraryIsStacked(root) {
    const columns = root.querySelector('.orbital-library-columns');
    return Boolean(columns && getComputedStyle(columns).getPropertyValue('--orbital-library-flow').trim() === 'stacked');
}
function applyWorkspaceWorkflows() {
    const dashboardView = view === 'dashboard' && !paperId;
    document.body.classList.toggle('workspace-sticky', dashboardView);
    if (dashboardView)
        mountResearchDashboard();
    bindPaperDrag();
    updateHostedStorageLabel();
    startReminderTimer();
}
