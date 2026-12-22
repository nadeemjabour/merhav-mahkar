// Generated from app/data-analysis.ts by npm run compile.
const dataAnalysisPhases = [
    ['plan', 'תוכנית', 'שאלת מחקר ושיטה'],
    ['data', 'נתונים', 'קובץ ומיפוי משתנים'],
    ['analysis', 'ניתוח', 'בדיקת ההגדרות והרצה'],
    ['results', 'תוצאות', 'תוצאות וטיוטת דיווח']
];
Object.assign(window.MerhavMessages ||= {}, {
    'שלבים ראשיים': ['Main stages', 'المراحل الرئيسية'],
    'לבחירת המשתנים': ['Choose variables', 'إلى اختيار المتغيرات'],
    'נתונים וניתוח': ['Data and analysis', 'البيانات والتحليل'],
    'תוכנית': ['Plan', 'الخطة'],
    'שאלת מחקר ושיטה': ['Research question and method', 'سؤال البحث والطريقة'],
    'קובץ ומיפוי משתנים': ['File and variable mapping', 'الملف وتعيين المتغيرات'],
    'בדיקת ההגדרות והרצה': ['Review settings and run', 'مراجعة الإعدادات والتشغيل'],
    'תוצאות וטיוטת דיווח': ['Results and report draft', 'النتائج ومسودة التقرير'],
    'שמרו את התוכנית כדי להעביר את השיטה והמשתנים לניתוח.': ['Save the plan to carry the method and variables into the analysis.', 'احفظوا الخطة لنقل الطريقة والمتغيرات إلى التحليل.']
});
function setDataAnalysisStudy(id) {
    const title = document.querySelector('[data-spectral-study]');
    if (!title)
        return;
    title.textContent = S.papers.find(paper => paper.id === id)?.title || uiText('בחרו מחקר');
}
function renderDataAnalysisSurface(content, { phase, studyId, onStage, busy = false }) {
    const text = (value) => esc(uiText(value));
    const current = dataAnalysisPhases.findIndex(([id]) => id === phase);
    const body = $('#body');
    body.innerHTML = `<section class="spectral-analysis" data-stage="${phase}" aria-label="${text('נתונים וניתוח')}">
    <header class="spectral-header"><div class="spectral-title">
      <h2>${text('נתונים וניתוח')}</h2><p data-spectral-study dir="auto"></p>
    </div>${dataAnalysisTrackControls('quantitative')}</header>
    <div class="spectral-studio">
      <nav class="spectral-journey" aria-labelledby="spectral-steps-title">
        <h3 id="spectral-steps-title">${text('שלבים ראשיים')}</h3>
        <ol class="spectral-steps">${dataAnalysisPhases.map(([id, title, description], index) => `<li><button type="button" class="spectral-step" data-spectral-stage="${id}" aria-controls="spectral-surface"
            ${index === current ? 'aria-current="step"' : ''} ${index < current ? 'data-done' : ''} ${busy ? 'disabled' : ''}>
            <span class="spectral-step-marker" aria-hidden="true">${index < current ? '✓' : index + 1}</span>
            <span><strong>${text(title)}</strong><small>${text(description)}</small></span>
          </button></li>`).join('')}</ol>
      </nav>
      <div class="spectral-specimen">
        <div class="prism-scene" aria-hidden="true">
          <div class="prism-grid"></div><div class="prism-light"></div>
          <div class="prism-object">${dataAnalysisPhases.slice(0, current + 1).map(([layer]) => `<i class="prism-plate" data-layer="${layer}">${layer === phase ? '<i class="prism-core"></i>' : ''}</i>`).join('')}</div>
          <div class="prism-glint"></div>
        </div>
        <div class="model-footer"><span class="spectral-readout">${text(dataAnalysisPhases[current][1])}</span>
        ${phase === 'plan' ? `<button type="button" class="variable-jump">${text('לבחירת המשתנים')} ↓</button>` : ''}
        </div>
      </div>
      <div class="spectral-surface" id="spectral-surface">${content}</div>
    </div>
  </section>`;
    setDataAnalysisStudy(phase === 'plan' ? planningStudyId() : studyId);
    const wrapper = body.firstElementChild;
    if (!wrapper)
        return;
    wrapper.querySelector('.variable-jump')?.addEventListener('click', () => {
        const field = wrapper.querySelector('section[data-stage="variables"]:not([hidden]) input[name="outcome"]');
        field?.focus({ preventScroll: true });
        field?.scrollIntoView({ block: 'center', behavior: 'instant' });
    });
    wrapper.querySelectorAll('[data-spectral-stage]').forEach(button => {
        button.addEventListener('click', () => {
            if (button.dataset.spectralStage !== phase)
                onStage(button.dataset.spectralStage);
        });
    });
}
function openDataAnalysisPlan(plan, studyId = '') {
    const targetStudy = plan?.paperId || studyId || activeStudyId;
    selectPlannerStudy(targetStudy);
    analysisPlanner.surface = 'builder';
    if (plan?.type === 'analysis_plan') {
        analysisPlanner.selectedPlanId = plan.id;
        if (analysisPlanner.baseline?.id !== plan.id) {
            analysisPlanner.baseline = { ...plan };
            analysisPlanner.draft = { ...plan, statisticsTest: plan.statisticsTest || 'descriptive' };
        }
        analysisPlanner.step = 'plan';
    }
    else if (studyId && studyId !== analysisPlanner.draft?.paperId) {
        analysisPlanner.draft = plannerDraftFor(studyId);
        analysisPlanner.baseline = null;
        analysisPlanner.step = 'variables';
    }
    go('analyses', targetStudy);
    if (plan?.type === 'analysis_plan') {
        history.replaceState(null, '', '#analyses/plan/' + encodeURIComponent(plan.id));
    }
}
function changeDataAnalysisStage(target) {
    if (view === 'analyses') {
        if (analysisPlanner.saving)
            return;
        const selected = readingAnalysisPlan();
        if (selected) {
            if (!S.papers.some(paper => paper.id === selected.paperId)) {
                return toast(uiText('התוכנית אינה זמינה או שהמחקר המשויך אליה חסר.'), true);
            }
            if (selected.type === 'analysis_plan') {
                if (!openStatisticsFromAnalysisPlan(selected))
                    return;
            }
            else {
                go('statistics', selected.paperId);
            }
        }
        else if (plannerSavedMatchesDraft()) {
            if (!openStatisticsFromAnalysisPlan(analysisPlanner.baseline))
                return;
        }
        else {
            const draft = analysisPlanner.draft;
            if (analysisPlanner.baseline || draft?.outcome || draft?.predictor) {
                return toast(uiText('שמרו את התוכנית כדי להעביר את השיטה והמשתנים לניתוח.'), true);
            }
            go('statistics', draft?.paperId);
        }
        if (target === 'data')
            return;
    }
    if (target === 'plan') {
        const plan = statisticsPlan();
        return openDataAnalysisPlan(plan, plan?.paperId || hostedStatisticsView?.studyId() || statisticsDraft.paperId);
    }
    if (!statisticsPlan() && hostedStatisticsView)
        return hostedStatisticsView.selectStage(target);
    setStatisticsStage(target);
}
