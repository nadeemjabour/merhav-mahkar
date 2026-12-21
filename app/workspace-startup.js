// Generated from app/workspace-startup.ts by npm run compile.
const workspaceDeepRoutes = Object.fromEntries(Object.entries(workspaceRouteHashes).map(([view, route]) => [route, view]));
workspaceDeepRoutes['#papers'] = 'papers';
workspaceDeepRoutes['#gantt'] = 'gantt';
function applyWorkspaceDeepRoute() {
    if (!S)
        return '';
    const hash = location.hash;
    const materials = materialsLibraryRoute(hash);
    if (materials)
        return materials;
    const codingRoute = hash.match(/^#analyses\/qualitative\/([^/]+)\/(coding|categories|themes|reports)$/);
    if (codingRoute) {
        const study = S.papers.find(paper => encodeURIComponent(paper.id) === codingRoute[1]);
        if (!study)
            return '';
        go('qualitative', study.id, { coding: codingRoute[2] === 'coding', categories: codingRoute[2] === 'categories', themes: codingRoute[2] === 'themes', reports: codingRoute[2] === 'reports' });
        return 'qualitative';
    }
    const qualitativeRoute = hash.match(/^#analyses\/qualitative(?:\/([^/]+)(?:\/(interviews)(?:\/([^/]+)(?:\/([^/]+)(?:\/([^/]+))?)?)?)?)?$/);
    if (qualitativeRoute) {
        const study = S.papers.find(paper => encodeURIComponent(paper.id) === qualitativeRoute[1]);
        if (qualitativeRoute[1] && !study)
            return '';
        const interviews = study && qualitativeRoute[2] ?
            { interviewId: qualitativeRoute[3], versionId: qualitativeRoute[4], segmentId: qualitativeRoute[5] } : null;
        go('qualitative', study?.id, { interviews });
        return 'qualitative';
    }
    const analysisPlan = hash.match(/^#statistics\/plan\/([^/]+)$/);
    if (analysisPlan) {
        const saved = S.analyses.find(record => encodeURIComponent(record.id) === analysisPlan[1]);
        if (!openStatisticsFromAnalysisPlan(saved))
            go('statistics');
        return 'statistics';
    }
    const planning = hash.match(/^#analyses\/plan\/([^/]+)$/);
    if (planning) {
        const plan = S.analyses.find(record => record.type === 'analysis_plan' &&
            encodeURIComponent(record.id) === planning[1] && S.papers.some(paper => paper.id === record.paperId));
        openDataAnalysisPlan(plan);
        return 'analyses';
    }
    if (Object.hasOwn(workspaceDeepRoutes, hash)) {
        const route = workspaceDeepRoutes[hash];
        go(route);
        return route;
    }
    const chatDeep = hash.match(/^#chat(?:\/([^/]+))?$/);
    if (chatDeep) {
        const study = chatDeep[1] ? S.papers.find(paper => encodeURIComponent(paper.id) === chatDeep[1]) : null;
        if (chatDeep[1] && !study)
            return '';
        go('chat', study?.id);
        return 'chat';
    }
    const paperDeep = hash.match(/^#paper\/([^/]+)(?:\/(tasks\/timeline|files|chapters|overview|tasks|gantt|notes|submissions)(?:\/([^/]+))?)?\/?$/);
    const research = paperDeep && S.papers.find(paper => encodeURIComponent(paper.id) === paperDeep[1]);
    if (research) {
        const section = paperDeep[2] || 'overview';
        if (section === 'tasks' && paperDeep[3]) {
            const task = S.tasks.find(item => item.paperId === research.id && encodeURIComponent(item.id) === paperDeep[3]);
            openPaperTab(research.id, 'tasks');
            if (task)
                edit('tasks', task.id);
            else
                toast(uiText('המשימה לא נמצאה'), true);
            return 'papers';
        }
        const chapter = section === 'chapters' && paperDeep[3] && S.chapters.find(item => item.paperId === research.id && encodeURIComponent(item.id) === paperDeep[3]);
        if (!chapter || !openChapterWriting(research.id, chapter.id, { fromRoute: true })) {
            openPaperTab(research.id, section);
        }
        return 'papers';
    }
    return '';
}
load().then(() => {
    if (!S)
        return;
    window.addEventListener('hashchange', () => {
        if (!location.hash)
            go('dashboard');
        else
            applyWorkspaceDeepRoute();
    });
    const route = applyWorkspaceDeepRoute();
    if (optimizedOpening && location.hash && !route)
        render();
    if (route === 'settings' || route === 'chat')
        return;
    const reminders = S.opportunities.filter(o => (!activeStudyId || o.paperId === activeStudyId || o.paperIds?.includes(activeStudyId)) && o.reminder && o.reminder <= today() && !['נסגר', 'נדחה'].includes(o.status));
    if (reminders.length)
        toast(uiText('תזכורות להזדמנויות: ') + reminders.map(o => o.title).join(', '));
});
bindAuroraControls();
