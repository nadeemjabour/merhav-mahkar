// Generated from app/views/files.ts by npm run compile.
function workspaceFileList(files, layout = 'default') {
    if (!files.length)
        return `<p class="muted">${uiText('טרם צורפו קבצים.')}</p>`;
    const recent = layout === 'recent';
    const rows = files.map(file => {
        const href = '/api/file/' + encodeURIComponent(file.id);
        const name = esc(file.name);
        const updated = esc(date(file.date));
        if (!recent)
            return `<li>${workspaceIcon('files')}<a href="${href}" dir="auto">${name}</a><small>${updated}</small></li>`;
        // Keep the extension in its own LTR badge so punctuation stays legible in mixed-script names.
        const suffix = /\.([a-z0-9]{1,5})$/i.exec(file.name);
        const extension = suffix?.index ? suffix[1] : '';
        const stem = extension ? file.name.slice(0, -extension.length - 1) : file.name;
        const type = extension.toUpperCase();
        return `<li><a class="recent-file-row" href="${href}" aria-label="${name}" title="${name}">
      <span class="recent-file-type" dir="ltr" data-type="${type}" aria-hidden="true">${type || workspaceIcon('files')}</span>
      <span class="recent-file-details"><bdi class="recent-file-name" dir="auto">${esc(stem)}</bdi>
        ${file.date ? `<small class="recent-file-date"><bdi>${updated}</bdi></small>` : ''}</span>
      <span class="recent-file-arrow" aria-hidden="true"></span>
    </a></li>`;
    });
    return `<ul class="${recent ? 'recent-file-list' : 'workspace-list'}">${rows.join('')}</ul>`;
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
