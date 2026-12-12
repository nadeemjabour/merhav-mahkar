// Generated from app/chapter-writing-view.ts by npm run compile.
Object.assign(window.MerhavMessages ||= {}, {
    'עורך הפרקים': ['Chapter editor', 'محرر الفصول'],
    'מבנה הפרקים': ['Chapter outline', 'هيكل الفصول'],
    'מקורות למחקר': ['Research sources', 'مصادر البحث'],
    'פרטי הפרק': ['Chapter details', 'تفاصيل الفصل'],
    'חזרה למחקר': ['Back to research', 'العودة إلى البحث'],
    'פרק ללא כותרת': ['Untitled chapter', 'فصل بدون عنوان']
});
function chapterWritingOrderedOutline(chapters, activeId) {
    const rows = [...chapters].sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
    const ids = new Set(rows.map(chapter => chapter.id));
    const children = new Map();
    const seen = new Set();
    const ordered = [];
    for (const chapter of rows) {
        const parent = chapter.parentId !== chapter.id && ids.has(chapter.parentId) ? chapter.parentId : null;
        if (!children.has(parent))
            children.set(parent, []);
        children.get(parent).push(chapter);
    }
    function collect(chapter, depth) {
        if (seen.has(chapter.id))
            return;
        seen.add(chapter.id);
        ordered.push({ chapter, depth });
        for (const child of children.get(chapter.id) || [])
            collect(child, depth + 1);
    }
    for (const chapter of children.get(null) || [])
        collect(chapter, 0);
    // Retain access to chapters from an older, partially linked outline.
    for (const chapter of rows)
        collect(chapter, 0);
    return ordered.map(({ chapter, depth }) => {
        const title = chapter.title || uiText('פרק ללא כותרת');
        const status = chapter.status === 'הושלם' ? 'הושלם' : chapter.content?.trim() ? 'טיוטה' : chapter.status || 'טרם התחיל';
        return '<li style="--writing-depth:' + Math.min(depth, 4) + '"><button type="button" class="chapter-writing-select" data-writing-chapter="' + esc(chapter.id) +
            '" aria-current="' + String(chapter.id === activeId) + '"><strong dir="auto">' + esc(title) +
            '</strong><small>' + esc(uiText(status)) + '</small></button></li>';
    }).join('');
}
function chapterWritingFiles(paper, chapters) {
    const chapterIds = new Set(chapters.map(chapter => chapter.id));
    return S.files.filter(file => !file.sensitive &&
        (file.paperId === paper.id || (!file.paperId && chapterIds.has(file.chapterId))));
}
function renderChapterWriting(paper, chapter, draftText) {
    const chapters = S.chapters.filter(item => item.paperId === paper.id);
    const sources = chapterEvidence(paper.id, chapter.id);
    const files = chapterWritingFiles(paper, chapters)
        .sort((a, b) => Number(b.chapterId === chapter.id) - Number(a.chapterId === chapter.id));
    const sourceButtons = sources.map(source => {
        const credit = sourceCredit(source);
        return '<button type="button" class="chapter-writing-select" data-writing-source="' + esc(source.id) +
            '" aria-pressed="false" aria-controls="chapter-writing-source-detail"><strong dir="auto">' +
            esc(source.title || uiText('מקור ללא כותרת')) + '</strong>' +
            (credit ? '<small dir="auto">' + esc(credit) + '</small>' : '') + '</button>';
    }).join('');
    const title = chapter.title || uiText('פרק ללא כותרת');
    return '<section class="chapter-writing-workspace" data-writing-paper="' + esc(paper.id) + '" aria-labelledby="chapter-writing-title">' +
        '<div class="chapter-writing-breadcrumb"><button type="button" data-writing-back>' + esc(uiText('חזרה למחקר')) + '</button>' +
        '<span dir="auto">' + esc(paper.title) + '</span></div>' +
        '<div class="chapter-writing-heading">' +
        '<div class="chapter-writing-caption"><span class="chapter-writing-sheet-mark" aria-hidden="true"></span>' +
        '<div><span class="chapter-writing-subtitle">' + esc(uiText('עורך הפרקים')) + '</span>' +
        '<h2 id="chapter-writing-title" data-writing-title dir="auto" tabindex="-1">' + esc(title) + '</h2></div></div>' +
        '<div class="chapter-writing-controls">' +
        '<span class="chapter-writing-state" role="status" aria-live="polite" data-writing-status></span>' +
        '<button type="button" class="chapter-writing-properties" data-writing-properties>' + esc(uiText('פרטי הפרק')) + '</button>' +
        '<button type="button" class="primary chapter-writing-save" data-writing-save>' + esc(uiText('שמירה')) + '</button></div></div>' +
        '<div class="chapter-writing-mobile">' +
        '<button type="button" data-writing-panel="outline" aria-expanded="false" aria-controls="chapter-writing-outline">' + esc(uiText('מבנה הפרקים')) + '</button>' +
        '<button type="button" data-writing-panel="sources" aria-expanded="false" aria-controls="chapter-writing-sources">' + esc(uiText('מקורות למחקר')) + '</button></div>' +
        '<div class="chapter-writing-grid">' +
        '<section class="chapter-writing-surface chapter-writing-outline" id="chapter-writing-outline" aria-labelledby="chapter-writing-outline-title">' +
        '<h3 id="chapter-writing-outline-title">' + esc(uiText('מבנה הפרקים')) + '</h3>' +
        '<ul>' + chapterWritingOrderedOutline(chapters, chapter.id) + '</ul></section>' +
        '<div class="chapter-writing-surface chapter-writing-document"><label for="chapter-draft">' + esc(uiText('תוכן הפרק')) + '</label>' +
        '<textarea id="chapter-draft" dir="auto">' + esc(draftText ?? chapter.content ?? '') + '</textarea></div>' +
        '<section class="chapter-writing-surface chapter-writing-sources" id="chapter-writing-sources" aria-labelledby="chapter-writing-sources-title">' +
        '<h3 id="chapter-writing-sources-title">' + esc(uiText('מקורות למחקר')) + '</h3>' +
        '<div class="chapter-writing-source-list">' + (sourceButtons || '<p class="muted">' + esc(uiText('טרם שויכו מקורות.')) + '</p>') + '</div>' +
        '<div id="chapter-writing-source-detail" data-writing-source-detail tabindex="-1"></div>' +
        '<div class="chapter-writing-files"><h4>' + esc(uiText('קבצים מקושרים')) + '</h4>' + workspaceFileList(files) + '</div></section></div></section>';
}
