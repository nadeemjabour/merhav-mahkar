// Generated from app/analysis-planner-page.ts by npm run compile.
// The design plan is saved before statistics opens a dataset or maps columns.
const analysisPlanScales = [
    ['interval', 'מספרי (מרווח)'], ['ratio', 'מספרי (יחס)'],
    ['ordinal', 'סדרי'], ['nominal', 'קטגוריאלי']
];
const analysisPlanMethods = {
    descriptive: 'סטטיסטיקה תיאורית',
    welch: 'Welch t לשתי קבוצות',
    mannwhitney: 'Mann–Whitney U לשתי קבוצות',
    anova: 'ANOVA חד־כיוונית',
    pearson: 'מתאם Pearson',
    spearman: 'מתאם Spearman'
};
const analysisPlanner = {
    draft: null, baseline: null, step: 'variables', saving: false,
    selectedPlanId: '', surface: 'library'
};
const analysisPlannerFields = ['paperId', 'outcome', 'predictor', 'outcomeScale', 'predictorScale', 'title', 'questionText', 'statisticsTest'];
Object.assign(window.MerhavMessages ||= {}, {
    'בחרו שני משתנים כדי לראות את הקשר שתרצו לבדוק.': ['Choose two variables to see the relationship to examine.', 'اختاروا متغيرين لعرض العلاقة المراد فحصها.'],
    'בודקים אם יש קשר בין {predictor} לבין {outcome}.': ['Examine whether {predictor} is associated with {outcome}.', 'نفحص ما إذا كانت هناك علاقة بين {predictor} و{outcome}.'],
    'בחרתם את {outcome} כמשתנה התוצאה. בחרו גם משתנה להשוואה או להסבר.': ['Outcome: {outcome}. Choose a comparison or explanatory variable.', 'متغير النتيجة هو {outcome}. اختاروا متغير المقارنة أو التفسير.'],
    'בחרתם את {predictor} כמשתנה להשוואה או להסבר. בחרו גם משתנה תוצאה.': ['Comparison variable: {predictor}. Choose an outcome variable.', 'متغير المقارنة هو {predictor}. اختاروا متغير النتيجة.'],
    'חזרה לתוכנית': ['Back to plan', 'العودة إلى الخطة'],
    'צעד 1 מתוך 3 בתוכנית': ['Step 1 of 3 in Plan', 'الخطوة 1 من 3 في الخطة'],
    'צעד 2 מתוך 3 בתוכנית': ['Step 2 of 3 in Plan', 'الخطوة 2 من 3 في الخطة'],
    'צעד 3 מתוך 3 בתוכנית': ['Step 3 of 3 in Plan', 'الخطوة 3 من 3 في الخطة'],
    'בחירת משתנים': ['Choose variables', 'اختيار المتغيرات'],
    'תוכנית ניתוח': ['Analysis plan', 'خطة التحليل'],
    'מעבר לניתוח': ['Open analysis', 'الانتقال إلى التحليل'],
    'משתנה תוצאה': ['Outcome variable', 'متغير النتيجة'],
    'משתנה להשוואה או להסבר': ['Comparison or explanatory variable', 'متغير المقارنة أو التفسير'],
    'מפת המשתנים': ['Variable map', 'خريطة المتغيرات'],
    'בניית תוכנית ניתוח': ['Build analysis plan', 'بناء خطة التحليل'],
    'שם התוכנית': ['Plan name', 'اسم الخطة'],
    'שמירת תוכנית': ['Save plan', 'حفظ الخطة'],
    'שמירה ומעבר לניתוח': ['Save and open analysis', 'الحفظ والانتقال إلى التحليل'],
    'חזרה למשתנים': ['Back to variables', 'الرجوع إلى المتغيرات'],
    'פתיחה בסטטיסטיקה': ['Open in Statistics', 'الفتح في الإحصاء'],
    'תוכנית חדשה': ['New plan', 'خطة جديدة'],
    'תכנון מתקדם': ['Advanced planning', 'تخطيط متقدم'],
    'בחירת משתנים ובניית תוכנית לניתוח הנתונים': ['Choose variables and build your analysis plan', 'اختاروا المتغيرات وابنوا خطة لتحليل البيانات'],
    'בחרו מה בודקים ולפי איזה משתנה משווים.': ['Choose an outcome and a variable to compare it against.', 'اختاروا نتيجة ومتغيرًا للمقارنة أو التفسير.'],
    'בחרו את סולם המדידה': ['Choose a measurement scale', 'اختاروا مقياس القياس'],
    'סולם מדידה': ['Measurement scale', 'مقياس القياس'],
    'מספרי (מרווח)': ['Numeric (interval)', 'عددي (فئوي)'],
    'מספרי (יחס)': ['Numeric (ratio)', 'عددي (نسبي)'],
    'בחרו שיטת ניתוח': ['Choose an analysis method', 'اختاروا طريقة التحليل'],
    'בחרו שיטה ושמרו את התוכנית במחקר.': ['Choose a method and save the plan to the study.', 'اختاروا طريقة واحفظوا الخطة في الدراسة.'],
    'בחירת המשתנים מעדכנת את המפה.': ['The map updates as you choose variables.', 'تتحدث الخريطة مع اختيار المتغيرات.'],
    'יש לבחור שני משתנים שונים.': ['Choose two different variables.', 'اختاروا متغيرين مختلفين.'],
    'תוכנית הניתוח נשמרה.': ['Analysis plan saved.', 'حُفظت خطة التحليل.'],
    'בדקו את ההנחות ואת מיפוי העמודות לפני הרצת הניתוח.': ['Check the assumptions and column mapping before running the analysis.', 'تحققوا من الافتراضات وربط الأعمدة قبل تشغيل التحليل.'],
    'לשתי קבוצות עצמאיות. בחרו את שתי הקבוצות במסך הניתוח.': ['For two independent groups. Choose both groups on the analysis screen.', 'لمجموعتين مستقلتين. اختاروا المجموعتين في شاشة التحليل.'],
    'להשוואת ממוצעים בין שלוש קבוצות עצמאיות או יותר.': ['Compares means across three or more independent groups.', 'تقارن المتوسطات بين ثلاث مجموعات مستقلة أو أكثر.'],
    'לבחינת קשר ליניארי בין שני משתנים מספריים.': ['Examines a linear association between two numeric variables.', 'يفحص علاقة خطية بين متغيرين عدديين.'],
    'לבחינת קשר מונוטוני בין שני משתנים מספריים או סדריים.': ['Examines a monotonic association between two numeric or ordinal variables.', 'يفحص علاقة رتيبة بين متغيرين عدديين أو رتبيين.'],
    'העמודות יופיעו במיפוי המשתנים לצורך סיכום תיאורי.': ['The columns appear in variable mapping for descriptive summaries.', 'تظهر الأعمدة في ربط المتغيرات لإعداد ملخصات وصفية.']
});
const analysisPlanText = (key) => esc(uiText(key));
function plannerMethodsFor(draft) {
    const { outcomeScale, predictorScale } = draft;
    const outcomeNumeric = ['interval', 'ratio'].includes(outcomeScale);
    const predictorNumeric = ['interval', 'ratio'].includes(predictorScale);
    const methods = ['descriptive'];
    if (outcomeNumeric && predictorNumeric)
        methods.push('pearson');
    if ((outcomeNumeric || outcomeScale === 'ordinal') && (predictorNumeric || predictorScale === 'ordinal'))
        methods.push('spearman');
    if (['nominal', 'ordinal'].includes(predictorScale)) {
        if (outcomeNumeric)
            methods.push('welch', 'anova');
        if (outcomeNumeric || outcomeScale === 'ordinal')
            methods.push('mannwhitney');
    }
    return methods;
}
function plannerMethodHint(method) {
    const hints = {
        descriptive: 'העמודות יופיעו במיפוי המשתנים לצורך סיכום תיאורי.',
        welch: 'לשתי קבוצות עצמאיות. בחרו את שתי הקבוצות במסך הניתוח.',
        mannwhitney: 'לשתי קבוצות עצמאיות. בחרו את שתי הקבוצות במסך הניתוח.',
        anova: 'להשוואת ממוצעים בין שלוש קבוצות עצמאיות או יותר.',
        pearson: 'לבחינת קשר ליניארי בין שני משתנים מספריים.',
        spearman: 'לבחינת קשר מונוטוני בין שני משתנים מספריים או סדריים.'
    };
    return hints[method] || '';
}
function plannerDraftFor(studyId) {
    const paper = S.papers.find(item => item.id === studyId);
    return {
        paperId: paper?.id || '', title: '', questionText: paper?.questions || '',
        outcome: '', predictor: '', outcomeScale: '', predictorScale: '', statisticsTest: ''
    };
}
function plannerSavedMatchesDraft() {
    const { baseline, draft } = analysisPlanner;
    return baseline && analysisPlannerFields.every(field => field === 'statisticsTest'
        ? draft[field] === (baseline[field] || 'descriptive')
        : (draft[field] || '') === (baseline[field] || ''));
}
function plannerVariableNames(studyId) {
    return [...new Set(S.analyses
            .filter(record => record.type === 'analysis_workbench_state' && record.paperId === studyId)
            .flatMap(record => (record.mapping || []).map(column => column.name).filter(Boolean)))];
}
function plannerOptions(choices, value, placeholder) {
    return `<option value="">${analysisPlanText(placeholder)}</option>` + choices.map(([key, label]) => `<option value="${esc(key)}" ${key === value ? 'selected' : ''}>${esc(label)}</option>`).join('');
}
function plannerVariableFields(key, label, draft) {
    const scaleKey = (key + 'Scale');
    return `<div class="variable-field">
    <label class="field"><span><i class="role ${key === 'predictor' ? 'factor' : ''}" aria-hidden="true"></i>${analysisPlanText(label)}</span>
      <input name="${key}" value="${esc(draft[key])}" list="planner-column-names" dir="auto" required></label>
    <label class="field field-scale"><span>${analysisPlanText('סולם מדידה')}</span>
      <select name="${scaleKey}" required>${plannerOptions(analysisPlanScales.map(([value, text]) => [value, uiText(text)]), draft[scaleKey], 'בחרו את סולם המדידה')}</select></label>
  </div>`;
}
function plannerMotionArt() {
    return `<section class="orbit" data-orbit aria-labelledby="planner-map-title">
    <header class="orbit-head">
      <div><h2 id="planner-map-title">${analysisPlanText('מפת המשתנים')}</h2>
      </div>
    </header>
    <p class="map-sentence" role="status" aria-live="polite" aria-atomic="true"></p>
  </section>`;
}
function analysisPlanTitle(plan) {
    return plan.title || plan.questionText || plan.method || uiText('תוכנית ניתוח');
}
function readingAnalysisPlan() {
    return analysisPlanner.surface === 'library'
        ? S.analyses.find(plan => plan.id === analysisPlanner.selectedPlanId)
        : null;
}
function planningStudyId() {
    const plan = readingAnalysisPlan();
    return plan ? plan.paperId : analysisPlanner.draft?.paperId;
}
function renderAnalysisPlanCard(plan) {
    const hasStudy = S.papers.some(paper => paper.id === plan.paperId);
    const title = analysisPlanTitle(plan);
    const question = plan.questionText || plan.planningInputs?.question || '';
    const heading = title === question ? (plan.method || uiText('תוכנית ניתוח')) : title;
    const questionLines = question.replace(/\s+(?=\d{1,2}[.)]\s+\S)/gu, '\n');
    const sections = [
        ['התאמה', plan.rationale], ['תנאי שימוש', plan.assumptions],
        ['חלופות', plan.alternatives], ['מגבלות', plan.limitations], ['הערות', plan.notes]
    ];
    return `<article class="analysis-plan-card" data-analysis-plan-id="${esc(plan.id)}">
    <span class="plan-study-name" dir="auto">${esc(pname(plan.paperId))}</span><h3 dir="auto">${esc(heading)}</h3>
    ${plan.method && plan.method !== heading ? `<div class="plan-detail-field"><h4>${analysisPlanText('שיטת ניתוח')}</h4><p dir="auto">${esc(plan.method)}</p></div>` : ''}
    ${question ? `<div class="plan-detail-field"><h4>${analysisPlanText('שאלת המחקר')}</h4><p dir="auto">${esc(questionLines)}</p></div>` : ''}
    ${plan.outcome || plan.predictor ? `<dl class="analysis-card-variables">${[['משתנה תוצאה', plan.outcome], ['משתנה להשוואה או להסבר', plan.predictor]].filter(([, value]) => value).map(([label, value]) => `<div><dt>${analysisPlanText(label)}</dt><dd dir="auto">${esc(value)}</dd></div>`).join('')}</dl>` :
        plan.variables ? `<div class="plan-detail-field"><h4>${analysisPlanText('משתנים או נושאים')}</h4><p dir="auto">${esc(plan.variables)}</p></div>` : ''}
    ${sections.filter(([, copy]) => copy).map(([label, copy]) => `<details><summary>${analysisPlanText(label)}</summary><p dir="auto">${esc(copy)}</p></details>`).join('')}
    ${externalLink(plan.planningSource, uiText('מקור לתכנון'))}
    <div class="actions">
      ${plan.type === 'analysis_plan' && hasStudy ? `<button type="button" class="action primary" data-open-analysis-plan="${esc(plan.id)}">${analysisPlanText('פתיחה בסטטיסטיקה')}</button>` : ''}
      <button type="button" class="action" data-edit-analysis-plan="${esc(plan.id)}">${analysisPlanText('עריכת הכרטיס')}</button>
      ${hasStudy ? `<button type="button" class="action" data-analysis-plan-paper="${esc(plan.paperId)}">${analysisPlanText('פתיחת המאמר')}</button>` : ''}
    </div>
  </article>`;
}
function renderSavedAnalysisPlans(plans) {
    const selected = plans.find(plan => plan.id === analysisPlanner.selectedPlanId) ||
        plans.find(plan => plan.paperId === analysisPlanner.draft?.paperId) || plans[0];
    analysisPlanner.selectedPlanId = selected?.id || '';
    return `<section class="analysis-saved" aria-labelledby="planner-saved-title">
    <header><h2 id="planner-saved-title">${analysisPlanText('תכנונים שמורים')}</h2>
      <div class="actions">
        <button type="button" class="action" data-new-analysis-plan>${analysisPlanText('תוכנית חדשה')}</button>
        <button type="button" class="action" data-advanced-plan>${analysisPlanText('תכנון מתקדם')}</button>
        <button type="button" class="action" data-plan-questionnaires>${analysisPlanText('הצע שאלונים מהמאגר')}</button>
        <button type="button" class="action" data-manual-analysis-plan>${analysisPlanText('＋ כרטיס ידני')}</button>
      </div></header>
    ${selected ? `<div class="analysis-plan-split">
      <nav class="analysis-plan-index" aria-labelledby="plan-index-heading">
        <h3 id="plan-index-heading">${analysisPlanText('רשימת התוכניות')}</h3>
        ${plans.map(plan => `<button type="button" class="analysis-plan-row" data-plan-row="${esc(plan.id)}"
          aria-controls="saved-plan-detail" aria-current="${plan.id === selected.id}">
          <small dir="auto">${esc(pname(plan.paperId))}</small>
          <span dir="auto">${esc(analysisPlanTitle(plan))}</span>
        </button>`).join('')}
      </nav>
      <div class="analysis-plan-reader" id="saved-plan-detail">
        <button type="button" class="action" data-back-to-plans>${analysisPlanText('חזרה לרשימת התוכניות')}</button>
        ${renderAnalysisPlanCard(selected)}
      </div>
    </div>` : empty('לא נשמרו תכנונים עדיין.')}
  </section>`;
}
let planListNavigation;
function bindSavedAnalysisPlans(root) {
    planListNavigation?.abort();
    const split = root.querySelector('.analysis-plan-split');
    if (!split)
        return;
    planListNavigation = new AbortController();
    const index = split.querySelector('.analysis-plan-index');
    const reader = split.querySelector('.analysis-plan-reader');
    const back = reader.querySelector('[data-back-to-plans]');
    let returnRow;
    let returnRowTop = 0;
    let scrollPositions = [];
    function showPlan(row, pushHistory) {
        const id = row.dataset.planRow;
        const plan = S.analyses.find(item => item.id === id);
        if (!plan)
            return;
        const stacked = getComputedStyle(back).display !== 'none';
        if (stacked) {
            returnRow = row;
            returnRowTop = row.getBoundingClientRect().top;
            scrollPositions = [];
            for (let parent = index; parent; parent = parent.parentElement) {
                if (parent.scrollHeight > parent.clientHeight)
                    scrollPositions.push([parent, parent.scrollTop]);
            }
            if (pushHistory && !split.hasAttribute('data-reading')) {
                history.pushState({ ...history.state, readingPlan: id }, '');
            }
            split.setAttribute('data-reading', '');
        }
        analysisPlanner.selectedPlanId = id;
        analysisPlanner.surface = 'library';
        setDataAnalysisStudy(plan.paperId);
        index.querySelector('[aria-current="true"]')?.setAttribute('aria-current', 'false');
        row.setAttribute('aria-current', 'true');
        reader.querySelector('article').outerHTML = renderAnalysisPlanCard(plan);
        if (stacked) {
            back.scrollIntoView({ block: 'start', behavior: 'instant' });
            back.focus({ preventScroll: true });
        }
    }
    function restoreList() {
        if (!split.hasAttribute('data-reading'))
            return;
        split.removeAttribute('data-reading');
        for (const [element, offset] of scrollPositions)
            element.scrollTop = offset;
        returnRow?.focus({ preventScroll: true });
        // A different study title can wrap above the list. Keep the tapped row at its original height.
        requestAnimationFrame(() => {
            if (!returnRow?.isConnected || split.hasAttribute('data-reading'))
                return;
            const delta = returnRow.getBoundingClientRect().top - returnRowTop;
            if (Math.abs(delta) > 1)
                window.scrollBy({ top: delta, behavior: 'instant' });
        });
    }
    index.addEventListener('click', event => {
        const row = event.target.closest('[data-plan-row]');
        if (row)
            showPlan(row, true);
    });
    back.addEventListener('click', () => {
        if (history.state?.readingPlan)
            history.back();
        else
            restoreList();
    });
    window.addEventListener('popstate', event => {
        if (!split.isConnected)
            return;
        const row = [...index.querySelectorAll('[data-plan-row]')].find(item => item.dataset.planRow === event.state?.readingPlan);
        if (row)
            showPlan(row, false);
        else
            restoreList();
    }, { signal: planListNavigation.signal });
}
// Keep drafts in this tab only. Never relabel a draft when changing the study.
const plannerSessions = new Map();
function selectPlannerStudy(id) {
    const previous = analysisPlanner.draft?.paperId;
    if (previous === id)
        return;
    if (previous !== undefined)
        plannerSessions.set(previous, { ...analysisPlanner });
    Object.assign(analysisPlanner, plannerSessions.get(id) || {
        draft: plannerDraftFor(id), baseline: null, step: 'variables', saving: false, selectedPlanId: '', surface: 'library'
    });
}
function renderAnalysisPlanning() {
    const savedTypes = ['statistics_dataset', 'statistics_attachment', 'analysis_workbench_state'];
    const plans = sorted(S.analyses.filter(record => !savedTypes.includes(record.type) && (!activeStudyId || record.paperId === activeStudyId)));
    if (!analysisPlanner.draft || (analysisPlanner.draft.paperId && !S.papers.some(paper => paper.id === analysisPlanner.draft.paperId))) {
        analysisPlanner.draft = plannerDraftFor(activeStudyId);
        analysisPlanner.baseline = null;
        analysisPlanner.step = 'variables';
    }
    const { draft, step } = analysisPlanner;
    const planOptions = plannerMethodsFor(draft).map(key => [key, uiText(analysisPlanMethods[key])]);
    const savedPlans = renderSavedAnalysisPlans(plans);
    const libraryFirst = plans.length && analysisPlanner.surface === 'library';
    return `<div class="analysis-planner">
    ${libraryFirst ? savedPlans : ''}
    <div class="heading"><label class="dataset"><span>${analysisPlanText('מחקר פעיל')}</span>
        <select name="paperId" required aria-label="${analysisPlanText('מחקר פעיל')}">
          ${plannerOptions(S.papers.map(paper => [paper.id, paper.title]), draft.paperId, 'בחרו מאמר')}
        </select></label></div>
    <div class="workspace">
      <form class="controls" novalidate>
        <datalist id="planner-column-names">${plannerVariableNames(draft.paperId).map(name => `<option value="${esc(name)}"></option>`).join('')}</datalist>
        <section data-stage="variables" ${step === 'variables' ? '' : 'hidden'}>
          <p class="inner-context">${analysisPlanText('צעד 1 מתוך 3 בתוכנית')}</p>
          <h3 tabindex="-1">${analysisPlanText('בחירת משתנים')}</h3>
          <p class="support">${analysisPlanText('בחרו מה בודקים ולפי איזה משתנה משווים.')}</p>
          <div class="fields">
            ${plannerVariableFields('outcome', 'משתנה תוצאה', draft)}
            ${plannerVariableFields('predictor', 'משתנה להשוואה או להסבר', draft)}
          </div>
          <div class="actions"><button type="button" class="action primary" data-planner-step="plan">
            ${analysisPlanText('בניית תוכנית ניתוח')} <span class="arrow" aria-hidden="true">←</span></button></div>
        </section>
        <section data-stage="plan" ${step === 'plan' ? '' : 'hidden'}>
          <p class="inner-context">${analysisPlanText('צעד 2 מתוך 3 בתוכנית')}</p>
          <h3 tabindex="-1">${analysisPlanText('תוכנית ניתוח')}</h3>
          <p class="support">${analysisPlanText('בחרו שיטה ושמרו את התוכנית במחקר.')}</p>
          <div class="fields">
            <label class="field"><span>${analysisPlanText('שם התוכנית')}</span><input name="title" value="${esc(draft.title)}" dir="auto" required></label>
            <label class="field"><span>${analysisPlanText('שאלת המחקר')}</span><textarea name="questionText" dir="auto" rows="2" required>${esc(draft.questionText)}</textarea></label>
            <label class="field"><span>${analysisPlanText('שיטת ניתוח')}</span><select name="statisticsTest" required>${plannerOptions(planOptions, draft.statisticsTest, 'בחרו שיטת ניתוח')}</select>
              <small data-method-hint>${analysisPlanText(plannerMethodHint(draft.statisticsTest))}</small></label>
          </div>
          <div class="actions">
            <button type="submit" class="action primary" data-review-plan>${analysisPlanText('מעבר לניתוח')} <span class="arrow" aria-hidden="true">←</span></button>
            <button type="submit" class="action" data-save-plan>${analysisPlanText('שמירת תוכנית')}</button>
            <button type="button" class="action" data-planner-step="variables">${analysisPlanText('חזרה למשתנים')}</button>
          </div>
        </section>
        <section data-stage="handoff" ${step === 'handoff' ? '' : 'hidden'}>
          <p class="inner-context">${analysisPlanText('צעד 3 מתוך 3 בתוכנית')}</p>
          <h3 tabindex="-1">${analysisPlanText('מעבר לניתוח')}</h3>
          <div class="actions"><button type="submit" class="action primary" data-save-to-statistics>${analysisPlanText('שמירה ומעבר לניתוח')}</button>
          <button type="button" class="action" data-planner-step="plan">${analysisPlanText('חזרה לתוכנית')}</button></div>
        </section>
        <p data-plan-error class="notice" role="alert" hidden></p>
      </form>
      ${plannerMotionArt()}
    </div>
    ${libraryFirst ? '' : savedPlans}
  </div>`;
}
function bindAnalysisPlanning(root) {
    if (!root)
        return;
    bindSavedAnalysisPlans(root);
    const form = root.querySelector('form');
    const study = root.querySelector('select[name="paperId"]');
    const method = form.elements.statisticsTest;
    const error = form.querySelector('[data-plan-error]');
    const orbit = root.querySelector('[data-orbit]');
    root.addEventListener('focusin', event => {
        if (!event.target.closest('.controls, .dataset, .steps'))
            return;
        analysisPlanner.surface = 'builder';
        setDataAnalysisStudy(analysisPlanner.draft.paperId);
    });
    function refreshReadout() {
        const { outcome, predictor } = analysisPlanner.draft;
        let message = 'בחרו שני משתנים כדי לראות את הקשר שתרצו לבדוק.';
        if (outcome && predictor)
            message = 'בודקים אם יש קשר בין {predictor} לבין {outcome}.';
        else if (outcome)
            message = 'בחרתם את {outcome} כמשתנה התוצאה. בחרו גם משתנה להשוואה או להסבר.';
        else if (predictor)
            message = 'בחרתם את {predictor} כמשתנה להשוואה או להסבר. בחרו גם משתנה תוצאה.';
        orbit.querySelector('.map-sentence').textContent = uiText(message).replace(/\{(predictor|outcome)\}/g, (_, key) => '\u2068' + (key === 'predictor' ? predictor : outcome) + '\u2069');
    }
    function rememberInputs() {
        Object.assign(analysisPlanner.draft, Object.fromEntries(Array.from(new FormData(form), ([key, value]) => [key, value.trim()])));
        for (const field of [form.elements.outcome, form.elements.predictor, form.elements.title, form.elements.questionText]) {
            field.setCustomValidity('');
        }
        error.hidden = true;
    }
    function validVariables() {
        if (!study.reportValidity())
            return false;
        const { outcome, predictor } = analysisPlanner.draft;
        if (outcome && outcome.normalize('NFC').toLowerCase() === predictor.normalize('NFC').toLowerCase()) {
            form.elements.predictor.setCustomValidity(uiText('יש לבחור שני משתנים שונים.'));
        }
        return ['outcome', 'outcomeScale', 'predictor', 'predictorScale'].every(key => {
            const field = form.elements[key];
            if (!analysisPlanner.draft[key] && field.value)
                field.value = '';
            return field.reportValidity();
        });
    }
    function showStep(step, focus = true) {
        analysisPlanner.step = step;
        for (const panel of form.querySelectorAll('[data-stage]'))
            panel.hidden = panel.dataset.stage !== step;
        if (focus)
            form.querySelector(`[data-stage="${step}"] h3`).focus();
    }
    function buildPlan() {
        rememberInputs();
        if (analysisPlanner.step === 'variables' && !validVariables())
            return;
        const draft = analysisPlanner.draft;
        const methods = plannerMethodsFor(draft);
        if (!methods.includes(draft.statisticsTest))
            draft.statisticsTest = '';
        method.innerHTML = plannerOptions(methods.map(key => [key, uiText(analysisPlanMethods[key])]), draft.statisticsTest, 'בחרו שיטת ניתוח');
        form.querySelector('[data-method-hint]').textContent = uiText(plannerMethodHint(draft.statisticsTest));
        showStep('plan');
    }
    const setSavePending = (pending) => {
        analysisPlanner.saving = pending;
        form.setAttribute('aria-busy', String(pending));
        study.disabled = pending;
        for (const control of form.querySelectorAll('input,select,textarea,button'))
            control.disabled = pending;
    };
    form.addEventListener('input', event => {
        if (event.target === study)
            return;
        rememberInputs();
        refreshReadout();
        form.querySelector('[data-method-hint]').textContent = uiText(plannerMethodHint(method.value));
    });
    study.addEventListener('change', () => {
        go('analyses', study.value);
        // A busy workspace can decline navigation and keep this field mounted.
        if (study.isConnected)
            study.value = analysisPlanner.draft.paperId;
        document.querySelector('.analysis-planner select[name="paperId"]')?.focus();
    });
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (analysisPlanner.saving)
            return;
        if (analysisPlanner.step === 'variables')
            return buildPlan();
        rememberInputs();
        const { draft, baseline } = analysisPlanner;
        if (!['title', 'questionText', 'statisticsTest'].every(name => {
            const field = form.elements[name];
            if (!draft[name])
                field.value = '';
            return field.reportValidity();
        }))
            return;
        if (event.submitter?.hasAttribute('data-review-plan'))
            return showStep('handoff');
        const toStatistics = event.submitter?.hasAttribute('data-save-to-statistics');
        if (plannerSavedMatchesDraft()) {
            if (toStatistics)
                openStatisticsFromAnalysisPlan(baseline);
            else
                toast(uiText('תוכנית הניתוח נשמרה.'));
            return;
        }
        const { title, questionText, outcome, predictor, outcomeScale, predictorScale, statisticsTest } = draft;
        draft.id ||= uid();
        const data = {
            id: draft.id, paperId: draft.paperId, type: 'analysis_plan', title, questionText,
            approach: 'quant', variables: [outcome, predictor].join(' · '), outcome, predictor,
            outcomeScale, predictorScale, statisticsTest: statisticsTest === 'descriptive' ? '' : statisticsTest,
            method: analysisPlanMethods[statisticsTest], assumptions: plannerMethodHint(statisticsTest)
        };
        setSavePending(true);
        try {
            const state = await queuedMutation('/api/save-record', { kind: 'analyses', data, baseline: baseline || {}, expectExisting: Boolean(baseline) });
            acceptSavedState(state);
            const record = S.analyses.find(item => item.id === data.id);
            if (!record)
                throw Error(uiText('השמירה נכשלה'));
            analysisPlanner.baseline = { ...record };
            analysisPlanner.draft = { ...record, statisticsTest: record.statisticsTest || 'descriptive' };
            analysisPlanner.selectedPlanId = record.id;
            if (root.isConnected)
                toast(uiText('תוכנית הניתוח נשמרה.'));
        }
        catch (failure) {
            error.textContent = failure.message;
            error.hidden = false;
            return;
        }
        finally {
            setSavePending(false);
            if (!root.isConnected && view === 'analyses')
                renderBody();
        }
        if (root.isConnected) {
            if (toStatistics)
                openStatisticsFromAnalysisPlan(analysisPlanner.baseline);
            else
                renderBody();
        }
    });
    root.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button || analysisPlanner.saving)
            return;
        const data = button.dataset;
        const saved = S.analyses.find(record => record.id === (data.editAnalysisPlan || data.openAnalysisPlan));
        if (data.plannerStep === 'variables') {
            showStep('variables');
        }
        else if (data.plannerStep === 'plan') {
            buildPlan();
        }
        else if (data.plannerStep === 'analysis' && plannerSavedMatchesDraft()) {
            openStatisticsFromAnalysisPlan(analysisPlanner.baseline);
        }
        else if (data.openAnalysisPlan && saved) {
            openStatisticsFromAnalysisPlan(saved);
        }
        else if (data.editAnalysisPlan && saved) {
            if (saved.type !== 'analysis_plan')
                return edit('analyses', saved.id);
            return openDataAnalysisPlan(saved);
        }
        else if (data.analysisPlanPaper) {
            openPaper(data.analysisPlanPaper);
        }
        else if (button.hasAttribute('data-new-analysis-plan')) {
            const studyId = planningStudyId();
            if (studyId && studyId !== activeStudyId) {
                selectInlineStudy(studyId);
                selectPlannerStudy(studyId);
            }
            analysisPlanner.baseline = null;
            analysisPlanner.draft = plannerDraftFor(studyId);
            analysisPlanner.surface = 'builder';
            analysisPlanner.step = 'variables';
            renderBody();
            document.querySelector('.analysis-planner [name="outcome"]')?.focus();
        }
        else if (button.hasAttribute('data-advanced-plan')) {
            openAnalysisWizard(planningStudyId());
        }
        else if (button.hasAttribute('data-plan-questionnaires')) {
            openQuestionnaireAssistant(planningStudyId());
        }
        else if (button.hasAttribute('data-manual-analysis-plan')) {
            edit('analyses', null, { paperId: planningStudyId() });
        }
    });
    if (analysisPlanner.saving)
        setSavePending(true);
    refreshReadout();
}
