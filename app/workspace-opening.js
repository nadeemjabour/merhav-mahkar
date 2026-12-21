// Generated from app/workspace-opening.ts by npm run compile.
// Only the Nadeem Test template includes this script. It runs before the
// stylesheet and application. The page contains a scope, never a snapshot.
const workspaceOpening = (() => {
    const { scope, statistics, qualitative } = document.currentScript.dataset;
    if (!scope || !/^[\w-]{43}$/.test(scope))
        throw Error('Missing page scope');
    let pending = fetch('/api/state', {
        headers: { 'X-Research-Scope': scope, 'X-Research-Startup': '1' },
        mode: 'same-origin', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(30000),
    }).then(response => {
        if (response.headers.get('X-Research-Account-Changed') !== '1')
            return response;
        location.replace('/');
        return null;
    }).catch(() => null);
    function takeSnapshot() {
        const once = pending;
        pending = undefined;
        return once;
    }
    // Keep progress outside anything that can be edited, serialized or saved.
    // A staged RT3 copy can reach the screen only through its normal acceptance path.
    const counts = new WeakMap();
    function unpack(reply) {
        const { state, interviewCounts } = reply;
        if (!Array.isArray(state?.papers) || !Array.isArray(interviewCounts))
            throw Error(uiText('התקבלה תשובה לא תקינה מהשרת. נסו שוב.'));
        const studies = new Set(state.papers.map(paper => paper.id));
        const progress = new Map();
        for (const entry of interviewCounts) {
            if (!Array.isArray(entry) || entry.length !== 2 || !studies.has(entry[0]) ||
                !Number.isSafeInteger(entry[1]) || entry[1] < 0)
                continue;
            progress.set(entry[0], entry[1]);
        }
        counts.set(state, progress);
        return state;
    }
    function carryProgress(snapshot, candidate) {
        const progress = counts.get(snapshot);
        if (!progress)
            return false;
        counts.set(candidate, progress);
        return true;
    }
    function interviews(snapshot, studyId) {
        const progress = counts.get(snapshot);
        return progress ? progress.get(studyId) ?? null : undefined;
    }
    // This fallback also works when the main script (including localization)
    // could not download. Never reload a tab automatically on an asset error.
    function retry(target, action) {
        let lang = 'he';
        try {
            lang = localStorage.getItem('merhav-language') || lang;
        }
        catch { }
        const button = document.createElement('button');
        button.className = 'primary';
        button.textContent = lang === 'en' ? 'Loading failed. Try again' :
            lang === 'ar' ? 'تعذّر التحميل. حاول مجددًا' : 'הטעינה נכשלה. נסו שוב';
        button.onclick = action;
        target.replaceChildren(button);
    }
    window.addEventListener('error', event => {
        if (!(event.target instanceof HTMLElement) || !event.target.hasAttribute('data-startup'))
            return;
        const show = () => {
            const warning = document.createElement('div');
            warning.setAttribute('role', 'alert');
            retry(warning, () => location.reload());
            document.querySelector('main')?.prepend(warning);
        };
        if (document.readyState === 'loading')
            document.addEventListener('DOMContentLoaded', show, { once: true });
        else
            show();
    }, true);
    // Lazy classic scripts retain the original shared bindings. Only the
    // current destination can paint after a delayed response or a study change.
    const loading = new Set();
    const ready = new Set();
    function ensureView(destination) {
        if (destination !== 'statistics' && destination !== 'qualitative')
            return true;
        if (ready.has(destination))
            return true;
        const target = $('#body');
        target.textContent = uiText('טוען נתונים…');
        if (loading.has(destination))
            return false;
        const script = document.createElement('script');
        script.src = (destination === 'statistics' ? statistics : qualitative);
        loading.add(destination);
        const failed = () => {
            loading.delete(destination);
            script.remove();
            if (view === destination)
                retry($('#body'), () => render());
        };
        script.onerror = failed;
        script.onload = () => {
            if (destination === 'statistics' ? !hostedStatisticsView || typeof StatisticsEngine === 'undefined'
                : typeof mountQualitativeReports !== 'function')
                return failed();
            loading.delete(destination);
            ready.add(destination);
            if (view !== destination)
                return;
            if (destination === 'statistics' && !statisticsPlan()) {
                hostedStatisticsView?.setStudy(activeStudyId);
                if (statisticsStage === 'analysis' || statisticsStage === 'results')
                    hostedStatisticsView?.selectStage(statisticsStage);
            }
            render();
        };
        document.head.append(script);
        return false;
    }
    return { takeSnapshot, unpack, interviews, carryProgress, ensureView, retry };
})();
