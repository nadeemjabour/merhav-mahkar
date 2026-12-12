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
    assert.deepEqual(await scores('app'), expected);
});
test('Word report preserves the complete RTL document XML, cells and rounded values', async () => {
    const { JSZip } = require('../app/document-libraries.cjs');
    const { scores: measures, reliability } = await scores('app');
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
