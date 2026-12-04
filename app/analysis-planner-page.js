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
  draft: null, baseline: null, step: 'variables', saving: false, motion: null
};
const analysisPlannerFields = ['paperId', 'outcome', 'predictor', 'outcomeScale', 'predictorScale', 'title', 'questionText', 'statisticsTest'];

Object.assign(window.MerhavMessages ||= {}, {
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

const analysisPlanText = key => esc(uiText(key));

function plannerMethodsFor(draft) {
  const {outcomeScale, predictorScale} = draft;
  const outcomeNumeric = ['interval', 'ratio'].includes(outcomeScale);
  const predictorNumeric = ['interval', 'ratio'].includes(predictorScale);
  const methods = ['descriptive'];
  if (outcomeNumeric && predictorNumeric) methods.push('pearson');
  if ((outcomeNumeric || outcomeScale === 'ordinal') && (predictorNumeric || predictorScale === 'ordinal')) methods.push('spearman');
  if (['nominal', 'ordinal'].includes(predictorScale)) {
    if (outcomeNumeric) methods.push('welch', 'anova');
    if (outcomeNumeric || outcomeScale === 'ordinal') methods.push('mannwhitney');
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
  const {baseline, draft} = analysisPlanner;
  return baseline && analysisPlannerFields.every(field =>
    field === 'statisticsTest'
      ? draft[field] === (baseline[field] || 'descriptive')
      : (draft[field] || '') === (baseline[field] || ''));
}

function plannerVariableNames(studyId) {
  return [...new Set(S.analyses
    .filter(record => record.type === 'analysis_workbench_state' && record.paperId === studyId)
    .flatMap(record => (record.mapping || []).map(column => column.name).filter(Boolean)))];
}

function plannerOptions(choices, value, placeholder) {
  return `<option value="">${analysisPlanText(placeholder)}</option>` + choices.map(([key, label]) =>
    `<option value="${esc(key)}" ${key === value ? 'selected' : ''}>${esc(label)}</option>`).join('');
}

function plannerVariableFields(key, label, draft) {
  const scaleKey = key + 'Scale';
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
        <p>${analysisPlanText('בחירת המשתנים מעדכנת את המפה.')}</p></div>
      <button type="button" class="motion" data-motion><span aria-hidden="true"></span><b>${analysisPlanText('השהיית תנועה')}</b></button>
    </header>
    <div class="scene" aria-hidden="true">
      <div class="ribbon"></div><div class="ribbon second"></div><div class="ribbon third"></div><div class="relation"></div>
      <div class="planet"><b dir="auto" data-orbit-value="predictor"></b></div>
      <div class="planet outcome"><b dir="auto" data-orbit-value="outcome"></b></div>
      <div class="moon"><span class="satellite"></span></div>
    </div>
    <dl class="readout" aria-live="polite">
      <div><dt><i class="role" aria-hidden="true"></i>${analysisPlanText('משתנה תוצאה')}</dt><dd dir="auto" data-readout="outcome"></dd></div>
      <div><dt><i class="role factor" aria-hidden="true"></i>${analysisPlanText('משתנה להשוואה או להסבר')}</dt><dd dir="auto" data-readout="predictor"></dd></div>
    </dl>
  </section>`;
}

function renderAnalysisPlanCard(plan) {
  const hasStudy = S.papers.some(paper => paper.id === plan.paperId);
  const sections = [
    ['התאמה', plan.rationale], ['תנאי שימוש', plan.assumptions],
    ['חלופות', plan.alternatives], ['מגבלות', plan.limitations], ['הערות', plan.notes]
  ];
  return `<article class="analysis-plan-card" data-analysis-plan-id="${esc(plan.id)}">
    <span class="tag">${esc(pname(plan.paperId))}</span><h3 dir="auto">${esc(plan.title || plan.method)}</h3>
    ${plan.method && plan.method !== plan.title ? `<p dir="auto">${esc(plan.method)}</p>` : ''}
    ${plan.questionText && plan.questionText !== plan.title ? `<p dir="auto">${esc(plan.questionText)}</p>` : ''}
    ${plan.outcome ? `<dl class="analysis-card-variables"><div><dt>${analysisPlanText('משתנה תוצאה')}</dt><dd dir="auto">${esc(plan.outcome)}</dd></div>
      <div><dt>${analysisPlanText('משתנה להשוואה או להסבר')}</dt><dd dir="auto">${esc(plan.predictor)}</dd></div></dl>` : ''}
    ${sections.filter(([, copy]) => copy).map(([label, copy]) =>
      `<details><summary>${analysisPlanText(label)}</summary><p dir="auto">${esc(copy)}</p></details>`).join('')}
    ${externalLink(plan.planningSource, uiText('מקור לתכנון'))}
    <div class="actions">
      ${plan.type === 'analysis_plan' && hasStudy ? `<button type="button" class="action primary" data-open-analysis-plan="${esc(plan.id)}">${analysisPlanText('פתיחה בסטטיסטיקה')}</button>` : ''}
      <button type="button" class="action" data-edit-analysis-plan="${esc(plan.id)}">${analysisPlanText('עריכת הכרטיס')}</button>
      ${hasStudy ? `<button type="button" class="action" data-analysis-plan-paper="${esc(plan.paperId)}">${analysisPlanText('פתיחת המאמר')}</button>` : ''}
    </div>
  </article>`;
}

function renderAnalysisPlanning() {
  const savedTypes = ['statistics_dataset', 'statistics_attachment', 'analysis_workbench_state'];
  const plans = sorted(S.analyses.filter(record => !savedTypes.includes(record.type)));
  if (!analysisPlanner.draft || !S.papers.some(paper => paper.id === analysisPlanner.draft.paperId)) {
    analysisPlanner.draft = plannerDraftFor(S.papers.find(paper => paper.id === galleryPaperId)?.id || S.papers[0]?.id);
    analysisPlanner.baseline = null;
    analysisPlanner.step = 'variables';
  }
  const {draft, step, baseline} = analysisPlanner;
  const planOptions = plannerMethodsFor(draft).map(key => [key, uiText(analysisPlanMethods[key])]);
  const nav = [['variables','בחירת משתנים'], ['plan','תוכנית ניתוח'], ['analysis','מעבר לניתוח']];
  return `<div class="analysis-planner">
    <header class="heading"><div><h2>${analysisPlanText('תכנון ניתוחים')}</h2><p>${analysisPlanText('בחירת משתנים ובניית תוכנית לניתוח הנתונים')}</p></div>
      <label class="dataset"><span>${analysisPlanText('מחקר פעיל')}</span>
        <select name="paperId" required aria-label="${analysisPlanText('מחקר פעיל')}" ${baseline ? 'disabled' : ''}>
          ${plannerOptions(S.papers.map(paper => [paper.id, paper.title]), draft.paperId, 'בחרו מאמר')}
        </select></label></header>
    <nav class="steps" aria-label="${analysisPlanText('שלבי הניתוח')}">
      ${nav.map(([id, label], index) => `<button type="button" class="step" data-planner-step="${id}"
        ${id === step ? 'aria-current="step"' : ''} ${id === 'analysis' && !plannerSavedMatchesDraft() ? 'disabled' : ''}>
        <span aria-hidden="true">${index + 1}</span>${analysisPlanText(label)}</button>`).join('')}
    </nav>
    <div class="workspace">
      <form class="controls" novalidate>
        <datalist id="planner-column-names">${plannerVariableNames(draft.paperId).map(name => `<option value="${esc(name)}"></option>`).join('')}</datalist>
        <section data-stage="variables" ${step === 'variables' ? '' : 'hidden'}>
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
          <h3 tabindex="-1">${analysisPlanText('תוכנית ניתוח')}</h3>
          <p class="support">${analysisPlanText('בחרו שיטה ושמרו את התוכנית במחקר.')}</p>
          <div class="fields">
            <label class="field"><span>${analysisPlanText('שם התוכנית')}</span><input name="title" value="${esc(draft.title)}" dir="auto" required></label>
            <label class="field"><span>${analysisPlanText('שאלת המחקר')}</span><textarea name="questionText" dir="auto" rows="2" required>${esc(draft.questionText)}</textarea></label>
            <label class="field"><span>${analysisPlanText('שיטת ניתוח')}</span><select name="statisticsTest" required>${plannerOptions(planOptions, draft.statisticsTest, 'בחרו שיטת ניתוח')}</select>
              <small data-method-hint>${analysisPlanText(plannerMethodHint(draft.statisticsTest))}</small></label>
          </div>
          <div class="actions">
            <button type="submit" class="action primary" data-save-to-statistics>${analysisPlanText('שמירה ומעבר לניתוח')} <span class="arrow" aria-hidden="true">←</span></button>
            <button type="submit" class="action" data-save-plan>${analysisPlanText('שמירת תוכנית')}</button>
            <button type="button" class="action" data-planner-step="variables">${analysisPlanText('חזרה למשתנים')}</button>
          </div>
        </section>
        <p data-plan-error class="notice" role="alert" hidden></p>
      </form>
      ${plannerMotionArt()}
    </div>
    <section class="analysis-saved" aria-labelledby="planner-saved-title">
      <header><h2 id="planner-saved-title">${analysisPlanText('תכנונים שמורים')}</h2>
        <div class="actions">
          <button type="button" class="action" data-new-analysis-plan>${analysisPlanText('תוכנית חדשה')}</button>
          <button type="button" class="action" data-advanced-plan>${analysisPlanText('תכנון מתקדם')}</button>
          <button type="button" class="action" data-plan-questionnaires>${analysisPlanText('הצע שאלונים מהמאגר')}</button>
          <button type="button" class="action" data-manual-analysis-plan>${analysisPlanText('＋ כרטיס ידני')}</button>
        </div></header>
      <div class="analysis-saved-grid">${plans.map(renderAnalysisPlanCard).join('') || empty('לא נשמרו תכנונים עדיין.')}</div>
    </section>
  </div>`;
}

function bindAnalysisPlanning(root) {
  if (!root) return;
  const form = root.querySelector('form');
  const study = root.querySelector('select[name="paperId"]');
  const method = form.elements.statisticsTest;
  const analysisStep = root.querySelector('[data-planner-step="analysis"]');
  const error = form.querySelector('[data-plan-error]');
  const motion = root.querySelector('[data-motion]');
  const orbit = root.querySelector('[data-orbit]');
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');

  function refreshReadout() {
    const fallback = uiText('לא הוזן');
    for (const key of ['outcome', 'predictor']) {
      const value = analysisPlanner.draft[key] || fallback;
      orbit.querySelector(`[data-readout="${key}"]`).textContent = value;
      orbit.querySelector(`[data-orbit-value="${key}"]`).textContent = value;
    }
  }

  function refreshMotion() {
    const paused = analysisPlanner.motion ?? motionPreference.matches;
    orbit.toggleAttribute('data-paused', paused);
    orbit.toggleAttribute('data-motion-override', analysisPlanner.motion === false);
    motion.querySelector('b').textContent = uiText(paused ? 'הפעלת תנועה' : 'השהיית תנועה');
  }

  function rememberInputs() {
    Object.assign(analysisPlanner.draft, Object.fromEntries(
      Array.from(new FormData(form), ([key, value]) => [key, value.trim()])
    ));
    for (const field of [form.elements.outcome, form.elements.predictor, form.elements.title, form.elements.questionText]) {
      field.setCustomValidity('');
    }
    analysisStep.disabled = !plannerSavedMatchesDraft();
    error.hidden = true;
  }

  function validVariables() {
    if (!study.reportValidity()) return false;
    const {outcome, predictor} = analysisPlanner.draft;
    if (outcome && outcome.normalize('NFC').toLowerCase() === predictor.normalize('NFC').toLowerCase()) {
      form.elements.predictor.setCustomValidity(uiText('יש לבחור שני משתנים שונים.'));
    }
    return ['outcome', 'outcomeScale', 'predictor', 'predictorScale'].every(key => {
      const field = form.elements[key];
      if (!analysisPlanner.draft[key] && field.value) field.value = '';
      return field.reportValidity();
    });
  }

  function showStep(step, focus = true) {
    analysisPlanner.step = step;
    for (const panel of form.querySelectorAll('[data-stage]')) panel.hidden = panel.dataset.stage !== step;
    for (const button of root.querySelectorAll('.steps [data-planner-step]')) {
      if (button.dataset.plannerStep === step) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    }
    if (focus) form.querySelector(`[data-stage="${step}"] h3`).focus();
  }

  function buildPlan() {
    rememberInputs();
    if (analysisPlanner.step === 'variables' && !validVariables()) return;
    const draft = analysisPlanner.draft;
    const methods = plannerMethodsFor(draft);
    if (!methods.includes(draft.statisticsTest)) draft.statisticsTest = '';
    method.innerHTML = plannerOptions(methods.map(key => [key, uiText(analysisPlanMethods[key])]), draft.statisticsTest, 'בחרו שיטת ניתוח');
    form.querySelector('[data-method-hint]').textContent = uiText(plannerMethodHint(draft.statisticsTest));
    showStep('plan');
  }

  const setSavePending = pending => {
    analysisPlanner.saving = pending;
    form.setAttribute('aria-busy', String(pending));
    study.disabled = pending || Boolean(analysisPlanner.baseline);
    for (const control of form.querySelectorAll('input,select,textarea,button')) control.disabled = pending;
    for (const control of root.querySelectorAll('.steps button')) {
      control.disabled = pending || (control === analysisStep && !plannerSavedMatchesDraft());
    }
  };

  form.addEventListener('input', () => {
    rememberInputs();
    refreshReadout();
    form.querySelector('[data-method-hint]').textContent = uiText(plannerMethodHint(method.value));
  });
  study.addEventListener('change', () => {
    const draft = analysisPlanner.draft;
    const previous = plannerDraftFor(draft.paperId);
    const next = plannerDraftFor(study.value);
    if (!draft.questionText || draft.questionText === previous.questionText) {
      draft.questionText = form.elements.questionText.value = next.questionText;
    }
    draft.paperId = study.value;
    root.querySelector('datalist').replaceChildren(...plannerVariableNames(draft.paperId).map(name => new Option('', name)));
    if (!draft.paperId) showStep('variables', false);
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (analysisPlanner.saving) return;
    if (analysisPlanner.step === 'variables') return buildPlan();
    rememberInputs();
    const {draft, baseline} = analysisPlanner;
    if (!['title', 'questionText', 'statisticsTest'].every(name => {
      const field = form.elements[name];
      if (!draft[name]) field.value = '';
      return field.reportValidity();
    })) return;
    const toStatistics = event.submitter?.hasAttribute('data-save-to-statistics');
    if (plannerSavedMatchesDraft()) {
      if (toStatistics) openStatisticsFromAnalysisPlan(baseline);
      else toast(uiText('תוכנית הניתוח נשמרה.'));
      return;
    }
    const {title, questionText, outcome, predictor, outcomeScale, predictorScale, statisticsTest} = draft;
    draft.id ||= uid();
    const data = {
      id: draft.id, paperId: draft.paperId, type: 'analysis_plan', title, questionText,
      approach: 'quant', variables: [outcome, predictor].join(' · '), outcome, predictor,
      outcomeScale, predictorScale, statisticsTest: statisticsTest === 'descriptive' ? '' : statisticsTest,
      method: analysisPlanMethods[statisticsTest], assumptions: plannerMethodHint(statisticsTest)
    };
    setSavePending(true);
    try {
      const state = await queuedMutation('/api/save-record', {kind: 'analyses', data, baseline: baseline || {}, expectExisting: Boolean(baseline)});
      acceptSavedState(state);
      const record = S.analyses.find(item => item.id === data.id);
      if (!record) throw Error(uiText('השמירה נכשלה'));
      analysisPlanner.baseline = {...record};
      analysisPlanner.draft = {...record, statisticsTest: record.statisticsTest || 'descriptive'};
      if (root.isConnected) {
        toast(uiText('תוכנית הניתוח נשמרה.'));
        if (toStatistics) openStatisticsFromAnalysisPlan(record);
        else renderBody();
      }
    } catch (failure) {
      error.textContent = failure.message;
      error.hidden = false;
    } finally {
      setSavePending(false);
    }
  });
  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || analysisPlanner.saving) return;
    const data = button.dataset;
    const saved = S.analyses.find(record => record.id === (data.editAnalysisPlan || data.openAnalysisPlan));
    if (button === motion) {
      analysisPlanner.motion = !(analysisPlanner.motion ?? motionPreference.matches);
      refreshMotion();
    } else if (data.plannerStep === 'variables') {
      showStep('variables');
    } else if (data.plannerStep === 'plan') {
      buildPlan();
    } else if (data.plannerStep === 'analysis' && plannerSavedMatchesDraft()) {
      openStatisticsFromAnalysisPlan(analysisPlanner.baseline);
    } else if (data.openAnalysisPlan && saved) {
      openStatisticsFromAnalysisPlan(saved);
    } else if (data.editAnalysisPlan && saved) {
      if (saved.type !== 'analysis_plan') return edit('analyses', saved.id);
      analysisPlanner.baseline = {...saved};
      analysisPlanner.draft = {...saved, statisticsTest: saved.statisticsTest || 'descriptive'};
      analysisPlanner.step = 'plan';
      renderBody();
      document.querySelector('.analysis-planner [data-stage="plan"] h3')?.focus();
    } else if (data.analysisPlanPaper) {
      openPaper(data.analysisPlanPaper);
    } else if (button.hasAttribute('data-new-analysis-plan')) {
      analysisPlanner.baseline = null;
      analysisPlanner.draft = plannerDraftFor(study.value);
      analysisPlanner.step = 'variables';
      renderBody();
      document.querySelector('.analysis-planner [name="outcome"]')?.focus();
    } else if (button.hasAttribute('data-advanced-plan')) {
      if (!analysisDraft.paperId) analysisDraft.paperId = study.value;
      openAnalysisWizard();
    } else if (button.hasAttribute('data-plan-questionnaires')) {
      openQuestionnaireAssistant();
    } else if (button.hasAttribute('data-manual-analysis-plan')) {
      edit('analyses', null, {paperId: study.value});
    }
  });
  refreshReadout();
  refreshMotion();
}
