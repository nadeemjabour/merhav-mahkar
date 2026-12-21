// Generated from app/workspace-refresh.ts by npm run compile.
// Called synchronously inside a successful, account-scoped RT2 check.
// Keep editors and views that own their own asynchronous data on the foreground path.
function workspaceCanRefresh() {
    if (saving ||
        unsavedWorkspace ||
        signingOut ||
        exportInProgress ||
        document.visibilityState !== 'visible' ||
        !navigator.onLine)
        return false;
    if (paperId
        ? view !== 'papers' || !['overview', 'chapters', 'tasks', 'notes', 'files', 'submissions'].includes(tab)
        : !['dashboard', 'tasks', 'files', 'sources', 'tools', 'opportunities', 'activity'].includes(view))
        return false;
    if (view === 'activity' && window.activityView === 'calendar')
        return false;
    if (document.querySelector('dialog[open], #app form:not([hidden]), #app [aria-busy="true"], #app [draggable]:active, ' +
        '[data-interview-unsaved], [data-coding-unsaved], [data-categories-unsaved], [data-themes-unsaved], [data-reports-unsaved]'))
        return false;
    if (document.activeElement?.matches('input, select, textarea, [contenteditable], [role="textbox"]'))
        return false;
    if (Array.from(document.querySelectorAll('textarea, [contenteditable="true"], [contenteditable="plaintext-only"]')).some((el) => {
        if (el.closest('dialog:not([open]), [hidden]'))
            return false;
        const closed = el.closest('#instrument-match-disclosure:not([open])');
        return (!closed ||
            !(el instanceof HTMLTextAreaElement) ||
            !!el.value ||
            !!closed.querySelector('#instrument-match-results')?.textContent?.trim());
    }))
        return false;
    if (Array.from(document.querySelectorAll('#app input[type="file"]')).some((el) => el.files?.length))
        return false;
    const selection = document.getSelection();
    return !selection || selection.isCollapsed;
}
function workspaceFragment(html) {
    const template = document.createElement('template');
    template.innerHTML = html;
    return template.content;
}
// Only restore focus to an identifiable equivalent control, never to the next row by position.
function matchingWorkspaceControl(old, root) {
    const keys = old
        .getAttributeNames()
        .filter((name) => name === 'id' || name === 'onclick' || name === 'href' || name.startsWith('data-'));
    const options = Array.from(root.querySelectorAll(old.localName)).filter((el) => !el.matches(':disabled') &&
        !el.closest('[hidden]') &&
        (keys.length
            ? keys.every((key) => el.getAttribute(key) === old.getAttribute(key))
            : el.isEqualNode(old)));
    return options.length === 1 ? options[0] : undefined;
}
function presentWorkspaceChange(snapshot) {
    if (!workspaceCanRefresh() || snapshot.rev < S.rev)
        return false;
    const collections = [
        snapshot.papers,
        snapshot.chapters,
        snapshot.tasks,
        snapshot.files,
        snapshot.sources,
        snapshot.notes,
        snapshot.submissions,
        snapshot.activity,
        snapshot.analyses,
        snapshot.opportunities,
        snapshot.tools,
        snapshot.drafts,
    ];
    if (collections.some((rows) => !Array.isArray(rows) || rows.some((row) => !row || typeof row !== 'object')))
        throw Error('Invalid workspace response');
    const body = document.getElementById('body');
    if (!body)
        return false;
    const desk = view === 'dashboard' && !paperId;
    const currentDesk = desk ? body.querySelector('[data-gallery-current]') : null;
    const selected = paperId ||
        currentDesk?.dataset.galleryCurrent ||
        (view === 'tasks'
            ? taskViewState().mode === 'timeline'
                ? ganttView.selectedStudy()
                : taskViewState().study
            : materialsLibrarySections.includes(view)
                ? libraryStudyId
                : '');
    if (activeStudyId && !snapshot.papers.some(p => p.id === activeStudyId))
        return false;
    if (selected && !snapshot.papers.some((p) => p.id === selected))
        return false;
    const previous = S;
    const previousGallery = galleryPaperId;
    const previousReminder = reminderIndex;
    const active = document.activeElement;
    const position = { top: window.scrollY, left: window.scrollX, behavior: 'instant' };
    const swaps = [];
    const scrolls = [];
    let focus;
    let safe = true;
    let accepted = false;
    const plan = (old, next, rebind = false) => {
        if (!rebind && old.isEqualNode(next))
            return false;
        if (active instanceof HTMLElement && old.contains(active)) {
            focus = matchingWorkspaceControl(active, next);
            if (!focus)
                safe = false;
        }
        // Preserve independently scrolling lists as well as the page.
        for (const el of [old, ...old.querySelectorAll('*')]) {
            if (!el.scrollTop && !el.scrollLeft)
                continue;
            const target = el === old
                ? next
                : el.id
                    ? next.querySelector('#' + CSS.escape(el.id))
                    : el.classList.length
                        ? next.querySelector('.' + CSS.escape(el.classList[0]))
                        : null;
            if (target)
                scrolls.push({ target, top: el.scrollTop, left: el.scrollLeft });
        }
        swaps.push({ old, next });
        return true;
    };
    // Use the normal localized renderers against the candidate. Prepare all regions before touching the page.
    const { storage: _storage, ...candidate } = snapshot;
    const hasProgress = typeof workspaceOpening !== 'undefined' && workspaceOpening.carryProgress(snapshot, candidate);
    S = candidate;
    S.requirements ??= [];
    try {
        // Search and timeline handlers capture their input arrays. Refresh them even when
        // a changed record is outside the current filter and the HTML still matches.
        const changed = (key) => JSON.stringify(previous[key]) !== JSON.stringify(S[key]);
        const sectionName = paperId ? tab : view;
        const rebind = (sectionName === 'sources' && (changed('sources') || changed('files'))) ||
            (sectionName === 'files' && (changed('files') || changed('papers') || changed('chapters'))) ||
            (sectionName === 'tasks' &&
                taskViewState(paperId).mode === 'timeline' &&
                (changed('tasks') || changed('papers')));
        let libraryChanged = false, detailChanged = false, listChanged = false;
        let reminder = null;
        const oldReminder = desk ? body.querySelector('.reminder-box') : null;
        if (desk) {
            if (selected) {
                galleryPaperId = selected;
                if (deskLibrary.selectedPaper()?.id !== selected)
                    return false;
            }
            const fresh = workspaceFragment(dashboard());
            // Only legacy snapshots rely on a separate foreground interview read.
            const count = !hasProgress && currentDesk?.querySelector('[data-progress-interviews]');
            if (count)
                fresh.querySelector('[data-progress-interviews]')?.replaceWith(count.cloneNode(true));
            const section = (selector) => plan(body.querySelector(selector), fresh.querySelector(selector));
            libraryChanged = section('.desk-library');
            section('.writing-workbench');
            section('.metric-strip');
            detailChanged = section('.dashboard-detail');
            reminder = workspaceFragment(reminderBox()).firstElementChild;
            if (oldReminder && reminder)
                plan(oldReminder, reminder);
            if (oldReminder && !reminder && oldReminder.contains(active))
                return false;
        }
        else if (paperId) {
            const fresh = workspaceFragment(paper());
            const section = (selector) => plan(body.querySelector(selector), fresh.querySelector(selector));
            section('.workspace-project-hero');
            // Tab buttons and their horizontal scroll position stay mounted.
            if (tab === 'overview') {
                for (const selector of [
                    '.research-overview-main',
                    '.research-overview-context',
                    '.research-overview-details',
                ]) {
                    const old = body.querySelector(selector);
                    const next = fresh.querySelector(selector);
                    if (old.children.length !== next.children.length)
                        plan(old, next);
                    else
                        Array.from(old.children).forEach((panel, i) => plan(panel, next.children[i]));
                }
            }
            else
                listChanged = plan(body.querySelector('.aurora-tab-content'), fresh.querySelector('.aurora-tab-content'), rebind);
        }
        else {
            const html = view === 'tasks' ? taskWorkspace() : workspaceViews[view]();
            const fragment = workspaceFragment(html);
            if (fragment.childElementCount !== 1 || body.childElementCount !== 1)
                return false;
            listChanged = plan(body.firstElementChild, fragment.firstElementChild, rebind);
            if (materialsLibrarySections.includes(view)) {
                const nav = workspaceFragment(renderMaterialsNavigation(view));
                plan(document.querySelector('.materials-navigation'), nav.firstElementChild);
            }
        }
        const project = document.getElementById('workspace-project');
        if (project) {
            const staged = project.cloneNode(false);
            renderWorkspaceProject(staged);
            if (!project.isEqualNode(staged))
                plan(project, staged);
        }
        if (!safe)
            return false;
        for (const pair of swaps)
            pair.old.replaceWith(pair.next);
        if (desk) {
            if (libraryChanged) {
                const library = body.querySelector('.desk-library');
                bindPaperDrag(library);
                deskLibrary.bind(library, false);
            }
            if (detailChanged)
                bindTaskCardActions(body.querySelector('.dashboard-upcoming'));
            if (!!oldReminder !== !!reminder) {
                if (reminder)
                    body.querySelector('.workspace-top').append(reminder);
                else
                    oldReminder?.remove();
                startReminderTimer();
            }
        }
        else if (listChanged) {
            disposeTaskOrbit();
            if (view === 'tasks')
                bindTaskWorkbench();
            else
                bindWorkspaceBody(body, !paperId);
        }
        if (paperId) {
            const title = S.papers.find((p) => p.id === paperId).title ?? '';
            if ($('#title').textContent !== title)
                $('#title').textContent = title;
        }
        accepted = true;
        focus?.focus({ preventScroll: true });
        for (const { target, top, left } of scrolls)
            target.scrollTo({ top, left, behavior: 'instant' });
        if (position.top !== window.scrollY || position.left !== window.scrollX)
            window.scrollTo(position);
        return true;
    }
    finally {
        if (!accepted) {
            S = previous;
            galleryPaperId = previousGallery;
            reminderIndex = previousReminder;
            for (const pair of swaps)
                if (pair.next.isConnected)
                    pair.next.replaceWith(pair.old);
        }
    }
}
