// Generated from app/views/dashboard.ts by npm run compile.
function dashboardWritingWorkbench() {
    const papers = new Map(S.papers.filter(p => (!activeStudyId || p.id === activeStudyId) && !p.archived && !p.archivedAt).map(p => [p.id, p]));
    const chapters = S.chapters.filter(c => papers.has(c.paperId));
    const drafts = new Map(chapters.map(chapter => [chapter.id, chapterWritingDraft(chapter)]));
    const priority = (chapter) => {
        if (drafts.get(chapter.id))
            return 0;
        return chapter.status === 'הושלם' ? 2 : 1;
    };
    const writingDate = (chapter) => drafts.get(chapter.id)?.date || String(chapter.updated || '');
    chapters.sort((a, b) => priority(a) - priority(b) ||
        writingDate(b).localeCompare(writingDate(a)) ||
        (a.order || 0) - (b.order || 0));
    const chapter = chapters.find(c => String(c.id) === workspaceChapterId) || chapters[0];
    if (!chapter)
        return '';
    const paper = papers.get(chapter.paperId);
    const outline = chapters.filter(c => c.paperId === paper.id).sort((a, b) => (a.order || 0) - (b.order || 0));
    const roots = outline.filter(c => !c.parentId);
    const draft = drafts.get(chapter.id);
    const updated = writingDate(chapter);
    const status = updated ? uiText(draft ? 'טיוטה' : 'נשמר') + ' ' + date(updated) : displayChoice(chapter.status, work, 'פרק במחקר');
    const text = String(draft?.data.content ?? chapter.content ?? '').trim();
    const excerpt = text.length > 560 ? text.slice(0, 560).trimEnd() + '…' : text;
    return `<section class="writing-workbench" id="writing-workbench" aria-labelledby="writing-workbench-title">
    <div class="writing-banner">
      <h2 id="writing-workbench-title">${workspaceIcon('writing')} ${uiText("ממשיכים לכתוב")}</h2>
      <span class="writing-saved">${esc(status)}</span>
    </div>
    <div class="writing-columns">
      <div class="writing-article">
        <div class="writing-heading">
          <div><span class="writing-context">${esc(paper.title)}</span><h3>${esc(chapter.title)}</h3></div>
          <label class="writing-picker" for="workspace-chapter">${uiText("בחירת פרק")}
            <select id="workspace-chapter" onchange="selectWorkspaceChapter(this.value)">
              ${chapters.map(c => `<option value="${esc(c.id)}" ${c === chapter ? 'selected' : ''}>${esc(papers.get(c.paperId).title + ' · ' + c.title)}</option>`).join('')}
            </select>
          </label>
        </div>
        <div class="writing-preview"><span class="writing-preview-label">${workspaceIcon('papers')} ${uiText("טיוטת הפרק")}</span><p class="writing-excerpt" dir="auto">${esc(excerpt || uiText('טרם נכתב תוכן בפרק הזה.'))}</p></div>
        <button type="button" class="primary writing-open" data-paper="${esc(paper.id)}" data-chapter="${esc(chapter.id)}" onclick="openWorkspaceChapter(this.dataset.paper,this.dataset.chapter)">${workspaceIcon('writing')} ${uiText("פתיחת הפרק לעריכה")}</button>
      </div>
      <section class="writing-outline" aria-label="${uiText("מבנה כתב היד")}"><header><h3>${uiText("מבנה כתב היד")}</h3><span>${outline.filter(c => c.status === 'הושלם').length}/${outline.length} ${uiText("פרקים הושלמו")}</span></header>
        <ul>${(roots.length ? roots : outline).slice(0, 6).map(c => `<li><button type="button" class="${c === chapter ? 'current' : ''}" ${c === chapter ? 'aria-current="true"' : ''} value="${esc(c.id)}" onclick="selectWorkspaceChapter(this.value)"><span>${esc(c.title)}</span><small>${esc(displayChoice(c.status, work, 'טיוטה'))}</small></button></li>`).join('')}</ul>
        <button type="button" class="writing-outline-all" data-paper="${esc(paper.id)}" onclick="openPaperTab(this.dataset.paper,'chapters')">${uiText("כל פרקי המחקר ←")}</button>
      </section>
    </div>
  </section>`;
}
function selectWorkspaceChapter(value) {
    workspaceChapterId = value;
    const fromOutline = document.activeElement?.closest('.writing-outline');
    $('#writing-workbench').outerHTML = dashboardWritingWorkbench();
    renderWorkspaceProject();
    $(fromOutline ? '.writing-outline button[aria-current]' : '#workspace-chapter')?.focus();
}
const dashboardTitle = 'שולחן המחקר';
const dashboardSubtitle = 'כתיבה, משימות וחומרי מחקר במקום אחד.';
let remainingDashboardTasks = [];
function upcomingTaskCards(tasks) {
    const limit = optimizedOpening ? 6 : tasks.length;
    remainingDashboardTasks = tasks.slice(limit);
    const cards = tasks.slice(0, limit).map(task => taskCard(task, false)).join('');
    if (!remainingDashboardTasks.length)
        return cards || empty(uiText('אין משימות להצגה.'));
    const labels = { he: 'הצגת כל המשימות', en: 'Show all tasks', ar: 'عرض جميع المهام' };
    const language = window.MerhavUI?.language || 'he';
    return cards + '<button type="button" data-show-tasks>' + labels[language] + ' (' + tasks.length + ')</button>';
}
function dashboard() {
    const open = S.tasks.filter(t => (!activeStudyId || t.paperId === activeStudyId) && t.status !== 'הושלם');
    const lateTasks = open.filter(overdue).sort((a, b) => a.due.localeCompare(b.due));
    const week = new Date();
    week.setDate(week.getDate() + 7);
    const endOfWeek = week.toISOString().slice(0, 10);
    const near = open.filter(t => t.due && t.due >= today() && t.due <= endOfWeek).sort((a, b) => a.due.localeCompare(b.due));
    const stale = articleOrder().filter(p => !activeStudyId || p.id === activeStudyId).filter(p => Date.now() - new Date(p.updated).getTime() > 30 * 864e5);
    const recentFiles = S.files.filter(f => (!activeStudyId || f.paperId === activeStudyId) && !f.sensitive).sort((a, b) => String(b.date || '').localeCompare(String(a.date || ''))).slice(0, 5);
    const metrics = [
        ['מחקרים פעילים', S.papers.filter(p => (!activeStudyId || p.id === activeStudyId) && p.status !== 'פורסם').length, 'papers', ''],
        ['משימות לשבוע הקרוב', near.length, 'tasks', 'teal'],
        ['משימות באיחור', lateTasks.length, 'clock', 'coral'],
        ['ללא עדכון 30 יום', stale.length, 'activity', 'purple'],
        ['סיכום שבועי', 'פתיחה', 'gantt', 'weekly']
    ];
    return `${deskLibrary.render()}
  ${dashboardWritingWorkbench() || `<section class="writing-workbench desk-start" aria-labelledby="desk-start-title">
    <div class="desk-start-body">
      <span class="desk-start-icon">${workspaceIcon('writing')}</span>
      <div><h2 id="desk-start-title">${S.papers.length ? uiText('כאן ממשיכים לכתוב') : uiText('המחקר הראשון מתחיל כאן')}</h2>
        <p>${S.papers.length ? uiText('פתחו מחקר והוסיפו לו פרק. הטיוטה האחרונה תופיע כאן.') : uiText('אחרי שתוסיפו מחקר, תוכלו לחזור מכאן לפרק האחרון, למשימות ולקבצים שלו.')}</p>
      </div>
    </div>
    ${S.papers.length
        ? action(uiText('למחקרים שלי'), "go('papers')", 'primary')
        : action(uiText('שחזור מגיבוי קיים'), "go('settings')", 'desk-restore')}
  </section>`}
  <section class="metric-strip" aria-label="${uiText("סיכום המחקרים והמשימות")}">${metrics.map(([label, value, icon, tone]) => `<button type="button" onclick="openDashboardMetric('${tone}')" aria-label="${esc(uiText('פתיחת') + ' ' + uiText(label))}" class="metric-tile ${tone}"><span class="metric-icon" aria-hidden="true">${workspaceIcon(icon)}</span><div><small>${uiText(label)}</small><strong>${typeof value === "string" ? uiText(value) : value}</strong></div></button>`).join('')}</section>

  <div class="split dashboard-detail">
    <section class="panel dashboard-upcoming"><h3>${uiText("אבני דרך ומשימות קרובות")}</h3>${upcomingTaskCards([...lateTasks, ...near])}</section>
    <div>
      <section class="panel"><h3>${uiText("קבצים מקומיים אחרונים")}</h3>${workspaceFileList(recentFiles, 'recent')}</section>
      ${stale.length ? `<section class="panel"><h3>${uiText("מחקרים שמחכים לעדכון")}</h3><ul class="workspace-list">${stale.map(p => `<li><button type="button" class="workspace-back" data-project="${esc(p.id)}" onclick="edit('papers',this.dataset.project)">${esc(p.title)}</button><small>${esc(date(p.updated))}</small></li>`).join('')}</ul></section>` : ''}
    </div>
  </div>`;
}
function editDashboard() { const config = S.dashboard || {}; $('#modal').innerHTML = `<h2>${uiText("עריכת לוח הבקרה")}</h2><p class="muted">${uiText("התאימו את הכותרת והתיאור. פרטי כל מחקר ניתנים לעריכה מתוך הכרטיס שלו.")}</p><form id="dashboard-editor"><label class="field">${uiText("כותרת עליונה")}<input name="title" required maxlength="120" value="${esc(config.title || dashboardTitle)}"></label><label class="field" style="margin-top:16px">${uiText("תיאור קצר")}<textarea name="subtitle" maxlength="500">${esc(config.subtitle || dashboardSubtitle)}</textarea></label><div class="modalfoot">${action(uiText('ביטול'), "document.querySelector('#modal').close()")}<button type="submit" class="primary">${uiText("שמירת לוח הבקרה")}</button></div></form>`; $('#modal').showModal(); $('#dashboard-editor').onsubmit = async (e) => { e.preventDefault(); const form = new FormData(e.target); S.dashboard = { ...config, title: form.get('title').trim(), subtitle: form.get('subtitle').trim() }; try {
    await persist();
    $('#modal').close();
    render();
    toast(uiText('לוח הבקרה עודכן ונשמר'));
}
catch { } }; }
function weekly() { let cutoff = Date.now() - 7 * 864e5; let text = 'סיכום שבועי – ' + date(now()) + '\n\n' + S.papers.filter(p => !activeStudyId || p.id === activeStudyId).map(p => p.code + ' ' + p.title + '\nהצעד הבא: ' + next(p) + '\nמשימות שהושלמו: ' + S.tasks.filter(t => t.paperId === p.id && t.status === 'הושלם' && new Date(t.updated).getTime() >= cutoff).map(t => t.title).join(', ') + '\nבאיחור: ' + S.tasks.filter(t => t.paperId === p.id && overdue(t)).map(t => t.title).join(', ')).join('\n\n') + '\n\nפעילות השבוע:\n' + S.activity.filter(x => !activeStudyId || x.paperId === activeStudyId).filter(x => new Date(x.date).getTime() >= cutoff).map(x => date(x.date) + ' ' + x.message).join('\n'); $('#modal').innerHTML = ("<h2>" + uiText("סיכום שבועי") + "</h2><pre style=\"white-space:pre-wrap;font:inherit;line-height:1.9\">") + esc(text) + '</pre>' + action(uiText('סגירה'), "document.querySelector('#modal').close()"); $('#modal').showModal(); }
function openDashboardMetric(tone) { if (tone === 'weekly') {
    weekly();
    return;
} if (tone === 'teal' || tone === 'coral') {
    openTaskRange(tone === 'teal' ? 'השבוע' : 'באיחור');
    return;
} let list = S.papers.filter(p => !activeStudyId || p.id === activeStudyId).filter(p => tone === 'purple' ? Date.now() - new Date(p.updated).getTime() > 30 * 864e5 : p.status !== 'פורסם'); $('#modal').innerHTML = '<h2>' + (tone === 'purple' ? 'מאמרים ללא עדכון ב־30 הימים האחרונים' : 'המחקרים הפעילים') + '</h2><div class="metric-paper-list">' + list.map(p => '<article><div><b>' + esc(p.code) + '</b><h3>' + esc(p.title) + ("</h3><span class=\"muted\">" + uiText("עודכן") + " ") + date(p.updated) + '</span></div>' + action(uiText('פתיחת המחקר'), "document.querySelector('#modal').close();openPaper('" + p.id + "')") + '</article>').join('') + '</div>' + (list.length ? '' : empty(uiText('אין מאמרים המתאימים למדד הזה.'))) + action(uiText('סגירה'), "document.querySelector('#modal').close()"); $('#modal').showModal(); }
