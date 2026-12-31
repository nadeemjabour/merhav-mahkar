// Generated from tests/statistical-migration.test.cts by npm run compile.
'use strict';
Object.defineProperty(exports, "__esModule", { value: true });
const assert = require('node:assert/strict');
const test = require('node:test');
const vm = require('node:vm');
const x = [1, 2, 2, 4, 5, 7], y = [2, 1, 4, 4, 8, 6];
const cases = [
    ['meanSd', [1, null, '', undefined, '  ', '3', Infinity, 'a', NaN]],
    ['meanSd', []],
    ['meanSd', [5]],
    ['quantile', x, 0.25],
    ['quantile', [], 0.5],
    ['regularizedBeta', 0.13, 1.5, 2.7],
    ['twoTailedTP', 0, 8],
    ['twoTailedTP', Infinity, 2],
    ['tCritical', 12, 0.01],
    ['pearson', x, y],
    ['pearson', [1], [1, 2]],
    ['spearman', x, y],
    ['welch', x, y],
    ['welch', [1], y],
    ['mannWhitney', x, y],
    ['mannWhitney', [2, 2], [2, 2]],
    [
        'oneWayAnova',
        [
            { name: 'א', values: x },
            { name: 'ب', values: y },
            { name: 'C', values: [5, 1, 7] },
        ],
    ],
    ['oneWayAnova', []],
    [
        'chiSquare',
        [
            [12, 5],
            [7, 10],
        ],
    ],
    ['chiSquare', [[0]]],
    ['linearRegression', x, y],
    ['linearRegression', x, x],
    ['linearRegression', [1, 1, 1], [1, 2, 3]],
];
function result(engine, [name, ...values]) {
    try {
        return { value: engine[name](...values) };
    }
    catch (error) {
        return { error: error.name, message: error.message };
    }
}
test('unchanged statistics, errors, ties and missing-value behavior in Node and the page', () => {
    const original = require('../compat/statistics-engine.cjs');
    const active = require('../app/statistics-engine.cjs');
    const script = require('../app/render-workspace.cjs')().split('<script>')[1];
    const begin = script.indexOf('const StatisticsEngine = (() => {');
    const end = script.indexOf('return module.exports;\n})();', begin);
    assert.ok(begin >= 0 && end > begin);
    const browser = vm.runInNewContext(script.slice(begin, end) + 'return module.exports;\n})(); StatisticsEngine;');
    const before = structuredClone(cases);
    for (const entry of cases) {
        const expected = result(original, entry);
        assert.deepStrictEqual(result(active, entry), expected, entry[0]);
        assert.deepStrictEqual(structuredClone(result(browser, entry)), expected, entry[0]);
    }
    assert.deepEqual(Object.keys(active).sort(), [...new Set(cases.map((row) => row[0]))].sort());
    assert.deepEqual(cases, before);
});
async function scores(folder) {
    const source = require('node:fs').readFileSync(require.resolve('../' + folder + '/analysis-workbench.js'), 'utf8');
    const context = {
        window: {},
        document: {
            head: { append() { } },
            createElement: () => ({}),
            querySelector: () => null,
            querySelectorAll: () => [],
        },
        renderBody() { },
        go() { },
        clearTimeout() { },
        uiText: (s) => s,
        toast(s, error) {
            if (error)
                throw Error(s);
        },
        StatisticsEngine: require('../' + folder + '/statistics-engine.cjs'),
    };
    vm.runInNewContext(source, context);
    const w = context.window, state = w.analysisWorkbench;
    state.mapping = ['א', 'ب', 'C'].map((name) => ({
        name,
        scale: 'ordinal',
        coding: '1 = low; 5 = high',
        observedNums: [1, 2, 3, 4, 5],
        treat99Missing: true,
        scaleMin: 1,
        scaleMax: 5,
    }));
    state.rows = [
        ['1', 'high', '1'],
        ['2', '4', '3'],
        ['3', '3', '3'],
        ['5', 'low', '4'],
        ['99', '2', ''],
        ['', '1', '5'],
    ];
    state.measures = ['complete', 'partial'].map((missing) => ({
        name: missing,
        items: [0, 1, 2],
        reverse: [1],
        minimum: 2,
        rule: 'mean',
        missing,
    }));
    await w.analysisCalculate();
    w.analysisRunCronbach();
    return structuredClone({ scores: state.results, reliability: state.reliabilityResults });
}
test('workbench preserves coded responses, reverse scoring, missing rules and item reliability', async () => {
    const expected = await scores('compat');
    assert.deepEqual(expected.scores[0].scores, [1, 7 / 3, 3, 14 / 3, null, null]);
    assert.equal(expected.scores[1].scores.at(-1), 5);
    assert.equal(expected.reliability[0].validN, 4);
    assert.ok(Number.isFinite(expected.reliability[0].alpha));
    const active = await scores('app');
    // The confirmed 1–5 scale gives the original scores. Only the recorded range, settings and columns are new.
    for (const measure of active.scores) {
        assert.ok(measure.basis);
        delete measure.basis;
        assert.deepEqual(measure.itemColumns, [0, 1, 2]);
        delete measure.itemColumns;
        assert.deepEqual(measure.reverseColumns, [1]);
        delete measure.reverseColumns;
    }
    for (const measure of [...active.scores, ...active.reliability]) {
        assert.deepEqual(measure.reverseRanges, [[1, 5]]);
        delete measure.reverseRanges;
    }
    assert.deepEqual(active, expected);
});
function workbench(mapping, rows) {
    const errors = [], elements = [];
    const context = vm.createContext({
        window: {},
        document: {
            head: { append() { } },
            createElement() {
                elements.push({});
                return elements.at(-1);
            },
            querySelector: () => null,
            querySelectorAll: () => [],
        },
        renderBody() { },
        go() { },
        clearTimeout() { },
        uiText: String,
        uiFormat: (s, fields) => s.replace(/\{(\w+)\}/g, (_, key) => String(fields[key])),
        workspaceError: String,
        toast(message, error) {
            if (error)
                errors.push(message);
        },
        StatisticsEngine: require('../app/statistics-engine.cjs'),
    });
    const file = require.resolve('../app/analysis-workbench.js');
    vm.runInContext(require('node:fs').readFileSync(file, 'utf8'), context);
    Object.assign(context.window.analysisWorkbench, {
        rows,
        mapping: mapping.map((m, index) => ({ index, coding: '', observedNums: [], treat99Missing: false, ...m })),
    });
    return { window: context.window, state: context.window.analysisWorkbench, errors, elements };
}
test('reverse scoring follows the confirmed questionnaire scale, including text answers and 99', async () => {
    const labels = 'never,rarely,seldom,sometimes,often,usually,always'.split(',');
    const { window: w, state, errors } = workbench([
        { name: 'text', scale: 'ordinal', coding: labels.map((label, i) => `${i + 1} = ${label}`).join('; '), treat99Missing: true },
        { name: 'zero', scale: 'ordinal', coding: '0 = no', observedNums: [0, 1, 3] },
    ], [['never', '0'], ['usually', '1'], ['always', '3'], ['99', '3']]);
    state.measures = [0, 1].map((i) => ({
        name: 'm' + i, items: [i], reverse: [i], rule: 'mean', missing: 'complete', minimum: 1, stats: [],
    }));
    await w.analysisCalculate();
    assert.equal(state.results, null);
    assert.match(errors.pop(), /מינימום ומקסימום.*text/);
    Object.assign(state.mapping[0], { scaleMin: 1, scaleMax: 5 });
    Object.assign(state.mapping[1], { scaleMin: 0, scaleMax: 3 });
    await w.analysisCalculate();
    assert.equal(state.results, null);
    assert.match(errors.pop(), /6.*text.*1–5/);
    state.mapping[0].scaleMax = 7;
    await w.analysisCalculate();
    assert.deepEqual(errors, []);
    assert.deepEqual(structuredClone(state.results.map((r) => r.scores)), [[7, 2, 1, null], [3, 2, 0, 0]]);
    assert.deepEqual(structuredClone(state.results.map((r) => r.reverseRanges)), [[[1, 7]], [[0, 3]]]);
    // Two reversed items on a seven-point scale. Alpha is unchanged when both items are reversed.
    state.rows = [['1', '2'], ['4', '4'], ['7', '6'], ['5', '7']];
    Object.assign(state.mapping[1], { scaleMin: 1, scaleMax: 7 });
    const alpha = (reverse) => {
        state.measures = [{ name: 'm', items: [0, 1], reverse }];
        w.analysisRunCronbach();
        assert.equal(state.reliabilityResults[0].error, undefined);
        return state.reliabilityResults[0].alpha;
    };
    assert.ok(Math.abs(alpha([0, 1]) - alpha([])) < 1e-12);
    state.mapping[1].scaleMax = null;
    w.analysisRunCronbach();
    state.measures[0].reverse = [1];
    w.analysisRunCronbach();
    assert.match(state.reliabilityResults[0].error, /מינימום ומקסימום.*zero/);
});
test('a setting changed after the calculation blocks exports until it is recalculated or restored', async () => {
    const { window: w, state, errors } = workbench([
        { name: 'q1', scale: 'scale', scaleMin: 1, scaleMax: 5 },
        { name: 'q2', scale: 'scale' },
        { name: 'other', scale: 'scale' },
    ], [['1', '2', '1'], ['99', '4', '2'], ['5', '3', '3']]);
    state.measures = [
        { name: 'm', items: [0, 1], reverse: [], rule: 'mean', missing: 'complete', minimum: 2, stats: [] },
    ];
    await w.analysisCalculate();
    const blocked = () => {
        errors.length = 0;
        try {
            w.analysisDownloadConsolidationExcel();
        }
        catch {
            // The harness has no download support. Only the check before it matters here.
        }
        return errors.some((message) => /אינן מעודכנות/.test(message));
    };
    assert.equal(blocked(), false);
    const [measure] = state.measures, [q1, q2, other] = state.mapping;
    const changes = [
        [q1, 'treat99Missing', true], [q2, 'coding', '2 = low'], [q2, 'scale', 'ordinal'],
        [measure, 'rule', 'sum'], [measure, 'missing', 'partial'], [measure, 'items', [0]],
        [measure, 'name', 'renamed'],
    ];
    for (const [target, key, value] of changes) {
        const before = target[key];
        target[key] = value;
        assert.equal(blocked(), true, key);
        target[key] = before;
        assert.equal(blocked(), false, key);
    }
    // Neither an unrelated variable nor the scale of an item that is not reversed changes the numbers.
    other.treat99Missing = true;
    q1.scaleMax = 7;
    assert.equal(blocked(), false);
    q1.treat99Missing = true;
    assert.equal(blocked(), true);
    await w.analysisCalculate();
    assert.equal(blocked(), false);
    assert.deepEqual(structuredClone(state.results[0].scores), [1.5, null, 4]);
});
test('ANOVA and group averages leave out a group code marked as missing', () => {
    const rows = [
        ['a', '1', '4'], ['a', '2', '3'], ['a', '3', '5'], ['a', '4', '2'],
        ['b', '2', '3'], ['b', '4', '3'], ['b', '5', '4'], ['b', '5', '6'],
        ['c', '5', '1'], ['c', '6', '2'], ['c', '6', '2'], ['c', '9', '3'],
    ];
    const run = (extra, treat99Missing) => {
        const { window: w, state } = workbench([{ name: 'group', scale: 'nominal', treat99Missing }, { name: 'x', scale: 'scale' }, { name: 'y', scale: 'scale' }], [...rows, ...extra]);
        state.inferentialConfig = { method: 'anova', x: '0', ys: ['1', '2'] };
        w.analysisRunInferential();
        assert.equal(state.inferentialResult.error, undefined);
        state.outputConfig = { groupIndex: '0', groupValueIndex: '1' };
        w.analysisBuildSpssTables();
        return structuredClone({ outcomes: state.inferentialResult.outcomes, group: state.outputTables.group });
    };
    const clean = run([], true);
    // scipy.stats.f_oneway on the three groups. Eta squared is SSB / SST.
    assert.deepEqual(clean.outcomes.map((o) => o.stats.map(([, value]) => value)), [[3, 12, '7.350 (2, 9)', '0.013', '0.620'], [3, 12, '3.000 (2, 9)', '0.100', '0.400']]);
    assert.equal(clean.group.total.n, 12);
    const extra = [['99', '1', '9'], ['99', '2', '8'], ['', '3', '7']];
    assert.deepEqual(run(extra, true), clean);
    // Without the missing mark, 99 is a real group.
    const kept = run(extra, false);
    assert.equal(kept.outcomes[0].stats[0][1], 4);
    assert.deepEqual(kept.group.rows.map((r) => r.name), ['99', 'a', 'b', 'c']);
});
test('measures and columns that share a name keep their own numbers', async () => {
    const { window: w, state, errors, elements } = workbench(['q', 'q', 'a', 'b'].map((name) => ({ name, scale: 'ordinal', coding: '1 = low; 5 = high', scaleMin: 1, scaleMax: 5 })), [['1', '5', '1', '2'], ['2', '4', '4', '4'], ['3', '4', '2', '3'], ['5', '1', '5', '4']]);
    const measure = (items, reverse = []) => ({
        name: 'same', items, reverse, rule: 'mean', missing: 'complete', minimum: 2, stats: [],
    });
    state.measures = [measure([1, 2], [1]), measure([2, 3])];
    await w.analysisCalculate();
    w.analysisRunCronbach();
    assert.deepEqual(errors, []);
    // The printed table reads the same rows as the screen and the Excel file.
    const table = () => {
        try {
            w.analysisPrintConsolidation();
        }
        catch {
            // The harness cannot print. The table is built before that.
        }
        const html = elements.findLast((element) => element.innerHTML).innerHTML;
        const rows = [...html.matchAll(/<tr class="[^"]*">(.*?)<\/tr>/g)].map(([, row]) => [...row.matchAll(/<td[^>]*>(.*?)<\/td>/g)].map(([, cell]) => cell.replace(/<[^>]+>/g, '')));
        return rows.map((row) => [row[2], row[5], row[15]]);
    };
    const [first, second] = state.reliabilityResults.map((r) => r.alpha.toFixed(2));
    assert.notEqual(first, second);
    // The second column named q holds 5, 4, 4, 1. Reversed on a 1 to 5 scale it averages 2.5.
    const expected = [['q', '2.50', '—'], ['a', '3.00', '—'], ['same', '2.75', first],
        ['a', '3.00', '—'], ['b', '3.25', '—'], ['same', '3.13', second]];
    assert.deepEqual(table(), expected);
    // Results saved before the positions were recorded take them from the measure.
    for (const r of state.results) {
        delete r.itemColumns;
        delete r.reverseColumns;
    }
    assert.deepEqual(table(), expected);
});
test('tests reject identifiers, categories and open text', () => {
    const { window: w, state } = workbench(['identifier', 'nominal', 'text', 'ordinal', 'scale'].map((scale) => ({ name: scale, scale, coding: scale === 'ordinal' ? '1 = low' : '' })), [[1, 1, 2, 1, 4], [2, 1, 1, 2, 3], [3, 2, 2, 2, 5], [4, 2, 1, 4, 6], [5, 1, 1, 5, 7]].map((row) => row.map(String)));
    const run = (method, x, y) => {
        state.inferentialConfig = { method, x: String(x), y: String(y) };
        w.analysisRunInferential();
        return state.inferentialResult.error;
    };
    for (const method of ['pearson', 'spearman', 'paired_t', 'regression', 'r_coefficient']) {
        for (const wrong of [0, 1, 2]) {
            const name = state.mapping[wrong].name;
            assert.match(run(method, wrong, 4), new RegExp(name), method);
            assert.match(run(method, 4, wrong), new RegExp(name), method);
        }
        assert.equal(run(method, 3, 4), undefined, method);
    }
    for (const wrong of [0, 2])
        assert.match(run('chi_square', wrong, 1), new RegExp(state.mapping[wrong].name));
    assert.equal(run('chi_square', 1, 3), undefined);
    assert.equal(state.inferentialHistory.length, 6);
});
test('chi-square ignores categories that occur only beside a missing value', () => {
    const rows = [[12, '1', '1'], [5, '1', '2'], [7, '2', '1'], [10, '2', '2']].flatMap(([n, a, b]) => Array.from({ length: n }, () => [a, b]));
    const run = (extra, treat99Missing = false) => {
        const { window: w, state } = workbench(['x', 'y'].map((name) => ({ name, scale: 'nominal', treat99Missing })), [...rows, ...extra]);
        state.inferentialConfig = { method: 'chi_square', x: '0', y: '1' };
        w.analysisRunInferential();
        assert.equal(state.inferentialResult.error, undefined);
        return Object.fromEntries(state.inferentialResult.stats);
    };
    const clean = run([]);
    // scipy.stats.chi2_contingency([[12, 5], [7, 10]], correction=False)
    assert.equal(clean['χ²'], '2.982');
    assert.equal(clean['p'], '0.084');
    assert.equal(clean['דרגות חופש'], 1);
    assert.equal(clean['N תקף'], 34);
    assert.deepEqual(run([['3', ''], ['', '4'], ['', '']]), clean);
    assert.deepEqual(run([['99', '1'], ['2', '99']], true), clean);
    assert.equal(run([['99', '1'], ['2', '99']])['דרגות חופש'], 4);
});
test('Word report preserves the complete RTL document XML, cells and rounded values', async () => {
    const { JSZip } = require('../app/document-libraries.cjs');
    const { scores: measures, reliability } = await scores('app');
    // Results saved before the scale was recorded keep the original report.
    for (const measure of measures)
        delete measure.reverseRanges;
    const data = {
        measures,
        reliabilityResults: reliability,
        paperTitle: 'מחקר · بحث · Study',
        fileName: 'sample.csv',
        correlation: { xName: 'A', yName: 'B', n: 5, rho: 0.81234, p: 0.0001 },
        group: { groupName: 'Test', variableName: 'C', rows: [{ name: 'Group 1', n: 5, mean: 3.5, sd: 0.237 }] },
        inferentialResults: [{ title: 'Example', stats: [['N', 5]] }],
        comparisons: [{ pair: 'AB', n: 5, meanDifference: 2.2, t: 1.5, tP: 0.01, r: 0.7, rP: 0.003 }],
    };
    async function xml(folder) {
        const buffer = await require('../' + folder + '/analysis-report.cjs')(data);
        return (await JSZip.loadAsync(buffer)).file('word/document.xml').async('string');
    }
    const active = await xml('app');
    assert.match(active, /w:bidiVisual/);
    assert.match(active, /0\.81/);
    assert.match(active, /&lt; \.001/);
    assert.match(active, /מחקר · بحث · Study/);
    assert.equal(active, await xml('compat'));
});
test('Word report language applies to content, date, styles and layout without translating research text', async () => {
    const { JSZip } = require('../app/document-libraries.cjs');
    const report = require('../app/analysis-report.cjs');
    const { scores: measures, reliability } = await scores('app');
    const edited = 'טיוטה מקורית · نص أصلي · Original {quote}';
    const title = 'ממוצע'; // This also occurs as a system label.
    const quote = 'סימן {study} · اقتباس أصلي · Quoted text';
    const data = {
        measures: [
            { ...measures[0], name: 'مقياس · מדד · A', rule: 'סכום הפריטים', missingRule: 'לפחות 2 תשובות תקפות' },
            { ...measures[1], name: 'B', paragraph: edited },
        ],
        reliabilityResults: reliability,
        paperTitle: title,
        fileName: 'Research מקור.csv',
        createdAt: '2026-12-12T08:00:00Z',
        paragraphContext: { chapterTitle: 'פרק א · الفصل أ', excerpt: quote },
        inferentialResults: [
            {
                title: 'מבחן t מזווג',
                stats: [
                    ['הפרש ממוצעים', 2.25],
                    ['רווח סמך 95% להפרש', '-1.234 to 4.567'],
                ],
                variables: { x: 'שם המשתנה', y: 'اسم المتغير' },
            },
        ],
    };
    const original = structuredClone(data);
    for (const [reportLanguage, locale, heading, study, lower, missing] of [
        ['he', 'he-IL', 'דוח ניתוח נתונים', 'מחקר', '-1.234 עד 4.567', 'לפחות 2 תשובות תקפות'],
        ['en', 'en-US', 'Data analysis report', 'Study', '-1.234 to 4.567', 'At least 2 valid responses'],
        ['ar', 'ar', 'تقرير تحليل البيانات', 'الدراسة', '-1.234 إلى 4.567', 'إجابات صالحة لا تقل عن 2'],
    ]) {
        const zip = await JSZip.loadAsync(await report({ ...data, reportLanguage }));
        const xml = await zip.file('word/document.xml').async('string');
        const styles = await zip.file('word/styles.xml').async('string');
        for (const value of [
            heading,
            study + ': ' + title,
            edited,
            quote,
            'Research מקור.csv',
            'פרק א · الفصل أ',
            '2.25',
            lower,
            missing,
            new Date(data.createdAt).toLocaleDateString(locale, { timeZone: 'UTC' }),
        ]) {
            assert.ok(xml.includes(value), reportLanguage + ': ' + value);
        }
        assert.match(xml, /<w:pgSz[^>]+w:orient="landscape"/);
        if (reportLanguage !== 'en')
            assert.match(xml, /<w:jc w:val="start"/);
        if (reportLanguage === 'he') {
            const mixedHeading = xml.match(/<w:r>(?:(?!<\/w:r>)[\s\S])*?مقياس · מדד · A<\/w:t><\/w:r>/)?.[0];
            assert.match(mixedHeading || '', /w:cs="Arial"/);
        }
        assert.ok(styles.includes('w:val="' + locale + '"'));
        assert.ok(xml.includes('w:val="' + locale + '"'));
        if (reportLanguage === 'en') {
            assert.doesNotMatch(xml, /<w:(?:bidi|bidiVisual|rtl)\b/);
            assert.doesNotMatch(xml, /דוח ניתוח נתונים|הפרש ממוצעים/);
            assert.match(xml, /<w:jc w:val="left"/);
        }
        else {
            assert.match(xml, /<w:sectPr\b[^>]*>[\s\S]*?<w:bidi\b/);
            assert.match(xml, /<w:bidiVisual\b/);
            assert.match(xml, /<w:rtl\b/);
            if (reportLanguage === 'ar')
                assert.doesNotMatch(xml, /דוח ניתוח נתונים|הפרש ממוצעים/);
        }
        assert.deepEqual(data, original);
    }
});
test('Word reports state the scale used for each reversed item', async () => {
    const { JSZip } = require('../app/document-libraries.cjs');
    const report = require('../app/analysis-report.cjs');
    const { scores: [measure] } = await scores('app');
    Object.assign(measure, { reverse: ['q1', 'q2'], reverseRanges: [[1, 7], [0, 3]] });
    for (const [reportLanguage, items, fixed] of [
        ['he', 'q1 (סולם 1 עד 7), q2 (סולם 0 עד 3)', 'כ־6 פחות'],
        ['en', 'q1 (scale 1 to 7), q2 (scale 0 to 3)', '6 minus'],
        ['ar', 'q1 (المقياس من 1 إلى 7), q2 (المقياس من 0 إلى 3)', 'من 6'],
    ]) {
        const xml = async (entry) => {
            const buffer = await report({ measures: [entry], reportLanguage, paragraphContext: { excerpt: '' } });
            return (await JSZip.loadAsync(buffer)).file('word/document.xml').async('string');
        };
        const recorded = await xml(measure);
        // The measure summary and the generated paragraph both name the scales.
        assert.equal(recorded.split(items).length, 3, reportLanguage);
        assert.ok(!recorded.includes(fixed));
        // Older results keep the fixed formula they used.
        assert.ok((await xml({ ...measure, reverseRanges: undefined })).includes(fixed), reportLanguage);
    }
});
test('the browser sends the chosen report language separately from the interface and source', async () => {
    const { scores: measures } = await scores('app');
    const original = 'فقرة أصلية · נוסח מקורי';
    const paper = { id: 'p1', title: 'Mixed study · بحث', language: 'עברית' };
    let changeLanguage = () => {
        throw Error('Report language selector was not bound');
    };
    const select = {
        value: 'ar',
        addEventListener(_event, handler) {
            changeLanguage = handler;
        },
    };
    const posted = [];
    const toasts = [];
    const context = vm.createContext({
        window: { MerhavUI: { language: 'en' } },
        document: {
            head: { append() { } },
            createElement: () => ({ click() { } }),
            querySelector: (s) => (s === '[data-analysis-report-language]' ? select : null),
            querySelectorAll: () => [],
        },
        hostedStatisticsView: null,
        view: 'statistics',
        S: { papers: [paper], chapters: [] },
        go() { },
        renderDataAnalysisSurface() { },
        changeDataAnalysisStage() { },
        uiText: String,
        renderBody() { },
        acceptSavedState() { },
        toast(message, error) {
            assert.equal(error, undefined, message);
            toasts.push(message);
        },
        URL: { createObjectURL: () => 'blob:test' },
        setTimeout() { },
        async fetch(route, args) {
            if (route === '/api/analysis-report' && args) {
                posted.push(JSON.parse(args.body));
                return { ok: true, json: async () => ({ file: { id: 'report1', name: 'report.docx' }, state: {} }) };
            }
            assert.equal(route, '/api/file/report1');
            return { ok: true, blob: async () => new Blob() };
        },
        StatisticsEngine: require('../app/statistics-engine.cjs'),
    });
    const source = require('node:fs').readFileSync(require.resolve('../app/analysis-workbench.js'), 'utf8');
    vm.runInContext(source, context);
    Object.assign(context.window.analysisWorkbench, {
        paperId: paper.id,
        savedFileId: 'csv1',
        results: [measures[0]],
        paragraphs: { '0': original },
    });
    await context.window.analysisDownloadWordReport();
    vm.runInContext('hostedStatisticsView.render()', context);
    changeLanguage();
    context.window.MerhavUI.language = 'he';
    await context.window.analysisDownloadWordReport();
    assert.deepEqual(posted.map((x) => x.reportLanguage), ['en', 'ar']);
    assert.ok(posted.every((x) => x.measures[0].paragraph === original));
    assert.deepEqual(posted[0].measures[0].reverseRanges, [[1, 5]]);
    assert.equal(toasts.length, 2);
    assert.equal(paper.language, 'עברית');
});
test('Excel export localizes the worksheet and retains numeric values and measure names', async () => {
    const { scores: measures } = await scores('app');
    const { JSZip } = require('../app/document-libraries.cjs');
    const fileName = 'مادة · données.csv';
    const measureName = 'ממוצע';
    const arabicLabels = { 'ממוצע': 'المتوسط', 'ריכוז נתונים': 'ملخص البيانات' };
    const englishLabels = { 'ממוצע': 'Mean', 'ריכוז נתונים': 'Data summary' };
    const exportedFiles = [];
    const context = vm.createContext({
        window: {
            MerhavUI: {
                language: 'en',
                t(source, language) {
                    return (language === 'ar' ? arabicLabels : englishLabels)[source] ?? source;
                },
            },
        },
        document: { head: { append() { } }, createElement: () => ({ click() { } }) },
        S: { papers: [{ id: 'p1', title: 'Synthetic study', language: 'עברית' }], chapters: [] },
        go() { },
        uiText: String,
        TextEncoder,
        Blob,
        URL: {
            createObjectURL(blob) {
                exportedFiles.push(blob);
                return 'blob:excel';
            },
        },
        setTimeout() { },
    });
    const source = require('node:fs').readFileSync(require.resolve('../app/analysis-workbench.js'), 'utf8');
    vm.runInContext(source, context);
    Object.assign(context.window.analysisWorkbench, {
        name: fileName,
        paperId: 'p1',
        results: [{ ...measures[0], name: measureName, items: [], mean: 3.125 }],
    });
    for (const [lang, direction, header, sheetName] of [
        ['en', '0', 'Mean', 'Data summary'],
        ['ar', '1', 'المتوسط', 'ملخص البيانات'],
    ]) {
        context.window.MerhavUI.language = lang;
        context.window.analysisDownloadConsolidationExcel();
        const newestExport = exportedFiles.pop();
        if (!newestExport)
            throw Error('Expected a downloadable workbook');
        const zip = await JSZip.loadAsync(await newestExport.arrayBuffer());
        const sheet = await zip.file('xl/worksheets/sheet1.xml').async('string');
        const book = await zip.file('xl/workbook.xml').async('string');
        assert.ok(sheet.includes('<pageSetUpPr fitToPage="1"/>'));
        assert.ok(sheet.includes('fitToWidth="1"'));
        assert.ok(sheet.includes('rightToLeft="' + direction + '"'));
        assert.ok(sheet.includes('>' + header + '</t>'));
        assert.ok(sheet.includes('>' + measureName + '</t>'));
        assert.ok(sheet.includes(fileName));
        assert.ok(sheet.includes('<v>3.125</v>'));
        assert.ok(book.includes('name="' + sheetName + '"'));
    }
});
