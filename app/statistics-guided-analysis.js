// Generated from app/statistics-guided-analysis.ts by npm run compile.
// Guided variable mapping and carefully gated foundational analyses.
// This module never modifies the uploaded CSV and never selects a test for the user.
const statisticsScaleOptions = [
    ['', 'טרם הוגדר'],
    ['nominal', 'שמי'],
    ['ordinal', 'סדרי'],
    ['interval', 'רווח'],
    ['ratio', 'מנה'],
    ['text', 'טקסט פתוח'],
    ['identifier', 'מזהה'],
];
const statisticsRoleOptions = [
    ['', 'טרם הוגדר'],
    ['outcome', 'תוצאה / משתנה נבחן'],
    ['predictor', 'מנבא / מסביר'],
    ['group', 'קבוצה'],
    ['background', 'רקע'],
    ['control', 'בקרה'],
    ['time', 'מועד מדידה'],
    ['identifier', 'מזהה משתתף'],
    ['open', 'תשובה פתוחה'],
];
function statisticsMapKey() {
    return (String(statisticsDraft.paperId || '') +
        '|' +
        String(statisticsDraft.savedFileId || statisticsDraft.file?.name || ''));
}
function currentStatisticsMappingRecord() {
    return ((S.analyses || [])
        .filter((a) => a.type === 'statistics_mapping' &&
        a.paperId === statisticsDraft.paperId &&
        a.fileId === statisticsDraft.savedFileId)
        .sort((a, b) => (b.updated || '').localeCompare(a.updated || ''))[0] || null);
}
function initializeStatisticsMapping() {
    const key = statisticsMapKey();
    if (statisticsDraft.mappingKey === key &&
        statisticsDraft.variableMap.length === statisticsDraft.headers.length)
        return;
    const saved = currentStatisticsMappingRecord(), savedByName = new Map((saved?.mappings || []).map((m) => [m.name, m]));
    statisticsDraft.variableMap = statisticsDraft.headers.map((name, index) => ({
        ...{
            scale: '',
            role: '',
            construct: '',
            dimension: '',
            question: '',
            items: '',
            reversed: null,
            coding: '',
            missingRule: 'לא הוגדר',
        },
        ...(savedByName.get(name) || {}),
        index,
        name,
    }));
    statisticsDraft.mappingKey = key;
    if (saved?.question && !statisticsDraft.analysisQuestion)
        statisticsDraft.analysisQuestion = saved.question;
}
function statisticsQuestionOptions() {
    const p = (S.papers || []).find((x) => x.id === statisticsDraft.paperId) || {}, raw = p.researchQuestions || p.questions || p.question || '';
    let values = Array.isArray(raw)
        ? raw.map((x) => (typeof x === 'string' ? x : x.text || x.question || '')).filter(Boolean)
        : String(raw)
            .split(/\r?\n/)
            .map((x) => x.trim())
            .filter(Boolean);
    return [...new Set(values)].slice(0, 30);
}
function setStatisticsMapping(index, key, value) {
    initializeStatisticsMapping();
    const m = statisticsDraft.variableMap[index];
    if (!m)
        return;
    m[key] =
        key === 'reversed' ? (value === '' ? null : value === 'true') : value;
    if (key === 'scale' || key === 'role') {
        statisticsDraft.inferenceResult = null;
        refreshStatisticsGuidedSlots();
    }
}
function filterStatisticsVariables(q) {
    statisticsDraft.mappingSearch = q;
    const needle = String(q || '')
        .trim()
        .toLocaleLowerCase();
    document.querySelectorAll('.statistics-mapping-row').forEach((el) => {
        el.hidden = !!needle && !el.dataset.search.includes(needle);
    });
}
function statisticsMappingPanel() {
    initializeStatisticsMapping();
    const vars = statisticsDraft.analysis?.variables || [], questions = statisticsQuestionOptions(), queryOptions = questions.map((q) => '<option value="' + esc(q) + '"></option>').join('');
    return ('<section class="statistics-mapping-panel"><div class="sectionhead"><div><h3>' +
        uiText('מפת שאלות, משתנים וסולמות') +
        '</h3><p class="muted">' +
        uiText('הזיהוי המספרי הראשוני אינו קובע סולם מדידה. מיפוי זה הוא החלטת חוקר וניתן לעריכה.') +
        '</p></div><span class="statistics-pill">' +
        statisticsDraft.variableMap.length +
        (' ' +
            uiText('משתנים') +
            '</span></div><div class="statistics-mapping-toolbar"><label class="field">' +
            uiText('חיפוש משתנה') +
            '<input type="search" value="') +
        esc(statisticsDraft.mappingSearch) +
        ('" placeholder="' +
            uiText('שם עמודה או פריט') +
            '" oninput="filterStatisticsVariables(this.value)"></label><p class="statistics-caution">' +
            uiText('שאלת מחקר, מבנה, הגדרה תפעולית ושיוך פריטים דורשים בדיקה מול הכלי והמאמר. אין כאן מיפוי או תוקף אוטומטיים.') +
            '</p></div><datalist id="statistics-rq-options">') +
        queryOptions +
        '</datalist><div class="statistics-mapping-list">' +
        statisticsDraft.variableMap
            .map((m, i) => {
            const c = vars[i] || {}, examples = (c.frequencies || [])
                .slice(0, 5)
                .map((x) => x[0])
                .join(' · ');
            return ('<article class="statistics-mapping-row" data-search="' +
                esc((m.name + ' ' + m.construct + ' ' + m.question).toLocaleLowerCase()) +
                '"><header><b>' +
                esc(m.name) +
                ('</b><span>' + uiText('זוהו') + ' ') +
                (c.n || 0) +
                uiText(' ערכים · ') +
                (c.missing || 0) +
                uiText(' חסרים · ') +
                (c.unique || 0) +
                (' ' +
                    uiText('ערכים ייחודיים') +
                    '</span></header><div class="statistics-mapping-grid"><label>' +
                    uiText('סולם מדידה') +
                    '<select onchange="setStatisticsMapping(') +
                i +
                ",'scale',this.value)\">" +
                statisticsScaleOptions
                    .map(([v, l]) => '<option value="' + v + '" ' + (m.scale === v ? 'selected' : '') + '>' + esc(uiText(l)) + '</option>')
                    .join('') +
                ('</select></label><label>' + uiText('תפקיד במחקר') + '<select onchange="setStatisticsMapping(') +
                i +
                ",'role',this.value)\">" +
                statisticsRoleOptions
                    .map(([v, l]) => '<option value="' + v + '" ' + (m.role === v ? 'selected' : '') + '>' + esc(uiText(l)) + '</option>')
                    .join('') +
                ('</select></label><label>' +
                    uiText('שאלה / השערה') +
                    '<input list="statistics-rq-options" value="') +
                esc(m.question || '') +
                '" placeholder="' + esc(uiText('קישור לשאלת המחקר')) + '" oninput="setStatisticsMapping(' +
                i +
                (",'question',this.value)\"></label><label>" + uiText('מושג והגדרה תפעולית') + '<input value="') +
                esc(m.construct || '') +
                '" placeholder="' + esc(uiText('מה נמדד וכיצד')) + '" oninput="setStatisticsMapping(' +
                i +
                (",'construct',this.value)\"></label><label>" + uiText('ממד / מספרי פריטים') + '<input value="') +
                esc(m.dimension || '') +
                '" placeholder="' + esc(uiText('למשל: מסוגלות, פריטים 2–5')) + '" oninput="setStatisticsMapping(' +
                i +
                (",'dimension',this.value)\"></label><label>" +
                    uiText('קידוד מפורש לערכים סדריים') +
                    '<textarea rows="2" placeholder="' + esc(uiText('למשל: מסכים מאוד => 5; מסכים => 4')) + '" oninput="setStatisticsMapping(') +
                i +
                ",'coding',this.value)\">" +
                esc(m.coding || '') +
                ('</textarea></label><label>' +
                    uiText('פריטים הפוכים') +
                    '<select onchange="setStatisticsMapping(') +
                i +
                ',\'reversed\',this.value)"><option value="" ' +
                (!m.reversed ? 'selected' : '') +
                ('>' + uiText('טרם נבדק') + '</option><option value="true" ') +
                (m.reversed === true ? 'selected' : '') +
                ('>' + uiText('כן — נדרשת היפוך לפני ציון סולם') + '</option><option value="false" ') +
                (m.reversed === false && m.scale ? 'selected' : '') +
                ('>' +
                    uiText('לא — נבדק') +
                    '</option></select></label><label>' +
                    uiText('טיפול בחסרים') +
                    '<select onchange="setStatisticsMapping(') +
                i +
                ",'missingRule',this.value)\">" +
                [
                    ['לא הוגדר', 'לא הוגדר'],
                    ['complete-case', 'ניתוח מקרים שלמים'],
                    ['other', 'כלל אחר — נדרש תיעוד'],
                ]
                    .map(([v, l]) => '<option value="' +
                    v +
                    '" ' +
                    (m.missingRule === v ? 'selected' : '') +
                    '>' +
                    esc(uiText(l)) +
                    '</option>')
                    .join('') +
                ('</select></label></div><small class="statistics-mapping-values">' +
                    uiText('דוגמאות לערכים בקובץ:') +
                    ' ') +
                esc(examples || uiText('אין ערכים תקינים להצגה')) +
                '</small></article>');
        })
            .join('') +
        '</div><div class="statistics-mapping-save"><span>' +
        uiText(statisticsDraft.savedFileId
            ? 'המיפוי יישמר לצד קובץ הנתונים במאמר.'
            : 'כדי לשמור מיפוי, שמרו תחילה את קובץ הנתונים למאמר.') +
        '</span><button type="button" ' +
        (!statisticsDraft.savedFileId ? 'disabled' : '') +
        (' onclick="saveStatisticsMapping()">' + uiText('שמירת מפת המשתנים') + '</button></div></section>'));
}
function statisticsVariableSelect(id, value, label, options) {
    return ('<label>' +
        esc(uiText(label)) +
        '<select id="' +
        id +
        '" onchange="setStatisticsAnalysisChoice(\'' +
        id +
        ('\',this.value)"><option value="">' + uiText('בחרו משתנה') + '</option>') +
        options
            .map((o) => '<option value="' +
            o.index +
            '" ' +
            (String(value) === String(o.index) ? 'selected' : '') +
            '>' +
            esc(o.name) +
            '</option>')
            .join('') +
        '</select></label>');
}
function setStatisticsAnalysisChoice(id, value) {
    const key = {
        'statistics-method': 'method',
        'statistics-x': 'analysisX',
        'statistics-y': 'analysisY',
        'statistics-group': 'groupIndex',
        'statistics-group-a': 'groupA',
        'statistics-group-b': 'groupB',
    }[id];
    if (!key)
        return;
    statisticsDraft[key] = value;
    statisticsDraft.inferenceResult = null;
    refreshStatisticsGuidedSlots();
}
function refreshStatisticsGuidedSlots() {
    const slot = document.querySelector('#statistics-guided-slot');
    if (slot)
        slot.innerHTML = statisticsGuidedAnalysisPanel();
}
function statisticsMappedValues(index, allowOrdinal = false) {
    const m = statisticsDraft.variableMap[index];
    if (!m)
        return null;
    const coding = new Map();
    String(m.coding || '')
        .split(/[;\n]/)
        .forEach((part) => {
        const k = part.indexOf('=>');
        if (k >= 0) {
            const label = part.slice(0, k).trim(), score = Number(part.slice(k + 2).trim());
            if (label && Number.isFinite(score))
                coding.set(label, score);
        }
    });
    return statisticsDraft.rows.map((row) => {
        const raw = String(row[index] ?? '').trim();
        if (!raw)
            return null;
        if (['interval', 'ratio'].includes(m.scale)) {
            const n = Number(raw);
            return Number.isFinite(n) && /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw) ? n : null;
        }
        if (allowOrdinal && m.scale === 'ordinal') {
            if (coding.has(raw))
                return coding.get(raw);
            const n = Number(raw);
            return Number.isFinite(n) && /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw) ? n : null;
        }
        return null;
    });
}
function statisticsModeLabel(c) {
    const f = c.frequencies || [];
    if (!f.length)
        return uiText('לא זמין');
    const n = f[0][1];
    return n < 2
        ? uiText('אין שכיח יחיד')
        : f
            .filter(([, count]) => count === n)
            .map(([v]) => v)
            .join(' / ') +
            ' (' +
            n +
            uiText(' תשובות)');
}
function statisticsDescriptiveSummary(c, m, index) {
    if (m.scale === 'ordinal') {
        const values = statisticsMappedValues(index, true)
            .filter(Number.isFinite)
            .sort((a, b) => a - b);
        return values.length
            ? '<b>' +
                uiText('חציון') +
                ' ' +
                statNum(StatisticsEngine.quantile(values, 0.5)) +
                ('</b><br>' + uiText('שכיח') + ' ') +
                statisticsModeLabel(c) +
                '<br>Q1 ' +
                statNum(StatisticsEngine.quantile(values, 0.25)) +
                ' · Q3 ' +
                statNum(StatisticsEngine.quantile(values, 0.75)) +
                ' · IQR ' +
                statNum(StatisticsEngine.quantile(values, 0.75) - StatisticsEngine.quantile(values, 0.25))
            : uiText('לא חושבו מדדים סדריים: יש להגדיר סולם וקידוד מפורש לערכים.');
    }
    if (c.type === 'numeric')
        return ('<b>' +
            uiText('ממוצע') +
            ' ' +
            statNum(c.mean) +
            uiText(' · חציון ') +
            statNum(c.median) +
            ('</b><br>' + uiText('שכיח') + ' ') +
            statisticsModeLabel(c) +
            ('<br>' + uiText('טווח') + ' ') +
            statNum(c.range) +
            ' (' +
            statNum(c.min) +
            '–' +
            statNum(c.max) +
            (')<br>' + uiText('שונות מדגמית') + ' ') +
            (c.variance === null ? uiText('לא זמינה') : statNum(c.variance)) +
            uiText(' · סטיית תקן ') +
            (c.sd === null ? uiText('לא זמינה') : statNum(c.sd)) +
            (m.scale === 'interval' || m.scale === 'ratio'
                ? ''
                : '<br><small>' + uiText('יש לאשר סולם רווח/מנה לפני פירוש הממוצע והשונות.') + '</small>'));
    return '<b>' + uiText('שכיח') + ' ' + statisticsModeLabel(c) + '</b>';
}
function statisticsResultNumber(value, digits = 3) {
    return Number.isFinite(value)
        ? value.toLocaleString(uiLocale(), { maximumFractionDigits: digits })
        : uiText('לא זמין');
}
async function saveStatisticsMapping() {
    const d = statisticsDraft;
    if (!d.paperId || !d.savedFileId) {
        toast(uiText('שמרו תחילה את קובץ הנתונים למאמר'));
        return;
    }
    const current = currentStatisticsMappingRecord(), data = {
        id: current?.id || uid(),
        type: 'statistics_mapping',
        paperId: d.paperId,
        fileId: d.savedFileId,
        fileName: S.files?.find((f) => f.id === d.savedFileId)?.name || d.file?.name || '',
        question: d.analysisQuestion || '',
        mappings: d.variableMap.map((m) => ({ ...m })),
        decisionNote: 'המיפוי הוא החלטת משתמש; לא הוסק מתוך כותרת העמודה או סוג הערך.',
        engineVersion: 'Research Statistics Engine 1.0',
        updated: now(),
    };
    try {
        acceptSavedState(await queuedMutation('/api/save-record', { kind: 'analyses', data, baseline: current || {} }));
        toast(uiText('מפת המשתנים נשמרה במאמר ובקובץ הנתונים'));
    }
    catch (e) {
        toast(uiText('שמירת המיפוי נכשלה: ') + e.message, true);
    }
}
async function saveStatisticsInferenceResult() {
    const r = statisticsDraft.inferenceResult;
    if (!r || r.error || !r.paperId || !r.fileId) {
        toast(uiText('אין חישוב תקין לשמירה. שמרו תחילה את קובץ הנתונים.'));
        return;
    }
    const button = document.querySelector('.statistics-inference-output button');
    if (button)
        button.disabled = true;
    const data = {
        id: uid(),
        type: 'statistics_result',
        paperId: r.paperId,
        fileId: r.fileId,
        fileName: r.dataFileName,
        question: r.question,
        method: r.method,
        methodLabel: r.methodLabel,
        variables: { x: r.xName, y: r.yName, group: r.groupName, groupA: r.groupA, groupB: r.groupB },
        result: r.stats,
        draftParagraph: typeof statisticsDraftParagraph === 'function' ? statisticsDraftParagraph(r) : '',
        completeCases: r.stats.completePairs || r.stats.N || r.stats.n || r.stats.n1 + r.stats.n2,
        excludedForMissing: r.missing,
        missingRule: 'complete-case for selected variables only; no imputation',
        mappingSnapshot: (statisticsDraft.variableMap || [])
            .filter((m) => [r.xName, r.yName, r.groupName].includes(m.name))
            .map((m) => ({ ...m })),
        assumptionsAcknowledged: statisticsDraft.assumptionsAcknowledged,
        assumptionsValidated: false,
        interpretation: 'טיוטת דיווח תיאורית בלבד; יש לבדוק מול תכנון המחקר והנחות המבחן.',
        engineVersion: r.engineVersion,
        calculatedAt: r.calculatedAt,
        createdBy: 'user-requested local computation',
    };
    try {
        acceptSavedState(await queuedMutation('/api/save-record', { kind: 'analyses', data, baseline: {} }));
        toast(uiText('החישוב, טיוטת הדיווח והחלטות הניתוח נשמרו במאמר'));
    }
    catch (e) {
        toast(uiText('שמירת התוצאה נכשלה: ') + e.message, true);
        if (button)
            button.disabled = false;
    }
}
// Expand descriptive summaries with quartiles and keep inferred scale separate.
const statisticsAnalyzeBeforeGuided = analyzeResearchRows;
analyzeResearchRows = function (headers, rows) {
    const result = statisticsAnalyzeBeforeGuided(headers, rows);
    result.variables = result.variables.map((v) => {
        if (v.type !== 'numeric')
            return v;
        const sorted = rows
            .map((r) => String(r[result.variables.indexOf(v)] ?? '').trim())
            .filter((s) => /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s))
            .map(Number)
            .sort((a, b) => a - b);
        if (!sorted.length)
            return v;
        const q1 = StatisticsEngine.quantile(sorted, 0.25), q3 = StatisticsEngine.quantile(sorted, 0.75);
        return { ...v, q1, q3, iqr: q3 - q1 };
    });
    return result;
};
async function saveResearchCsv() {
    if (statisticsFileSaving)
        return;
    const draft = statisticsDraft;
    if (!draft.paperId || !draft.file || !draft.quality || !draft.analysis)
        return toast(uiText('בחרו מאמר וקובץ CSV תקין'));
    const paper = S.papers.find((item) => item.id === draft.paperId);
    if (!paper)
        return toast(uiText('המאמר שנבחר אינו קיים עוד. רעננו את המסך.'), true);
    const startStage = statisticsStage;
    const { file, paperId, quality, approach } = draft;
    const record = {
        type: 'statistics_dataset',
        title: ($('#statistics-label')?.value ?? draft.fileLabel).trim() || file.name,
        approach,
        rowCount: quality.rowCount,
        columnCount: quality.columnCount,
        blankCells: quality.blankCells,
        duplicateRows: quality.duplicateRows,
        blankByColumn: quality.blankByColumn,
        inspection: 'structural_and_descriptive_v1',
    };
    const saved = await saveStatisticsFileRecord(draft, record, $('[data-statistics-save-csv]'));
    if (!saved) {
        if (view === 'statistics' && draft === statisticsDraft) {
            const button = $('[data-statistics-save-csv]');
            if (button)
                button.disabled = false;
        }
        return;
    }
    let focusMapping = false;
    if (statisticsDraft === draft && draft.file === file && draft.paperId === paperId) {
        draft.savedFileId = saved.id;
        draft.file = null;
        draft.mappingKey = statisticsMapKey();
        if (statisticsStage === startStage) {
            statisticsStage = 'mapping';
            focusMapping = true;
        }
    }
    toast(uiText('קובץ המקור והבדיקה המבנית נשמרו במאמר') + ' ' + paper.title);
    renderBody();
    if (view === 'statistics' && focusMapping)
        document.querySelector('#statistics-stage-heading')?.focus();
}
document.addEventListener('input', (e) => {
    if (e.target.matches('#statistics-analysis-question,.statistics-mapping-grid input,.statistics-mapping-grid textarea')) {
        statisticsDraft.inferenceResult = null;
        document.querySelector('.statistics-inference-output')?.remove();
    }
});
document.addEventListener('change', (e) => {
    if (e.target.matches('.statistics-analysis-confirm input')) {
        statisticsDraft.inferenceResult = null;
        document.querySelector('.statistics-inference-output')?.remove();
    }
});
// Researcher-selected one-way ANOVA and editable, data-linked prose drafts.
const statisticsMethodExplanationBeforeAnova = function (method) {
    const docs = {
        pearson: '<b>Pearson r</b> ' +
            uiText('בודק קשר לינארי בין שני מדדי רווח/מנה. נדרשים מיפוי מפורש, בדיקת פיזור, חריגים ועצמאות. חלופה: Spearman לקשר מונוטוני או סדרי. קשר אינו סיבתיות.'),
        spearman: '<b>Spearman ρ</b> ' +
            uiText('בודק קשר מונוטוני על בסיס דירוגים ומתאים גם לנתונים סדריים לאחר קידוד מפורש. בדקו מונוטוניות ועצמאות; ערך p הוא קירוב. חלופה: Pearson לקשר לינארי במדדי רווח/מנה.'),
        welch: '<b>Welch t</b> ' +
            uiText('משווה ממוצעים בין שתי קבוצות בלתי תלויות ואינו מניח שוויון שונויות. נדרשים תוצאה ברווח/מנה, עצמאות ובחינת התפלגות וחריגים. חלופה: Mann–Whitney כאשר השוואת דירוגים מתאימה.'),
        mannwhitney: '<b>Mann–Whitney U</b> ' +
            uiText('משווה דירוגים בין שתי קבוצות בלתי תלויות; הוא אינו מבחן לחציונים בלבד. נדרשים קידוד תקף ובחירה מפורשת של שתי קבוצות. חלופה: Welch כשמתאים להשוואת ממוצעים.'),
    };
    return docs[method] || uiText('בחרו שיטה כדי לקרוא את מטרתה, התנאים והמגבלות. המערכת אינה בוחרת מבחן אוטומטית.');
};
statisticsMethodExplanation = function (method) {
    return method === 'anova'
        ? '<b>' +
            uiText('ANOVA חד־כיוונית') +
            '</b> ' +
            uiText('משווה ממוצעי תוצאה בין שלוש קבוצות בלתי תלויות או יותר. נדרשים משתנה תוצאה ברווח/מנה, קבוצה שמית/סדרית, תצפיות עצמאיות ובדיקת חריגים, נורמליות ושוויון שונויות. כששוויון השונויות אינו סביר, יש לשקול Welch ANOVA או Kruskal–Wallis. לא מבוצעות בדיקות המשך, ולכן תוצאה כוללת אינה מזהה אילו זוגות קבוצות שונים.')
        : statisticsMethodExplanationBeforeAnova(method);
};
function statisticsGuidedAnalysisPanel() {
    const vars = statisticsDraft.variableMap || [], quant = vars
        .map((m, index) => ({ index, name: m.name, scale: m.scale }))
        .filter((x) => ['interval', 'ratio', 'ordinal'].includes(x.scale)), groupVars = vars
        .map((m, index) => ({ index, name: m.name, scale: m.scale }))
        .filter((x) => ['nominal', 'ordinal'].includes(x.scale)), groupMap = new Map(), gi = Number(statisticsDraft.groupIndex);
    if (Number.isInteger(gi) && vars[gi])
        for (const row of statisticsDraft.rows) {
            const v = String(row[gi] ?? '').trim();
            if (v)
                groupMap.set(v, (groupMap.get(v) || 0) + 1);
        }
    const groups = [...groupMap.keys()].sort((a, b) => a.localeCompare(b, 'he')), needsPair = ['welch', 'mannwhitney'].includes(statisticsDraft.method);
    return ('<section class="statistics-results statistics-guided"><div class="sectionhead"><div><h3>' +
        uiText('ניתוח לפי שאלת המחקר') +
        '</h3><p class="muted">' +
        uiText('המערכת מחשבת תיאורית עם קליטת CSV. מבחן הסקה מחושב רק לאחר בחירה מפורשת ובדיקת המיפוי.') +
        '</p></div><span class="statistics-pill">' +
        uiText('חישוב מקומי') +
        '</span></div><label class="statistics-guided-question">' +
        uiText('שאלת מחקר / השערה') +
        '<input id="statistics-analysis-question" value="' +
        esc(statisticsDraft.analysisQuestion) +
        ('" placeholder="' +
            uiText('איזו השוואה או זיקה תיבדק?') +
            '" oninput="statisticsDraft.analysisQuestion=this.value;statisticsDraft.inferenceResult=null"></label><div class="statistics-guided-grid"><label>' +
            uiText('מבחן') +
            '<select id="statistics-method" onchange="setStatisticsAnalysisChoice(\'statistics-method\',this.value)"><option value="">' +
            uiText('בחרו מבחן במפורש') +
            '</option>') +
        [
            ['pearson', 'Pearson — קשר לינארי'],
            ['spearman', 'Spearman — קשר מונוטוני / סדרי'],
            ['welch', 'Welch t — שתי קבוצות עצמאיות'],
            ['mannwhitney', 'Mann–Whitney U — שתי קבוצות עצמאיות'],
            ['anova', 'ANOVA חד־כיוונית — 3 קבוצות ומעלה'],
        ]
            .map(([v, l]) => '<option value="' +
            v +
            '" ' +
            (statisticsDraft.method === v ? 'selected' : '') +
            '>' +
            esc(uiText(l)) +
            '</option>')
            .join('') +
        '</select></label>' +
        statisticsVariableSelect('statistics-x', statisticsDraft.analysisX, 'משתנה X', quant) +
        ' ' +
        statisticsVariableSelect('statistics-y', statisticsDraft.analysisY, 'משתנה תוצאה', quant) +
        ' ' +
        statisticsVariableSelect('statistics-group', statisticsDraft.groupIndex, 'משתנה קבוצה', groupVars) +
        '</div>' +
        (needsPair
            ? '<div class="statistics-guided-grid statistics-group-values"><label>' +
                uiText('קבוצה א׳') +
                '<select id="statistics-group-a" onchange="setStatisticsAnalysisChoice(\'statistics-group-a\',this.value)"><option value="">' +
                uiText('בחרו קבוצה') +
                '</option>' +
                groups
                    .map((g) => '<option value="' +
                    esc(g) +
                    '" ' +
                    (statisticsDraft.groupA === g ? 'selected' : '') +
                    '>' +
                    esc(g) +
                    ' · ' +
                    groupMap.get(g) +
                    '</option>')
                    .join('') +
                ('</select></label><label>' +
                    uiText('קבוצה ב׳') +
                    '<select id="statistics-group-b" onchange="setStatisticsAnalysisChoice(\'statistics-group-b\',this.value)"><option value="">' +
                    uiText('בחרו קבוצה') +
                    '</option>') +
                groups
                    .map((g) => '<option value="' +
                    esc(g) +
                    '" ' +
                    (statisticsDraft.groupB === g ? 'selected' : '') +
                    '>' +
                    esc(g) +
                    ' · ' +
                    groupMap.get(g) +
                    '</option>')
                    .join('') +
                '</select></label></div>'
            : '') +
        '<div class="statistics-method-explanation">' +
        statisticsMethodExplanation(statisticsDraft.method) +
        '</div><label class="statistics-analysis-confirm"><input type="checkbox" ' +
        (statisticsDraft.assumptionsAcknowledged ? 'checked' : '') +
        (' onchange="statisticsDraft.assumptionsAcknowledged=this.checked;statisticsDraft.inferenceResult=null"> ' +
            uiText('קראתי את תנאי השיטה; ההנחות לא נבדקו אוטומטית.') +
            '</label><button type="button" class="primary" ') +
        (!statisticsDraft.method ? 'disabled' : '') +
        (' onclick="runGuidedStatistics()">' +
            uiText('חשב לפי הבחירה שלי') +
            '</button><p class="statistics-caution">' +
            uiText('אין שינוי בקובץ המקור או השלמת נתונים. אין להסיק סיבתיות מתוצאה תצפיתית. ANOVA אינה כוללת בדיקות המשך.') +
            '</p>') +
        (statisticsDraft.inferenceResult?.error ? statisticsInferenceHtml(statisticsDraft.inferenceResult) : '') +
        '</section>');
}
function runGuidedStatistics() {
    const d = statisticsDraft, m = d.method, x = Number(d.analysisX), y = Number(d.analysisY), maps = d.variableMap || [];
    if (!m) {
        d.inferenceResult = { error: 'בחרו שיטה במפורש.' };
        renderBody();
        return;
    }
    if (!String(d.analysisQuestion || '').trim()) {
        d.inferenceResult = { error: 'נסחו את שאלת המחקר או ההשערה.' };
        renderBody();
        return;
    }
    if (!d.assumptionsAcknowledged) {
        d.inferenceResult = { error: 'יש לקרוא ולאשר את תנאי השיטה לפני החישוב.' };
        renderBody();
        return;
    }
    try {
        let stats, xName = '', yName = '', groupName = '', groupA = '', groupB = '', missing = 0, label = '';
        if (['pearson', 'spearman'].includes(m)) {
            if (!Number.isInteger(x) || !Number.isInteger(y) || x === y)
                throw Error('בחרו שני משתנים שונים.');
            const xm = maps[x], ym = maps[y], ordinal = m === 'spearman';
            if (xm.reversed === true || ym.reversed === true)
                throw Error('פריט הפוך דורש קידוד מתועד מראש.');
            if (m === 'pearson' &&
                (!['interval', 'ratio'].includes(xm.scale) || !['interval', 'ratio'].includes(ym.scale)))
                throw Error('Pearson זמין רק לשני משתנים שמופו במפורש כרווח/מנה.');
            if (ordinal &&
                (!['ordinal', 'interval', 'ratio'].includes(xm.scale) ||
                    !['ordinal', 'interval', 'ratio'].includes(ym.scale)))
                throw Error('Spearman דורש שני משתנים שמופו כסדריים, רווח או מנה.');
            const xv = statisticsMappedValues(x, ordinal), yv = statisticsMappedValues(y, ordinal), pairs = xv.map((v, i) => [v, yv[i]]).filter((p) => p.every(Number.isFinite));
            missing = d.rows.length - pairs.length;
            if (pairs.length < 4)
                throw Error('נדרשים לפחות ארבעה זוגות שלמים.');
            stats =
                m === 'pearson'
                    ? StatisticsEngine.pearson(pairs.map((p) => p[0]), pairs.map((p) => p[1]))
                    : StatisticsEngine.spearman(pairs.map((p) => p[0]), pairs.map((p) => p[1]));
            xName = maps[x].name;
            yName = maps[y].name;
            label = m === 'pearson' ? 'Pearson r' : 'Spearman ρ';
            if (m === 'spearman')
                stats.pApproximate = true;
        }
        else {
            const gi = Number(d.groupIndex), ym = maps[y], gm = maps[gi];
            if (!Number.isInteger(y) || !Number.isInteger(gi) || y === gi)
                throw Error('בחרו משתנה תוצאה ומשתנה קבוצה שונים.');
            if (ym.reversed === true)
                throw Error('הפריט סומן כהפוך; יש להכין עמודה מתוקנת ומתועדת לפני החישוב.');
            if (!['nominal', 'ordinal'].includes(gm.scale))
                throw Error('מיפו את משתנה הקבוצה כשמי או סדרי.');
            if (m === 'anova' && !['interval', 'ratio'].includes(ym.scale))
                throw Error('ANOVA דורשת משתנה תוצאה שמופה במפורש כרווח/מנה.');
            if (m === 'welch' && !['interval', 'ratio'].includes(ym.scale))
                throw Error('Welch t דורש משתנה תוצאה ברווח/מנה.');
            if (m === 'mannwhitney' && !['ordinal', 'interval', 'ratio'].includes(ym.scale))
                throw Error('Mann–Whitney דורש תוצאה סדרית, רווח או מנה.');
            const values = statisticsMappedValues(y, m === 'mannwhitney'), byGroup = new Map();
            d.rows.forEach((row, i) => {
                const g = String(row[gi] ?? '').trim(), v = values[i];
                if (!g)
                    return;
                if (!byGroup.has(g))
                    byGroup.set(g, []);
                if (Number.isFinite(v))
                    byGroup.get(g).push(v);
            });
            yName = ym.name;
            groupName = gm.name;
            missing =
                d.rows.filter((row) => String(row[gi] ?? '').trim()).length -
                    [...byGroup.values()].reduce((a, v) => a + v.length, 0);
            if (m === 'anova') {
                const allGroups = [...byGroup.entries()]
                    .map(([name, values]) => ({ name, values }))
                    .filter((g) => g.values.length);
                stats = StatisticsEngine.oneWayAnova(allGroups);
                label = 'ANOVA חד־כיוונית';
                groupA = 'כל הקבוצות שנבחרו';
            }
            else {
                if (!d.groupA || !d.groupB || d.groupA === d.groupB)
                    throw Error('בחרו שתי קבוצות שונות.');
                const a = byGroup.get(d.groupA) || [], b = byGroup.get(d.groupB) || [];
                if (a.length < 2 || b.length < 2)
                    throw Error('נדרשות לפחות שתי תצפיות תקינות בכל קבוצה.');
                stats = m === 'welch' ? StatisticsEngine.welch(a, b) : StatisticsEngine.mannWhitney(a, b);
                if (m === 'mannwhitney') {
                    stats.p = stats.n1 >= 10 && stats.n2 >= 10 ? stats.pApprox : null;
                    stats.pApproximate = stats.p !== null;
                }
                label = m === 'welch' ? 'Welch t לשתי קבוצות עצמאיות' : 'Mann–Whitney U';
                groupA = d.groupA;
                groupB = d.groupB;
            }
        }
        d.inferenceResult = {
            method: m,
            methodLabel: label,
            question: d.analysisQuestion,
            xName,
            yName,
            groupName,
            groupA,
            groupB,
            missing,
            stats,
            dataFileName: d.file?.name || S.files?.find((f) => f.id === d.savedFileId)?.name || '',
            fileId: d.savedFileId || null,
            paperId: d.paperId,
            engineVersion: 'Research Statistics Engine 1.1',
            calculatedAt: now(),
        };
    }
    catch (e) {
        d.inferenceResult = { error: e.message };
    }
    if (d.inferenceResult.error) {
        renderBody();
        return;
    }
    setStatisticsStage('results');
}
function statisticsDraftParagraph(r) {
    const f = (v) => statisticsResultNumber(v, 2), p = r.stats.p === null
        ? uiText('לא חושב ערך p')
        : r.stats.p < 0.001
            ? 'p < .001'
            : 'p = ' + statisticsResultNumber(r.stats.p, 3);
    if (r.method === 'anova')
        return (uiText('נערכה ANOVA חד־כיוונית לבחינת הבדלים ב־') + (window.MerhavUI?.language === 'he' ? '' : ' ') +
            r.yName +
            uiText(' בין קבוצות ') +
            r.groupName +
            uiText(' במסגרת השאלה: ') +
            r.question +
            uiText('. הממוצעים וסטיות התקן היו: ') +
            r.stats
                .groups.map((g) => g.name + ' (n = ' + g.n + ', M = ' + f(g.mean) + ', SD = ' + f(g.sd) + ')')
                .join('; ') +
            uiText('. התוצאה הכוללת: F(') +
            r.stats.dfBetween +
            ', ' +
            r.stats.dfWithin +
            ') = ' +
            f(r.stats.F) +
            ', ' +
            p +
            ', η² = ' +
            f(r.stats.etaSquared) +
            uiText('. התוצאה מתייחסת להשוואה הכוללת ואינה מזהה אילו זוגות קבוצות שונים; לא בוצעו בדיקות המשך. יש לבדוק עצמאות, התפלגות ושוויון שונויות לפני פרשנות.'));
    if (r.method === 'welch')
        return (uiText('לצורך בחינת השאלה ') +
            r.question +
            uiText(' הושוו ממוצעי ') +
            r.yName +
            uiText(' בין ') +
            r.groupName +
            ' (' +
            r.groupA +
            uiText(' ו־') + (window.MerhavUI?.language === 'en' ? ' ' : '') +
            r.groupB +
            uiText(') באמצעות מבחן t של Welch. בקבוצה א׳: n = ') +
            r.stats.n1 +
            ', M = ' +
            f(r.stats.mean1) +
            uiText('; בקבוצה ב׳: n = ') +
            r.stats.n2 +
            ', M = ' +
            f(r.stats.mean2) +
            uiText('. הפרש הממוצעים (ב׳ פחות א׳) היה ') +
            f(r.stats.difference) +
            ', t(' +
            f(r.stats.df) +
            ') = ' +
            f(r.stats.t) +
            ', ' +
            p +
            uiText('. נדרשת בדיקת הנחות ותכנון המדגם לפני מסקנה.'));
    if (r.method === 'mannwhitney')
        return (uiText('לצורך בחינת השאלה ') +
            r.question +
            uiText(' הושוו דירוגי ') +
            r.yName +
            uiText(' בין ') +
            r.groupName +
            ' (' +
            r.groupA +
            uiText(' ו־') + (window.MerhavUI?.language === 'en' ? ' ' : '') +
            r.groupB +
            uiText(') באמצעות Mann–Whitney U: U = ') +
            f(r.stats.U) +
            ', ' +
            p +
            ', n₁ = ' +
            r.stats.n1 +
            ', n₂ = ' +
            r.stats.n2 +
            uiText('. זהו מבחן דירוגים ולא מבחן לחציונים בלבד. נדרשת בדיקת התאמת המבחן, מבנה המדגם והנחותיו לפני מסקנה.'));
    if (r.method === 'pearson')
        return (uiText('נבחן הקשר הלינארי בין ') +
            r.xName +
            uiText(' לבין ') +
            r.yName +
            uiText(' בהתאם לשאלה ') +
            r.question +
            uiText('. במדגם של n = ') +
            r.stats.n +
            uiText(', נמצא r = ') +
            f(r.stats.r) +
            ', ' +
            p +
            uiText('. המתאם מתאר קשר ואינו מעיד על סיבתיות; יש לבחון פיזור, חריגים והנחות.'));
    if (r.method === 'spearman')
        return (uiText('נבחן קשר מונוטוני בין ') +
            r.xName +
            uiText(' לבין ') +
            r.yName +
            uiText(' בהתאם לשאלה ') +
            r.question +
            uiText('. במדגם של n = ') +
            r.stats.n +
            uiText(', נמצא ρ = ') +
            f(r.stats.rho) +
            ', ' +
            p +
            uiText(' (ערך p מקורב). המתאם אינו מעיד על סיבתיות ויש לפרשו לאור הקידוד ותכנון המדגם.'));
    return '';
}
window.copyStatisticsDraftParagraph = async function () {
    const t = document.querySelector('#statistics-draft-paragraph');
    if (!t)
        return;
    try {
        await navigator.clipboard.writeText(t.value);
        toast(uiText('הפסקה הועתקה ללוח'));
    }
    catch {
        t.select();
        document.execCommand('copy');
        toast(uiText('הפסקה הועתקה ללוח'));
    }
};
function statisticsInferenceHtml(result) {
    if (result.error)
        return ('<div class="statistics-inference-output"><b>' +
            uiText('החישוב לא בוצע') +
            '</b><p>' +
            esc(uiText(result.error)) +
            '</p></div>');
    const r = result;
    const p = statisticsDraftParagraph(r), nInfo = r.method === 'anova'
        ? 'N = ' + r.stats.N + ' · ' + r.stats.k + ' ' + uiText('קבוצות')
        : ['welch', 'mannwhitney'].includes(r.method)
            ? 'n₁ = ' + r.stats.n1 + ' · n₂ = ' + r.stats.n2
            : 'n = ' + r.stats.n;
    let detail = '';
    if (r.method === 'anova')
        detail =
            'F(' +
                r.stats.dfBetween +
                ', ' +
                r.stats.dfWithin +
                ') = ' +
                statisticsResultNumber(r.stats.F) +
                ' · η² = ' +
                statisticsResultNumber(r.stats.etaSquared);
    else if (r.method === 'pearson')
        detail = 'r = ' + statisticsResultNumber(r.stats.r);
    else if (r.method === 'spearman')
        detail = 'ρ = ' + statisticsResultNumber(r.stats.rho);
    else if (r.method === 'welch')
        detail =
            't(' +
                statisticsResultNumber(r.stats.df) +
                ') = ' +
                statisticsResultNumber(r.stats.t) +
                ' · Hedges g = ' +
                statisticsResultNumber(r.stats.hedgesG);
    else
        detail =
            'U = ' +
                statisticsResultNumber(r.stats.U) +
                ' · Cliff’s δ = ' +
                statisticsResultNumber(r.stats.cliffsDelta);
    const pv = r.stats.p === null
        ? uiText('ערך p לא חושב')
        : r.stats.p < 0.001
            ? 'p < .001'
            : 'p = ' + statisticsResultNumber(r.stats.p, 4);
    return ('<div class="statistics-inference-output"><b>' +
        uiText('חישוב לפי בחירת החוקר ·') +
        ' ' +
        esc(uiText(r.methodLabel)) +
        '</b><p>' +
        esc(r.question) +
        '</p><p>' +
        esc(r.yName + (r.xName ? ' · ' + r.xName : '')) +
        (r.groupName ? ' · ' + esc(r.groupName) : '') +
        '</p><p>' +
        nInfo +
        ' · ' +
        r.missing +
        (' ' + uiText('ערכים חסרים במשתנים שנבחרו') + '</p><p>') +
        detail +
        ' · ' +
        pv +
        (r.stats.pApproximate ? ' (קירוב)' : '') +
        '</p>' +
        (r.method === 'anova'
            ? '<p>' +
                uiText('ממוצעים לפי קבוצה:') +
                ' ' +
                r.stats
                    .groups.map((g) => esc(g.name) +
                    ' — n = ' +
                    g.n +
                    ', M = ' +
                    statisticsResultNumber(g.mean) +
                    ', SD = ' +
                    statisticsResultNumber(g.sd))
                    .join(' · ') +
                ('</p><p>' +
                    uiText('לא בוצעו בדיקות המשך. ANOVA רגילה מניחה שוויון שונויות ועצמאות; יש לבדוק הנחות ולשקול Welch ANOVA או Kruskal–Wallis בהתאם לתכנון ולנתונים.') +
                    '</p>')
            : '') +
        ('<label class="statistics-draft-label">' +
            uiText('טיוטת פסקה להעתקה ולעריכה') +
            '<textarea id="statistics-draft-paragraph" rows="5">') +
        esc(p) +
        ('</textarea></label><button type="button" onclick="copyStatisticsDraftParagraph()">' +
            uiText('העתקת הפסקה') +
            '</button><small>' +
            uiText('הטיוטה מתארת את החישוב בלבד. בדקו קידוד, הנחות, תכנון מדגם ומשמעות מחקרית לפני שילובה במאמר.') +
            '</small>') +
        (statisticsDraft.savedFileId
            ? '<button type="button" onclick="saveStatisticsInferenceResult()">' +
                uiText('שמירת החישוב והיומן במאמר') +
                '</button>'
            : '<small>' + uiText('לשמירת התוצאה יש לשמור תחילה את קובץ הנתונים.') + '</small>') +
        '</div>');
}
function statisticsDescriptiveDraftText() {
    const rows = [];
    (statisticsDraft.variableMap || []).forEach((m, i) => {
        if (!['interval', 'ratio', 'ordinal'].includes(m.scale))
            return;
        const values = statisticsMappedValues(i, m.scale === 'ordinal')
            .filter(Number.isFinite)
            .sort((a, b) => a - b);
        if (!values.length)
            return;
        const c = statisticsDraft.analysis?.variables?.[i] || {}, n = values.length, mode = statisticsModeLabel(c);
        if (m.scale === 'ordinal') {
            rows.push(m.name +
                ': n = ' +
                n +
                ', ' + uiText('חציון') + ' = ' +
                statisticsResultNumber(StatisticsEngine.quantile(values, 0.5)) +
                '; ' + uiText('שכיח') + ': ' +
                mode);
            return;
        }
        const s = StatisticsEngine.meanSd(values), variance = s.n > 1 ? s.sd * s.sd : null;
        rows.push(m.name +
            ': n = ' +
            n +
            ', ' + uiText('ממוצע') + ' = ' +
            statisticsResultNumber(s.mean) +
            ', ' + uiText('סטיית תקן') + ' = ' +
            statisticsResultNumber(s.sd) +
            ', ' + uiText('חציון') + ' = ' +
            statisticsResultNumber(s.median) +
            ', ' + uiText('טווח') + ' = ' +
            statisticsResultNumber(s.min) +
            '–' +
            statisticsResultNumber(s.max) +
            ', ' + uiText('שונות מדגמית') + ' = ' +
            statisticsResultNumber(variance) +
            '; ' + uiText('שכיח') + ': ' +
            mode);
    });
    return rows.length
        ? uiText('במדגם שנבדק התקבלו המדדים התיאוריים הבאים: ') +
            rows.slice(0, 8).join('; ') +
            uiText('. המדדים חושבו למקרים תקינים בלבד לאחר מיפוי המשתנים; יש לאמת את סולם המדידה ואת אופן קידוד השאלון לפני דיווח.')
        : uiText('כדי להפיק פסקה תיאורית, יש למפות לפחות משתנה אחד במפורש כסולם סדרי או רווח/מנה. בפריטי שאלון טקסטואליים יש לתעד קידוד לפני החישוב.');
}
window.copyStatisticsDescriptiveParagraph = async function () {
    const t = document.querySelector('#statistics-descriptive-draft');
    if (!t)
        return;
    try {
        await navigator.clipboard.writeText(t.value);
        toast(uiText('הפסקה התיאורית הועתקה'));
    }
    catch {
        t.select();
        document.execCommand('copy');
        toast(uiText('הפסקה התיאורית הועתקה'));
    }
};
function statisticsMappingStage() {
    const plan = statisticsPlan();
    const review = plan?.outcome && plan?.predictor;
    return `<section class="statistics-studio-panel">
    <h2 id="statistics-stage-heading" tabindex="-1">${uiText('ספר הקידוד')}</h2>
    ${review ? statisticsPlanMapping(plan) : ''}
    ${statisticsMappingPanel()}
    ${review ? '' : `<button type="button" class="primary statistics-studio-primary" data-statistics-next="analysis">${statisticsContinueLabel('analysis')}</button>`}
  </section>`;
}
function statisticsAnalysisStage() {
    initializeStatisticsMapping();
    return `<section class="statistics-studio-panel">
    <h2 id="statistics-stage-heading" tabindex="-1">${uiText('ניתוח סטטיסטי')}</h2>
    <button type="button" onclick="openAnalysisWizard()">${uiText('פתיחת עוזר בחירת שיטה')}</button>
    <div id="statistics-guided-slot">${statisticsGuidedAnalysisPanel()}</div>
    <details class="statistics-method-details">
      <summary>${uiText('מדריך לבחירת ניתוח')}</summary>${statisticsMethodGuideHtml()}
    </details>
  </section>`;
}
function statisticsDescriptivePanel() {
    const { analysis, variableMap } = statisticsDraft;
    const columns = [
        'משתנה',
        'סוג משתנה',
        'סולם שתועד',
        'תשובות תקינות',
        'חסרים',
        'ייחודיים',
        'סיכום תיאורי / שכיחויות',
    ];
    const rows = analysis.variables
        .map((column, index) => {
        const mapping = variableMap[index] || {};
        const scale = statisticsScaleOptions.find(([id]) => id === mapping.scale)?.[1] || 'טרם הוגדר';
        return `<tr>
      <th scope="row" dir="auto">${esc(column.name)}</th>
      <td>${uiText(column.type === 'numeric' ? 'מספרי' : 'קטגוריאלי / טקסט')}</td>
      <td>${esc(uiText(scale))}</td>
      <td>${column.n}</td><td>${column.missing}</td><td>${column.unique}</td>
      <td>${statisticsDescriptiveSummary(column, mapping, index)}
        <details class="statistics-frequencies"><summary>${uiText('התפלגות ערכים')}</summary>
        <div>${statisticFrequencyHtml(column)}</div>
        ${column.unique > column.frequencies.length ? `<small>${uiText('מוצגים הערכים השכיחים הראשונים בלבד.')}</small>` : ''}</details>
      </td>
    </tr>`;
    })
        .join('');
    return `<section class="statistics-results">
    <h3>${uiText('ניתוח תיאורי ראשוני')}</h3>
    <p class="muted">${uiText('תיאור הנתונים בלבד; הסולם לא נקבע אוטומטית.')}</p>
    <div class="statistics-table-wrap statistics-results-table" role="region" aria-label="${uiText('ניתוח תיאורי ראשוני')}" tabindex="0">
      <table><thead><tr>${columns.map((column) => `<th scope="col">${uiText(column)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>
    </div>
    <p class="muted">${uiText('אחוז חסרים בטבלה כולה:')} ${statNum(analysis.missingPct)}%. ${uiText('הנתונים המקוריים נשארים ללא שינוי.')}</p>
  </section>`;
}
function statisticsResultsStage() {
    initializeStatisticsMapping();
    const inference = statisticsDraft.inferenceResult;
    return `<section class="statistics-studio-panel">
    <h2 id="statistics-stage-heading" tabindex="-1">${uiText('תוצאות הניתוח')}</h2>
    ${inference && !inference.error ? statisticsInferenceHtml(inference) : ''}
    ${statisticsDescriptivePanel()}
    <section class="statistics-results statistics-draft-section">
      <label class="statistics-draft-label">${uiText('טיוטת פסקה תיאורית')}
        <textarea id="statistics-descriptive-draft" rows="5">${esc(statisticsDescriptiveDraftText())}</textarea>
      </label>
      <button type="button" onclick="copyStatisticsDescriptiveParagraph()">${uiText('העתקת הפסקה')}</button>
    </section>
  </section>`;
}
