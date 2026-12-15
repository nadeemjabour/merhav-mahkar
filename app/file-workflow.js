// Generated from app/file-workflow.ts by npm run compile.
const attachmentLimit = 50 * 1024 * 1024;
Object.assign(window.MerhavMessages ||= {}, {
    'הקובץ לא נמצא': ['File not found', 'لم يُعثر على الملف'],
});
function attachmentCategoryOptions(selected) {
    return cats.map(category => `<option value="${esc(category)}" ${selected === category ? 'selected' : ''}>${esc(uiText(category))}</option>`).join('');
}
function asBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}
async function saveAttachment(file, fields, returnFile = false) {
    if (file.size > attachmentLimit)
        throw Error(uiText('עד 50MB לקובץ'));
    const data = await asBase64(file);
    const result = await queuedMutation('/api/upload', { ...fields, name: file.name, data, ...(returnFile ? { returnFile: true } : {}) });
    acceptSavedState(returnFile ? result.state : result);
    return returnFile ? result.file : undefined;
}
function uploadFile(selectedPaper = paperId, dropped, { versionOf, onSaved } = {}) {
    const base = versionOf && S.files.find(file => file.id === versionOf);
    if (versionOf && !base)
        return toast(uiText('הקובץ לא נמצא'), true);
    const dialog = $('#modal');
    const associations = base ? '' : `<div class="formgrid">
    <label class="field">${uiText('מחקר')}<select name="paperId"><option value="">${uiText('אזור כללי')}</option>${S.papers.map(paper => `<option value="${esc(paper.id)}" ${selectedPaper === paper.id ? 'selected' : ''}>${esc(paper.title)}</option>`).join('')}</select></label>
    <label class="field">${uiText('קטגוריה')}<select name="category">${attachmentCategoryOptions()}</select></label>
    <label class="field">${uiText('פרק')}<select name="chapterId"></select></label>
  </div>`;
    dialog.innerHTML = `<form id="fileform" class="cab-upload-dialog${base ? ' cab-version-upload' : ''}">
    <header class="cab-modal-head"><h2>${uiText(base ? 'הוספת גרסה' : 'העלאת קובץ')}</h2>
      ${base ? `<p dir="auto">${esc(base.versionGroupName || base.name)}</p>` : ''}
    </header>
    <div class="cab-modal-body">${associations}
      <div class="cab-upload-zone"><label class="field">${uiText('קובץ עד 50MB')}<input type="file" name="file" required></label></div>
    </div>
    <div class="modalfoot cab-modal-footer">${action(uiText('ביטול'), "document.querySelector('#modal').close()")}
      <button class="primary" type="submit">${uiText(base ? 'שמירת גרסה' : 'העלאה ושמירה')}</button></div></form>`;
    const form = $('#fileform');
    const { paperId: paperSelect, chapterId: chapterSelect, category, file: fileInput } = form.elements;
    const submit = form.querySelector('button.primary');
    if (paperSelect) {
        const updateChapters = () => {
            chapterSelect.innerHTML = `<option value="">${uiText('ללא שיוך')}</option>` + S.chapters
                .filter(chapter => chapter.paperId === paperSelect.value)
                .map(chapter => `<option value="${esc(chapter.id)}">${esc(chapter.title)}</option>`).join('');
        };
        paperSelect.onchange = updateChapters;
        updateChapters();
    }
    if (!dialog.open)
        dialog.showModal();
    if (dropped) {
        try {
            const transfer = new DataTransfer();
            transfer.items.add(dropped);
            fileInput.files = transfer.files;
        }
        catch {
            fileInput.focus();
        }
    }
    form.onsubmit = async (event) => {
        event.preventDefault();
        const file = fileInput.files[0];
        if (!file || submit.disabled)
            return;
        submit.disabled = true;
        const fields = base ? { versionOf } : { paperId: paperSelect.value, chapterId: chapterSelect.value, category: category.value };
        try {
            const saved = await saveAttachment(file, fields, Boolean(onSaved));
            onSaved?.(saved);
            if (form.isConnected)
                dialog.close();
            renderBody();
            toast(uiText(base ? 'גרסת הקובץ נשמרה' : 'הקובץ נשמר בתיקייה המתאימה'));
            if (fields.category === 'כלי מחקר' && fields.paperId) {
                toast(uiText('הכלי נוסף למאגר או קושר לכלי זהה בתוכן. יש לבדוק את פרטיו.'));
            }
        }
        catch (error) {
            toast(error.message, true);
        }
        finally {
            submit.disabled = false;
        }
    };
}
function openAttachmentVersion(file, number) {
    const dialog = $('#modal');
    const url = '/api/file/' + encodeURIComponent(file.id);
    const previous = file.latest === false;
    const canPreview = Number.isFinite(file.size) && file.size <= 256 * 1024 &&
        /\.(txt|md|csv|tsv|json|log)$/i.test(file.name || '');
    const fallback = uiText('אפשר להוריד את הגרסה ולפתוח אותה במכשיר.');
    const status = file.latest === true ? 'עדכנית' : previous ? 'גרסה קודמת' : '';
    dialog.innerHTML = `<section class="cab-version-dialog"${previous ? ' data-previous' : ''}>
    <header class="cab-modal-head"><h2 dir="auto">${esc(file.name)}</h2>
      <p>${esc(uiText('גרסה'))} ${new Intl.NumberFormat(uiLocale()).format(number)}
        ${status ? ' · ' + esc(uiText(status)) : ''} · <bdi>${esc(date(file.date))}</bdi></p>
    </header>
    <div class="cab-modal-body"><${canPreview ? 'pre' : 'p'} class="cab-preview-text" dir="auto">${esc(canPreview ? uiText('טוען תצוגה מקדימה…') : fallback)}</${canPreview ? 'pre' : 'p'}></div>
    <div class="modalfoot cab-modal-footer">
      ${action(uiText('סגירה'), "document.querySelector('#modal').close()")}
      <a class="cab-download" href="${url}" download>${esc(uiText('הורדת הגרסה'))}</a>
    </div></section>`;
    dialog.showModal();
    if (!canPreview)
        return;
    const region = dialog.querySelector('.cab-preview-text');
    const request = new AbortController();
    dialog.addEventListener('close', () => request.abort(), { once: true });
    fetch(url, { signal: request.signal })
        .then(response => {
        if (!response.ok)
            throw Error(fallback);
        return response.text();
    })
        .then(text => { if (region.isConnected)
        region.textContent = text; })
        .catch(() => { if (region.isConnected)
        region.textContent = fallback; });
}
function assignFile(id) {
    const file = S.files.find(record => record.id === id);
    if (!file)
        return;
    const dialog = $('#modal');
    dialog.innerHTML = `<h2>${uiText('שיוך קובץ למאמר')}</h2><p>${esc(file.name)}</p><form id="assign-file">
    <label class="field">${uiText('מאמר')}<select name="paperId"><option value="">${uiText('כללי ללא שיוך')}</option>${S.papers.map(paper => `<option value="${esc(paper.id)}" ${file.paperId === paper.id ? 'selected' : ''}>${esc(paper.code + ' — ' + paper.title)}</option>`).join('')}</select></label>
    <label class="field">${uiText('פרק')}<select name="chapterId"></select></label>
    <label class="field">${uiText('קטגוריה')}<select name="category">${attachmentCategoryOptions(file.category)}</select></label>
    <div class="modalfoot">${action(uiText('ביטול'), "document.querySelector('#modal').close()")}<button class="primary">${uiText('שמירת השיוך')}</button></div></form>`;
    const form = $('#assign-file');
    const { paperId: paperSelect, chapterId: chapterSelect, category } = form.elements;
    const updateChapters = () => {
        chapterSelect.innerHTML = `<option value="">${uiText('ללא שיוך לפרק')}</option>` + S.chapters
            .filter(chapter => chapter.paperId === paperSelect.value)
            .map(chapter => `<option value="${esc(chapter.id)}" ${file.chapterId === chapter.id ? 'selected' : ''}>${esc(chapter.title)}</option>`).join('');
    };
    paperSelect.onchange = updateChapters;
    updateChapters();
    dialog.showModal();
    form.onsubmit = async (event) => {
        event.preventDefault();
        const submit = form.querySelector('button.primary');
        if (submit.disabled)
            return;
        submit.disabled = true;
        try {
            acceptSavedState(await queuedMutation('/api/reassign-file', { fileId: id, paperId: paperSelect.value, chapterId: chapterSelect.value, category: category.value }));
            if (form.isConnected)
                dialog.close();
            renderBody();
            toast(uiText('הקובץ שויך ונשמר בתיקיית המאמר שנבחר'));
        }
        catch (error) {
            toast(error.message, true);
        }
        finally {
            submit.disabled = false;
        }
    };
}
async function assignFileChapter(id, chapterId) {
    const file = S.files.find(record => record.id === id);
    if (!file)
        return;
    try {
        acceptSavedState(await queuedMutation('/api/reassign-file', { fileId: id, paperId: file.paperId, chapterId, category: file.category }));
        toast(uiText('שיוך הפרק נשמר'));
    }
    catch (error) {
        toast(error.message, true);
    }
    renderBody();
}
async function restoreDeletedFile(id) {
    try {
        await workspaceMutation({ action: 'restore-file', fileId: id });
        renderBody();
        toast(uiText('הקובץ שוחזר'));
    }
    catch (error) {
        toast(error.message, true);
    }
}
function uploadFolder(selectedPaper = paperId) {
    const dialog = $('#modal');
    dialog.innerHTML = `<h2>${uiText('העלאת תיקייה')}</h2>
    <p class="muted">${uiText('הקבצים יישמרו בתיקיית המאמר שנבחר, עם מבנה תתי־התיקיות ושמות הקבצים. עד 50MB לקובץ. תיקיות ריקות וקבצים מוסתרים אינם מועלים.')}</p>
    <form id="folder-form"><div class="formgrid">
      <label class="field">${uiText('מאמר')}<select name="paperId"><option value="">${uiText('אזור כללי ללא שיוך')}</option>${S.papers.map(paper => `<option value="${esc(paper.id)}" ${selectedPaper === paper.id ? 'selected' : ''}>${esc(paper.code + ' — ' + paper.title)}</option>`).join('')}</select></label>
      <label class="field">${uiText('קטגוריה')}<select name="category">${attachmentCategoryOptions()}</select></label>
      <label class="field">${uiText('שיוך לפרק')}<select name="chapterId"></select></label>
      <label class="field">${uiText('בחירת תיקייה')}<input type="file" id="folder-files" webkitdirectory directory multiple required></label>
    </div><label class="folder-private"><input type="checkbox" name="sensitive"> ${uiText('התיקייה כוללת חומרים פנימיים או ראיונות')}</label>
    <div id="folder-progress" role="status">${uiText('בחרו תיקייה כדי לראות את מספר הקבצים.')}</div>
    <div class="modalfoot"><button type="button" id="folder-cancel">${uiText('ביטול')}</button><button class="primary" id="folder-submit" disabled>${uiText('העלאת התיקייה ושמירה')}</button></div></form>`;
    const form = $('#folder-form');
    const { paperId: paperSelect, chapterId: chapterSelect, category, sensitive } = form.elements;
    const filesInput = form.querySelector('#folder-files');
    const progress = form.querySelector('#folder-progress');
    const submit = form.querySelector('#folder-submit');
    const cancel = form.querySelector('#folder-cancel');
    let running = false;
    let stop = false;
    let queue = [];
    let batchId = uid();
    const updateChapters = () => {
        chapterSelect.innerHTML = `<option value="">${uiText('ללא שיוך לפרק')}</option>` + S.chapters
            .filter(chapter => chapter.paperId === paperSelect.value)
            .map(chapter => `<option value="${esc(chapter.id)}">${esc(chapter.title)}</option>`).join('');
    };
    paperSelect.onchange = updateChapters;
    updateChapters();
    filesInput.onchange = () => {
        batchId = uid();
        const all = Array.from(filesInput.files);
        queue = all.filter(file => !(file.webkitRelativePath || file.name).split('/').some(part => part.startsWith('.') || part.startsWith('~')));
        submit.disabled = !queue.length;
        submit.textContent = uiText('העלאת התיקייה ושמירה');
        progress.textContent = uiText('קבצים להעלאה') + ' · ' + queue.length.toLocaleString(uiLocale()) +
            (all.length !== queue.length ? ' · ' + uiText('קבצים מוסתרים או זמניים דולגו') + ' · ' +
                (all.length - queue.length).toLocaleString(uiLocale()) : '');
    };
    cancel.onclick = () => {
        if (running) {
            stop = true;
            progress.textContent = uiText('ההעלאה תיעצר לאחר הקובץ הנוכחי. קבצים שכבר נשמרו יישארו.');
        }
        else {
            dialog.close();
        }
    };
    form.onsubmit = async (event) => {
        event.preventDefault();
        if (running || !queue.length)
            return;
        running = true;
        stop = false;
        submit.disabled = filesInput.disabled = true;
        cancel.textContent = uiText('עצירת ההעלאה');
        const fields = { paperId: paperSelect.value, chapterId: chapterSelect.value, category: category.value, folderId: batchId, sensitive: sensitive.checked };
        const remaining = [];
        const errors = [];
        let saved = 0;
        for (const [index, file] of queue.entries()) {
            if (stop) {
                remaining.push(...queue.slice(index));
                break;
            }
            progress.textContent = uiFormat('מעלה {index} מתוך {total} — {name}', {
                index: (index + 1).toLocaleString(uiLocale()), total: queue.length.toLocaleString(uiLocale()), name: file.name,
            });
            try {
                await saveAttachment(file, { ...fields, relativePath: file.webkitRelativePath });
                saved++;
            }
            catch (error) {
                remaining.push(file);
                errors.push(file.name + ': ' + error.message);
            }
        }
        running = false;
        filesInput.disabled = false;
        queue = remaining;
        cancel.textContent = uiText('סגירה');
        submit.textContent = uiText(queue.length ? 'ניסיון חוזר לקבצים שנותרו' : 'ההעלאה הושלמה');
        submit.disabled = !queue.length;
        const summary = uiFormat('נשמרו {count} קבצים בהצלחה.', { count: saved.toLocaleString(uiLocale()) }) + ' ' +
            (queue.length ? uiFormat('נותרו {count} קבצים. אפשר לנסות שוב.', { count: queue.length.toLocaleString(uiLocale()) })
                : uiText('מבנה התיקייה נשמר.'));
        progress.textContent = summary +
            (errors.length ? ' ' + errors.slice(0, 5).join(' | ') : '');
        renderBody();
        toast(summary, !!queue.length);
    };
    dialog.showModal();
}
