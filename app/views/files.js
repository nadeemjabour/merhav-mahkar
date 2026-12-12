// Generated from app/views/files.ts by npm run compile.
function workspaceFileList(files) {
    if (!files.length)
        return `<p class="muted">${uiText('טרם צורפו קבצים.')}</p>`;
    return `<ul class="workspace-list">${files.map(file => `<li>${workspaceIcon('files')}<a href="/api/file/${encodeURIComponent(file.id)}" dir="auto">${esc(file.name)}</a><small>${esc(date(file.date))}</small></li>`).join('')}</ul>`;
}
function fileCabinetData(scope, { study } = {}) {
    return { scope, study, files: S.files, papers: S.papers, chapters: S.chapters };
}
function files(scope = '', options) {
    return fileCabinet.render(fileCabinetData(scope, options));
}
function mountFileCabinet(root, scope, options) {
    fileCabinet.bind(root, fileCabinetData(scope, options), {
        upload: uploadFile,
        preview: openAttachmentVersion,
        uploadFolder,
        export: exportWriting,
        assign: assignFile,
        assignChapter: assignFileChapter,
        error: message => toast(message, true)
    });
}
schemas.requirements = [
    ['title', 'שם הקובץ הנדרש', 'required'], ['paperId', 'מחקר', 'papers'], ['chapterId', 'פרק', 'chapters'],
    ['reason', 'מדוע הקובץ נדרש', 'text'], ['status', 'זמינות', ['חסר', 'דורש בדיקה', 'זמין באפליקציה במחשב זה', 'נמצא במחשב אחר', 'קישור חיצוני']],
    ['fileId', 'קובץ שצורף', 'files'], ['location', 'תיאור המיקום או המחשב'], ['link', 'קישור חיצוני', 'url']
];
labels.requirements = 'קובץ נדרש';
