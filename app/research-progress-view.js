// Generated from app/research-progress-view.ts by npm run compile.
Object.assign(window.MerhavMessages ||= {}, {
    'התקדמות המחקר הכוללת': ['Overall research progress', 'التقدّم الإجمالي للبحث'],
    '{done} מתוך {total} משימות ופרקים סומנו כהושלמו': ['{done} of {total} tasks and chapters marked complete', 'اكتمل {done} من أصل {total} من المهام والفصول'],
    'לכל משימה ולכל פרק משקל זהה. האחוז משקף את הרשומות שסומנו כהושלמו.': ['Tasks and chapters carry equal weight. The percentage reflects records marked complete.', 'لكل مهمة وفصل الوزن نفسه. تعكس النسبة السجلات المعلّمة كمكتملة.'],
    'טרם נוספו משימות או פרקים למחקר.': ['No tasks or chapters yet.', 'لم تُضف مهام أو فصول بعد.'],
    'השלמת משימות': ['Task completion', 'إنجاز المهام'],
    'הושלמו {done} מתוך {total}': ['{done} of {total} completed', 'اكتمل {done} من أصل {total}'],
    'האחוז מחושב מתוך כלל המשימות במחקר.': ['The percentage uses all tasks in this study.', 'تُحسب النسبة من جميع مهام هذه الدراسة.'],
    'טרם נוספו משימות למחקר.': ['No tasks yet.', 'لم تُضف مهام بعد.'],
    'משימות פתוחות ללא מועד יעד': ['Open tasks without a due date', 'مهام مفتوحة بلا موعد تسليم'],
    'כתיבת פרקים': ['Chapter writing', 'كتابة الفصول'],
    '{done} מתוך {total} עם תוכן שמור': ['{done} of {total} with saved text', 'يحتوي {done} من أصل {total} على نص محفوظ'],
    'נספר התוכן השמור בכל פרק. הסטטוס בפרק קובע אם הוא הושלם.': ['Each chapter contributes its own saved text. The chapter status determines completion.', 'يُحتسب النص المحفوظ الخاص بكل فصل. تحدد حالة الفصل ما إذا كان مكتملًا.'],
    'טרם נוספו פרקים למחקר.': ['No chapters yet.', 'لم تُضف فصول بعد.'],
    'טיוטה עם תוכן': ['Draft with text', 'مسودة تحتوي على نص'],
    'נדרש תיקון': ['Needs revision', 'بحاجة إلى مراجعة'],
    'ללא אימות': ['Not verified', 'غير متحقق منه'],
    'קיים תיעוד': ['Evidence recorded', 'توجد أدلة موثّقة'],
    'מערכי נתונים שמורים': ['Saved datasets', 'مجموعات بيانات محفوظة'],
    'אין תיעוד זמין למערך נתונים כמותני.': ['No documented quantitative dataset is available.', 'لا تتوفر مجموعة بيانات كمّية موثّقة.'],
    'ראיונות מתועדים': ['Documented interviews', 'مقابلات موثّقة'],
    'בדיקת רשומות הראיונות…': ['Checking interview records…', 'جارٍ التحقق من سجلات المقابلات…'],
    'אין ראיונות מתועדים במחקר.': ['No documented interviews for this study.', 'لا توجد مقابلات موثّقة في هذه الدراسة.'],
    'רשומות הראיונות אינן זמינות כרגע.': ['Interview records are currently unavailable.', 'سجلات المقابلات غير متاحة حاليًا.'],
    'מערכי נתונים וראיונות שמורים מעידים על איסוף. השלמת האיסוף לא אומתה.': ['Saved datasets and interviews document collection activity. Collection completion is unverified.', 'توثّق مجموعات البيانات والمقابلات المحفوظة نشاط جمع البيانات. اكتمال الجمع غير مؤكّد.'],
    'ניתוח נתונים': ['Data analysis', 'تحليل البيانات'],
    'תוכניות ניתוח שמורות': ['Saved analysis plans', 'خطط تحليل محفوظة'],
    'ניתוחים בהכנה': ['Analyses in preparation', 'تحليلات قيد الإعداد'],
    'רשומות עם תוצאות': ['Records with results', 'سجلات تحتوي على نتائج'],
    'תוצאות נשמרו': ['Results saved', 'حُفظت النتائج'],
    'בשלב התכנון': ['Planned', 'مخطّط له'],
    'ניתוח בהכנה': ['In progress', 'قيد العمل'],
    'רק פלט מחושב שנשמר נספר כתוצאה.': ['Results require a saved calculation output.', 'تُحتسب النتائج عند حفظ مخرجات الحساب.'],
});
const researchProgressView = (() => {
    const interviewCounts = new WeakMap();
    const label = (source) => esc(uiText(source));
    const count = (value) => `<bdi>${value.toLocaleString(uiLocale())}</bdi>`;
    const percentage = (value) => `<bdi>${esc(new Intl.NumberFormat(uiLocale(), { style: 'percent' }).format(value / 100))}</bdi>`;
    function ratio(source, done, total) {
        return label(source).replace('{done}', count(done)).replace('{total}', count(total));
    }
    function bar(key, value, total, explanation) {
        return `<div class="research-progress-bar" role="progressbar" aria-labelledby="research-progress-${key}"
      aria-describedby="research-progress-${key}-reading research-progress-${key}-note"
      aria-valuemin="0" aria-valuemax="${total}"
      aria-valuenow="${value}" title="${label(explanation)}" style="--progress-fill:${value / total * 100}%"><span></span></div>`;
    }
    function heading(key, source, icon) {
        return `<h4 id="research-progress-${key}">${workspaceIcon(icon)} ${label(source)}</h4>`;
    }
    function counts(items) {
        return items.map(([source, value]) => `<div><dt>${label(source)}</dt><dd>${count(value)}</dd></div>`).join('');
    }
    function note(key, source) {
        return `<p class="research-progress-note" id="research-progress-${key}-note">${label(source)}</p>`;
    }
    function status(source, tone = 'neutral') {
        return `<span class="research-progress-status" data-tone="${tone}">${label(source)}</span>`;
    }
    function interviewStatus(documented) {
        if (documented)
            return `${status('קיים תיעוד', 'recorded')}<p>${label('ראיונות מתועדים')} <strong>${count(documented)}</strong></p>`;
        const explanation = documented === undefined ? 'בדיקת רשומות הראיונות…' :
            documented === null ? 'רשומות הראיונות אינן זמינות כרגע.' : 'אין ראיונות מתועדים במחקר.';
        return `${status('ללא אימות')}<p>${label(explanation)}</p>`;
    }
    function snapshotCount(studyId) {
        return typeof workspaceOpening === 'undefined' ? undefined : workspaceOpening.interviews(S, studyId);
    }
    async function loadInterviews(file) {
        const slot = file?.querySelector('[data-progress-interviews]');
        const studyId = file?.dataset.galleryCurrent;
        if (!slot || !studyId || snapshotCount(studyId) !== undefined)
            return;
        const snapshot = S;
        let cache = interviewCounts.get(snapshot);
        if (!cache)
            interviewCounts.set(snapshot, cache = new Map());
        let request = cache.get(studyId);
        if (!request) {
            request = api(`/api/qualitative-interviews?paperId=${encodeURIComponent(studyId)}`)
                .then(reply => Array.isArray(reply?.interviews) ? countProgressInterviews(studyId, reply.interviews) : null)
                .catch(() => null);
            cache.set(studyId, request);
        }
        const documented = await request;
        if (documented === null && cache.get(studyId) === request)
            cache.delete(studyId);
        if (S === snapshot && slot.isConnected && file?.dataset.galleryCurrent === studyId) {
            slot.innerHTML = interviewStatus(documented);
        }
    }
    function render(studyId) {
        const { overall, tasks, chapters, datasets, analysis } = summarizeResearchProgress(studyId, S, today());
        const overallNote = 'לכל משימה ולכל פרק משקל זהה. האחוז משקף את הרשומות שסומנו כהושלמו.';
        const taskNote = 'האחוז מחושב מתוך כלל המשימות במחקר.';
        const chapterNote = 'נספר התוכן השמור בכל פרק. הסטטוס בפרק קובע אם הוא הושלם.';
        return `<section class="research-progress" aria-labelledby="research-progress-overall">
      <header class="research-progress-overall">
        <h3 id="research-progress-overall">${label('התקדמות המחקר הכוללת')}</h3>
        <div class="research-progress-reading">
          <strong class="research-progress-value">${percentage(overall.pct)}</strong>
          <span id="research-progress-overall-reading">${overall.total ? ratio('{done} מתוך {total} משימות ופרקים סומנו כהושלמו', overall.n, overall.total) : label('טרם נוספו משימות או פרקים למחקר.')}</span>
        </div>
        ${bar('overall', overall.pct, 100, overallNote)}
        ${note('overall', overallNote)}
        <button type="button" class="research-progress-action" data-gallery-action="progress" aria-haspopup="dialog">
          ${label('פירוט התקדמות')}
        </button>
      </header>
      <div class="research-progress-cards">
        <section class="research-progress-card" aria-labelledby="research-progress-tasks">
          ${heading('tasks', 'השלמת משימות', 'tasks')}
          ${tasks.percent === null ? `<p class="research-progress-reading">${label('טרם נוספו משימות למחקר.')}</p>` : `
            <div class="research-progress-reading"><strong class="research-progress-value">${percentage(tasks.percent)}</strong>
              <span id="research-progress-tasks-reading">${ratio('הושלמו {done} מתוך {total}', tasks.completed, tasks.total)}</span></div>
            ${bar('tasks', tasks.completed, tasks.total, taskNote)}`}
          ${note('tasks', taskNote)}
          <dl class="research-progress-counts">${counts([
            ['הושלם', tasks.completed], ['בעבודה', tasks.inProgress], ['ממתין לשותף', tasks.waiting], ['לביצוע', tasks.pending],
        ])}</dl>
          ${tasks.total ? `<dl class="research-progress-counts research-progress-dates" data-overdue="${tasks.overdue > 0}">${counts([
            ['משימות באיחור', tasks.overdue], ['משימות פתוחות ללא מועד יעד', tasks.unscheduled],
        ])}</dl>` : ''}
          <button type="button" class="research-progress-action" data-gallery-action="tasks">${label('משימות המחקר')}</button>
        </section>
        <section class="research-progress-card" aria-labelledby="research-progress-chapters">
          ${heading('chapters', 'כתיבת פרקים', 'writing')}
          <p class="research-progress-reading" id="research-progress-chapters-reading"><span>${chapters.total ?
            ratio('{done} מתוך {total} עם תוכן שמור', chapters.withText, chapters.total) : label('טרם נוספו פרקים למחקר.')}</span></p>
          ${chapters.total ? bar('chapters', chapters.withText, chapters.total, chapterNote) : ''}
          ${note('chapters', chapterNote)}
          <dl class="research-progress-counts">${counts([
            ['טרם התחיל', chapters.notStarted], ['טיוטה עם תוכן', chapters.draft],
            ['נדרש תיקון', chapters.revision], ['הושלם', chapters.completed],
        ])}</dl>
        </section>
        <section class="research-progress-card" aria-labelledby="research-progress-collection">
          ${heading('collection', 'איסוף נתונים', 'tools')}
          <div class="research-progress-evidence">
            <h5>${label('כמותני')}</h5>
            ${datasets ? `${status('קיים תיעוד', 'recorded')}<p>${label('מערכי נתונים שמורים')} <strong>${count(datasets)}</strong></p>` :
            `${status('ללא אימות')}<p>${label('אין תיעוד זמין למערך נתונים כמותני.')}</p>`}
          </div>
          <div class="research-progress-evidence">
            <h5>${label('איכותני')}</h5>
            <div data-progress-interviews aria-live="polite" aria-atomic="true">${interviewStatus(snapshotCount(studyId))}</div>
          </div>
          ${note('collection', 'מערכי נתונים וראיונות שמורים מעידים על איסוף. השלמת האיסוף לא אומתה.')}
        </section>
        <section class="research-progress-card" aria-labelledby="research-progress-analysis">
          ${heading('analysis', 'ניתוח נתונים', 'analyses')}
          ${analysis.withResults ? status('תוצאות נשמרו', 'recorded') : analysis.inProgress ? status('ניתוח בהכנה', 'working') :
            analysis.planned ? status('בשלב התכנון', 'working') : status('ללא אימות')}
          <dl class="research-progress-counts">${counts([
            ['רשומות עם תוצאות', analysis.withResults], ['ניתוחים בהכנה', analysis.inProgress], ['תוכניות ניתוח שמורות', analysis.planned],
        ])}</dl>
          ${note('analysis', 'רק פלט מחושב שנשמר נספר כתוצאה.')}
        </section>
      </div>
    </section>`;
    }
    return { render, loadInterviews };
})();
