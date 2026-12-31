// Generated from app/workspace-views.ts by npm run compile.
/* workspace-studio */
let workspaceChapterId = '';
function toggleWorkspaceMenu(button) {
    const open = button.getAttribute('aria-expanded') !== 'true';
    document.body.classList.toggle('workspace-nav-open', open);
    button.setAttribute('aria-expanded', String(open));
}
function workspaceIcon(key, fallback = '') {
    const shapes = {
        dashboard: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
        citation: 'M3 5h7v7q0 5-6 7l-1-3q4-1 4-4H3z M14 5h7v7q0 5-6 7l-1-3q4-1 4-4h-4z',
        papers: 'M5 3h10l4 4v14H5z M14 3v5h5 M8 12h8 M8 16h6',
        tasks: 'M5 3h14v18H5z M8 12l3 3 5-6',
        gantt: 'M5 4v16h15 M8 8h5 M11 12h8 M8 16h6',
        sources: 'M3 5h7l2 2 2-2h7v14h-7l-2 2-2-2H3z M12 7v14',
        files: 'M3 7V5h6l3 3h9v12H3z',
        analyses: 'M4 4v16h17 M8 15l4-4 4 2 4-6',
        tools: 'M9 3h6 M10 3v7l-5 8a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-8V3 M8 15h8',
        opportunities: 'M4 4l17 8-17 8 3-8z M7 12h14',
        activity: 'M21 12a9 9 0 1 1-2-6 M12 7v6l4 2 M21 3v4h-4',
        chat: 'M4 5h16v12H9l-5 4z M8 9h8 M8 13h6',
        settings: 'M12 3l8 4v10l-8 4-8-4V7z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
        writing: 'M4 20l4-1L20 7l-3-3L5 16z M14 7l3 3',
        clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 7v5l3 2',
    };
    return shapes[key]
        ? `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${shapes[key]}"/></svg>`
        : fallback;
}
// This is a navigation preference only. Keep the complete authorized snapshot for saves.
let activeStudyId = '';
function studySessionKey() {
    return 'active-study:' + recordDraftPrefix();
}
function restoreWorkspaceStudy() {
    let id = '';
    try {
        id = sessionStorage.getItem(studySessionKey()) || '';
    }
    catch { }
    rememberWorkspaceStudy(S.papers.some(p => p.id === id) ? id : '');
}
function rememberWorkspaceStudy(id) {
    if (id && !S.papers.some(p => p.id === id))
        return false;
    if (activeStudyId !== id)
        deskLibrary.resetFilters();
    activeStudyId = id;
    if (id)
        galleryPaperId = id;
    taskViewState().study = id;
    ganttView.setStudy(id);
    window.activityPaper = id;
    publicationDirectory.study = id || 'all';
    try {
        if (id)
            sessionStorage.setItem(studySessionKey(), id);
        else
            sessionStorage.removeItem(studySessionKey());
    }
    catch { /* Memory-only selection when storage is disabled. */ }
    return true;
}
function selectInlineStudy(id) {
    if (rememberWorkspaceStudy(id))
        renderWorkspaceProject();
}
function switchWorkspaceStudy(id) {
    if (id === activeStudyId || (id && !S.papers.some(p => p.id === id)))
        return renderWorkspaceProject();
    if (paperId) {
        if (!id)
            return go('dashboard', '');
        const timeline = tab === 'tasks' && taskViewState(paperId).mode === 'timeline';
        return openPaperTab(id, timeline ? 'tasks/timeline' : tab === 'writing' ? 'chapters' : tab);
    }
    if (view === 'tasks') {
        rememberWorkspaceStudy(id);
        renderBody(); // Keep mode, date and timeline position.
    }
    else if (view === 'qualitative') {
        go(view, id, { coding: qualitativeCodingOpen, categories: qualitativeCategoriesOpen,
            themes: qualitativeThemesOpen, reports: qualitativeReportsOpen, interviews: qualitativeInterviewRoute ? {} : null });
    }
    else {
        go(view, id);
    }
    const field = document.querySelector('#workspace-project select');
    if (field)
        field.value = activeStudyId; // Restore after a cancelled switch.
}
function renderWorkspaceProject(slot = $('#workspace-project')) {
    if (!slot)
        return;
    if (!S.papers.length) {
        slot.innerHTML = '';
        return;
    }
    const current = S.papers.find(p => p.id === activeStudyId);
    const all = uiText('כל המחקרים');
    slot.innerHTML = `<div class="workspace-project"><span>${esc(uiText('המחקר הפעיל'))}</span>
    <select hidden onchange="switchWorkspaceStudy(this.value)">
      <option value="">${esc(all)}</option>
      ${S.papers.map(p => `<option value="${esc(p.id)}" ${p === current ? 'selected' : ''}>${esc(p.title || p.code)}</option>`).join('')}
    </select>${studyPickerButton('sidebar', String(current?.title || current?.code || all))}</div>`;
}
const schemas = {
    papers: [
        ['title', 'שם המחקר', 'required'],
        ['topic', 'נושא'],
        ['partners', 'שותפים (הפרדה בפסיקים)'],
        ['language', 'שפת כתיבה', ['עברית', 'العربية', 'English']],
        ['status', 'שלב המחקר', statuses],
        ['work', 'מצב העבודה', work],
        ['priority', 'עדיפות', priority],
        ['due', 'מועד יעד', 'date'],
        ['abstract', 'תקציר', 'text'],
        ['goal', 'מטרה', 'text'],
        ['questions', 'שאלות המחקר', 'text'],
        ['method', 'שיטה', 'text'],
        ['contribution', 'תרומה צפויה', 'text'],
        ['done', 'מה הושלם', 'text'],
        ['missing', 'מה חסר וקבצים נדרשים', 'text'],
        ['decisions', 'החלטות ושאלות פתוחות', 'text'],
        ['journal', 'כתב עת מיועד'],
        ['requirements', 'דרישות ומועדי הגשה', 'text'],
    ],
    chapters: [
        ['title', 'כותרת פרק', 'required'],
        ['parentId', 'פרק אב', 'chapters'],
        ['order', 'סדר תצוגה', 'number'],
        ['status', 'מצב עבודה', work],
        ['location', 'עמוד או כותרת סעיף (או טרם נוצר / לא ידוע)'],
        ['content', 'תוכן הפרק', 'long'],
        ['done', 'עבודה שנעשתה', 'text'],
        ['remaining', 'עבודה שנותרה', 'text'],
        ['notes', 'הערות', 'text'],
        ['fileId', 'קובץ מקושר', 'files'],
        ['link', 'קישור חיצוני', 'url'],
    ],
    tasks: [
        ['title', 'משימה מעשית', 'required'],
        ['paperId', 'מחקר', 'papers'],
        ['chapterId', 'פרק', 'chapters'],
        ['priority', 'עדיפות', priority],
        ['owner', 'אחראי'],
        ['start', 'התחלה', 'date'],
        ['due', 'יעד', 'date'],
        ['status', 'מצב משימה', taskstates],
        ['work', 'מצב עבודה', work],
        ['dependency', 'תלויה במשימה', 'tasks'],
        ['fileId', 'קובץ', 'files'],
        ['noteId', 'הערה', 'notes'],
        ['done', 'מה נעשה', 'text'],
        ['remaining', 'מה חסר', 'text'],
    ],
    notes: [
        ['title', 'כותרת', 'required'],
        ['paperId', 'מחקר', 'papers'],
        ['chapterId', 'פרק', 'chapters'],
        ['type', 'סוג', ['הערה', 'פגישה', 'משוב', 'החלטה', 'שאלה פתוחה']],
        ['date', 'תאריך', 'date'],
        ['content', 'תוכן', 'long'],
    ],
    tools: [
        ['name', 'שם הכלי', 'required'],
        ['type', 'סוג', ['שאלון', 'מדריך ריאיון', 'טופס תצפית', 'כלי ניתוח', 'אחר']],
        ['field', 'תחום'],
        ['purpose', 'מטרה', 'text'],
        ['measures', 'מה הכלי בודק', 'text'],
        ['population', 'אוכלוסיית יעד'],
        ['language', 'שפה'],
        ['instructions', 'הוראות שימוש וניקוד', 'text'],
        ['fileId', 'קובץ מקורי', 'files'],
        ['source', 'מקור וביבליוגרפיה', 'text'],
        ['link', 'קישור', 'url'],
        ['permissions', 'הרשאות שימוש', 'text'],
        ['validity', 'תיעוד תוקף ומהימנות', 'text'],
        ['version', 'גרסה'],
        ['parentId', 'כלי מקור / גרסה קודמת', 'tools'],
        ['date', 'תאריך', 'date'],
        ['paperIds', 'מחקרים שבהם שימש', 'multipapers'],
        ['review', 'מצב הסבר', ['הוזן ידנית', 'הסבר אוטומטי – טעון בדיקה']],
    ],
    sources: [
        ['title', 'כותרת מקור', 'required'],
        ['authors', 'מחברים'],
        ['year', 'שנת פרסום'],
        ['journal', 'כתב עת / הוצאה'],
        ['doi', 'DOI'],
        ['bibliography', 'פרטים ביבליוגרפיים', 'text'],
        ['link', 'קישור', 'url'],
        ['fileId', 'קובץ', 'files'],
        ['status', 'מצב קריאה', ['טרם נקרא', 'בקריאה', 'נקרא', 'נותח']],
        ['paperIds', 'שיוך למחקרים', 'multipapers'],
        ['chapterId', 'פרק', 'chapters'],
        ['goals', 'מטרות המקור', 'text'],
        ['population', 'אוכלוסייה'],
        ['method', 'שיטה', 'text'],
        ['findings', 'ממצאים', 'text'],
        ['limitations', 'מגבלות ומה לא נבדק', 'text'],
        ['contribution', 'תרומה למחקר שלי', 'text'],
        ['changes', 'מה להוסיף או לשנות בעקבותיו', 'text'],
        ['quotes', 'ציטוטים ומספרי עמודים', 'text'],
    ],
    submissions: [
        ['title', 'כתב עת / הגשה', 'required'],
        ['paperId', 'מחקר', 'papers'],
        ['date', 'תאריך הגשה', 'date'],
        ['number', 'מספר הגשה'],
        ['status', 'מצב', ['בהכנה', 'הוגש', 'בבדיקה', 'בתיקונים', 'התקבל', 'נדחה', 'פורסם']],
        ['fileId', 'הגרסה שהוגשה', 'files'],
        ['opportunityId', 'הזדמנות קשורה', 'opportunities'],
        ['chapterId', 'פרק', 'chapters'],
        ['reviewer', 'הערות שופטים', 'long'],
        ['response', 'תשובות', 'long'],
        ['remaining', 'תיקונים שנותרו', 'text'],
        ['taskId', 'משימה קשורה', 'tasks'],
    ],
};
const labels = {
    papers: 'מחקר',
    chapters: 'פרק',
    tasks: 'משימה',
    notes: 'תיעוד',
    tools: 'כלי מחקר',
    sources: 'מקור',
    opportunities: 'הזדמנות',
    submissions: 'הגשה',
};
function refOptions(kind, obj) {
    return (S[kind] || [])
        .filter((x) => x.id !== obj.id &&
        (!['chapters', 'tasks', 'notes', 'files'].includes(kind) ||
            !obj.paperId ||
            x.paperId === obj.paperId))
        .map((x) => [x.id, x.title || x.name]);
}
function edit(kind, id, initial = {}, fields = schemas[kind]) {
    let obj = id
        ? S[kind].find((x) => x.id === id)
        : { paperId, order: S.chapters.filter((c) => c.paperId === paperId).length + 1, ...initial };
    $('#modal').innerHTML =
        `<h2>${id ? uiText('עריכת') : uiText('הוספת')} ${uiText(labels[kind])}</h2>${kind === 'tools' ? '<p class="muted">' + uiText('פרטים ללא ראיות יסומנו לא הוזן. התאמה או תרגום הם גרסה נפרדת ללא ירושת תוקף.') + '</p>' : ''}<form id="editor"${kind === 'tasks' ? ' data-task-editor' : ''}><div class="formgrid">${fields
            .map(([key, label, type]) => {
            let val = obj[key] ?? '', input;
            if (type === 'multipapers') {
                input = `<select multiple name="${key}" size="4">${S.papers.map((p) => `<option value="${esc(p.id)}" ${(val || []).includes(p.id) ? 'selected' : ''}>${esc(p.code + ' ' + p.title)}</option>`).join('')}</select><small>${uiText('Ctrl לבחירת כמה מחקרים')}</small>`;
            }
            else if (Array.isArray(type) || S[type]) {
                let options = Array.isArray(type)
                    ? type.map((x) => [x, uiText(x)])
                    : refOptions(type, obj);
                input = `<select name="${key}">${Array.isArray(type) ? '' : '<option value="">' + uiText('לא הוזן') + '</option>'}${options.map(([k, v]) => `<option value="${esc(k)}" ${val === k ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select>`;
            }
            else if (['text', 'long'].includes(type))
                input = `<textarea name="${key}" style="min-height:${type === 'long' ? 260 : 90}px" dir="auto">${esc(val)}</textarea>`;
            else
                input = `<input name="${key}" dir="auto" step="any" type="${['date', 'number', 'url'].includes(type) ? type : 'text'}" value="${esc(val)}" ${type === 'required' ? 'required' : ''}>`;
            return `<label class="field ${['text', 'long'].includes(type) ? 'wide' : ''}">${uiText(label)}${input}</label>`;
        })
            .join('')}</div><div class="modalfoot">${action(uiText('ביטול'), "document.querySelector('#modal').close()")}<button class="primary" type="submit">${uiText('שמירה')}</button></div><p class="muted">${uiText('יש ללחוץ שמירה לשמירת השינויים. אין לשלוח חומרי משתתפים לשירות חיצוני.')}</p></form>`;
    if (!$('#modal').open)
        $('#modal').showModal();
    $('#editor').onsubmit = async (e) => {
        e.preventDefault();
        let data = Object.fromEntries(new FormData(e.target));
        for (let [k, , t] of fields)
            if (t === 'multipapers')
                data[k] = [...e.target.elements[k].selectedOptions].map((x) => x.value);
        data.id = obj.id || (e.target.dataset.newRecordId ||= uid());
        data.updated = now();
        if (kind === 'chapters') {
            data.order = Number(data.order);
            data.paperId = obj.paperId || paperId;
            data.exportedAt = obj.exportedAt;
            if (data.parentId === data.id)
                return toast(uiText('פרק אינו יכול להיות הורה של עצמו'), true);
        }
        if (kind === 'tasks' && data.dependency) {
            let seen = new Set([data.id]), cur = data.dependency;
            while (cur) {
                if (seen.has(cur))
                    return toast(uiText('תלות מעגלית אינה מותרת'), true);
                seen.add(cur);
                cur = S.tasks.find((x) => x.id === cur)?.dependency;
            }
            if (data.status === 'הושלם' && S.tasks.find((x) => x.id === data.dependency)?.status !== 'הושלם')
                return toast(uiText('יש להשלים קודם את המשימה התלויה'), true);
        }
        if (data.start && data.due && data.start > data.due)
            return toast(uiText('מועד הסיום קודם להתחלה'), true);
        if (kind === 'papers') {
            data.code =
                obj.code ||
                    'מאמר' +
                        String(Math.max(0, ...S.papers.map((p) => Number(String(p.code || '').replace('מאמר', '')) || 0)) + 1).padStart(2, '0');
            data.folderName = obj.folderName || data.title;
        }
        if (kind === 'opportunities' &&
            !['מאמר או גיליון מיוחד', 'כנס'].includes(data.type) &&
            data.ranking.trim() &&
            !['לא חל', 'לא אומת'].includes(data.ranking.trim()))
            return toast(uiText('אין לייחס דירוג רבעוני למענק או לפוסט-דוקטורט'), true);
        if (kind === 'opportunities' &&
            data.ranking &&
            /Q[1-4]/i.test(data.ranking) &&
            (!/20\d\d/.test(data.ranking) || data.ranking.trim().split(/\s+/).length < 4))
            return toast(uiText('לדירוג יש לצרף מאגר, שנה וקטגוריה'), true);
        if (kind === 'tools' && !id && S.tools.some((x) => x.name.trim() === data.name.trim())) {
            if (!confirm(uiText('קיים כלי בשם זה. ליצור רשומה נפרדת? כדי לקשר למחקר נוסף יש לערוך את הכלי הקיים.')))
                return;
        }
        try {
            let state = await queuedMutation('/api/save-record', {
                kind,
                data,
                baseline: obj,
                draftKey: e.target.dataset.draftKey,
            });
            acceptSavedState(state);
            $('#modal').close();
            if (kind === 'chapters' && !id)
                openChapterWriting(data.paperId, data.id);
            else
                render();
            toast(uiText('נשמר בהצלחה'));
        }
        catch (e) {
            toast(uiText(e.message), true);
        }
    };
}
function records(kind) {
    if (kind === 'sources')
        return sourceLibrary.render(S.sources, S.files);
    if (kind === 'opportunities')
        return renderPublicationOpportunities();
    if (kind === 'analyses')
        return renderAnalysisPlanning();
    const rows = sorted(S[kind].filter((x) => !paperId || x.paperId === paperId));
    return `<div class="sectionhead"><span class="muted">${kind === 'tools' ? 'מאגר משותף: קישור כלי לכמה מחקרים באמצעות עריכת רשומה אחת' : ''}</span>${action('＋ ' + labels[kind], `edit('${kind}')`, 'primary')}</div><div class="grid">${rows.map((x) => `<article class="card"><div class="row">${badge(x.status || x.type)}${x.priority ? `<span class="tag">${esc(x.priority)}</span>` : ''}</div><h3 style="margin-top:14px">${esc(x.title || x.name)}</h3><p class="muted">${esc(x.field || x.authors || x.type || '')} ${x.due ? '· ' + date(x.due) : ''}</p><p class="content">${esc((x.content || x.purpose || x.fit || x.reviewer || x.contribution || 'לא הוזן').slice(0, 250))}</p>${kind === 'tools' ? `<p class="muted">${uiText('גרסה')} ${esc(x.version || uiText('לא הוזן'))} ${uiText('· תוקף ומהימנות:')} ${esc(x.validity || uiText('נדרש אימות'))}<br>${uiText('מחקרים:')} ${(x.paperIds || []).map(pname).map(esc).join(', ') || 'לא שויך'}</p>` : ''}${x.link && /^https?:\/\//.test(x.link) ? `<a href="${esc(x.link)}" target="_blank" rel="noopener noreferrer">${uiText('פתיחת מקור חיצוני ↗')}</a>` : ''}<div class="row" style="margin-top:15px">${action(uiText('פרטים ועריכה'), `edit('${kind}','${inlineId(x.id)}')`)}${kind === 'notes' ? action(uiText('המרה למשימה'), `edit('tasks',null,{title:${esc(JSON.stringify(x.title))},paperId:'${inlineId(x.paperId)}',chapterId:'${inlineId(x.chapterId)}',noteId:'${inlineId(x.id)}'})`) : ''}${kind === 'tools' ? action(uiText('יצירת התאמה / תרגום'), `adapt('${inlineId(x.id)}')`) : ''}</div></article>`).join('')}</div>${rows.length ? '' : empty()}`;
}
function adapt(id) {
    let x = S.tools.find((t) => t.id === id);
    edit('tools', null, {
        name: x.name + ' – התאמה',
        parentId: id,
        version: 'התאמה חדשה',
        source: x.source,
        validity: 'נדרש אימות לגרסה המותאמת',
        permissions: 'נדרש אימות',
    });
}
async function retrySave() {
    try {
        await persist();
        toast(uiText('נשמר'));
    }
    catch { }
}
function quick() {
    const items = [
        ['papers', 'papers', labels.papers],
        ['tasks', 'tasks', labels.tasks],
        ['notes', 'writing', labels.notes],
        ['tools', 'tools', labels.tools],
        ['sources', 'sources', labels.sources],
        ['opportunities', 'opportunities', labels.opportunities],
        ['files', 'files', 'צירוף קובץ'],
    ];
    const planets = items
        .map(([kind, icon, label], index) => {
        const drift = `--float-x:${Math.round(Math.random() * 12 - 6)}px;--float-y:${Math.round(Math.random() * 12 - 6)}px;--float-turn:${(Math.random() * 3 - 1.5).toFixed(1)}deg;--float-time:${(5 + Math.random() * 4).toFixed(1)}s;--float-delay:-${(Math.random() * 8).toFixed(1)}s`;
        return `<button type="button" class="quick-planet planet-${index}" data-quick-kind="${kind}" style="${drift}">
      <span class="quick-sphere">${workspaceIcon(icon)}<span>${esc(uiText(label))}</span></span></button>`;
    })
        .join('');
    const dialog = $('#modal');
    dialog.innerHTML = `<section class="quick-orbit" aria-labelledby="quick-title" data-motion="on">
    <header class="quick-orbit-header"><h2 id="quick-title">${uiText('הוספה מהירה')}</h2><div>
      <button type="button" class="quick-utility quick-motion" title="${uiText('השהיית תנועה')}" aria-label="${uiText('השהיית תנועה')}" onclick="toggleQuickMotion(this)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path class="quick-pause" d="M9 5v14M15 5v14"/><path class="quick-play" d="m9 5 10 7-10 7z"/></svg>
      </button>
      <button type="button" class="quick-utility" title="${uiText('סגירה')}" aria-label="${uiText('סגירה')}" onclick="document.querySelector('#modal').close()" autofocus>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
      </button>
    </div></header><div class="quick-orbit-field">${planets}</div>
  </section>`;
    bindQuickAddForms(dialog);
    dialog.showModal();
}
Object.assign((window.MerhavMessages ||= {}), {
    'חזרה להוספה מהירה': ['Back to quick add', 'العودة إلى الإضافة السريعة'],
});
function bindQuickAddForms(dialog) {
    const menu = dialog.querySelector('.quick-orbit');
    const screens = new Map();
    let menuScroll = 0;
    menu.querySelectorAll('[data-quick-kind]').forEach((launcher) => {
        const kind = launcher.dataset.quickKind;
        launcher.addEventListener('click', () => {
            menuScroll = dialog.scrollTop;
            let screen = screens.get(kind);
            if (screen) {
                dialog.replaceChildren(...screen.nodes);
            }
            else {
                if (kind === 'files')
                    uploadFile();
                else
                    edit(kind);
                const form = dialog.querySelector('form');
                const back = document.createElement('button');
                back.type = 'button';
                back.className = 'quick-form-back';
                back.dataset.quickBack = '';
                back.innerHTML = `<span aria-hidden="true">→</span>${esc(uiText('חזרה להוספה מהירה'))}`;
                dialog.prepend(back);
                screen = { nodes: [...dialog.childNodes], back, scroll: 0 };
                screens.set(kind, screen);
                back.addEventListener('click', () => {
                    if (form.querySelector('[type="submit"]')?.disabled)
                        return;
                    screen.scroll = dialog.scrollTop;
                    dialog.replaceChildren(menu);
                    launcher.focus({ preventScroll: true });
                    dialog.scrollTop = menuScroll;
                });
            }
            screen.back.focus({ preventScroll: true });
            dialog.scrollTop = screen.scroll;
        });
    });
}
function toggleQuickMotion(button) {
    const orbit = button.closest('.quick-orbit');
    const paused = orbit.dataset.motion === 'on';
    orbit.dataset.motion = paused ? 'off' : 'on';
    button.title = button.ariaLabel = uiText(paused ? 'הפעלת תנועה' : 'השהיית תנועה');
}
let signingOut = false;
async function signOut() {
    if (signingOut)
        return;
    signingOut = true;
    const buttons = document.querySelectorAll('[data-workspace-logout]');
    buttons.forEach((button) => {
        button.disabled = true;
        button.setAttribute('aria-busy', 'true');
    });
    try {
        await mutationQueue.catch(() => { });
        const result = await api('/auth/logout', {});
        privateSessionChannel?.postMessage(null);
        location.replace(result.redirect || '/');
    }
    catch {
        toast(uiText('היציאה לא הושלמה. נסו שוב.'), true);
    }
    finally {
        signingOut = false;
        buttons.forEach((button) => {
            button.disabled = false;
            button.removeAttribute('aria-busy');
        });
    }
}
schemas.analyses = [
    ['title', 'שאלת המחקר לניתוח', 'required'],
    ['paperId', 'מחקר', 'papers'],
    ['variables', 'משתנים וסולמות מדידה', 'text'],
    ['method', 'ניתוח מוצע'],
    ['notes', 'הנחות והערות', 'text'],
];
labels.analyses = 'ניתוח מתוכנן';
menus.analyses = '▦  תכנון ניתוחים';
function readDraftField(field) {
    return field.multiple
        ? Array.from(field.selectedOptions, (option) => option.value)
        : field.value;
}
function restoreDraftFields(form, draft, fields, initialValues) {
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    for (const [key, label] of fields) {
        const field = form.elements[key];
        if (!field || !Object.hasOwn(draft.data, key))
            continue;
        const value = draft.data[key];
        if (draft.initialValues && Object.hasOwn(draft.initialValues, key)) {
            const original = draft.initialValues[key];
            if (same(value, original))
                continue;
            if (!same(initialValues[key], original) && !same(initialValues[key], value)) {
                const question = uiText('שדה זה השתנה מאז שמירת הטיוטה. להשתמש בערך מהטיוטה?');
                if (!window.confirm([uiText(label), question, String(initialValues[key]) + ' → ' + String(value)].join('\n')))
                    continue;
            }
        }
        if (field.multiple) {
            for (const option of field.options)
                option.selected = Array.isArray(value) && value.includes(option.value);
        }
        else
            field.value = value;
    }
}
const baseEdit = edit;
edit = function (kind, id, initial = {}, fields) {
    const record = id && S[kind].find((item) => item.id === id);
    const task = kind === 'tasks' ? record : null;
    if (id && !record) {
        toast(uiText(kind === 'tasks' ? 'המשימה לא נמצאה' : 'הרשומה לא נמצאה'), true);
        return;
    }
    const draftRecord = kind === 'tools' && !id && initial.parentId
        ? 'new-adaptation-' + encodeURIComponent(initial.parentId)
        : id || 'new';
    // Old unscoped drafts remain accessible from the workspace-wide creation form.
    const scope = paperId ||
        (!id && (initial.paperId || (initial.paperIds?.length === 1 ? initial.paperIds[0] : ''))) ||
        '';
    const key = kind + ':' + draftRecord + ':' + scope;
    const browserKey = recordDraftPrefix() + key;
    S.drafts ??= [];
    let stored = S.drafts.find((d) => d.key === key), local;
    try {
        local = JSON.parse(localStorage.getItem(browserKey) || 'null');
    }
    catch { }
    let draft = local && (!stored || local.date > stored.date) ? local : stored;
    baseEdit(kind, id, initial, fields);
    const form = $('#editor');
    const draftFields = fields || schemas[kind];
    const initialValues = Object.fromEntries(draftFields
        .filter(([key]) => form.elements[key])
        .map(([key]) => [key, readDraftField(form.elements[key])]));
    if (draft) {
        restoreDraftFields(form, draft, draftFields, initialValues);
        toast(uiText('שוחזרה טיוטת עריכה שנשמרה אוטומטית'));
    }
    if (kind === 'chapters' && form.elements.content) {
        let help = document.createElement('p');
        help.className = 'muted';
        help.textContent = uiText('עיצוב Word: כותרת משנה מתחילה ב־## ורווח; הדגשה נכתבת בין **כוכביות כפולות**; לטבלה כתבו כל שורה כך: | עמודה ראשונה | עמודה שנייה |. כיתובים, ציטוטים ומקורות נשמרים כפי שהוזנו, ללא השלמת מידע.');
        form.append(help);
    }
    if (kind === 'tasks' && form.elements.paperId?.tagName === 'SELECT') {
        attachTaskStudyPicker(form.elements.paperId);
    }
    if (form.elements.paperId) {
        form.elements.paperId.addEventListener('change', () => {
            for (let [key, , type] of schemas[kind])
                if (['chapters', 'tasks', 'notes', 'files'].includes(type) && form.elements[key])
                    form.elements[key].innerHTML =
                        '<option value="">' +
                            uiText('לא הוזן') +
                            '</option>' +
                            refOptions(type, { id, paperId: form.elements.paperId.value })
                                .map(([k, v]) => `<option value="${esc(k)}">${esc(v)}</option>`)
                                .join('');
        });
    }
    let hint = document.createElement('p');
    hint.className = 'muted';
    hint.textContent = uiText('שמירת טיוטה אוטומטית פעילה במחשב זה. לחצו שמירה להחלת השינויים ברשומות.');
    form.append(hint);
    form.dataset.draftKey = key;
    let timer, finished = false, submitting = false;
    if (task)
        bindTaskDeletion(form, task, async (ask, remove) => {
            if (finished || submitting || !ask())
                return false;
            clearTimeout(timer);
            submitting = true;
            try {
                await remove();
                finished = true;
                return true;
            }
            finally {
                submitting = false;
            }
        });
    const snapshot = () => {
        let data = Object.fromEntries(new FormData(form));
        for (let [k, , t] of schemas[kind])
            if (t === 'multipapers')
                data[k] = [...form.elements[k].selectedOptions].map((o) => o.value);
        return { key, date: now(), data, initialValues };
    };
    async function flush() {
        if (finished || submitting)
            return;
        let d = snapshot();
        let savedInBrowser = false;
        try {
            try {
                localStorage.setItem(browserKey, JSON.stringify(d));
                savedInBrowser = true;
            }
            catch { }
            hint.textContent = uiText('שומר טיוטה…');
            let state = await queuedMutation('/api/draft', { draft: d });
            acceptSavedState(state);
            if (!submitting && !finished)
                hint.textContent = uiText('הטיוטה נשמרה אוטומטית') + ' · ' + new Date().toLocaleTimeString(uiLocale());
        }
        catch (e) {
            if (!submitting && !finished) {
                const message = savedInBrowser
                    ? uiText('הטיוטה נשמרה בדפדפן. נסו לשמור שוב.')
                    : uiText('שמירת הטיוטה נכשלה. השאירו את החלון פתוח ונסו שוב.');
                hint.textContent = message + ' ' + e.message;
            }
        }
    }
    form.addEventListener('input', () => {
        let d = snapshot();
        try {
            localStorage.setItem(browserKey, JSON.stringify(d));
        }
        catch { }
        clearTimeout(timer);
        timer = setTimeout(flush, 800);
    });
    form.addEventListener('change', () => {
        clearTimeout(timer);
        timer = setTimeout(flush, 500);
    });
    const submit = form.onsubmit;
    form.onsubmit = async (e) => {
        e.preventDefault();
        if (submitting)
            return;
        clearTimeout(timer);
        submitting = true;
        let button = form.querySelector('button[type=submit]');
        if (button) {
            button.disabled = true;
            button.textContent = uiText('שומר…');
        }
        hint.textContent = uiText('שומר את השינויים…');
        try {
            await submit(e);
            if (!$('#modal').open) {
                finished = true;
                try {
                    localStorage.removeItem(browserKey);
                }
                catch { }
            }
            else
                hint.textContent = uiText('השמירה לא הושלמה. השאירו את החלון פתוח, בדקו את הנתונים ונסו שוב.');
        }
        finally {
            submitting = false;
            if (button) {
                button.disabled = false;
                button.textContent = uiText('שמירה');
            }
        }
    };
    $('#modal').addEventListener('close', () => {
        clearTimeout(timer);
        if (!finished && !submitting && form.isConnected)
            flush();
    }, { once: true });
};
const originalOpenPaper = openPaper;
openPaper = function (id, section = 'overview') {
    if (!rememberWorkspaceStudy(id))
        return;
    fileCabinet.hideInternal(id);
    originalOpenPaper(id, section);
    setPaperTabHash(id, section);
};
const workspaceRouteHashes = {
    settings: '#backup',
    files: '#files',
    sources: '#sources',
    tasks: '#tasks',
    tools: '#tools',
    gantt: '#tasks/timeline',
    statistics: '#statistics',
    analyses: '#analyses',
    qualitative: '#analyses/qualitative',
    opportunities: '#opportunities',
    activity: '#activity',
};
const originalGo = go;
go = function (nextView, studyId = activeStudyId, { statisticsPlanId = '', interviews = null, coding = false, categories = false, themes = false, reports = false } = {}) {
    const previousView = view;
    if (nextView === 'analysis')
        nextView = 'statistics';
    if (statisticsPlanId)
        studyId = findStatisticsPlan(statisticsPlanId)?.paperId || studyId;
    if (studyId && !S.papers.some(p => p.id === studyId))
        return;
    if (studyId !== activeStudyId && (analysisPlanner.saving || qualitativeSaving || exportInProgress ||
        window.analysisWorkbench?.restorePending || statisticsDraft.loading)) {
        const study = document.querySelector('[data-qual-study], #analysis-paper, #statistics-paper');
        if (study)
            study.value = activeStudyId;
        renderWorkspaceProject();
        return;
    }
    const unsavedCoding = previousView === 'qualitative' && document.querySelector('[data-coding-unsaved], [data-categories-unsaved], [data-themes-unsaved], [data-reports-unsaved]');
    const leaveAnalysis = unsavedCoding && unsavedCoding.hasAttribute('data-reports-unsaved')
        ? 'לצאת בלי לשמור את השינויים בדוח?' : unsavedCoding && unsavedCoding.hasAttribute('data-themes-unsaved')
        ? 'לצאת בלי לשמור את השינויים במפת התמות?' : unsavedCoding && unsavedCoding.hasAttribute('data-categories-unsaved')
        ? 'לצאת בלי לשמור את השינויים בקטגוריות?' : 'לצאת בלי לשמור את השינויים בקידוד?';
    if (previousView === 'qualitative' && (unsavedCoding || document.querySelector('[data-qual-interviews] [data-interview-unsaved]')) &&
        !confirm(uiText(unsavedCoding ? leaveAnalysis : 'לצאת בלי לשמור את השינויים בתמליל?'))) {
        const study = document.querySelector('[data-qual-study]');
        if (study)
            study.value = qualitativeStudyId;
        return;
    }
    if (unsavedCoding)
        window.removeEventListener('beforeunload', guardUnsavedCoding);
    if (nextView === 'chat')
        return openResearchChat(studyId);
    if (!rememberWorkspaceStudy(studyId))
        return;
    if (nextView === 'settings') {
        archiveView.paper = studyId;
        archiveView.scope = studyId ? 'paper' : 'full';
        archiveView.page = 0;
    }
    if (nextView === 'analyses')
        selectPlannerStudy(studyId);
    const previousScope = libraryStudyId;
    if (nextView === 'library')
        nextView = 'sources';
    const inLibrary = materialsLibrarySections.includes(nextView);
    libraryStudyId = inLibrary ? studyId : '';
    if (inLibrary)
        history.replaceState(null, '', materialsLibraryHash(nextView, libraryStudyId));
    if (nextView === 'statistics') {
        setStatisticsWorkspacePlan(statisticsPlanId, studyId);
        if (!statisticsPlan())
            hostedStatisticsView?.setStudy(studyId);
    }
    if (nextView === 'qualitative') {
        setQualitativeStudy(studyId);
        qualitativeInterviewRoute = interviews;
        qualitativeCodingOpen = coding;
        qualitativeCategoriesOpen = categories;
        qualitativeThemesOpen = themes;
        qualitativeReportsOpen = reports;
    }
    const result = originalGo(nextView);
    if (!inLibrary) {
        const hash = nextView === 'statistics'
            ? statisticsWorkspaceHash()
            : nextView === 'qualitative'
                ? qualitativeHash()
                : workspaceRouteHashes[nextView] || '/';
        history.replaceState(null, '', hash);
    }
    if ((inLibrary && (view !== previousView || libraryStudyId !== previousScope)) ||
        (nextView === 'statistics' && statisticsPlanId) ||
        (view !== previousView &&
            (['analyses', 'qualitative', 'opportunities', 'activity'].includes(view) ||
                Object.hasOwn(workspacePageDetails, view))))
        window.scrollTo(0, 0);
    return result;
};
const articleAwareEdit = edit;
edit = function (kind, id, initial = {}) {
    if (kind === 'chapters' && id) {
        const chapter = S.chapters.find((item) => item.id === id);
        if (chapter)
            return openChapterWriting(chapter.paperId, id);
        return toast(uiText('הפרק לא נמצא'), true);
    }
    if (!id && activeStudyId) {
        if (['sources', 'opportunities', 'tools'].includes(kind))
            initial = { paperIds: [activeStudyId], ...initial };
        if (['tasks', 'analyses', 'chapters', 'notes', 'submissions'].includes(kind))
            initial = { paperId: activeStudyId, ...initial };
    }
    if (kind === 'tasks' && !id && !paperId && !activeStudyId) {
        const tasksView = taskViewState();
        const study = view === 'tasks' ? (tasksView.mode === 'timeline' ? ganttView.selectedStudy() : tasksView.study) : '';
        if (study)
            initial = { paperId: study, ...initial };
    }
    const result = articleAwareEdit(kind, id, initial);
    if (kind === 'chapters')
        styleWorkspaceEditor(id, initial.paperId);
    return result;
};
