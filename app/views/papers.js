// Generated from app/views/papers.ts by npm run compile.
function openWorkspaceChapter(researchId, chapterId) {
    const chapter = S.chapters.find((c) => String(c.id) === chapterId && String(c.paperId) === researchId);
    if (!chapter || !S.papers.some((p) => p.id === chapter.paperId))
        return;
    workspaceChapterId = String(chapter.id);
    openChapterWriting(chapter.paperId, chapter.id);
}
function setPaperTabHash(researchId, section) {
    const suffix = section === 'overview' ? '' : '/' + section;
    history.replaceState(null, '', '#paper/' + encodeURIComponent(researchId) + suffix);
}
function openPaperTab(researchId, section) {
    if (!S.papers.some((paper) => paper.id === researchId))
        return;
    const timeline = section === 'gantt' || section === 'tasks/timeline';
    if (timeline)
        taskViewState(researchId).mode = 'timeline';
    openPaper(researchId, timeline ? 'tasks' : section);
    if (timeline)
        setPaperTabHash(researchId, 'tasks/timeline');
}
function styleWorkspaceEditor(chapterId, initialPaperId) {
    const form = $('#editor');
    const content = form?.elements?.content;
    if (!content?.closest)
        return;
    const chapter = S.chapters.find((c) => c.id === chapterId);
    const owner = chapter?.paperId || initialPaperId || paperId;
    const research = S.papers.find((p) => p.id === owner);
    const outline = S.chapters
        .filter((c) => c.paperId === owner)
        .sort((a, b) => (a.order || 0) - (b.order || 0));
    const sources = chapterEvidence(owner, chapterId);
    const files = S.files.filter((f) => !f.sensitive && (chapterId ? f.chapterId === chapterId : owner && f.paperId === owner));
    const field = content.closest('label');
    const layout = document.createElement('div');
    layout.className = 'workspace-editor-layout';
    layout.innerHTML = `<details class="workspace-editor-outline" open><summary>${uiText('מבנה כתב היד')}</summary><ul class="workspace-list">${outline.map((c) => `<li ${c.id === chapterId ? 'aria-current="true"' : ''}><span>${esc(c.title)}</span></li>`).join('')}</ul></details>
    <div class="workspace-editor-desk"><div class="workspace-editor-paper"><span>${esc(research?.title || '')}</span><h3>${esc(chapter?.title || uiText('פרק חדש'))}</h3></div></div>
    <section class="workspace-editor-context" aria-labelledby="studio-evidence-heading"><h3 id="studio-evidence-heading">${workspaceIcon('sources')} ${uiText('חומרי המחקר')}</h3><h4>${uiText('מקורות')}</h4>${sources.length ? sources.map((source) => sourcePick(source)).join('') : '<p class="muted">' + uiText('טרם שויכו מקורות.') + '</p>'}<h4>${uiText('קבצים מקושרים')}</h4>${workspaceFileList(files)}</section>`;
    form.classList.add('workspace-editor');
    form.dataset.chapterId = chapterId ?? '';
    form.dataset.paperId = owner || '';
    const evidenceButton = document.createElement('button');
    evidenceButton.type = 'button';
    evidenceButton.className = 'studio-evidence-toggle';
    evidenceButton.dataset.evidenceOpen = '';
    evidenceButton.setAttribute('aria-haspopup', 'dialog');
    evidenceButton.setAttribute('aria-controls', 'aurora-evidence');
    evidenceButton.innerHTML = workspaceIcon('sources') + ' חומרי המחקר';
    form.querySelector('.modalfoot').append(evidenceButton);
    form.querySelector('.formgrid').before(layout);
    const desk = layout.querySelector('.workspace-editor-paper');
    desk.append(field);
    layout.before(form.querySelector('.modalfoot'));
    const heading = desk.querySelector('h3');
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    $('#modal').scrollTop = 0;
}
Object.assign((window.MerhavMessages ||= {}), {
    'מבנה כתב היד': ['Manuscript structure', 'بنية المخطوطة'],
    'המשך כתיבה': ['Continue writing', 'متابعة الكتابة'],
    'הפרק האחרון שנערך': ['Last edited chapter', 'آخر فصل جرى تحريره'],
    'טיוטה זמינה להמשך כתיבה': ['Draft ready to continue', 'مسودة جاهزة لمواصلة الكتابة'],
    'אפשר להתחיל את הפרק מהעורך.': [
        'Start writing this chapter in the editor.',
        'يمكن بدء كتابة هذا الفصل من المحرر.',
    ],
    'הוספת פרק ראשון': ['Add first chapter', 'إضافة الفصل الأول'],
    'הוסיפו פרק כדי להתחיל לכתוב.': ['Add a chapter to start writing.', 'أضيفوا فصلًا للبدء بالكتابة.'],
    'שפת מסמך Word': ['Word document language', 'لغة مستند Word'],
    'ייצוא Word': ['Export Word', 'تصدير Word'],
    'שפת המסמך אינה נתמכת.': ['The document language is unsupported.', 'لغة المستند غير مدعومة.'],
    'פורמט ייצוא לא נתמך': ['The export format is unsupported.', 'تنسيق التصدير غير مدعوم.'],
    'מחקר לא נמצא': ['Study not found.', 'لم يُعثر على البحث.'],
    'פרק לא נמצא': ['Chapter not found.', 'لم يُعثر على الفصل.'],
    'פרק לא נמצא במחקר שנבחר': ['The chapter was not found in the selected study.', 'لم يُعثر على الفصل في البحث المحدد.'],
    'הוסיפו פרק לפני ייצוא': ['Add a chapter before exporting.', 'أضيفوا فصلًا قبل التصدير.'],
    'הוסיפו פרק לפני ייצוא המחקר': ['Add a chapter before exporting the study.', 'أضيفوا فصلًا قبل تصدير البحث.'],
    'הוסיפו פרק לפני הפקת Word': ['Add a chapter before generating Word documents.', 'أضيفوا فصلًا قبل إنشاء مستندات Word.'],
    'ייצוא הקובץ לא הושלם': ['The file export did not finish.', 'لم يكتمل تصدير الملف.'],
    'נוצרו ונשמרו {count} קובצי Word. הם זמינים בלשונית הקבצים.': [
        'Created and saved {count} Word documents. They are available in Files.',
        'عدد مستندات Word التي أُنشئت وحُفظت: {count}. تجدونها في تبويب الملفات.',
    ],
});
function researchOverviewWritingButton(paper, chapter, label, attributes = '') {
    return `<button type="button" ${attributes} data-paper-id="${esc(paper.id)}" data-chapter-id="${esc(chapter.id)}" onclick="openChapterWriting(this.dataset.paperId,this.dataset.chapterId)">${label}</button>`;
}
function paper() {
    const p = S.papers.find((p) => p.id === paperId);
    const tabs = {
        overview: 'סקירה כללית',
        chapters: 'פרקים וכתיבה',
        tasks: 'משימות',
        notes: 'תיעוד והחלטות',
        files: 'קבצים',
        submissions: 'הגשות ושופטים',
    };
    const tabIcon = {
        overview: 'dashboard', chapters: 'writing', notes: 'papers', submissions: 'opportunities',
    };
    const onOverview = tab === 'overview';
    const current = preferredWritingChapter(p.id);
    const meta = [
        ['צוות המחקר', p.partners],
        ['יעד פרסום', p.journal],
        ['מועד יעד', p.due && date(p.due)],
    ].filter(([, value]) => value);
    return `<section class="workspace-project-hero ${onOverview ? 'research-overview-header' : ''}">
    <div class="workspace-project-path">${action(uiText('שולחן המחקר'), "go('papers')", 'workspace-back')} <span aria-hidden="true">‹</span> <span>${esc(uiText(tabs[tab]))}</span></div>
    <div class="workspace-project-heading"><h2 dir="auto">${esc(p.title)}</h2><div class="row">${badge(p.work)}<span class="tag">${esc(displayChoice(p.status, statuses))}</span>${late(p)}</div></div>
    <div class="workspace-project-actions row">${action(uiText('עריכת מחקר'), `edit('papers','${inlineId(p.id)}')`)}${action(uiText('סיום מפגש ושמירת Word'), `endSession('${inlineId(p.id)}')`)}
      ${!onOverview && current ? researchOverviewWritingButton(p, current, `${workspaceIcon('writing')} ${esc(uiText('המשך כתיבה'))}`, 'class="primary"') : ''}
    </div>
    ${onOverview && meta.length ? `<dl class="workspace-project-meta">${meta.map(([label, value]) => `<div><dt>${esc(uiText(label))}</dt><dd dir="auto">${esc(value)}</dd></div>`).join('')}</dl>` : ''}
  </section>
  <nav class="tabs workspace-project-tabs ${onOverview ? 'research-overview-tabs' : ''}" aria-label="${esc(uiText('אזורי המחקר'))}">${Object.entries(tabs)
        .map(([key, label]) => `<button type="button" data-paper-tab="${key}" class="${tab === key ? 'active' : ''}" ${tab === key ? 'aria-current="page"' : ''} onclick="switchPaperTab(this)">${workspaceIcon(tabIcon[key] || key)}${esc(uiText(label))}</button>`)
        .join('')}</nav>
  <div class="aurora-tab-content">${onOverview ? researchOverview(p, current) : tab === 'chapters' ? chapters() : tab === 'tasks' ? tasks(p.id) : tab === 'gantt' ? ganttView.render(ganttWorkspaceData(p.id)) : tab === 'files' ? files(paperId) : records(tab)}</div>`;
}
function researchOverview(paper, current) {
    const chapters = S.chapters
        .filter((chapter) => chapter.paperId === paper.id)
        .sort((a, b) => (a.order || 0) - (b.order || 0));
    const chaptersById = new Map(chapters.map((chapter) => [chapter.id, chapter]));
    const sources = S.sources.filter((source) => sourceStudyContext(source).paperIds.has(paper.id));
    const linkedFiles = chapterWritingFiles(paper, chapters).sort((a, b) => Number(b.id === paper.workingFileId) - Number(a.id === paper.workingFileId) ||
        String(b.date || '').localeCompare(String(a.date || '')));
    const excerpt = String(current ? chapterWritingPreview(current) || '' : '')
        .replace(/[#*|]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    const nextTask = S.tasks
        .filter((task) => task.paperId === paper.id && task.status !== 'הושלם')
        .sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999'))[0];
    const summaries = [
        ['תקציר', paper.abstract],
        ['מטרה', paper.goal],
        ['שאלות המחקר', paper.questions],
        ['שיטה', paper.method],
        ['תרומה צפויה', paper.contribution],
        ['מה הושלם', paper.done],
        ['מה חסר', paper.missing],
        ['שאלות פתוחות והחלטות', paper.decisions],
    ];
    const chapterRows = chapters
        .map((chapter) => {
        const complete = chapter.status === 'הושלם';
        const hasDraft = String(chapterWritingPreview(chapter) || '').trim();
        const status = complete
            ? 'הושלם'
            : hasDraft
                ? 'טיוטה'
                : displayChoice(chapter.status, work, 'טרם התחיל');
        const rowClass = chapter.parentId && chaptersById.has(chapter.parentId) ? 'research-overview-subchapter' : '';
        const label = `${workspaceIcon('papers')}<span class="research-overview-chapter-title" dir="auto">${esc(chapter.title)}</span><span class="research-overview-chapter-status" data-state="${complete ? 'complete' : hasDraft ? 'draft' : 'pending'}">${esc(uiText(status))}</span><span class="research-overview-arrow" aria-hidden="true">‹</span>`;
        return `<li class="${rowClass}">${researchOverviewWritingButton(paper, chapter, label, 'class="research-overview-chapter-button" data-writing-chapter')}</li>`;
    })
        .join('');
    return `<div class="research-overview" data-research-overview>
    <div class="research-overview-layout">
      <div class="research-overview-main">
        <section class="research-overview-continue" aria-labelledby="research-overview-resume">
          <div class="research-overview-resume-copy">
            ${current ? `<p class="research-overview-kicker">${esc(uiText(excerpt ? 'טיוטה זמינה להמשך כתיבה' : 'הפרק האחרון שנערך'))}</p>` : ''}
            <h3 id="research-overview-resume" dir="auto">${esc(current ? current.title : uiText('פרקי המחקר'))}</h3>
            <p class="research-overview-excerpt" dir="auto">${esc(current ? (excerpt ? excerpt.slice(0, 180) + (excerpt.length > 180 ? '…' : '') : uiText('אפשר להתחיל את הפרק מהעורך.')) : uiText('הוסיפו פרק כדי להתחיל לכתוב.'))}</p>
            ${current
        ? researchOverviewWritingButton(paper, current, `${workspaceIcon('writing')} ${esc(uiText('המשך כתיבה'))}`, 'class="research-overview-cta" data-go-writing')
        : `<button type="button" class="research-overview-cta" data-start-writing data-paper-id="${esc(paper.id)}" onclick="addFirstWritingChapter(this.dataset.paperId)">${workspaceIcon('writing')} ${esc(uiText('הוספת פרק ראשון'))}</button>`}
          </div>
          <div class="research-overview-scene" aria-hidden="true">
            <span class="research-overview-orbit"></span>
            <span class="research-overview-stack"><i></i><i></i><i></i><i></i></span>
          </div>
        </section>
        <section class="panel research-overview-panel research-overview-manuscript">
          <div class="research-overview-panel-heading"><h3>${workspaceIcon('papers')} ${esc(uiText('מבנה כתב היד'))}</h3>
          ${action(uiText('כל הפרקים'), `openPaperTab('${inlineId(paper.id)}','chapters')`, 'workspace-back')}</div>
          ${chapterRows ? `<ul class="research-overview-chapters">${chapterRows}</ul>` : `<p class="muted">${esc(uiText('טרם נוספו פרקים.'))}</p>`}
        </section>
      </div>
      <div class="research-overview-context">
        <section class="panel research-overview-panel research-overview-task"><h3>${workspaceIcon('tasks')} ${esc(uiText('הצעד הבא'))}</h3>
          <p dir="auto">${esc(nextTask?.title || uiText('טרם הוגדרה משימה הבאה'))}</p>
          ${nextTask?.due ? `<p class="muted">${esc(uiText('מועד יעד'))} · <time datetime="${esc(nextTask.due)}">${esc(date(nextTask.due))}</time></p>` : ''}</section>
        <section class="panel research-overview-panel"><h3>${workspaceIcon('sources')} ${esc(uiText('מקורות מקושרים'))}</h3>
          ${sources.length
        ? `<ul class="workspace-list">${sources
            .slice(0, 4)
            .map((source) => `<li><span dir="auto">${esc(source.title)}</span><small>${esc(source.year || '')}</small></li>`)
            .join('')}</ul>`
        : `<p class="muted">${esc(uiText('טרם שויכו מקורות.'))}</p>`}</section>
        <section class="panel research-overview-panel"><h3>${workspaceIcon('files')} ${esc(uiText('קבצים מקושרים'))}</h3>${workspaceFileList(linkedFiles.slice(0, 4))}</section>
      </div>
    </div>
    <div class="research-overview-details">
      <section class="panel research-overview-panel workspace-research-summary">${summaries.map(([label, value]) => `<h3>${esc(uiText(label))}</h3><p dir="auto" class="content">${esc(value || uiText('לא הוזן'))}</p>`).join('')}</section>
      <section class="panel research-overview-panel">
        <h3>${esc(uiText('דרישות כתב העת'))}</h3><p dir="auto">${esc(paper.requirements || uiText('לא הוזן'))}</p>
        <p class="muted">${esc(uiText('אפשר להגדיר גופן, גודל, ריווח ושוליים בעריכת המחקר, בהתאם לדרישות כתב העת.'))}</p>
        <div class="row workspace-stages">${statuses.map((status) => `<span class="stage ${status === paper.status ? 'current' : ''}">${esc(uiText(status))}</span>`).join('')}</div>
      </section>
    </div>
  </div>`;
}
function chapters() {
    let all = S.chapters.filter((c) => c.paperId === paperId).sort((a, b) => a.order - b.order), list = all.filter((c) => !c.parentId || !all.some((p) => p.id === c.parentId));
    return `<section class="chapters-heading"><div><span class="eyebrow">${uiText('מרחב הכתיבה')}</span><h2>${uiText('פרקי המחקר')}</h2><p>${uiText('מהרעיון הראשון ועד להצעה המלאה. כל פרק הוא קובץ עבודה שאפשר לערוך ולייצא.')}</p></div>${action(uiText('＋ פרק חדש'), "edit('chapters')", 'primary')}</section><div class="chapter-downloads">${action(uiText('הורדת המחקר כ־Markdown ↓'), "exportWriting('md')")}${action(uiText('הורדת המחקר כ־Word ↓'), "exportWriting('docx')")}<span class="muted">${uiText('כל ייצוא נשמר גם בתיקיית המחקר כגרסה חדשה.')}</span></div><div class="chapter-grid">${list
        .map((c, i) => {
        let preview = (c.content || chapterDescendants(c.id, all).find((x) => x.content?.trim())?.content || '')
            .replace(/[#*|]/g, '')
            .replace(/\s+/g, ' ')
            .trim(), stage = c.status === 'הושלם' ? 'הושלם' : preview ? 'טיוטה' : 'טרם התחיל';
        return `<article class="chapter-card"><div class="chapter-topline"><span class="chapter-number">${uiText('פרק')} ${String(i + 1).padStart(2, '0')}</span>${c.parentId ? '<span class="chapter-sub">' + uiText('תת־פרק') + '</span>' : ''}</div><h3 title="${esc(c.title)}">${esc(c.title)}</h3><p class="chapter-preview">${esc(preview ? preview.slice(0, 150) + (preview.length > 150 ? '…' : '') : uiText('הפרק מוכן לרעיונות, לתובנות ולטיוטה הראשונה שלך.…'))}</p><div class="chapter-status"><span class="tag ${stage === 'הושלם' ? 'green' : stage === 'טיוטה' ? 'orange' : 'gray'}">${esc(uiText(stage))}</span>${c.status !== stage && c.status !== 'טרם התחיל' ? badge(c.status) : ''}</div>${chapterChildren(c, all)}${chapterAttachments(c)}<button type="button" class="chapter-upload" onclick="uploadToChapter('${inlineId(c.id)}')">${uiText('＋ העלאת קובץ לפרק')}</button><div class="chapter-actions">${action(uiText('פתיחת הפרק ←'), `edit('chapters','${inlineId(c.id)}')`, 'primary')}<div class="chapter-exports">${action('MD ↓', `exportWriting('md','${inlineId(c.id)}')`)}${action('Word ↓', `exportWriting('docx','${inlineId(c.id)}')`)}</div></div></article>`;
    })
        .join('')}</div>${list.length ? '' : empty(uiText('עדיין אין פרקים במחקר הזה. אפשר להוסיף פרק חדש או להתחיל ממבנה הפרקים שלהלן.')) + action(uiText('הוספת תשעת פרקי המחקר'), 'addChapterStructure()')}`;
}
let exportInProgress = false;
function chooseWritingOutputLanguage(studyId) {
    const studyLanguage = S.papers.find(p => p.id === studyId)?.language;
    const initial = studyLanguage === 'English' ? 'en' : studyLanguage === 'العربية' ? 'ar' : 'he';
    const names = { he: 'עברית', en: 'English', ar: 'العربية' };
    const dialog = $('#modal');
    dialog.innerHTML = `<form method="dialog"><h2>${esc(uiText('ייצוא Word'))}</h2>
    <label class="field">${esc(uiText('שפת מסמך Word'))}<select name="language" autofocus>
      ${Object.entries(names).map(([value, label]) => `<option value="${value}" lang="${value}" ${value === initial ? 'selected' : ''}>${label}</option>`).join('')}
    </select></label>
    <div class="modalfoot"><button value="cancel">${esc(uiText('ביטול'))}</button>
      <button class="primary" value="export">${esc(uiText('ייצוא Word'))}</button></div>
    </form>`;
    const selection = dialog.querySelector('select');
    dialog.returnValue = '';
    return new Promise(resolve => {
        dialog.addEventListener('close', () => {
            const language = selection.value;
            resolve(dialog.returnValue === 'export' && Object.hasOwn(names, language)
                ? language : null);
        }, { once: true });
        dialog.showModal();
    });
}
async function exportWriting(format, chapterId = '', targetPaperId = paperId) {
    if (exportInProgress) {
        toast(uiText('ייצוא קודם עדיין מתבצע'));
        return;
    }
    exportInProgress = true;
    try {
        const documentLanguage = format === 'docx' ? await chooseWritingOutputLanguage(targetPaperId) : undefined;
        if (documentLanguage === null)
            return;
        toast(uiText('מכין ושומר את הקובץ…'));
        let result = await api('/api/export-writing', { paperId: targetPaperId, chapterId, format, documentLanguage });
        S = result.state;
        renderBody();
        let a = document.createElement('a');
        a.href = '/api/file/' + result.file.id;
        a.download = result.file.name;
        document.body.append(a);
        a.click();
        a.remove();
        toast(uiText('הקובץ נוצר ונשמר: ') + result.file.name);
    }
    catch (e) {
        toast(uiText('הייצוא נכשל: ') + uiText(e.message) + uiText(' התוכן נשמר ללא שינוי.'), true);
    }
    finally {
        exportInProgress = false;
    }
}
async function addChapterStructure() {
    if (S.chapters.some((c) => c.paperId === paperId)) {
        toast(uiText('כבר קיימים פרקים במחקר'));
        return;
    }
    let at = now();
    for (let [i, title] of [
        'תקציר',
        'מבוא',
        'סקירה ספרותית',
        'מתודולוגיה',
        'ממצאים',
        'דיון',
        'סיכום',
        'מקורות',
        'נספחים',
    ].entries())
        S.chapters.push({
            id: uid(),
            paperId,
            title,
            order: i + 1,
            status: 'טרם התחיל',
            content: '',
            updated: at,
        });
    try {
        await persist();
        renderBody();
        toast(uiText('נוספו תשעה פרקים ריקים לעריכה'));
    }
    catch { }
}
async function endSession(id) {
    try {
        const documentLanguage = await chooseWritingOutputLanguage(id);
        if (!documentLanguage)
            return;
        toast(uiText('מפיק ושומר קובצי Word…'));
        let b = await api('/api/session', { paperId: id, documentLanguage });
        S = b.state;
        render();
        toast(uiText('נוצרו ונשמרו {count} קובצי Word. הם זמינים בלשונית הקבצים.')
            .replace('{count}', () => new Intl.NumberFormat(uiLocale()).format(b.outputs.length)));
    }
    catch (e) {
        toast(uiText('הפקת Word נכשלה: ') + uiText(e.message) + uiText(' התוכן השמור נשמר.'), true);
    }
}
schemas.papers.push(['font', 'גופן Word (ריק לברירת מחדל)'], ['fontSize', 'גודל טקסט Word (8–36)', 'number'], ['lineSpacing', 'ריווח שורות (1–3)', 'number'], ['marginCm', 'שוליים בסנטימטרים (1–5)', 'number']);
function addBlankArticleChapters(pid) {
    if (S.chapters.some((c) => c.paperId === pid))
        return;
    for (let [i, title] of [
        'תקציר',
        'מבוא',
        'סקירה ספרותית',
        'מתודולוגיה',
        'ממצאים',
        'דיון',
        'סיכום',
        'מקורות',
        'נספחים',
    ].entries())
        S.chapters.push({
            id: uid(),
            paperId: pid,
            title,
            parentId: '',
            standardSection: i + 1,
            order: i + 1,
            content: '',
            status: 'טרם התחיל',
            updated: now(),
        });
}
function chapterDescendants(id, all) {
    let included = new Set([id]), changed = true;
    while (changed) {
        changed = false;
        for (let c of all)
            if (included.has(c.parentId) && !included.has(c.id)) {
                included.add(c.id);
                changed = true;
            }
    }
    return all.filter((c) => c.id !== id && included.has(c.id));
}
function chapterChildren(c, all) {
    let nested = chapterDescendants(c.id, all);
    if (!nested.length)
        return '';
    return ('<details class="chapter-children"><summary>' +
        nested.length +
        (' ' + uiText('תתי־פרקים שמורים') + '</summary><div>') +
        nested
            .map((child) => '<div class="chapter-child"><span>' +
            esc(child.title) +
            '</span>' +
            action(uiText('פתיחה'), "edit('chapters','" + inlineId(child.id) + "')") +
            '</div>')
            .join('') +
        '</div></details>');
}
function chapterAttachments(c) {
    let files = S.files.filter((f) => f.chapterId === c.id || f.id === c.fileId);
    return files.length
        ? '<div class="chapter-attachments"><b>' +
            uiText('קבצים בפרק (') +
            files.length +
            ')</b>' +
            files.map((f) => '<a href="/api/file/' + encodeURIComponent(f.id) + '">' + esc(f.name) + '</a>').join('') +
            '</div>'
        : '';
}
function uploadToChapter(id) {
    let c = S.chapters.find((c) => c.id === id);
    if (!c)
        return;
    uploadFile();
    let form = $('#fileform');
    form.elements.paperId.value = c.paperId;
    form.elements.paperId.onchange();
    form.elements.chapterId.value = c.id;
    form.elements.category.value = 'טיוטות ופרקים';
    let hint = document.createElement('p');
    hint.className = 'chapter-upload-hint';
    hint.textContent = 'הקובץ ישויך למאמר ' + pname(c.paperId) + ' ולפרק ' + c.title;
    form.prepend(hint);
}
