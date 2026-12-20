// Generated from app/chapter-writing.ts by npm run compile.
Object.assign(window.MerhavMessages ||= {}, {
    'שומר טיוטה…': ['Saving draft…', 'جارٍ حفظ المسودة…'],
    'טיוטה נשמרה': ['Draft saved', 'تم حفظ المسودة'],
    'טיוטה שוחזרה': ['Draft restored', 'تم استعادة المسودة'],
    'הטיוטה שמורה בדפדפן': ['Draft saved in this browser', 'المسودة محفوظة في هذا المتصفح'],
    'שמירת הטיוטה נכשלה': ['Draft could not be saved', 'تعذّر حفظ المسودة'],
    'הפרק נשמר': ['Chapter saved', 'تم حفظ الفصل'],
    'הפרק לא נמצא': ['Chapter unavailable', 'الفصل غير متاح']
});
let activeWritingChapterId = '';
const pendingChapterDrafts = new Map();
function chapterWritingAccount() {
    return $('[data-writing-draft-scope]')?.dataset.writingDraftScope || '';
}
function chapterWritingDraftKey(chapter) {
    const key = 'chapter-writing:' + encodeURIComponent(chapter.paperId) + ':' + encodeURIComponent(chapter.id);
    const account = chapterWritingAccount();
    return account ? key + ':' + encodeURIComponent(account) : key;
}
function getWritingBrowserDraft(key) {
    try {
        return JSON.parse(localStorage.getItem('postdoc-draft:' + key) || 'null');
    }
    catch {
        return null;
    }
}
function putWritingBrowserDraft(draft) {
    try {
        localStorage.setItem('postdoc-draft:' + draft.key, JSON.stringify(draft));
        return true;
    }
    catch {
        return false;
    }
}
function chapterWritingDraft(chapter) {
    const key = chapterWritingDraftKey(chapter);
    const legacy = 'chapters:' + chapter.id + ':' + chapter.paperId;
    return [
        pendingChapterDrafts.get(key)?.draft,
        getWritingBrowserDraft(key),
        S.drafts?.find(draft => draft.key === key),
        S.drafts?.find(draft => draft.key === legacy),
        chapterWritingAccount() ? null : getWritingBrowserDraft(legacy)
    ].filter((draft) => typeof draft?.data?.content === 'string' && typeof draft.date === 'string' &&
        (draft.key === key || (draft.key === legacy && draft.date > (chapter.updated || '') &&
            draft.data.content !== (chapter.content ?? ''))))
        .sort((a, b) => b.date.localeCompare(a.date))[0];
}
function chapterWritingPreview(chapter) {
    return chapterWritingDraft(chapter)?.data.content ?? chapter.content ?? '';
}
function preferredWritingChapter(researchId) {
    const chapters = S.chapters.filter(chapter => chapter.paperId === researchId);
    const recent = chapters.map(chapter => {
        const draft = chapterWritingDraft(chapter);
        return { chapter, draft, updated: draft?.date ?? chapter.updated ?? '' };
    }).filter(item => item.draft || item.chapter.content?.trim())
        .sort((a, b) => Number(Boolean(b.draft)) - Number(Boolean(a.draft)) ||
        b.updated.localeCompare(a.updated));
    return recent[0]?.chapter ?? chapters.sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0))[0];
}
function currentWritingChapter() {
    if (view !== 'papers' || tab !== 'writing')
        return null;
    return S.chapters.find(chapter => chapter.paperId === paperId && chapter.id === activeWritingChapterId);
}
function openChapterWriting(researchId, chapterId, { fromRoute = false } = {}) {
    const chapter = S.chapters.find(item => item.id === chapterId && item.paperId === researchId);
    if (!chapter || !S.papers.some(item => item.id === researchId))
        return false;
    const inEditor = !!currentWritingChapter();
    rememberWorkspaceStudy(researchId);
    galleryPaperId = paperId = researchId;
    activeWritingChapterId = chapterId;
    view = 'papers';
    tab = 'writing';
    q = filter = '';
    const hash = '#paper/' + encodeURIComponent(researchId) + '/chapters/' + encodeURIComponent(chapterId);
    if (location.hash !== hash) {
        if (fromRoute || inEditor)
            history.replaceState(null, '', hash);
        else
            history.pushState(null, '', hash);
    }
    render();
    if (!fromRoute) {
        window.scrollTo(0, 0);
        $('[data-writing-title]')?.focus({ preventScroll: true });
    }
    return true;
}
async function flushChapterWritingDraft(pending) {
    const { draft } = pending;
    if (pending.sent || pendingChapterDrafts.get(draft.key) !== pending)
        return;
    clearTimeout(pending.timer);
    pending.sent = true;
    try {
        acceptSavedState(await queuedMutation('/api/draft', { draft }));
        if (pendingChapterDrafts.get(draft.key) === pending) {
            pendingChapterDrafts.delete(draft.key);
            pending.update('טיוטה נשמרה');
        }
    }
    catch {
        pending.sent = false;
        if (pendingChapterDrafts.get(draft.key) === pending) {
            pending.update(pending.cached ? 'הטיוטה שמורה בדפדפן' : 'שמירת הטיוטה נכשלה');
        }
    }
}
function addFirstWritingChapter(researchId) {
    if (researchId !== paperId || !S.papers.some(paper => paper.id === researchId))
        return;
    const fields = schemas.chapters.filter(([name]) => name !== 'content');
    articleAwareEdit('chapters', null, { paperId: researchId }, fields);
}
function editChapterProperties(chapter) {
    const fields = schemas.chapters.filter(([name]) => name !== 'content');
    articleAwareEdit('chapters', chapter.id, {}, fields);
}
function bindChapterWriting(root, paper, chapter) {
    const editor = root.querySelector('#chapter-draft');
    const status = root.querySelector('[data-writing-status]');
    const saveButton = root.querySelector('[data-writing-save]');
    const key = chapterWritingDraftKey(chapter);
    const restored = chapterWritingDraft(chapter);
    let savedContent = chapter.content ?? '';
    let baseline = restored?.baselineContent ?? savedContent;
    let saving = false;
    function update(label) { status.textContent = uiText(label); }
    function rememberDraft() {
        clearTimeout(pendingChapterDrafts.get(key)?.timer);
        const draft = { key, date: now(), data: { content: editor.value }, baselineContent: baseline };
        const pending = { draft, cached: putWritingBrowserDraft(draft), update };
        pendingChapterDrafts.set(key, pending);
        return pending;
    }
    editor.value = restored?.data.content ?? savedContent;
    update(restored ? 'טיוטה שוחזרה' : 'הפרק נשמר');
    const pendingDraft = pendingChapterDrafts.get(key);
    if (pendingDraft)
        pendingDraft.update = update;
    else if (restored && !S.drafts?.some(draft => draft.key === key && draft.date === restored.date)) {
        const pending = rememberDraft();
        pending.timer = setTimeout(() => flushChapterWritingDraft(pending), 550);
    }
    editor.addEventListener('input', () => {
        const pending = rememberDraft();
        update('שומר טיוטה…');
        pending.timer = setTimeout(() => flushChapterWritingDraft(pending), 550);
    });
    async function saveChapter() {
        if (saving)
            return;
        const content = editor.value;
        const pending = rememberDraft();
        const { draft } = pending;
        saving = editor.readOnly = saveButton.disabled = true;
        update('שומר…');
        try {
            acceptSavedState(await queuedMutation('/api/save-record', {
                kind: 'chapters',
                data: { id: chapter.id, content },
                baseline: { id: chapter.id, paperId: paper.id, content: baseline },
                draftKey: key,
                expectExisting: true
            }));
            savedContent = baseline = S.chapters.find(item => item.id === chapter.id)?.content ?? content;
            if (pendingChapterDrafts.get(key) === pending) {
                pendingChapterDrafts.delete(key);
                if (getWritingBrowserDraft(key)?.date === draft.date) {
                    try {
                        localStorage.removeItem('postdoc-draft:' + key);
                    }
                    catch { }
                }
                editor.value = savedContent;
                update('הפרק נשמר');
                const outline = root.querySelector('#chapter-writing-outline ul');
                outline.innerHTML = chapterWritingOrderedOutline(S.chapters.filter(item => item.paperId === paper.id), chapter.id);
            }
        }
        catch (error) {
            await flushChapterWritingDraft(pending);
            toast(uiText(error.message), true);
        }
        finally {
            saving = editor.readOnly = saveButton.disabled = false;
        }
    }
    saveButton.addEventListener('click', saveChapter);
    root.addEventListener('keydown', event => {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
            event.preventDefault();
            saveChapter();
        }
    });
    root.addEventListener('click', event => {
        const control = event.target.closest('button');
        if (!control)
            return;
        if (control.hasAttribute('data-writing-back')) {
            openPaper(paper.id);
            window.scrollTo(0, 0);
        }
        if (control.hasAttribute('data-writing-properties'))
            editChapterProperties(chapter);
        if (control.hasAttribute('data-writing-chapter') && control.dataset.writingChapter !== chapter.id) {
            openChapterWriting(paper.id, control.dataset.writingChapter);
        }
        if (control.dataset.writingPanel) {
            root.dataset.openPanel = root.dataset.openPanel === control.dataset.writingPanel ? '' : control.dataset.writingPanel;
            for (const panel of root.querySelectorAll('[data-writing-panel]')) {
                panel.setAttribute('aria-expanded', String(root.dataset.openPanel === panel.dataset.writingPanel));
            }
        }
        if (control.hasAttribute('data-writing-source')) {
            const source = chapterEvidence(paper.id, chapter.id).find(item => item.id === control.dataset.writingSource);
            if (!source)
                return;
            for (const item of root.querySelectorAll('[data-writing-source]'))
                item.setAttribute('aria-pressed', String(item === control));
            const detail = root.querySelector('[data-writing-source-detail]');
            detail.innerHTML = sourceDetail(source, chapterWritingFiles(paper, S.chapters.filter(item => item.paperId === paper.id)));
            detail.focus();
        }
    });
}
