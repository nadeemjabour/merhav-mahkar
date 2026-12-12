// Generated from app/statistics-guided-ui.ts by npm run compile.
// Guided variable mapping and carefully gated foundational analyses.
// This module never modifies the uploaded CSV and never selects a test for the user.
statisticsDraft.variableMap = statisticsDraft.variableMap || [];
statisticsDraft.mappingKey = statisticsDraft.mappingKey || '';
statisticsDraft.mappingSearch = statisticsDraft.mappingSearch || '';
statisticsDraft.method = statisticsDraft.method || '';
statisticsDraft.analysisX = statisticsDraft.analysisX ?? '';
statisticsDraft.analysisY = statisticsDraft.analysisY ?? '';
statisticsDraft.groupIndex = statisticsDraft.groupIndex ?? '';
statisticsDraft.groupA = statisticsDraft.groupA || '';
statisticsDraft.groupB = statisticsDraft.groupB || '';
statisticsDraft.analysisQuestion = statisticsDraft.analysisQuestion || '';
statisticsDraft.assumptionsAcknowledged = !!statisticsDraft.assumptionsAcknowledged;
statisticsDraft.inferenceResult = statisticsDraft.inferenceResult || null;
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
    return ('<section class="statistics-mapping-panel"><div class="sectionhead"><div><h3>מפת שאלות, משתנים וסולמות</h3><p class="muted">הזיהוי המספרי הראשוני אינו קובע סולם מדידה. מיפוי זה הוא החלטת חוקר וניתן לעריכה.</p></div><span class="statistics-pill">' +
        statisticsDraft.variableMap.length +
        ' משתנים</span></div><div class="statistics-mapping-toolbar"><label class="field">חיפוש משתנה<input type="search" value="' +
        esc(statisticsDraft.mappingSearch) +
        '" placeholder="שם עמודה או פריט" oninput="filterStatisticsVariables(this.value)"></label><p class="statistics-caution">שאלת מחקר, מבנה, הגדרה תפעולית ושיוך פריטים דורשים בדיקה מול הכלי והמאמר. אין כאן מיפוי או תוקף אוטומטיים.</p></div><datalist id="statistics-rq-options">' +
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
                '</b><span>זוהו ' +
                (c.n || 0) +
                ' ערכים · ' +
                (c.missing || 0) +
                ' חסרים · ' +
                (c.unique || 0) +
                ' ערכים ייחודיים</span></header><div class="statistics-mapping-grid"><label>סולם מדידה<select onchange="setStatisticsMapping(' +
                i +
                ",'scale',this.value)\">" +
                statisticsScaleOptions
                    .map(([v, l]) => '<option value="' + v + '" ' + (m.scale === v ? 'selected' : '') + '>' + l + '</option>')
                    .join('') +
                '</select></label><label>תפקיד במחקר<select onchange="setStatisticsMapping(' +
                i +
                ",'role',this.value)\">" +
                statisticsRoleOptions
                    .map(([v, l]) => '<option value="' + v + '" ' + (m.role === v ? 'selected' : '') + '>' + l + '</option>')
                    .join('') +
                '</select></label><label>שאלה / השערה<input list="statistics-rq-options" value="' +
                esc(m.question || '') +
                '" placeholder="קישור לשאלת המחקר" oninput="setStatisticsMapping(' +
                i +
                ',\'question\',this.value)"></label><label>מושג והגדרה תפעולית<input value="' +
                esc(m.construct || '') +
                '" placeholder="מה נמדד וכיצד" oninput="setStatisticsMapping(' +
                i +
                ',\'construct\',this.value)"></label><label>ממד / מספרי פריטים<input value="' +
                esc(m.dimension || '') +
                '" placeholder="למשל: מסוגלות, פריטים 2–5" oninput="setStatisticsMapping(' +
                i +
                ',\'dimension\',this.value)"></label><label>קידוד מפורש לערכים סדריים<textarea rows="2" placeholder="למשל: מסכים מאוד =&gt; 5; מסכים =&gt; 4" oninput="setStatisticsMapping(' +
                i +
                ",'coding',this.value)\">" +
                esc(m.coding || '') +
                '</textarea></label><label>פריטים הפוכים<select onchange="setStatisticsMapping(' +
                i +
                ',\'reversed\',this.value)"><option value="" ' +
                (!m.reversed ? 'selected' : '') +
                '>טרם נבדק</option><option value="true" ' +
                (m.reversed === true ? 'selected' : '') +
                '>כן — נדרשת היפוך לפני ציון סולם</option><option value="false" ' +
                (m.reversed === false && m.scale ? 'selected' : '') +
                '>לא — נבדק</option></select></label><label>טיפול בחסרים<select onchange="setStatisticsMapping(' +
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
                    l +
                    '</option>')
                    .join('') +
                '</select></label></div><small class="statistics-mapping-values">דוגמאות לערכים בקובץ: ' +
                esc(examples || 'אין ערכים תקינים להצגה') +
                '</small></article>');
        })
            .join('') +
        '</div><div class="statistics-mapping-save"><span>' +
        (statisticsDraft.savedFileId
            ? 'המיפוי יישמר לצד קובץ הנתונים במאמר.'
            : 'כדי לשמור מיפוי, שמרו תחילה את קובץ הנתונים למאמר.') +
        '</span><button type="button" ' +
        (!statisticsDraft.savedFileId ? 'disabled' : '') +
        ' onclick="saveStatisticsMapping()">שמירת מפת המשתנים</button></div></section>');
}
function statisticsVariableSelect(id, value, label, options) {
    return ('<label>' +
        label +
        '<select id="' +
        id +
        '" onchange="setStatisticsAnalysisChoice(\'' +
        id +
        '\',this.value)"><option value="">בחרו משתנה</option>' +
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
function statisticsMethodExplanation(method) {
    const docs = {
        pearson: '<b>Pearson r</b> בודק קשר לינארי בין שני מדדי רווח/מנה. נדרש מיפוי ואישור הסולמות, בדיקת פיזור, חריגים ועצמאות. חלופה: Spearman לקשר מונוטוני או סדרי. קשר אינו סיבתיות.',
        spearman: '<b>Spearman ρ</b> בודק קשר מונוטוני על בסיס דירוגים ומתאים גם לנתונים סדריים לאחר קידוד מפורש. בדקו מונוטוניות, עצמאות וחריגים; ערך p הוא קירוב במימוש זה ורווח סמך אינו מחושב. חלופה: Pearson לקשר לינארי במדדי רווח/מנה.',
        welch: '<b>Welch t</b> משווה ממוצעים בין שתי קבוצות בלתי תלויות ואינו מניח שוויון שונויות. נדרשים מדד תוצאה ברווח/מנה, שתי קבוצות שנבחרו במפורש, עצמאות ובחינת התפלגות/חריגים. חלופה: Mann–Whitney לנתונים סדריים או כשהשוואת דרגות מתאימה.',
        mannwhitney: '<b>Mann–Whitney U</b> משווה דירוגים בין שתי קבוצות בלתי תלויות. הוא אינו מבחן לחציונים בלבד. נדרשים קידוד סדרי תקף ושתי קבוצות מפורשות; ערך p מקורב מוצג רק כאשר יש לפחות 10 מקרים שלמים בכל קבוצה. חלופה: Welch כשמתאים להשוואת ממוצעים.',
    };
    return (docs[method] || 'בחרו שיטה כדי לקרוא את מטרתה, התנאים, החלופה והמגבלות. המערכת לא בוחרת מבחן אוטומטית.');
}
function statisticsGuidedAnalysisPanel() {
    const vars = statisticsDraft.variableMap || [], quant = vars
        .map((m, index) => ({ index, name: m.name, scale: m.scale }))
        .filter((x) => ['interval', 'ratio', 'ordinal'].includes(x.scale)), groupVars = vars
        .map((m, index) => ({ index, name: m.name, scale: m.scale }))
        .filter((x) => ['nominal', 'ordinal'].includes(x.scale)), groupMap = new Map();
    const gi = Number(statisticsDraft.groupIndex);
    if (Number.isInteger(gi) && vars[gi])
        for (const row of statisticsDraft.rows) {
            const v = String(row[gi] ?? '').trim();
            if (v)
                groupMap.set(v, (groupMap.get(v) || 0) + 1);
        }
    const groups = [...groupMap.keys()].sort((a, b) => a.localeCompare(b, 'he'));
    return ('<section class="statistics-results statistics-guided"><div class="sectionhead"><div><h3>ניתוח מונחה — בחירת החוקר</h3><p class="muted">אין המלצה אוטומטית ואין הרצה לפי מספר משתנים בלבד. בחרו שאלה, משתנים ושיטה לאחר בדיקת המיפוי.</p></div><span class="statistics-pill">חישוב מקומי · בקשת משתמש</span></div><label class="statistics-guided-question">שאלת מחקר / השערה לניתוח<input id="statistics-analysis-question" value="' +
        esc(statisticsDraft.analysisQuestion) +
        '" placeholder="נסחו איזו השוואה או זיקה תיבדק" oninput="statisticsDraft.analysisQuestion=this.value;statisticsDraft.inferenceResult=null"></label><div class="statistics-guided-grid"><label>שיטה<select id="statistics-method" onchange="setStatisticsAnalysisChoice(\'statistics-method\',this.value)"><option value="">בחירה ידנית — לא נקבעה שיטה</option>' +
        [
            ['pearson', 'Pearson — קשר לינארי'],
            ['spearman', 'Spearman — קשר מונוטוני / סדרי'],
            ['welch', 'Welch t — שתי קבוצות בלתי תלויות'],
            ['mannwhitney', 'Mann–Whitney U — שתי קבוצות בלתי תלויות'],
        ]
            .map(([v, l]) => '<option value="' +
            v +
            '" ' +
            (statisticsDraft.method === v ? 'selected' : '') +
            '>' +
            l +
            '</option>')
            .join('') +
        '</select></label>' +
        statisticsVariableSelect('statistics-x', statisticsDraft.analysisX, 'משתנה X / קבוצה 1', quant) +
        ' ' +
        statisticsVariableSelect('statistics-y', statisticsDraft.analysisY, 'משתנה Y / תוצאה', quant) +
        ' ' +
        statisticsVariableSelect('statistics-group', statisticsDraft.groupIndex, 'משתנה קבוצה', groupVars) +
        '</div>' +
        (['welch', 'mannwhitney'].includes(statisticsDraft.method)
            ? '<div class="statistics-guided-grid statistics-group-values"><label>ערך קבוצה א׳<select id="statistics-group-a" onchange="setStatisticsAnalysisChoice(\'statistics-group-a\',this.value)"><option value="">בחרו קבוצה</option>' +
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
                '</select></label><label>ערך קבוצה ב׳<select id="statistics-group-b" onchange="setStatisticsAnalysisChoice(\'statistics-group-b\',this.value)"><option value="">בחרו קבוצה</option>' +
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
        '<div id="statistics-method-help" class="statistics-method-explanation">' +
        statisticsMethodExplanation(statisticsDraft.method) +
        '</div><label class="statistics-analysis-confirm"><input type="checkbox" ' +
        (statisticsDraft.assumptionsAcknowledged ? 'checked' : '') +
        ' onchange="statisticsDraft.assumptionsAcknowledged=this.checked;statisticsDraft.inferenceResult=null"> קראתי את תנאי השיטה; הם טרם נבדקו אוטומטית ואבדוק אותם לפני פרשנות.</label><button type="button" class="primary" ' +
        (!statisticsDraft.method ? 'disabled' : '') +
        ' onclick="runGuidedStatistics()">חישוב לפי הבחירה שלי</button><p class="statistics-caution">הנתונים אינם משתנים. החישוב משתמש רק במקרים שלמים עבור המשתנים שנבחרו; אין השלמה או מחיקה של רשומות. אין להסיק סיבתיות מתוצאה תצפיתית.</p>' +
        (statisticsDraft.inferenceResult ? statisticsInferenceHtml(statisticsDraft.inferenceResult) : '') +
        '</section>');
}
function statisticsInferenceHtml(r) {
    if (r.error)
        return '<div class="statistics-inference-output"><b>החישוב לא בוצע</b><p>' + esc(r.error) + '</p></div>';
    const nInfo = r.method === 'welch'
        ? 'n₁ = ' + r.stats.n1 + ' · n₂ = ' + r.stats.n2
        : r.method === 'mannwhitney'
            ? 'n₁ = ' + r.stats.n1 + ' · n₂ = ' + r.stats.n2
            : 'n = ' + r.stats.n;
    let stats = '';
    if (r.method === 'pearson')
        stats =
            'r = ' +
                statNum(r.stats.r) +
                (r.stats.t === null
                    ? ' · קשר מושלם במדגם; t אינו מוגדר'
                    : ' · t(' + statNum(r.stats.df) + ') = ' + statNum(r.stats.t));
    else if (r.method === 'spearman')
        stats =
            'ρ = ' +
                statNum(r.stats.rho) +
                (r.stats.t === null
                    ? ' · קשר מושלם במדגם; t אינו מוגדר'
                    : ' · קירוב t, df = ' + statNum(r.stats.df));
    else if (r.method === 'welch')
        stats =
            'הפרש ממוצעים (ב׳ − א׳) = ' +
                statNum(r.stats.difference) +
                ' · t(' +
                statNum(r.stats.df) +
                ') = ' +
                statNum(r.stats.t) +
                ' · Hedges g = ' +
                statNum(r.stats.hedgesG);
    else
        stats =
            'U = ' +
                statNum(r.stats.U) +
                ' · AUC = ' +
                statNum(r.stats.auc) +
                ' · Cliff’s δ = ' +
                statNum(r.stats.cliffsDelta);
    const p = r.stats.p === null
        ? 'ערך p לא מוצג: נדרשת שיטה מדויקת או מדגם גדול יותר'
        : (r.stats.p < 0.001 ? 'p < .001' : 'p = ' + statNum(r.stats.p)) +
            ' ' +
            (r.stats.pApproximate ? '(קירוב)' : '');
    const ci = r.stats.ci
        ? '<p>' +
            (r.method === 'welch' ? 'רווח סמך 95% להפרש ממוצעים' : 'רווח סמך 95% למתאם Pearson') +
            ': [' +
            statNum(r.stats.ci[0]) +
            ', ' +
            statNum(r.stats.ci[1]) +
            ']</p>'
        : r.method === 'spearman' || r.method === 'mannwhitney'
            ? '<p>רווח סמך לאפקט אינו מחושב בגרסה זו.</p>'
            : '';
    return ('<div class="statistics-inference-output"><b>חישוב בוצע לבקשת המשתמש · ' +
        esc(r.methodLabel) +
        '</b><p>' +
        esc(r.question) +
        '</p><p>' +
        esc(r.xName + (r.yName ? ' × ' + r.yName : '')) +
        (r.groupName
            ? ' · ' +
                esc(r.groupName +
                    ': ' +
                    r.groupA +
                    ' מול ' +
                    r.groupB)
            : '') +
        '</p><p>' +
        nInfo +
        ' · ' +
        r.missing +
        ' מקרים חסרים במשתנים שנבחרו</p><p>' +
        stats +
        ' · ' +
        p +
        '</p>' +
        ci +
        '<small>תנאי השיטה, קידוד, חריגים, מבנה המדגם ומגבלות ההסקה דורשים בדיקת חוקר. אין פרשנות אוטומטית של מובהקות או סיבתיות. מנוע ' +
        esc(r.engineVersion) +
        ' · ' +
        esc(r.dataFileName || 'קובץ מקומי שלא נשמר עדיין') +
        '</small>' +
        (statisticsDraft.savedFileId
            ? '<button type="button" onclick="saveStatisticsInferenceResult()">שמירת החישוב והיומן במאמר</button>'
            : '<small>לשמירת התוצאה במאמר יש לשמור תחילה את קובץ הנתונים.</small>') +
        '</div>');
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
        return 'לא זמין';
    const n = f[0][1];
    return n < 2
        ? 'אין שכיח יחיד'
        : f
            .filter(([, count]) => count === n)
            .map(([v]) => v)
            .join(' / ') +
            ' (' +
            n +
            ' תשובות)';
}
function statisticsDescriptiveSummary(c, m, index) {
    if (m.scale === 'ordinal') {
        const values = statisticsMappedValues(index, true)
            .filter(Number.isFinite)
            .sort((a, b) => a - b);
        return values.length
            ? '<b>חציון ' +
                statNum(StatisticsEngine.quantile(values, 0.5)) +
                '</b><br>שכיח ' +
                statisticsModeLabel(c) +
                '<br>Q1 ' +
                statNum(StatisticsEngine.quantile(values, 0.25)) +
                ' · Q3 ' +
                statNum(StatisticsEngine.quantile(values, 0.75)) +
                ' · IQR ' +
                statNum(StatisticsEngine.quantile(values, 0.75) - StatisticsEngine.quantile(values, 0.25))
            : 'לא חושבו מדדים סדריים: יש להגדיר סולם וקידוד מפורש לערכים.';
    }
    if (c.type === 'numeric')
        return ('<b>ממוצע ' +
            statNum(c.mean) +
            ' · חציון ' +
            statNum(c.median) +
            '</b><br>שכיח ' +
            statisticsModeLabel(c) +
            '<br>טווח ' +
            statNum(c.range) +
            ' (' +
            statNum(c.min) +
            '–' +
            statNum(c.max) +
            ')<br>שונות מדגמית ' +
            (c.variance === null ? 'לא זמינה' : statNum(c.variance)) +
            ' · סטיית תקן ' +
            (c.sd === null ? 'לא זמינה' : statNum(c.sd)) +
            (m.scale === 'interval' || m.scale === 'ratio'
                ? ''
                : '<br><small>יש לאשר סולם רווח/מנה לפני פירוש הממוצע והשונות.</small>'));
    return '<b>שכיח ' + statisticsModeLabel(c) + '</b>';
}
function statisticsResultNumber(value, digits = 3) {
    return Number.isFinite(value)
        ? value.toLocaleString('he-IL', { maximumFractionDigits: digits })
        : 'לא זמין';
}
function runGuidedStatistics() {
    const d = statisticsDraft, m = d.method, x = Number(d.analysisX), y = Number(d.analysisY), maps = d.variableMap || [];
    if (!m) {
        d.inferenceResult = { error: 'בחרו שיטה במפורש.' };
        renderBody();
        return;
    }
    if (!d.analysisQuestion.trim()) {
        d.inferenceResult = { error: 'נסחו את שאלת המחקר או ההשערה שהחישוב אמור לבחון.' };
        renderBody();
        return;
    }
    if (!d.assumptionsAcknowledged) {
        d.inferenceResult = { error: 'יש לאשר שקראתם את תנאי השיטה והבנתם שהם עדיין טעונים בדיקה.' };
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
                throw Error('אחד הפריטים סומן כהפוך. המערכת אינה הופכת פריטים אוטומטית; בנו עמודה מתוקנת ומתועדת לפני החישוב.');
            if (m === 'pearson' &&
                (!['interval', 'ratio'].includes(xm.scale) || !['interval', 'ratio'].includes(ym.scale)))
                throw Error('Pearson זמין רק לאחר מיפוי מפורש של שני משתני רווח/מנה. קודים וליקרט לא יפורשו אוטומטית.');
            if (ordinal &&
                (!['ordinal', 'interval', 'ratio'].includes(xm.scale) ||
                    !['ordinal', 'interval', 'ratio'].includes(ym.scale)))
                throw Error('Spearman דורש מיפוי סדרי, רווח או מנה לשני המשתנים.');
            const xv = statisticsMappedValues(x, ordinal), yv = statisticsMappedValues(y, ordinal), pairs = xv.map((v, i) => [v, yv[i]]).filter((p) => p.every(Number.isFinite));
            missing = d.rows.length - pairs.length;
            if (pairs.length < 4)
                throw Error('נדרשות לפחות ארבעה זוגות שלמים לאחר הקידוד המפורש.');
            stats =
                m === 'pearson'
                    ? StatisticsEngine.pearson(pairs.map((p) => p[0]), pairs.map((p) => p[1]))
                    : StatisticsEngine.spearman(pairs.map((p) => p[0]), pairs.map((p) => p[1]));
            xName = xm.name;
            yName = ym.name;
            label = m === 'pearson' ? 'Pearson r' : 'Spearman ρ';
            if (m === 'spearman')
                stats.pApproximate = true;
        }
        else {
            if (!Number.isInteger(y) || !Number.isInteger(Number(d.groupIndex)))
                throw Error('בחרו משתנה תוצאה ומשתנה קבוצה.');
            const gi = Number(d.groupIndex), ym = maps[y], gm = maps[gi];
            if (y === gi)
                throw Error('משתנה התוצאה ומשתנה הקבוצה חייבים להיות שונים.');
            if (ym.reversed === true)
                throw Error('הפריט סומן כהפוך. המערכת אינה הופכת פריטים אוטומטית; בנו עמודה מתוקנת ומתועדת לפני החישוב.');
            if (!['nominal', 'ordinal'].includes(gm.scale))
                throw Error('מיפו את משתנה הקבוצה כשמי או סדרי.');
            if (!d.groupA || !d.groupB || d.groupA === d.groupB)
                throw Error('בחרו שתי קבוצות שונות במפורש.');
            if (m === 'welch' && !['interval', 'ratio'].includes(ym.scale))
                throw Error('Welch t דורש תוצאה שמופתה במפורש בסולם רווח/מנה.');
            if (m === 'mannwhitney' && !['ordinal', 'interval', 'ratio'].includes(ym.scale))
                throw Error('Mann–Whitney דורש תוצאה סדרית, רווח או מנה וקידוד תקף.');
            const values = statisticsMappedValues(y, m === 'mannwhitney'), a = [], b = [];
            let complete = 0;
            d.rows.forEach((row, i) => {
                const g = String(row[gi] ?? '').trim(), v = values[i];
                if ((g === d.groupA || g === d.groupB) && Number.isFinite(v)) {
                    complete++;
                    (g === d.groupA ? a : b).push(v);
                }
            });
            missing =
                d.rows.filter((row) => {
                    const g = String(row[gi] ?? '').trim();
                    return g === d.groupA || g === d.groupB;
                }).length - complete;
            if (a.length < 2 || b.length < 2)
                throw Error('לאחר סינון למקרים שלמים דרושות לפחות שתי תצפיות בכל אחת משתי הקבוצות.');
            stats = m === 'welch' ? StatisticsEngine.welch(a, b) : StatisticsEngine.mannWhitney(a, b);
            if (m === 'mannwhitney') {
                stats.p = stats.n1 >= 10 && stats.n2 >= 10 ? stats.pApprox : null;
                stats.pApproximate = stats.p !== null;
            }
            groupName = gm.name;
            groupA = d.groupA;
            groupB = d.groupB;
            yName = ym.name;
            label = m === 'welch' ? 'Welch t לשתי קבוצות עצמאיות' : 'Mann–Whitney U';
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
            engineVersion: 'Research Statistics Engine 1.0',
            calculatedAt: now(),
        };
    }
    catch (e) {
        d.inferenceResult = { error: e.message };
    }
    renderBody();
}
async function saveStatisticsMapping() {
    const d = statisticsDraft;
    if (!d.paperId || !d.savedFileId) {
        toast('שמרו תחילה את קובץ הנתונים למאמר');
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
        toast('מפת המשתנים נשמרה במאמר ובקובץ הנתונים');
    }
    catch (e) {
        toast('שמירת המיפוי נכשלה: ' + e.message, true);
    }
}
async function saveStatisticsInferenceResult() {
    const r = statisticsDraft.inferenceResult;
    if (!r || r.error || !r.paperId || !r.fileId) {
        toast('אין חישוב תקין לשמירה. שמרו תחילה את קובץ הנתונים.');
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
        toast('החישוב, טיוטת הדיווח והחלטות הניתוח נשמרו במאמר');
    }
    catch (e) {
        toast('שמירת התוצאה נכשלה: ' + e.message, true);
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
statisticsPreview = function () {
    const q = statisticsDraft.quality, headers = statisticsDraft.headers, rows = statisticsDraft.rows, an = statisticsDraft.analysis;
    if (!q || !an)
        return '';
    return ('<div class="statistics-preview"><div class="statistics-metrics"><div><b>' +
        q.rowCount +
        '</b><span>תצפיות / שורות</span></div><div><b>' +
        q.columnCount +
        '</b><span>משתנים / עמודות</span></div><div><b>' +
        q.blankCells +
        '</b><span>ערכים חסרים</span></div><div><b>' +
        q.duplicateRows +
        '</b><span>שורות זהות — לבדיקה</span></div></div><section class="statistics-results"><div class="sectionhead"><div><h3>מדדים תיאוריים קיימים</h3><p class="muted">תיאור הנתונים בלבד; הסולם לא נקבע אוטומטית.</p></div><span class="statistics-pill">חישוב מקומי</span></div><div class="statistics-table-wrap statistics-results-table"><table><thead><tr><th>משתנה</th><th>סוג משתנה</th><th>סולם שתועד</th><th>תשובות תקינות</th><th>חסרים</th><th>ייחודיים</th><th>סיכום תיאורי / שכיחויות</th></tr></thead><tbody>' +
        an.variables
            .map((c, i) => {
            const m = statisticsDraft.variableMap?.[i] || {};
            const summary = statisticsDescriptiveSummary(c, m, i);
            return ('<tr><td>' +
                esc(c.name) +
                '</td><td>' +
                (c.type === 'numeric' ? 'מספרי' : 'קטגוריאלי / טקסט') +
                '</td><td>' +
                esc(statisticsScaleOptions.find((x) => x[0] === m.scale)?.[1] || 'טרם הוגדר') +
                '</td><td>' +
                c.n +
                '</td><td>' +
                c.missing +
                '</td><td>' +
                c.unique +
                '</td><td>' +
                summary +
                '<details class="statistics-frequencies"><summary>התפלגות ערכים</summary><div>' +
                statisticFrequencyHtml(c) +
                '</div>' +
                (c.unique > (c.frequencies || []).length
                    ? '<small>מוצגים הערכים השכיחים הראשונים בלבד.</small>'
                    : '') +
                '</details></td></tr>');
        })
            .join('') +
        '</tbody></table></div><p class="muted">אחוז חסרים בטבלה כולה: ' +
        statNum(an.missingPct) +
        '%. הנתונים המקוריים נשארים ללא שינוי.</p></section>' +
        statisticsMappingPanel() +
        '<div id="statistics-guided-slot">' +
        statisticsGuidedAnalysisPanel() +
        '</div><div class="statistics-table-wrap"><table><thead><tr>' +
        headers
            .slice(0, 8)
            .map((h) => '<th>' + esc(h) + '</th>')
            .join('') +
        '</tr></thead><tbody>' +
        rows
            .slice(0, 4)
            .map((r) => '<tr>' +
            r
                .slice(0, 8)
                .map((v) => '<td>' + esc(v || '—') + '</td>')
                .join('') +
            '</tr>')
            .join('') +
        '</tbody></table></div><details class="statistics-blanks"><summary>חסרים לפי עמודה</summary><div>' +
        q.blankByColumn
            .filter((x) => x.count)
            .map((x) => '<span>' + esc(x.name) + ': ' + x.count + '</span>')
            .join('') +
        '</div></details><div class="statistics-save-row"><label class="field">תיאור קצר של הקובץ (רשות)<input id="statistics-label" maxlength="120" placeholder="למשל: נתוני שאלון לפני ניקוי"></label><button type="button" class="primary" onclick="saveResearchCsv()" ' +
        (!statisticsDraft.paperId || !statisticsDraft.file ? 'disabled' : '') +
        '>' +
        (statisticsDraft.savedFileId ? 'קובץ המקור נשמר' : 'שמירת קובץ המקור למאמר') +
        '</button></div></div>');
};
statisticsPearsonPanel = statisticsGuidedAnalysisPanel;
const statisticsPreviewResearchBeforeGuided = previewResearchCsv;
previewResearchCsv = function (file) {
    const d = statisticsDraft;
    d.file = file || null;
    d.savedFileId = '';
    d.mappingKey = '';
    d.mappingSearch = '';
    d.parseError = '';
    d.quality = null;
    d.analysis = null;
    d.attachmentOnly = false;
    d.rows = [];
    d.headers = [];
    d.variableMap = [];
    d.inferenceResult = null;
    d.paperId = document.querySelector('#statistics-paper')?.value || d.paperId;
    if (!file) {
        renderBody();
        return;
    }
    if (!d.paperId) {
        d.parseError = 'בחרו תחילה מאמר שאליו ישויך הקובץ.';
        renderBody();
        return;
    }
    if (file.size > 50 * 1024 * 1024) {
        d.parseError = 'הקובץ גדול מ־50MB, מגבלת ההעלאה הקיימת באתר.';
        renderBody();
        return;
    }
    const isCsv = /\.csv$/i.test(file.name) || file.type === 'text/csv';
    if (!isCsv) {
        d.attachmentOnly = true;
        renderBody();
        return;
    }
    if (file.size > 20 * 1024 * 1024) {
        d.parseError = 'CSV לניתוח מוגבל ל־20MB. ניתן לשמור קובץ גדול יותר כחומר עזר.';
        renderBody();
        return;
    }
    const reader = new FileReader();
    reader.onload = () => {
        try {
            const parsed = parseResearchCsv(String(reader.result || '').replace(/^\uFEFF/, ''));
            d.headers = parsed.headers;
            d.rows = parsed.rows;
            d.quality = parsed.quality;
            d.analysis = analyzeResearchRows(parsed.headers, parsed.rows);
            initializeStatisticsMapping();
            d.parseError = '';
        }
        catch (e) {
            d.parseError = e.message;
        }
        renderBody();
    };
    reader.onerror = () => {
        d.parseError = 'לא ניתן היה לקרוא את הקובץ בדפדפן.';
        renderBody();
    };
    reader.readAsText(file, 'UTF-8');
};
saveResearchCsv = async function () {
    const d = statisticsDraft;
    if (!d.paperId || !d.file || !d.quality || !d.analysis) {
        toast('בחרו מאמר וקובץ CSV תקין');
        return;
    }
    const p = S.papers.find((x) => x.id === d.paperId);
    if (!p) {
        toast('המאמר שנבחר אינו קיים עוד. רעננו את המסך.', true);
        return;
    }
    const button = document.querySelector('.statistics-save-row button');
    if (button)
        button.disabled = true;
    try {
        const original = d.file;
        S = await api('/api/upload', {
            name: original.name,
            data: await asBase64(original),
            paperId: d.paperId,
            category: 'נתונים וניתוח',
            sensitive: false,
        });
        const f = S.files.find((x) => x.name === original.name && x.paperId === d.paperId && x.category === 'נתונים וניתוח');
        if (!f)
            throw Error('הקובץ הועלה אך לא נמצאה רשומת קובץ בחזרה מהשרת.');
        const label = document.querySelector('#statistics-label')?.value?.trim(), data = {
            id: uid(),
            type: 'statistics_dataset',
            paperId: d.paperId,
            fileId: f.id,
            fileName: original.name,
            title: label || original.name,
            approach: d.approach,
            rowCount: d.quality.rowCount,
            columnCount: d.quality.columnCount,
            blankCells: d.quality.blankCells,
            duplicateRows: d.quality.duplicateRows,
            blankByColumn: d.quality.blankByColumn,
            inspection: 'structural_and_descriptive_v1',
            updated: now(),
        };
        acceptSavedState(await queuedMutation('/api/save-record', { kind: 'analyses', data, baseline: {} }));
        d.savedFileId = f.id;
        d.file = null;
        d.mappingKey = statisticsMapKey();
        toast('קובץ המקור והבדיקה המבנית נשמרו במאמר ' + p.title);
        renderBody();
    }
    catch (e) {
        toast('שמירת הקובץ נכשלה: ' + e.message, true);
        if (button)
            button.disabled = false;
    }
};
const statisticsOpenSavedBeforeGuided = openSavedResearchData;
openSavedResearchData = async function (fileId) {
    statisticsDraft.variableMap = [];
    statisticsDraft.mappingKey = '';
    statisticsDraft.inferenceResult = null;
    await statisticsOpenSavedBeforeGuided(fileId);
    if (statisticsDraft.analysis) {
        initializeStatisticsMapping();
        renderBody();
    }
};
const statisticsPageBeforeGuided = statisticsPage;
statisticsPage = function () {
    let html = statisticsPageBeforeGuided();
    return html.replace('חישובי מדדים והסקה — לא זמינים במסך זה', 'ANOVA, ANCOVA, מודלים חוזרים/מעורבים, חי־בריבוע, רגרסיה, מהימנות וניתוח גורמים — עדיין לא זמינים לחישוב; ניתן לתכנן אותם בעוזר השיטות.');
};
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
statisticsInferenceHtml = function (r) {
    if (r.error)
        return '<div class="statistics-inference-output"><b>החישוב לא בוצע</b><p>' + esc(r.error) + '</p></div>';
    const fmt = (v, d = 3) => statisticsResultNumber(v, d), nInfo = ['welch', 'mannwhitney'].includes(r.method)
        ? 'n₁ = ' + r.stats.n1 + ' · n₂ = ' + r.stats.n2
        : 'n = ' + r.stats.n;
    let statistic = '';
    if (r.method === 'pearson')
        statistic =
            'r = ' +
                fmt(r.stats.r) +
                (r.stats.t === null
                    ? ' · קשר מושלם במדגם; t אינו מוגדר'
                    : ' · t(' + fmt(r.stats.df) + ') = ' + fmt(r.stats.t));
    else if (r.method === 'spearman')
        statistic =
            'ρ = ' +
                fmt(r.stats.rho) +
                (r.stats.t === null
                    ? ' · קשר מושלם במדגם; t אינו מוגדר'
                    : ' · קירוב t, df = ' + fmt(r.stats.df));
    else if (r.method === 'welch')
        statistic =
            'הפרש ממוצעים (ב׳ − א׳) = ' +
                fmt(r.stats.difference) +
                ' · t(' +
                fmt(r.stats.df) +
                ') = ' +
                fmt(r.stats.t) +
                ' · Hedges g = ' +
                fmt(r.stats.hedgesG);
    else
        statistic =
            'U = ' +
                fmt(r.stats.U) +
                ' · AUC = ' +
                fmt(r.stats.auc) +
                ' · Cliff’s δ = ' +
                fmt(r.stats.cliffsDelta);
    const p = r.stats.p === null
        ? 'ערך p לא מוצג: קירוב נורמלי אינו מדווח כשיש פחות מ־10 מקרים לקבוצה'
        : r.stats.p < 0.001
            ? 'p < .001' + (r.stats.pApproximate ? ' (קירוב)' : '')
            : 'p = ' +
                fmt(r.stats.p, 4) +
                (r.stats.pApproximate ? ' (קירוב)' : '') +
                ' · דו־צדדי';
    const ci = r.stats.ci
        ? '<p>' +
            (r.method === 'welch'
                ? 'רווח סמך 95% להפרש ממוצעים'
                : 'רווח סמך 95% למתאם Pearson, בקירוב Fisher-z') +
            ': [' +
            fmt(r.stats.ci[0]) +
            ', ' +
            fmt(r.stats.ci[1]) +
            ']</p>'
        : ['spearman', 'mannwhitney'].includes(r.method)
            ? '<p>רווח סמך לאפקט אינו מחושב בגרסה זו.</p>'
            : '';
    return ('<div class="statistics-inference-output"><b>חישוב בוצע לבקשת המשתמש · ' +
        esc(r.methodLabel) +
        '</b><p>' +
        esc(r.question) +
        '</p><p>' +
        esc(r.xName + (r.yName ? ' × ' + r.yName : '')) +
        (r.groupName
            ? ' · ' +
                esc(r.groupName +
                    ': ' +
                    r.groupA +
                    ' מול ' +
                    r.groupB)
            : '') +
        '</p><p>' +
        nInfo +
        ' · ' +
        r.missing +
        ' מקרים חסרים במשתנים שנבחרו</p><p>' +
        statistic +
        ' · ' +
        p +
        '</p>' +
        ci +
        '<small>תנאי השיטה, קידוד, חריגים, מבנה המדגם ומגבלות ההסקה דורשים בדיקת חוקר. אין פרשנות אוטומטית של מובהקות או סיבתיות. מנוע ' +
        esc(r.engineVersion) +
        ' · ' +
        esc(r.dataFileName || 'קובץ מקומי שלא נשמר עדיין') +
        '</small>' +
        (statisticsDraft.savedFileId
            ? '<button type="button" onclick="saveStatisticsInferenceResult()">שמירת החישוב והיומן במאמר</button>'
            : '<small>לשמירת התוצאה במאמר יש לשמור תחילה את קובץ הנתונים.</small>') +
        '</div>');
};
// Researcher-selected one-way ANOVA and editable, data-linked prose drafts.
const statisticsMethodExplanationBeforeAnova = function (method) {
    const docs = {
        pearson: '<b>Pearson r</b> בודק קשר לינארי בין שני מדדי רווח/מנה. נדרשים מיפוי מפורש, בדיקת פיזור, חריגים ועצמאות. חלופה: Spearman לקשר מונוטוני או סדרי. קשר אינו סיבתיות.',
        spearman: '<b>Spearman ρ</b> בודק קשר מונוטוני על בסיס דירוגים ומתאים גם לנתונים סדריים לאחר קידוד מפורש. בדקו מונוטוניות ועצמאות; ערך p הוא קירוב. חלופה: Pearson לקשר לינארי במדדי רווח/מנה.',
        welch: '<b>Welch t</b> משווה ממוצעים בין שתי קבוצות בלתי תלויות ואינו מניח שוויון שונויות. נדרשים תוצאה ברווח/מנה, עצמאות ובחינת התפלגות וחריגים. חלופה: Mann–Whitney כאשר השוואת דירוגים מתאימה.',
        mannwhitney: '<b>Mann–Whitney U</b> משווה דירוגים בין שתי קבוצות בלתי תלויות; הוא אינו מבחן לחציונים בלבד. נדרשים קידוד תקף ובחירה מפורשת של שתי קבוצות. חלופה: Welch כשמתאים להשוואת ממוצעים.',
    };
    return docs[method] || 'בחרו שיטה כדי לקרוא את מטרתה, התנאים והמגבלות. המערכת אינה בוחרת מבחן אוטומטית.';
};
statisticsMethodExplanation = function (method) {
    return method === 'anova'
        ? '<b>ANOVA חד־כיוונית</b> משווה ממוצעי תוצאה בין שלוש קבוצות בלתי תלויות או יותר. נדרשים משתנה תוצאה ברווח/מנה, קבוצה שמית/סדרית, תצפיות עצמאיות ובדיקת חריגים, נורמליות ושוויון שונויות. כששוויון השונויות אינו סביר, יש לשקול Welch ANOVA או Kruskal–Wallis. לא מבוצעות בדיקות המשך, ולכן תוצאה כוללת אינה מזהה אילו זוגות קבוצות שונים.'
        : statisticsMethodExplanationBeforeAnova(method);
};
statisticsGuidedAnalysisPanel = function () {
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
    return ('<section class="statistics-results statistics-guided"><div class="sectionhead"><div><h3>ניתוח לפי שאלת המחקר</h3><p class="muted">המערכת מחשבת תיאורית עם קליטת CSV. מבחן הסקה מחושב רק לאחר בחירה מפורשת ובדיקת המיפוי.</p></div><span class="statistics-pill">חישוב מקומי</span></div><label class="statistics-guided-question">שאלת מחקר / השערה<input id="statistics-analysis-question" value="' +
        esc(statisticsDraft.analysisQuestion) +
        '" placeholder="איזו השוואה או זיקה תיבדק?" oninput="statisticsDraft.analysisQuestion=this.value;statisticsDraft.inferenceResult=null"></label><div class="statistics-guided-grid"><label>מבחן<select id="statistics-method" onchange="setStatisticsAnalysisChoice(\'statistics-method\',this.value)"><option value="">בחרו מבחן במפורש</option>' +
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
            l +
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
            ? '<div class="statistics-guided-grid statistics-group-values"><label>קבוצה א׳<select id="statistics-group-a" onchange="setStatisticsAnalysisChoice(\'statistics-group-a\',this.value)"><option value="">בחרו קבוצה</option>' +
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
                '</select></label><label>קבוצה ב׳<select id="statistics-group-b" onchange="setStatisticsAnalysisChoice(\'statistics-group-b\',this.value)"><option value="">בחרו קבוצה</option>' +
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
        ' onchange="statisticsDraft.assumptionsAcknowledged=this.checked;statisticsDraft.inferenceResult=null"> קראתי את תנאי השיטה; ההנחות לא נבדקו אוטומטית.</label><button type="button" class="primary" ' +
        (!statisticsDraft.method ? 'disabled' : '') +
        ' onclick="runGuidedStatistics()">חשב לפי הבחירה שלי</button><p class="statistics-caution">אין שינוי בקובץ המקור או השלמת נתונים. אין להסיק סיבתיות מתוצאה תצפיתית. ANOVA אינה כוללת בדיקות המשך.</p>' +
        (statisticsDraft.inferenceResult ? statisticsInferenceHtml(statisticsDraft.inferenceResult) : '') +
        '</section>');
};
runGuidedStatistics = function () {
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
    renderBody();
};
function statisticsDraftParagraph(r) {
    const f = (v) => statisticsResultNumber(v, 2), p = r.stats.p === null
        ? 'לא חושב ערך p'
        : r.stats.p < 0.001
            ? 'p < .001'
            : 'p = ' + statisticsResultNumber(r.stats.p, 3);
    if (r.method === 'anova')
        return ('נערכה ANOVA חד־כיוונית לבחינת הבדלים ב־' +
            r.yName +
            ' בין קבוצות ' +
            r.groupName +
            ' במסגרת השאלה: ' +
            r.question +
            '. הממוצעים וסטיות התקן היו: ' +
            r.stats
                .groups.map((g) => g.name + ' (n = ' + g.n + ', M = ' + f(g.mean) + ', SD = ' + f(g.sd) + ')')
                .join('; ') +
            '. התוצאה הכוללת: F(' +
            r.stats.dfBetween +
            ', ' +
            r.stats.dfWithin +
            ') = ' +
            f(r.stats.F) +
            ', ' +
            p +
            ', η² = ' +
            f(r.stats.etaSquared) +
            '. התוצאה מתייחסת להשוואה הכוללת ואינה מזהה אילו זוגות קבוצות שונים; לא בוצעו בדיקות המשך. יש לבדוק עצמאות, התפלגות ושוויון שונויות לפני פרשנות.');
    if (r.method === 'welch')
        return ('לצורך בחינת השאלה ' +
            r.question +
            ' הושוו ממוצעי ' +
            r.yName +
            ' בין ' +
            r.groupName +
            ' (' +
            r.groupA +
            ' ו־' +
            r.groupB +
            ') באמצעות מבחן t של Welch. בקבוצה א׳: n = ' +
            r.stats.n1 +
            ', M = ' +
            f(r.stats.mean1) +
            '; בקבוצה ב׳: n = ' +
            r.stats.n2 +
            ', M = ' +
            f(r.stats.mean2) +
            '. הפרש הממוצעים (ב׳ פחות א׳) היה ' +
            f(r.stats.difference) +
            ', t(' +
            f(r.stats.df) +
            ') = ' +
            f(r.stats.t) +
            ', ' +
            p +
            '. נדרשת בדיקת הנחות ותכנון המדגם לפני מסקנה.');
    if (r.method === 'mannwhitney')
        return ('לצורך בחינת השאלה ' +
            r.question +
            ' הושוו דירוגי ' +
            r.yName +
            ' בין ' +
            r.groupName +
            ' (' +
            r.groupA +
            ' ו־' +
            r.groupB +
            ') באמצעות Mann–Whitney U: U = ' +
            f(r.stats.U) +
            ', ' +
            p +
            ', n₁ = ' +
            r.stats.n1 +
            ', n₂ = ' +
            r.stats.n2 +
            '. זהו מבחן דירוגים ולא מבחן לחציונים בלבד. נדרשת בדיקת התאמת המבחן, מבנה המדגם והנחותיו לפני מסקנה.');
    if (r.method === 'pearson')
        return ('נבחן הקשר הלינארי בין ' +
            r.xName +
            ' לבין ' +
            r.yName +
            ' בהתאם לשאלה ' +
            r.question +
            '. במדגם של n = ' +
            r.stats.n +
            ', נמצא r = ' +
            f(r.stats.r) +
            ', ' +
            p +
            '. המתאם מתאר קשר ואינו מעיד על סיבתיות; יש לבחון פיזור, חריגים והנחות.');
    if (r.method === 'spearman')
        return ('נבחן קשר מונוטוני בין ' +
            r.xName +
            ' לבין ' +
            r.yName +
            ' בהתאם לשאלה ' +
            r.question +
            '. במדגם של n = ' +
            r.stats.n +
            ', נמצא ρ = ' +
            f(r.stats.rho) +
            ', ' +
            p +
            ' (ערך p מקורב). המתאם אינו מעיד על סיבתיות ויש לפרשו לאור הקידוד ותכנון המדגם.');
    return '';
}
window.copyStatisticsDraftParagraph = async function () {
    const t = document.querySelector('#statistics-draft-paragraph');
    if (!t)
        return;
    try {
        await navigator.clipboard.writeText(t.value);
        toast('הפסקה הועתקה ללוח');
    }
    catch {
        t.select();
        document.execCommand('copy');
        toast('הפסקה הועתקה ללוח');
    }
};
statisticsInferenceHtml = function (r) {
    if (r.error)
        return '<div class="statistics-inference-output"><b>החישוב לא בוצע</b><p>' + esc(r.error) + '</p></div>';
    const p = statisticsDraftParagraph(r), nInfo = r.method === 'anova'
        ? 'N = ' + r.stats.N + ' · ' + r.stats.k + ' קבוצות'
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
        ? 'ערך p לא חושב'
        : r.stats.p < 0.001
            ? 'p < .001'
            : 'p = ' + statisticsResultNumber(r.stats.p, 4);
    return ('<div class="statistics-inference-output"><b>חישוב לפי בחירת החוקר · ' +
        esc(r.methodLabel) +
        '</b><p>' +
        esc(r.question) +
        '</p><p>' +
        esc(r.yName + (r.xName ? ' · ' + r.xName : '')) +
        (r.groupName ? ' · ' + esc(r.groupName) : '') +
        '</p><p>' +
        nInfo +
        ' · ' +
        r.missing +
        ' ערכים חסרים במשתנים שנבחרו</p><p>' +
        detail +
        ' · ' +
        pv +
        (r.stats.pApproximate ? ' (קירוב)' : '') +
        '</p>' +
        (r.method === 'anova'
            ? '<p>ממוצעים לפי קבוצה: ' +
                r.stats
                    .groups.map((g) => esc(g.name) +
                    ' — n = ' +
                    g.n +
                    ', M = ' +
                    statisticsResultNumber(g.mean) +
                    ', SD = ' +
                    statisticsResultNumber(g.sd))
                    .join(' · ') +
                '</p><p>לא בוצעו בדיקות המשך. ANOVA רגילה מניחה שוויון שונויות ועצמאות; יש לבדוק הנחות ולשקול Welch ANOVA או Kruskal–Wallis בהתאם לתכנון ולנתונים.</p>'
            : '') +
        '<label class="statistics-draft-label">טיוטת פסקה להעתקה ולעריכה<textarea id="statistics-draft-paragraph" rows="5">' +
        esc(p) +
        '</textarea></label><button type="button" onclick="copyStatisticsDraftParagraph()">העתקת הפסקה</button><small>הטיוטה מתארת את החישוב בלבד. בדקו קידוד, הנחות, תכנון מדגם ומשמעות מחקרית לפני שילובה במאמר.</small>' +
        (statisticsDraft.savedFileId
            ? '<button type="button" onclick="saveStatisticsInferenceResult()">שמירת החישוב והיומן במאמר</button>'
            : '<small>לשמירת התוצאה יש לשמור תחילה את קובץ הנתונים.</small>') +
        '</div>');
};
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
                ', חציון = ' +
                statisticsResultNumber(StatisticsEngine.quantile(values, 0.5)) +
                '; שכיח: ' +
                mode);
            return;
        }
        const s = StatisticsEngine.meanSd(values), variance = s.n > 1 ? s.sd * s.sd : null;
        rows.push(m.name +
            ': n = ' +
            n +
            ', ממוצע = ' +
            statisticsResultNumber(s.mean) +
            ', סטיית תקן = ' +
            statisticsResultNumber(s.sd) +
            ', חציון = ' +
            statisticsResultNumber(s.median) +
            ', טווח = ' +
            statisticsResultNumber(s.min) +
            '–' +
            statisticsResultNumber(s.max) +
            ', שונות מדגמית = ' +
            statisticsResultNumber(variance) +
            '; שכיח: ' +
            mode);
    });
    return rows.length
        ? 'במדגם שנבדק התקבלו המדדים התיאוריים הבאים: ' +
            rows.slice(0, 8).join('; ') +
            '. המדדים חושבו למקרים תקינים בלבד לאחר מיפוי המשתנים; יש לאמת את סולם המדידה ואת אופן קידוד השאלון לפני דיווח.'
        : 'כדי להפיק פסקה תיאורית, יש למפות לפחות משתנה אחד במפורש כסולם סדרי או רווח/מנה. בפריטי שאלון טקסטואליים יש לתעד קידוד לפני החישוב.';
}
const statisticsPreviewBeforeDraftParagraph = statisticsPreview;
statisticsPreview = function () {
    const html = statisticsPreviewBeforeDraftParagraph();
    if (!html || !statisticsDraft.analysis)
        return html;
    return (html +
        '<section class="statistics-results statistics-draft-section"><div class="sectionhead"><div><h3>טיוטת פסקה תיאורית</h3><p class="muted">הפסקה נוצרת מהמשתנים שמופו במפורש. אפשר לערוך ולהעתיק אותה למאמר.</p></div><span class="statistics-pill">טיוטה לבדיקה</span></div><textarea id="statistics-descriptive-draft" rows="5">' +
        esc(statisticsDescriptiveDraftText()) +
        '</textarea><button type="button" onclick="copyStatisticsDescriptiveParagraph()">העתקת הפסקה</button></section>');
};
window.copyStatisticsDescriptiveParagraph = async function () {
    const t = document.querySelector('#statistics-descriptive-draft');
    if (!t)
        return;
    try {
        await navigator.clipboard.writeText(t.value);
        toast('הפסקה התיאורית הועתקה');
    }
    catch {
        t.select();
        document.execCommand('copy');
        toast('הפסקה התיאורית הועתקה');
    }
};
