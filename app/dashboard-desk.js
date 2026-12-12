// Generated from app/dashboard-desk.ts by npm run compile.
let deskOrderExpanded = false;
let deskStill = false;
try {
    deskStill = localStorage.getItem('merhav-desk-still') === '1';
}
catch { }
const deskReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
function deskMotionEnabled() { return !deskStill && !deskReduced.matches; }
function deskMotionLabel() {
    return uiText(deskReduced.matches ? 'תנועה מופחתת לפי הגדרות המכשיר' : deskStill ? 'הפעלת תנועה' : 'השהיית תנועה');
}
function syncDeskMotion() {
    const library = document.querySelector('.desk-library');
    if (!library)
        return;
    library.dataset.motion = deskMotionEnabled() ? 'on' : 'off';
    const button = library.querySelector('[data-motion-toggle]');
    if (button) {
        button.disabled = deskReduced.matches;
        button.textContent = deskMotionLabel();
    }
    if (!deskMotionEnabled()) {
        const dial = library.querySelector('.desk-dial');
        dial?.getAnimations().forEach(animation => animation.cancel());
        const stage = library.querySelector('.desk-depth');
        stage?.style.removeProperty('--desk-tilt-x');
        stage?.style.removeProperty('--desk-tilt-y');
    }
}
deskReduced.addEventListener('change', syncDeskMotion);
function toggleDeskMotion() {
    deskStill = !deskStill;
    try {
        localStorage.setItem('merhav-desk-still', deskStill ? '1' : '0');
    }
    catch { }
    syncDeskMotion();
}
Object.assign(window.MerhavMessages ||= {}, {
    'התקדמות': ['Progress', 'التقدّم'],
    'פירוט התקדמות': ['Progress details', 'تفاصيل التقدّم'],
    'פירוט התקדמות המחקר': ['Research progress details', 'تفاصيل تقدّم البحث'],
    'משימות המחקר': ['Research tasks', 'مهام البحث'],
    'מה נשאר': ['Still to do', 'المتبقّي'],
    'פרקים': ['Chapters', 'الفصول'],
    'אין משימות בקבוצה זו': ['No tasks in this group', 'لا توجد مهام في هذه المجموعة'],
    'אין פרקים בקבוצה זו': ['No chapters in this group', 'لا توجد فصول في هذه المجموعة'],
    'משימה ללא כותרת': ['Untitled task', 'مهمة بدون عنوان']
});
function deskProgressGlobe(pct) {
    const value = new Intl.NumberFormat(uiLocale(), { style: 'percent' }).format(pct / 100);
    return `<button type="button" class="desk-progress-trigger" data-gallery-action="progress"
    aria-haspopup="dialog" aria-label="${esc(uiText('פירוט התקדמות המחקר'))} · ${esc(value)}">
    <span class="desk-instrument" aria-hidden="true">
      <span class="desk-depth">
        <span class="desk-orbit desk-orbit-one"></span><span class="desk-orbit desk-orbit-two"></span><span class="desk-orbit desk-orbit-three"></span><span class="desk-orbit desk-orbit-four"></span>
        <span class="desk-dial" role="progressbar" aria-label="${esc(uiText('התקדמות'))}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" style="--fill:${pct}%">
          <span class="desk-planet"><span class="desk-liquid"></span></span>
          <span class="desk-dial-reading"><b dir="ltr">${esc(value)}</b><span>${esc(uiText('התקדמות'))}</span></span>
        </span>
      </span>
    </span>
    <span class="desk-progress-hint">${esc(uiText('פירוט התקדמות'))}</span>
  </button>`;
}
function deskProgressDetails(paper) {
    const { n, total, pct, completed, remaining } = researchProgress(paper);
    const count = new Intl.NumberFormat(uiLocale());
    const percent = new Intl.NumberFormat(uiLocale(), { style: 'percent' }).format(pct / 100);
    const groups = [
        ['tasks', 'משימות', 'אין משימות בקבוצה זו', 'משימה ללא כותרת'],
        ['chapters', 'פרקים', 'אין פרקים בקבוצה זו', 'פרק ללא כותרת']
    ];
    const sections = [['completed', 'מה הושלם', completed], ['remaining', 'מה נשאר', remaining]];
    return `<header class="desk-progress-header">
      <div><h2 id="desk-progress-title">${esc(uiText('פירוט התקדמות המחקר'))}</h2>
        <bdi dir="auto">${esc(paper.title)}</bdi></div>
      <button type="button" class="desk-progress-close" data-desk-progress-close aria-label="${esc(uiText('סגירה'))}" autofocus>×</button>
    </header>
    <div class="desk-progress-summary">
      <strong dir="ltr">${esc(percent)}</strong>
      <span><bdi>${count.format(n)}/${count.format(total)}</bdi> ${esc(uiText('משימות ופרקים הושלמו'))}</span>
    </div>
    <div class="desk-progress-sections">
      ${sections.map(([state, label, records]) => `<section class="desk-progress-section" data-desk-progress-state="${state}" aria-labelledby="desk-progress-${state}">
        <h3 id="desk-progress-${state}">${esc(uiText(label))}</h3>
        ${groups.map(([kind, name, none, untitled]) => `<div class="desk-progress-group" data-desk-progress-kind="${kind}">
          <h4><span>${esc(uiText(name))}</span><bdi>${count.format(records[kind].length)}</bdi></h4>
          ${records[kind].length
        ? `<ul>${records[kind].map(item => `<li data-desk-progress-id="${esc(item.id)}">
                <button type="button" class="desk-progress-item" data-desk-progress-item="${kind}" ${kind === 'tasks' ? 'aria-haspopup="dialog"' : ''}>
                  <bdi dir="auto">${esc(item.title || uiText(untitled))}</bdi>
                  <span class="desk-progress-item-arrow" aria-hidden="true">‹</span>
                </button>
              </li>`).join('')}</ul>`
        : `<p class="desk-progress-empty">${esc(uiText(none))}</p>`}
        </div>`).join('')}
      </section>`).join('')}
    </div>
    <footer class="desk-progress-footer">
      <button type="button" class="desk-study-tasks" data-desk-progress-open-tasks>${workspaceIcon('tasks')} ${esc(uiText('משימות המחקר'))}</button>
    </footer>`;
}
function openDeskStudyTasks(id) {
    openPaperTab(id, 'tasks');
    window.scrollTo(0, 0);
    document.querySelector('.workspace-project-tabs [data-paper-tab="tasks"]')?.focus({ preventScroll: true });
}
function openDeskProgress(id, opener) {
    const paper = S.papers.find(item => item.id === id);
    if (!paper || document.getElementById('desk-progress-dialog'))
        return;
    const dialog = document.createElement('dialog');
    dialog.id = 'desk-progress-dialog';
    dialog.className = 'desk-progress-dialog';
    dialog.setAttribute('aria-labelledby', 'desk-progress-title');
    dialog.innerHTML = deskProgressDetails(paper);
    dialog.querySelector('[data-desk-progress-close]').addEventListener('click', () => dialog.close());
    dialog.querySelector('[data-desk-progress-open-tasks]').addEventListener('click', () => {
        dialog.close();
        openDeskStudyTasks(paper.id);
    });
    dialog.addEventListener('click', event => {
        const button = event.target.closest('[data-desk-progress-item]');
        if (!button)
            return;
        const isTask = button.dataset.deskProgressItem === 'tasks';
        const id = button.closest('[data-desk-progress-id]').dataset.deskProgressId;
        const records = isTask ? S.tasks : S.chapters;
        const record = records.find(item => item.paperId === paper.id && String(item.id) === id);
        if (!record)
            return toast(uiText(isTask ? 'המשימה לא נמצאה' : 'הפרק לא נמצא'), true);
        dialog.close();
        if (isTask) {
            openDeskStudyTasks(paper.id);
            edit('tasks', record.id);
        }
        else {
            openChapterWriting(paper.id, record.id);
        }
    });
    dialog.addEventListener('close', () => {
        dialog.remove();
        if (opener.isConnected)
            opener.focus({ preventScroll: true });
    }, { once: true });
    document.body.append(dialog);
    dialog.showModal();
}
function deskGlobeFill(dial) {
    return dial ? parseFloat(getComputedStyle(dial).getPropertyValue('--fill')) : NaN;
}
function animateDeskGlobe(dial, from) {
    if (!dial || !Number.isFinite(from) || !deskMotionEnabled())
        return;
    const to = Number(dial.getAttribute('aria-valuenow'));
    if (from === to)
        return;
    const animation = dial.animate([{ '--fill': from + '%' }, { '--fill': to + '%' }], {
        duration: 850, easing: 'cubic-bezier(.25,.8,.25,1)'
    });
    const reading = dial.querySelector('.desk-dial-reading b');
    const formatter = new Intl.NumberFormat(uiLocale(), { style: 'percent' });
    function update() {
        if (!dial.isConnected)
            return;
        const progress = animation.effect.getComputedTiming().progress;
        const value = progress === null ? to : Math.round(from + (to - from) * progress);
        reading.textContent = formatter.format(value / 100);
        if (animation.playState === 'running' || animation.pending)
            requestAnimationFrame(update);
    }
    update();
}
function deskPaperOrder() {
    const papers = articleOrder();
    if (papers.length < 2)
        return '';
    return `    <details class="desk-priority" ${deskOrderExpanded ? 'open' : ''} ontoggle="deskOrderExpanded=this.open"><summary>${uiText('שינוי סדר המחקרים')}</summary>
      <ol>${papers.map((p, i) => `<li data-paper="${esc(p.id)}"><button type="button" draggable="true" data-paper-handle="${esc(p.id)}" aria-label="${uiText('⠿ גרירה')}">⠿</button>
        <b dir="auto">${esc(p.title)}</b><button type="button" aria-label="${uiText('הקדמה בסדר')}" data-id="${esc(p.id)}" onclick="movePaper(this.dataset.id,-1)" ${!i ? 'disabled' : ''}>↑</button>
        <button type="button" aria-label="${uiText('דחייה בסדר')}" data-id="${esc(p.id)}" onclick="movePaper(this.dataset.id,1)" ${i === papers.length - 1 ? 'disabled' : ''}>↓</button></li>`).join('')}</ol>
    </details>`;
}
