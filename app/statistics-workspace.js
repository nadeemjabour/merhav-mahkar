// Generated from app/statistics-workspace.ts by npm run compile.
function createStatisticsDraft(paperId = '', approach = 'quant', planId = '', planRevision = '') {
    return {
        paperId,
        approach,
        planId,
        planRevision,
        planColumns: {},
        planMappingApplied: false,
        file: null,
        fileLabel: '',
        savedFileId: '',
        rows: [],
        headers: [],
        quality: null,
        analysis: null,
        parseError: '',
        attachmentOnly: false,
        loading: false,
        variableMap: [],
        mappingKey: '',
        mappingSearch: '',
        method: '',
        analysisX: '',
        analysisY: '',
        groupIndex: '',
        groupA: '',
        groupB: '',
        analysisQuestion: '',
        assumptionsAcknowledged: false,
        inferenceResult: null,
    };
}
let statisticsDraft = createStatisticsDraft();
let statisticsStage = 'data';
const statisticsSteps = [
    ['data', 'נתונים'],
    ['mapping', 'מיפוי משתנים'],
    ['analysis', 'ניתוח'],
    ['results', 'תוצאות'],
];
Object.assign((window.MerhavMessages ||= {}), {
    'תוכנית הניתוח שנבחרה': ['Selected analysis plan', 'خطة التحليل المختارة'],
    'משתנה להשוואה או להסבר': ['Comparison or explanatory variable', 'متغير للمقارنة أو التفسير'],
    'חזרה לתכנון ניתוחים': ['Back to analysis planning', 'العودة إلى تخطيط التحليل'],
    'התאמת התוכנית לעמודות הקובץ': ['Match the plan to file columns', 'مطابقة الخطة مع أعمدة الملف'],
    'ודאו שכל משתנה משויך לעמודה הנכונה לפני שממשיכים לניתוח.': [
        'Check that each variable is assigned to the correct column before continuing.',
        'تأكدوا من ربط كل متغير بالعمود الصحيح قبل المتابعة.',
    ],
    'בחרו עמודה': ['Choose a column', 'اختاروا عمودًا'],
    'אישור מיפוי והמשך לניתוח': [
        'Confirm mapping and continue to analysis',
        'تأكيد التعيين والمتابعة إلى التحليل',
    ],
    'התוכנית אינה זמינה או שהמחקר המשויך אליה חסר.': [
        'This plan or its linked study is unavailable.',
        'الخطة أو الدراسة المرتبطة بها غير متاحة.',
    ],
    'בחרו שתי עמודות שונות מהקובץ.': [
        'Choose two different columns from the file.',
        'اختاروا عمودين مختلفين من الملف.',
    ],
    'עמודה שנבחרה כבר ממופה לסולם או לתפקיד אחר. בדקו את ספר הקידוד.': [
        'A selected column already has a different scale or role. Check the codebook.',
        'العمود المختار مرتبط بمقياس أو دور مختلف. راجعوا دليل الترميز.',
    ],
    'העמודה שנבחרה לסולם רווח או מנה אינה מספרית. בחרו עמודה מתאימה.': [
        'The selected interval or ratio column is not numeric. Choose a suitable column.',
        'العمود المحدد لمقياس الفاصل أو النسبة ليس عدديًا. اختاروا عمودًا مناسبًا.',
    ],
    'הקובץ אינו משויך למחקר של התוכנית או שהועבר לארכיון.': [
        'This file is outside the plan’s study or has been archived.',
        'الملف غير مرتبط بدراسة الخطة أو نُقل إلى الأرشيف.',
    ],
    'סולמות העמודות אינם מתאימים לשיטה שבתוכנית. בדקו את המיפוי והתוכנית.': [
        'The column scales do not match the planned method. Review the mapping and plan.',
        'مقاييس الأعمدة لا تناسب الطريقة المخططة. راجعوا التعيين والخطة.',
    ],
    'אשרו את מיפוי משתני התוכנית כדי להמשיך.': [
        'Confirm the plan variable mapping to continue.',
        'أكدوا تعيين متغيرات الخطة للمتابعة.',
    ],
});
function findStatisticsPlan(id) {
    if (!id)
        return null;
    return (S.analyses.find((record) => record.id === id &&
        !String(record.type || '').startsWith('statistics_') &&
        record.type !== 'analysis_workbench_state' &&
        S.papers.some((paper) => paper.id === record.paperId)) || null);
}
function statisticsPlan() {
    return findStatisticsPlan(statisticsDraft.planId);
}
const statisticsSessions = new Map();
function setStatisticsWorkspacePlan(id, studyId = '') {
    const plan = findStatisticsPlan(id);
    const paperId = S.papers.find((paper) => paper.id === studyId)?.id;
    if (plan && statisticsDraft.planId === plan.id && statisticsDraft.planRevision === (plan.updated || ''))
        return;
    if (!plan && !statisticsDraft.planId && (paperId || '') === statisticsDraft.paperId)
        return;
    const key = (study = '', plan = '') => JSON.stringify([study, plan]);
    if (statisticsDraft.file || statisticsDraft.savedFileId || statisticsDraft.rows.length)
        statisticsSessions.set(key(statisticsDraft.paperId, statisticsDraft.planId), statisticsDraft);
    const nextKey = key(plan?.paperId || paperId, plan?.id);
    const previous = statisticsSessions.get(nextKey);
    statisticsSessions.delete(nextKey);
    statisticsDraft = previous && previous.planRevision === (plan?.updated || '') ? previous :
        createStatisticsDraft(plan?.paperId || paperId, plan?.approach, plan?.id, plan?.updated);
    statisticsStage = 'data';
    showArchivedStatisticsDatasets = false;
}
function openStatisticsFromAnalysisPlan(plan) {
    const saved = findStatisticsPlan(typeof plan === 'string' ? plan : plan?.id);
    if (!saved) {
        toast(uiText('התוכנית אינה זמינה או שהמחקר המשויך אליה חסר.'), true);
        return false;
    }
    go('statistics', '', { statisticsPlanId: saved.id });
    return true;
}
function statisticsWorkspaceHash() {
    return statisticsDraft.planId
        ? '#statistics/plan/' + encodeURIComponent(statisticsDraft.planId)
        : '#statistics';
}
function statisticsPlanCard(plan) {
    const fields = [
        ['משתנה תוצאה', plan.outcome],
        ['משתנה להשוואה או להסבר', plan.predictor],
        ['שיטת ניתוח', plan.method],
    ].filter(([, value]) => value);
    return `<section class="statistics-plan-context" data-statistics-plan aria-label="${esc(uiText('תוכנית הניתוח שנבחרה'))}">
    <header>
      <div><small>${esc(uiText('תוכנית הניתוח שנבחרה'))}</small><h3 dir="auto">${esc(plan.title || plan.questionText || plan.method)}</h3></div>
      <button type="button" data-statistics-return-plan>${esc(uiText('חזרה לתכנון ניתוחים'))}</button>
    </header>
    ${plan.questionText && plan.questionText !== plan.title ? `<p dir="auto">${esc(plan.questionText)}</p>` : ''}
    ${fields.length
        ? `<dl>${fields
            .map(([label, value]) => `<div><dt>${esc(uiText(label))}</dt><dd dir="auto">${esc(value)}</dd></div>`)
            .join('')}</dl>`
        : ''}
  </section>`;
}
function statisticsPlanColumnOptions(role, name) {
    const draft = statisticsDraft;
    const normalized = (value) => String(value || '')
        .trim()
        .normalize('NFC');
    const matches = draft.headers.filter((header) => normalized(header) === normalized(name));
    const selected = draft.planColumns[role] ?? (matches.length === 1 ? matches[0] : '');
    return (`<option value="">${esc(uiText('בחרו עמודה'))}</option>` +
        draft.headers
            .map((header) => `<option value="${esc(header)}" ${header === selected ? 'selected' : ''}>${esc(header)}</option>`)
            .join(''));
}
function statisticsPlanMapping(plan) {
    return `<section class="statistics-plan-mapping" aria-labelledby="statistics-plan-mapping-heading">
    <h3 id="statistics-plan-mapping-heading">${esc(uiText('התאמת התוכנית לעמודות הקובץ'))}</h3>
    <p>${esc(uiText('ודאו שכל משתנה משויך לעמודה הנכונה לפני שממשיכים לניתוח.'))}</p>
    <div class="statistics-plan-columns">
      <label for="statistics-plan-outcome">${esc(uiText('משתנה תוצאה'))} · <bdi>${esc(plan.outcome)}</bdi>
        <select id="statistics-plan-outcome" data-statistics-plan-column="outcome">${statisticsPlanColumnOptions('outcome', plan.outcome)}</select>
      </label>
      <label for="statistics-plan-predictor">${esc(uiText('משתנה להשוואה או להסבר'))} · <bdi>${esc(plan.predictor)}</bdi>
        <select id="statistics-plan-predictor" data-statistics-plan-column="predictor">${statisticsPlanColumnOptions('predictor', plan.predictor)}</select>
      </label>
    </div>
    <button type="button" class="primary statistics-studio-primary" data-statistics-apply-plan>${esc(uiText('אישור מיפוי והמשך לניתוח'))}</button>
  </section>`;
}
function applyStatisticsPlanMapping(root) {
    const plan = statisticsPlan();
    const draft = statisticsDraft;
    if (!plan || !draft.savedFileId || !draft.headers.length)
        return;
    if (draft.paperId !== plan.paperId ||
        !S.files.some((file) => file.id === draft.savedFileId && file.paperId === plan.paperId)) {
        return toast(uiText('הקובץ אינו משויך למחקר של התוכנית או שהועבר לארכיון.'), true);
    }
    const outcome = draft.headers.indexOf(root.querySelector('#statistics-plan-outcome')?.value);
    const predictor = draft.headers.indexOf(root.querySelector('#statistics-plan-predictor')?.value);
    if (outcome < 0 || predictor < 0 || outcome === predictor)
        return toast(uiText('בחרו שתי עמודות שונות מהקובץ.'), true);
    initializeStatisticsMapping();
    const grouped = ['welch', 'mannwhitney', 'anova'].includes(plan.statisticsTest) ||
        (!plan.statisticsTest && plan.predictorScale === 'nominal');
    const assignments = [
        [outcome, plan.outcomeScale, 'outcome'],
        [predictor, plan.predictorScale, grouped ? 'group' : 'predictor'],
    ].map(([index, scale, role]) => {
        const map = draft.variableMap[index];
        return { index, map, scale: statisticsScaleOptions.some(([key]) => key === scale) ? scale : '', role };
    });
    const numericScales = ['interval', 'ratio'];
    const orderedScales = ['ordinal', ...numericScales];
    if (assignments.some(({ map, scale, role }) => (map.scale && scale && map.scale !== scale) || (map.role && map.role !== role))) {
        return toast(uiText('עמודה שנבחרה כבר ממופה לסולם או לתפקיד אחר. בדקו את ספר הקידוד.'), true);
    }
    if (assignments.some(({ index, map, scale }) => numericScales.includes(scale || map.scale) && draft.analysis.variables[index]?.type !== 'numeric')) {
        return toast(uiText('העמודה שנבחרה לסולם רווח או מנה אינה מספרית. בחרו עמודה מתאימה.'), true);
    }
    const [outcomeScale, predictorScale] = assignments.map(({ map, scale }) => scale || map.scale);
    const groupScales = ['nominal', 'ordinal'];
    const methodRequirements = {
        pearson: [numericScales, numericScales],
        spearman: [orderedScales, orderedScales],
        welch: [numericScales, groupScales],
        mannwhitney: [orderedScales, groupScales],
        anova: [numericScales, groupScales],
    };
    const method = Object.hasOwn(methodRequirements, plan.statisticsTest) ? plan.statisticsTest : '';
    if (method &&
        (!methodRequirements[method][0].includes(outcomeScale) ||
            !methodRequirements[method][1].includes(predictorScale))) {
        return toast(uiText('סולמות העמודות אינם מתאימים לשיטה שבתוכנית. בדקו את המיפוי והתוכנית.'), true);
    }
    for (const { map, scale, role } of assignments)
        Object.assign(map, { scale: scale || map.scale, role });
    draft.planColumns = { outcome: draft.headers[outcome], predictor: draft.headers[predictor] };
    Object.assign(draft, {
        method,
        analysisY: String(outcome),
        analysisX: grouped ? '' : String(predictor),
        groupIndex: grouped ? String(predictor) : '',
        groupA: '',
        groupB: '',
        analysisQuestion: plan.questionText || plan.question || draft.analysisQuestion,
        assumptionsAcknowledged: false,
        inferenceResult: null,
        planMappingApplied: true,
    });
    setStatisticsStage('analysis');
}
function statisticsContinueLabel(current, save = false) {
    const language = window.MerhavUI?.language || 'he';
    const copy = {
        he: { mapping: 'המשך למיפוי משתנים', analysis: 'המשך לניתוח', save: 'שמירה והמשך למיפוי' },
        en: {
            mapping: 'Continue to mapping',
            analysis: 'Continue to analysis',
            save: 'Save and continue to mapping',
        },
        ar: {
            mapping: 'متابعة إلى تعيين المتغيرات',
            analysis: 'متابعة إلى التحليل',
            save: 'حفظ ومتابعة إلى تعيين المتغيرات',
        },
    };
    return (copy[language] || copy.he)[save ? 'save' : current];
}
function parseResearchCsv(text) {
    const rows = [], rowNumbers = [];
    let record = 0;
    const addRow = (values) => {
        record++;
        if (!values.some((x) => x.trim()))
            return;
        rows.push(values);
        rowNumbers.push(record);
    };
    let row = [], cell = '', quoted = false;
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (quoted) {
            if (c === '"' && text[i + 1] === '"') {
                cell += '"';
                i++;
            }
            else if (c === '"')
                quoted = false;
            else
                cell += c;
        }
        else if (c === '"')
            quoted = true;
        else if (c === ',') {
            row.push(cell);
            cell = '';
        }
        else if (c === '\n') {
            row.push(cell.replace(/\r$/, ''));
            cell = '';
            addRow(row);
            row = [];
        }
        else
            cell += c;
    }
    if (quoted)
        throw Error(uiText('הקובץ מכיל שדה טקסט שלא נסגר במירכאות.'));
    if (cell.length || row.length) {
        row.push(cell.replace(/\r$/, ''));
        addRow(row);
    }
    if (rows.length < 2)
        throw Error(uiText('נדרשת שורת כותרת ולפחות שורת נתונים אחת.'));
    rowNumbers.shift();
    const headers = rows.shift().map((h, i) => h.trim() || 'עמודה ' + (i + 1));
    if (new Set(headers).size !== headers.length)
        throw Error(uiText('נמצאו שמות עמודות כפולים. שנו אותם לפני הטעינה.'));
    const width = headers.length, normalized = rows.map((r, i) => {
        if (r.length > width && r.slice(width).some((x) => x.trim()))
            throw Error(uiFormat('מספר הערכים בשורה {row} גדול ממספר העמודות. בדקו את מפרידי ה־CSV.', { row: rowNumbers[i] }));
        return Array.from({ length: width }, (_, j) => r[j] ?? '');
    });
    // Compare lengths before the padding above hides them.
    const irregularRows = rowNumbers.filter((_, i) => rows[i].length !== width);
    const blanks = headers.map((_, j) => normalized.reduce((n, r) => n + (!r[j].trim() ? 1 : 0), 0));
    const signatures = new Set();
    let duplicateRows = 0;
    for (const r of normalized) {
        const k = JSON.stringify(r);
        if (signatures.has(k))
            duplicateRows++;
        else
            signatures.add(k);
    }
    return {
        headers,
        rows: normalized,
        quality: {
            rowCount: normalized.length,
            columnCount: headers.length,
            blankCells: blanks.reduce((a, b) => a + b, 0),
            blankByColumn: headers.map((name, i) => ({ name, count: blanks[i] })),
            duplicateRows,
            irregularRows,
        },
    };
}
function analyzeResearchRows(headers, rows) {
    const columns = headers.map((name, j) => {
        const values = rows.map((r) => String(r[j] ?? '').trim()), valid = values.filter(Boolean), numeric = valid.map((v) => (/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(v) ? Number(v) : NaN)), isNumeric = valid.length > 0 && numeric.every(Number.isFinite), counts = new Map();
        for (const v of valid)
            counts.set(v, (counts.get(v) || 0) + 1);
        const freq = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'he'));
        if (isNumeric) {
            const x = numeric.slice().sort((a, b) => a - b), sum = x.reduce((a, b) => a + b, 0), median = x.length % 2 ? x[(x.length - 1) / 2] : (x[x.length / 2 - 1] + x[x.length / 2]) / 2, mean = sum / x.length, variance = x.length > 1 ? x.reduce((a, v) => a + (v - mean) ** 2, 0) / (x.length - 1) : null, sd = variance === null ? null : Math.sqrt(variance), maxFrequency = freq[0]?.[1] || 0, mode = maxFrequency > 1 ? freq.filter(([, n]) => n === maxFrequency).map(([v]) => v) : [];
            return {
                name,
                type: 'numeric',
                n: x.length,
                missing: values.length - x.length,
                unique: counts.size,
                min: x[0],
                max: x[x.length - 1],
                range: x[x.length - 1] - x[0],
                mean,
                median,
                mode,
                variance,
                sd,
                frequencies: freq.slice(0, 6),
            };
        }
        return {
            name,
            type: 'categorical',
            n: valid.length,
            missing: values.length - valid.length,
            unique: counts.size,
            mode: freq.length && freq[0][1] > 1 ? freq.filter(([, n]) => n === freq[0][1]).map(([v]) => v) : [],
            frequencies: freq.slice(0, 6),
        };
    });
    const missing = columns.reduce((n, c) => n + c.missing, 0), total = rows.length * headers.length;
    return {
        rows: rows.length,
        columns: headers.length,
        missing,
        missingPct: total ? (missing / total) * 100 : 0,
        duplicateRows: rows.length - new Set(rows.map((r) => JSON.stringify(r))).size,
        variables: columns,
    };
}
function statNum(n) {
    return Number(n).toLocaleString(uiLocale(), { maximumFractionDigits: 2 });
}
function statisticFrequencyHtml(c) {
    return c.frequencies
        .map(([v, n]) => '<span>' +
        esc(v.length > 80 ? v.slice(0, 77) + '…' : v) +
        ' · ' +
        n +
        ' (' +
        statNum((n / c.n) * 100) +
        '%)</span>')
        .join('');
}
function statisticsDataStage() {
    const draft = statisticsDraft;
    const currentFile = draft.file || S.files.find((file) => file.id === draft.savedFileId);
    const plan = statisticsPlan();
    const studies = S.papers
        .map((paper) => `<option value="${esc(paper.id)}" ${draft.paperId === paper.id ? 'selected' : ''}>${esc(paper.code ? paper.code + ' — ' + paper.title : paper.title)}</option>`)
        .join('');
    const approaches = [
        ['quant', 'כמותני'],
        ['qual', 'איכותני'],
        ['mixed', 'משולב'],
        ['other', 'אחר / לא יודע'],
    ]
        .map(([value, label]) => `<option value="${value}" ${draft.approach === value ? 'selected' : ''}>${esc(uiText(label))}</option>`)
        .join('');
    const uploadDisabled = draft.paperId ? '' : 'disabled';
    const fileAction = uiText(currentFile ? 'החלפת קובץ' : 'בחירת קובץ CSV');
    const label = `<label class="field">${uiText('תיאור קצר של הקובץ (רשות)')}
    <input id="${draft.attachmentOnly ? 'statistics-attachment-label' : 'statistics-label'}" maxlength="120" value="${esc(draft.fileLabel)}" data-statistics-label>
  </label>`;
    const footer = draft.attachmentOnly
        ? `<div class="statistics-save-row">${label}<button type="button" class="primary statistics-studio-primary statistics-attachment-save" onclick="saveStatisticsAttachment()" ${statisticsFileSaving ? 'disabled' : ''}>${uiText('שמירת קובץ העזר')}</button></div>`
        : `<div class="statistics-save-row">${draft.analysis && draft.file ? label : ''}
        ${draft.savedFileId && draft.analysis
            ? `<button type="button" class="primary statistics-studio-primary" data-statistics-next="mapping">${statisticsContinueLabel('mapping')}</button>`
            : statisticsSaveCsvAction()}
      </div>`;
    return (statisticsStudioHero(`
    <h2 id="statistics-stage-heading" tabindex="-1">${uiText('טעינת נתונים')}</h2>
    <p>${uiText('טענו קובץ CSV כדי לבדוק את הנתונים, למפות משתנים ולבחור ניתוח.')}</p>
    <label class="statistics-studio-study">${uiText('מחקר משויך')}
      <select id="statistics-paper" ${plan ? 'disabled' : ''}><option value="">${uiText('בחרו מחקר')}</option>${studies}</select>
    </label>
    <label class="statistics-studio-file" for="statistics-file">
      <input id="statistics-file" type="file" ${uploadDisabled} aria-label="${esc(fileAction)}" aria-describedby="statistics-file-help">
      ${workspaceIcon('files')}
      ${currentFile ? `<bdi class="statistics-studio-filename">${esc(currentFile.name)}</bdi>` : ''}
      <span class="${currentFile ? 'statistics-studio-file-action' : 'statistics-studio-primary'}" ${uploadDisabled ? 'aria-disabled="true"' : ''}>${fileAction}</span>
    </label>
    <small id="statistics-file-help">${uiText('עד 20MB לתצוגה מקדימה')}</small>
    ${draft.loading ? `<p role="status">${uiText('טוען נתונים…')}</p>` : ''}
    ${draft.attachmentOnly ? `<p>${uiText('קובץ עזר מוכן לצירוף')}</p>` : ''}
    <p id="statistics-error" class="statistics-error" role="alert" ${draft.parseError ? '' : 'hidden'}>${esc(draft.parseError)}</p>
    ${draft.analysis || draft.attachmentOnly ? footer : ''}
    <details class="statistics-studio-source-footer" ${draft.approach !== 'quant' ? 'open' : ''}>
      <summary>${uiText('גישת המחקר')}</summary>
      <select id="statistics-approach" ${plan ? 'disabled' : ''} aria-label="${uiText('גישת המחקר')}">${approaches}</select>
    </details>
    <div class="statistics-studio-source-actions">
      <button type="button" onclick="openAnalysisWizard()">${uiText('פתיחת עוזר לבחירת שיטה')}</button>
    </div>`) +
        statisticsStudioPreview({
            headers: draft.headers,
            rows: draft.rows,
            observationCount: draft.quality?.rowCount || 0,
            variableCount: draft.quality?.columnCount || 0,
            missingCount: draft.quality?.blankCells || 0,
        }));
}
function statisticsSaveCsvAction() {
    return `<button type="button" class="primary statistics-studio-primary" data-statistics-save-csv
    onclick="saveResearchCsv()" ${statisticsFileSaving ? 'disabled' : ''}>${statisticsContinueLabel('mapping', true)}</button>`;
}
function setStatisticsStage(stage, focus = true) {
    if (!statisticsSteps.some(([id]) => id === stage))
        return;
    const plan = statisticsPlan();
    if ((stage === 'analysis' || stage === 'results') &&
        plan?.outcome &&
        plan?.predictor &&
        statisticsDraft.savedFileId &&
        statisticsDraft.analysis &&
        !statisticsDraft.planMappingApplied) {
        toast(uiText('אשרו את מיפוי משתני התוכנית כדי להמשיך.'), true);
        return setStatisticsStage('mapping', focus);
    }
    statisticsStage = stage;
    renderBody();
    if (focus)
        document.querySelector('#statistics-stage-heading')?.focus();
    if (stage === 'mapping' && statisticsDraft.analysis && statisticsDraft.file && !statisticsDraft.savedFileId)
        saveResearchCsv();
}
function statisticsWaitingStage() {
    const title = statisticsSteps.find(([id]) => id === statisticsStage)[1];
    const needsSave = statisticsStage === 'mapping' && statisticsDraft.analysis && statisticsDraft.file;
    const message = statisticsDraft.loading
        ? 'טוען נתונים…'
        : needsSave
            ? 'שמרו את קובץ ה־CSV כדי למפות את המשתנים.'
            : statisticsDraft.analysis
                ? 'שמרו את קובץ ה־CSV בשלב טעינת הנתונים כדי להמשיך.'
                : 'טענו קובץ CSV כדי להמשיך לשלב הזה.';
    const action = needsSave
        ? statisticsSaveCsvAction()
        : `<button type="button" class="primary statistics-studio-primary" data-statistics-next="data">${uiText('מעבר לטעינת נתונים')}</button>`;
    return statisticsStudioEmptyStage('statistics-stage-heading', title, message, action);
}
function statisticsPage() {
    const viewFor = {
        data: statisticsDataStage,
        mapping: statisticsMappingStage,
        analysis: statisticsAnalysisStage,
        results: statisticsResultsStage,
    };
    const renderStage = statisticsStage === 'data' || (statisticsDraft.analysis && statisticsDraft.savedFileId)
        ? viewFor[statisticsStage]
        : statisticsWaitingStage;
    const savedAction = `<button type="button" data-statistics-saved>${uiText('ניתוח שמור')}</button>`;
    const plan = statisticsPlan();
    return `<div class="statistics-workspace statistics-studio" data-active-statistics-stage="${statisticsStage}" ${plan ? 'data-statistics-plan-context' : ''}>
    ${statisticsStudioHeader(savedAction)}
    ${statisticsStage === 'data' || statisticsStage === 'mapping' ? statisticsStudioSteps(statisticsSteps.slice(0, 2), statisticsStage) : ''}
    ${plan ? statisticsPlanCard(plan) : ''}
    ${irregularCsvNotice(statisticsDraft.quality?.irregularRows)}
    ${renderStage()}
    ${statisticsSavedSection()}
  </div>`;
}
function renderStatistics() {
    renderDataAnalysisSurface(statisticsPage(), {
        phase: statisticsStage === 'mapping' ? 'data' : statisticsStage,
        studyId: statisticsDraft.paperId,
        onStage: changeDataAnalysisStage,
    });
    const root = $('.statistics-studio');
    if (!root)
        return;
    root.querySelector('#statistics-paper')?.addEventListener('change', (event) => {
        const target = event.target;
        go('statistics', target.value);
    });
    root.querySelector('#statistics-approach')?.addEventListener('change', (event) => {
        const target = event.target;
        statisticsDraft.approach = target.value;
    });
    root
        .querySelector('#statistics-file')
        ?.addEventListener('change', (event) => previewResearchCsv(event.target.files?.[0]));
    root.querySelector('[data-statistics-label]')?.addEventListener('input', (event) => {
        const target = event.target;
        statisticsDraft.fileLabel = target.value;
    });
    root.addEventListener('change', (event) => {
        const target = event.target;
        const role = target.dataset.statisticsPlanColumn;
        if (!role)
            return;
        statisticsDraft.planColumns[role] = target.value;
        statisticsDraft.planMappingApplied = false;
        statisticsDraft.inferenceResult = null;
    });
    root.addEventListener('click', (event) => {
        const target = event.target;
        const button = target.closest('button');
        if (!button)
            return;
        if (button.hasAttribute('data-statistics-return-plan'))
            return openDataAnalysisPlan(statisticsPlan(), statisticsDraft.paperId);
        if (button.hasAttribute('data-statistics-apply-plan'))
            return applyStatisticsPlanMapping(root);
        const stage = button.dataset.statisticsStage || button.dataset.statisticsNext;
        if (stage)
            setStatisticsStage(stage);
        if (button.hasAttribute('data-statistics-saved'))
            root.querySelector('#statistics-saved-datasets')?.focus();
    });
}
async function previewResearchCsv(file) {
    const { paperId, approach, planId } = statisticsDraft;
    const draft = createStatisticsDraft(paperId, approach, planId);
    statisticsDraft = draft;
    draft.file = file || null;
    if (!file)
        return renderBody();
    const isCsv = /\.csv$/i.test(file.name) || file.type === 'text/csv';
    if (!paperId)
        draft.parseError = uiText('בחרו מאמר וקובץ CSV תקין');
    else if (file.size > 50 * 1024 * 1024)
        draft.parseError = uiText('הקובץ גדול מ־50MB, מגבלת ההעלאה הקיימת באתר.');
    else if (isCsv && file.size > 20 * 1024 * 1024)
        draft.parseError = uiText('CSV לניתוח מוגבל ל־20MB. ניתן לשמור קובץ גדול יותר כחומר עזר באזור קבצים וגרסאות.');
    else if (!isCsv)
        draft.attachmentOnly = true;
    if (draft.parseError || draft.attachmentOnly)
        return renderBody();
    draft.loading = true;
    renderBody();
    try {
        const text = (await file.text()).replace(/^\uFEFF/, '');
        if (statisticsDraft !== draft)
            return;
        const parsed = parseResearchCsv(text);
        requireCsvApproval(parsed.quality.irregularRows);
        Object.assign(draft, parsed);
        draft.analysis = analyzeResearchRows(draft.headers, draft.rows);
    }
    catch (error) {
        if (statisticsDraft !== draft)
            return;
        draft.parseError = uiText(error.message);
    }
    finally {
        if (statisticsDraft === draft) {
            draft.loading = false;
            renderBody();
        }
    }
}
async function uploadStatisticsFile(file, paper) {
    const data = await asBase64(file);
    const result = (await queuedMutation('/api/upload', {
        name: file.name,
        data,
        paperId: paper,
        category: 'נתונים וניתוח',
        sensitive: false,
        returnFile: true,
    }));
    if (!result.state || !result.file?.id || (result.file.paperId || '') !== (paper || '')) {
        throw Error(uiText('הקובץ הועלה אך לא נמצאה רשומת קובץ בחזרה מהשרת.'));
    }
    acceptSavedState(result.state);
    return result.file;
}
let pendingStatisticsFile;
let statisticsFileSaving = false;
async function saveStatisticsFileRecord(draft, record, button) {
    if (statisticsFileSaving)
        return;
    statisticsFileSaving = true;
    if (button)
        button.disabled = true;
    const { file, paperId } = draft;
    try {
        if (pendingStatisticsFile?.input !== file || pendingStatisticsFile?.paperId !== paperId) {
            pendingStatisticsFile = {
                input: file,
                paperId,
                file: await uploadStatisticsFile(file, paperId),
                recordId: uid(),
            };
        }
        const saved = pendingStatisticsFile.file;
        const data = {
            ...record,
            id: pendingStatisticsFile.recordId,
            paperId,
            fileId: saved.id,
            fileName: file.name,
            updated: now(),
        };
        acceptSavedState(await queuedMutation('/api/save-record', { kind: 'analyses', data, baseline: {} }));
        pendingStatisticsFile = undefined;
        return saved;
    }
    catch (error) {
        toast(uiText('שמירת הקובץ נכשלה: ') + error.message, true);
    }
    finally {
        statisticsFileSaving = false;
        if (button)
            button.disabled = false;
    }
}
async function saveStatisticsAttachment() {
    const draft = statisticsDraft;
    if (!draft.paperId || !draft.file || !draft.attachmentOnly)
        return toast(uiText('בחרו מאמר וקובץ לצירוף'));
    const paper = S.papers.find((item) => item.id === draft.paperId);
    if (!paper)
        return toast(uiText('המאמר שנבחר אינו קיים עוד. רעננו את המסך.'), true);
    const { file, paperId, approach } = draft;
    const record = {
        type: 'statistics_attachment',
        title: $('#statistics-attachment-label')?.value.trim() || file.name,
        approach,
    };
    const saved = await saveStatisticsFileRecord(draft, record, $('.statistics-attachment-save'));
    if (!saved)
        return;
    if (statisticsDraft === draft && draft.file === file && draft.paperId === paperId) {
        statisticsDraft = createStatisticsDraft(paperId, approach, draft.planId, draft.planRevision);
    }
    renderBody();
    toast(uiFormat('קובץ העזר נשמר במאמר {title}. לא בוצע בו ניתוח אוטומטי.', { title: paper.title ?? '' }));
}
async function openSavedResearchData(fileId) {
    const entry = S.analyses.find((record) => record.type === 'statistics_dataset' && record.fileId === decodeURIComponent(fileId) &&
        (!activeStudyId || record.paperId === activeStudyId));
    if (!entry)
        return toast(uiText('לא נמצאה רשומת הנתונים'));
    const plan = statisticsPlan();
    if (plan &&
        (entry.paperId !== plan.paperId ||
            entry.archivedAt ||
            !S.files.some((file) => file.id === entry.fileId && file.paperId === plan.paperId))) {
        return toast(uiText('הקובץ אינו משויך למחקר של התוכנית או שהועבר לארכיון.'), true);
    }
    const draft = createStatisticsDraft(entry.paperId, plan?.approach || entry.approach || 'other', plan?.id, plan?.updated);
    if (entry.paperId && !activeStudyId)
        selectInlineStudy(entry.paperId);
    draft.savedFileId = entry.fileId;
    draft.loading = true;
    statisticsDraft = draft;
    statisticsStage = 'data';
    renderBody();
    try {
        const response = await fetch('/api/file/' + encodeURIComponent(entry.fileId), {
            credentials: 'same-origin',
            cache: 'no-store',
        });
        if (!response.ok)
            throw Error(uiFormat('שרת הקבצים החזיר {status}', { status: response.status }));
        const text = (await response.text()).replace(/^\uFEFF/, '');
        if (statisticsDraft !== draft || draft.savedFileId !== entry.fileId)
            return;
        const result = parseResearchCsv(text);
        draft.headers = result.headers;
        draft.rows = result.rows;
        draft.quality = result.quality;
        draft.analysis = analyzeResearchRows(result.headers, result.rows);
        draft.loading = false;
        if (statisticsStage === 'data')
            setStatisticsStage('mapping', view === 'statistics');
        else
            renderBody();
    }
    catch (error) {
        if (statisticsDraft !== draft || draft.savedFileId !== entry.fileId)
            return;
        draft.loading = false;
        draft.parseError = uiText('לא ניתן לנתח את הקובץ השמור:') + ' ' + error.message;
        renderBody();
    }
}
let showArchivedStatisticsDatasets = false;
function statisticsSavedSection() {
    const plan = statisticsPlan();
    const all = S.analyses.filter((record) => (!statisticsDraft.paperId || record.paperId === statisticsDraft.paperId) &&
        ['statistics_dataset', 'statistics_attachment'].includes(record.type) &&
        (!plan ||
            (record.paperId === plan.paperId &&
                S.files.some((file) => file.id === record.fileId && file.paperId === plan.paperId))));
    const active = all.filter((record) => !record.archivedAt);
    const archived = all.filter((record) => record.archivedAt);
    const rows = (showArchivedStatisticsDatasets ? archived : active).sort((a, b) => String(b.updated || '').localeCompare(String(a.updated || '')));
    const content = rows
        .map((dataset) => {
        const fileId = encodeURIComponent(dataset.fileId || '');
        const id = esc(dataset.id);
        const describe = dataset.type === 'statistics_attachment'
            ? `<span>${uiText('קובץ עזר · לא נותח אוטומטית')}</span>`
            : `<span>${esc(dataset.rowCount)} ${uiText('שורות')}</span><span>${esc(dataset.columnCount)} ${uiText('עמודות')}</span><span>${esc(dataset.blankCells)} ${uiText('תאים ריקים')}</span>`;
        return `<article class="statistics-dataset ${dataset.archivedAt ? 'is-archived' : ''}">
      <div><b dir="auto">${esc(dataset.title || dataset.fileName)}</b><span>${esc(pname(dataset.paperId))} · ${esc(dataset.fileName || uiText('קובץ CSV'))}</span></div>
      <div class="statistics-dataset-stats">${describe}</div>
      <div class="statistics-dataset-actions">
        ${fileId ? `<a href="/api/file/${fileId}">${uiText('הורדת קובץ המקור')}</a>` : ''}
        <button type="button" data-dataset-id="${id}" onclick="archiveStatisticsDataset(this.dataset.datasetId, ${Boolean(dataset.archivedAt)})">${uiText(dataset.archivedAt ? 'החזרה לרשימה' : 'העברה לארכיון')}</button>
        ${fileId && !dataset.archivedAt && dataset.type === 'statistics_dataset' ? `<button type="button" data-statistics-file="${fileId}" onclick="openSavedResearchData(this.dataset.statisticsFile)">${uiText('פתיחה')}</button>` : ''}
        <button type="button" class="statistics-delete" data-dataset-id="${id}" onclick="deleteStatisticsDataset(this.dataset.datasetId)">${uiText('מחיקה')}</button>
      </div>
    </article>`;
    })
        .join('');
    return `<section class="statistics-saved" id="statistics-saved-datasets" aria-labelledby="statistics-saved-heading" tabindex="-1">
    <div class="sectionhead"><h3 id="statistics-saved-heading">${uiText('קובצי נתונים שנשמרו')}</h3>
      <div class="statistics-saved-tools"><span class="statistics-count">${rows.length}</span>
      <button type="button" aria-pressed="${showArchivedStatisticsDatasets}" onclick="showArchivedStatisticsDatasets=!showArchivedStatisticsDatasets;renderBody();document.querySelector('#statistics-saved-datasets .statistics-saved-tools button')?.focus()">
        ${uiText(showArchivedStatisticsDatasets ? 'הצגת קבצים פעילים' : 'הצגת ארכיון')} (${showArchivedStatisticsDatasets ? active.length : archived.length})
      </button></div>
    </div>
    ${content ? `<div class="statistics-dataset-list">${content}</div>` : empty(showArchivedStatisticsDatasets ? 'הארכיון ריק.' : 'טרם נשמרו קובצי נתונים.')}
  </section>`;
}
async function archiveStatisticsDataset(id, restore = false) {
    const d = S.analyses.find((a) => a.id === id && ['statistics_dataset', 'statistics_attachment'].includes(a.type));
    if (!d)
        return;
    try {
        acceptSavedState(await queuedMutation('/api/save-record', {
            kind: 'analyses',
            data: { ...d, archivedAt: restore ? '' : now() },
            baseline: { ...d },
        }));
        renderBody();
        toast(uiText(restore ? 'הקובץ הוחזר מהרשימה הארכיונית' : 'קובץ הנתונים הועבר לארכיון'));
    }
    catch (e) {
        toast(e.message, true);
    }
}
async function deleteStatisticsDataset(id) {
    const d = S.analyses.find((a) => a.id === id && ['statistics_dataset', 'statistics_attachment'].includes(a.type));
    if (!d)
        return;
    if (!confirm(uiText('להעביר את רשומת הנתונים ואת קובץ המקור לסל המחזור? ניתן לשחזר את הקובץ דרך קבצים וגרסאות.')))
        return;
    try {
        acceptSavedState(await queuedMutation('/api/workspace', { action: 'delete-statistics-dataset', datasetId: id }));
        renderBody();
        toast(uiText('רשומת הנתונים הוסרה והקובץ הועבר לסל המחזור'));
    }
    catch (e) {
        toast(e.message, true);
    }
}
function statisticsMethodGuideHtml() {
    const methods = [
        [
            'סטטיסטיקה תיאורית',
            'לסיכום משתנה יחיד',
            'שמי: שכיחויות ואחוזים. סדרי: חציון וטווח בין־רבעוני לאחר קידוד תקף. רווח/מנה: ממוצע וסטיית תקן כשההתפלגות סבירה; בחציון וטווח בין־רבעוני כשיש הטיה או חריגים.',
            'המדדים התיאוריים מוצגים אחרי טעינת CSV; מיפוי הסולם נשאר באחריות החוקר.',
            'זמין',
        ],
        [
            'מבחן t של Welch',
            'להשוואת ממוצע בין שתי קבוצות בלתי תלויות',
            'מתאים לתוצאה בסולם רווח/מנה. מדווחים הפרש ממוצעים, רווח סמך, p וגודל אפקט. יש לבדוק עצמאות, התפלגות וחריגים; אין צורך להניח שוויון שונויות.',
            'זמין לחישוב לאחר בחירת משתנים וקבוצות ואישור תנאי השיטה.',
            'זמין',
        ],
        [
            'Mann–Whitney U',
            'להשוואת שתי קבוצות בלתי תלויות כשנתוני התוצאה סדריים או כשהשוואת דירוגים מתאימה',
            'המבחן משווה דירוגים ואינו מבחן לחציונים בלבד. מוצגים U, AUC ו־Cliff’s δ; ערך p מקורב מוצג רק כשיש לפחות 10 תצפיות שלמות בכל קבוצה.',
            'זמין לחישוב; רווח סמך לאפקט אינו מחושב כרגע.',
            'זמין',
        ],
        [
            'Pearson r',
            'לקשר לינארי בין שני משתנים בסולם רווח/מנה',
            'יש לבדוק לינאריות, חריגים ועצמאות. מתאם אינו מוכיח סיבתיות.',
            'זמין לחישוב לאחר מיפוי סולמות ובחירת משתנים.',
            'זמין',
        ],
        [
            'Spearman ρ',
            'לקשר מונוטוני, ובכלל זה משתנים סדריים שקודדו במפורש',
            'בודק קשר על בסיס דירוגים. ערך p מקורב בגרסה זו ורווח סמך אינו מחושב.',
            'זמין לחישוב לאחר קידוד ומיפוי מפורשים.',
            'זמין',
        ],
        [
            't מזווג / Wilcoxon signed-rank',
            'להשוואת שתי מדידות של אותם משתתפים',
            'מתאים לפני–אחרי או לזוגות מותאמים. הבחירה תלויה בסולם ובמבנה ההפרשים; לא להשתמש במבחן לקבוצות בלתי תלויות.',
            'עדיין לא זמין לחישוב באפליקציה.',
            'בתכנון',
        ],
        [
            'ANOVA חד־כיוונית',
            'להשוואת שלוש קבוצות ומעלה',
            'המימוש מחשב ANOVA רגילה, F ו־η². נדרשות תצפיות עצמאיות, בדיקת נורמליות ושוויון שונויות. אין בדיקות המשך; השוואה כוללת אינה אומרת אילו זוגות קבוצות שונים.',
            'זמין לחישוב לאחר בחירה מפורשת של משתנה תוצאה ומשתנה קבוצה. Welch ANOVA ו־Kruskal–Wallis עדיין לא זמינים.',
            'זמין',
        ],
        [
            'חי־בריבוע / Fisher exact',
            'לקשר בין שני משתנים קטגוריאליים',
            'בודקים טבלת שכיחויות ותדירויות צפויות. Fisher מתאים במיוחד לטבלאות קטנות או לתאים צפויים דלים.',
            'עדיין לא זמין לחישוב באפליקציה.',
            'בתכנון',
        ],
        [
            'רגרסיה',
            'להערכת קשר מותנה או לניבוי לפי משתנה תוצאה מוגדר',
            'רגרסיה לינארית מתאימה לתוצאה רציפה; לוגיסטית לתוצאה בינארית. צריך להגדיר מנבאים, משתני בקרה, הנחות ותכנית לטיפול בחסרים.',
            'עדיין לא זמין לחישוב באפליקציה.',
            'בתכנון',
        ],
        [
            'מהימנות ומבנה סולם',
            'לבדיקת פריטים שמיועדים למדוד מושג משותף',
            'אלפא או אומגה אינם מוכיחים חד־ממדיות או תוקף. ניתוח גורמים דורש הצדקה תאורטית, מדגם מתאים ובחירת EFA או CFA מראש.',
            'עדיין לא זמין לחישוב באפליקציה.',
            'בתכנון',
        ],
    ];
    return ('<section class="statistics-method-guide"><div class="sectionhead"><div><span class="statistics-eyebrow">' +
        uiText('מדריך לבחירת ניתוח') +
        '</span><h3>' +
        uiText('אילו מדדים ומבחנים מתאימים למחקר?') +
        '</h3><p class="muted">' +
        uiText('הבחירה מתחילה בשאלת המחקר, בסולם המדידה ובשאלה אם המדידות בלתי תלויות או מזווגות.') +
        '</p></div><span class="statistics-pill">' +
        methods.filter((x) => x[4] === 'זמין').length +
        (' ' + uiText('שיטות זמינות לחישוב') + '</span></div><div class="statistics-method-grid">') +
        methods
            .map(([name, when, why, report, status]) => '<details class="statistics-method-card ' +
            (status === 'זמין' ? 'available' : 'planned') +
            '"><summary><b>' +
            esc(uiText(name)) +
            '</b><span>' +
            esc(uiText(status)) +
            ('</span></summary><div><b>' + uiText('מתי כדאי?') + '</b><p>') +
            esc(uiText(when)) +
            ('</p><b>' + uiText('איך לבחור ומה לדווח') + '</b><p>') +
            esc(uiText(why)) +
            '</p><p class="statistics-method-report">' +
            esc(uiText(report)) +
            '</p></div></details>')
            .join('') +
        ('</div><p class="statistics-method-note">' +
            uiText('הסבר כללי לבחירת שיטה, לא המלצה אוטומטית. אין לפרש קשר כסיבתיות; יש לבדוק הנחות, תכנון מדגם וקידוד עם החוקר/ת לפני דיווח.') +
            '</p></section>'));
}
