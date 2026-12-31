// Generated from test-mcp-analysis.cts by npm run compile.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const path = require('node:path');
const { analysisPlanFields, analysisPlanRecord, readAnalysis } = require('./mcp-analysis.cjs');
const { dispatchMcp } = require('./mcp-tasks.cjs');
class TestError extends Error {
    constructor(code, message) {
        super(message);
        this.code = code;
    }
}
const args = {
    research_project_id: 'p1',
    title: 'Vocabulary and confidence',
    question: 'How do the variables relate?',
    outcome: 'Confidence',
    predictor: 'Frequency',
    outcome_scale: 'ordinal',
    predictor_scale: 'ordinal',
    method: 'spearman',
};
const state = {
    papers: [{ id: 'p1' }, { id: 'p2' }],
    files: [
        { id: 'dataA', name: 'survey.csv', paperId: 'p1' },
        { id: 'dataB', name: 'survey.csv', paperId: 'p2' },
        { id: 'hidden', name: 'private.csv', paperId: 'p1', sensitive: true },
        { id: 'arch', name: 'old.csv', paperId: 'p1' },
    ],
    analyses: [
        { id: 'plan', ...analysisPlanFields(args, TestError) },
        { id: 'legacy', paperId: 'p1', method: 'ראיונות' },
        { id: 'anotherStudy', type: 'analysis_plan', paperId: 'p2' },
        {
            id: 'csv',
            fileId: 'dataA',
            type: 'statistics_dataset',
            paperId: 'p1',
            rowCount: 10,
            columnCount: 2,
            rows: [['secret']],
        },
        {
            id: 'summary',
            fileId: 'dataA',
            paperId: 'p1',
            type: 'statistics_result',
            method: 'spearman',
            result: { rho: 0.61, completePairs: 9, raw: ['secret'], ci: [0.1, 0.8] },
            completeCases: 9,
            excludedForMissing: 1,
        },
        { id: 'old', fileId: 'arch', type: 'statistics_dataset', paperId: 'p1', archivedAt: '2026-01-01' },
        ...['dataB', 'hidden', 'missing', 'arch'].map((fileId) => ({
            id: fileId,
            type: 'statistics_result',
            paperId: 'p1',
            fileId,
            method: 'should not appear',
        })),
    ],
};
const read = (args) => readAnalysis(state, { research_project_id: 'p1', ...args }, TestError);
test('created plan matches the interactive designer for all method/scale choices', () => {
    const planner = readFileSync(path.join(__dirname, 'app', 'analysis-planner-page.js'), 'utf8');
    const picker = runInNewContext(planner + '\n;({plannerMethodsFor,plannerMethodHint,analysisPlanMethods})', {
        window: {},
    });
    for (const outcome of ['ratio', 'interval', 'ordinal', 'nominal']) {
        for (const predictor of ['ratio', 'interval', 'ordinal', 'nominal']) {
            const allowed = picker.plannerMethodsFor({ outcomeScale: outcome, predictorScale: predictor });
            for (const method of Object.keys(picker.analysisPlanMethods)) {
                const create = () => analysisPlanFields({ ...args, method, outcome_scale: outcome, predictor_scale: predictor }, TestError);
                if (!allowed.includes(method)) {
                    assert.throws(create, { code: 'VALIDATION_ERROR' });
                    continue;
                }
                const saved = create();
                assert.equal(saved.type, 'analysis_plan');
                assert.equal(saved.paperId, 'p1');
                assert.equal(saved.statisticsTest, method === 'descriptive' ? '' : method);
                assert.equal(saved.method, picker.analysisPlanMethods[method]);
                assert.equal(saved.assumptions, picker.plannerMethodHint(method));
                assert.equal(analysisPlanRecord(saved).method, method);
            }
        }
    }
});
test('modern and legacy plans remain scoped and paginated', () => {
    const first = read({ section: 'plans', limit: 1 });
    assert.equal(first.total, 2);
    assert.equal(first.next_offset, 1);
    const second = read({ section: 'plans', offset: first.next_offset, limit: 1 });
    assert.notEqual(first.plans[0].id, second.plans[0].id);
    assert.equal(second.next_offset, null);
    assert.throws(() => read({ section: 'plans', record_id: 'anotherStudy' }), { code: 'ANALYSIS_NOT_FOUND' });
    assert.throws(() => read({ research_project_id: 'absent', section: 'plans' }), {
        code: 'PROJECT_NOT_FOUND',
    });
});
test('datasets and aggregate results require the matching visible file ID', () => {
    const datasets = read({ section: 'datasets' }).datasets;
    assert.deepEqual(datasets.map((row) => [row.id, row.rows, row.columns]), [['csv', 10, 2]]);
    assert.equal(JSON.stringify(datasets).includes('secret'), false);
    const results = read({ section: 'results' }).results;
    assert.deepEqual(results.map((row) => row.id), ['summary']);
    assert.deepEqual(results[0].statistics, { completePairs: 9, rho: 0.61, ci: [0.1, 0.8] });
    assert.equal(results[0].complete_cases, 9);
    assert.equal(results[0].assumptions_validated, false);
    assert.equal(JSON.stringify(results).includes('secret'), false);
    for (const id of ['dataB', 'hidden', 'missing', 'arch'])
        assert.throws(() => read({ section: 'results', record_id: id }), { code: 'ANALYSIS_NOT_FOUND' });
});
test('workspace search covers task progress and only analyses whose study file is visible', async () => {
    const named = {
        ...state,
        analyses: state.analyses.map((row) => ({ ...row, title: 'Quarterly ' + row.id })),
        tasks: [
            { id: 'todo', paperId: 'p1', title: 'Fieldwork', remaining: 'Interview recruitment' },
            { id: 'log', paperId: 'p1', title: 'Pilot', done: 'Consent forms', notes: 'Call the clinic' },
        ],
    };
    const search = async (query) => {
        const request = new Request('https://workspace.invalid/mcp', {
            method: 'POST',
            body: JSON.stringify({
                jsonrpc: '2.0',
                id: 1,
                method: 'tools/call',
                params: { name: 'search_research_workspace', arguments: { research_project_id: 'p1', query } },
            }),
        });
        const response = await dispatchMcp(request, { canWrite: false }, { readState: async () => named, activeProject: null });
        return (await response.json()).result.structuredContent;
    };
    const found = await search('quarterly');
    assert.deepEqual(found.results.map((row) => row.id).sort(), ['csv', 'legacy', 'plan', 'summary']);
    assert.equal(found.total, 4);
    assert.equal((await search('quarterly hidden')).total, 0);
    for (const [query, id] of [['recruitment', 'todo'], ['consent', 'log'], ['clinic', 'log']])
        assert.deepEqual((await search(query)).results.map((row) => row.id), [id]);
    assert.equal((await search('remaining work')).total, 0);
});
test('workbench summary strips individual scores, exploratory raw values, and unrequested result history', () => {
    const study = {
        ...state,
        analyses: [
            {
                type: 'analysis_workbench_state',
                id: 'w',
                paperId: 'p1',
                fileId: 'dataA',
                mapping: [{ examples: ['private'] }],
                results: [{ name: 'Scale', mean: 2.75, scores: [2, 3, 'private'] }],
                inferentialResult: {
                    title: 'Pearson',
                    stats: [
                        ['N', 7],
                        ['r', '0.61'],
                    ],
                    rawRows: ['private'],
                },
                inferentialHistory: [{ rawRows: ['private'] }],
            },
        ],
    };
    const row = readAnalysis(study, { research_project_id: 'p1', section: 'results' }, TestError).results[0];
    assert.deepEqual(row.measures, [{ name: 'Scale', statistics: { mean: 2.75 } }]);
    assert.deepEqual(row.latest_inference.statistics, [
        { label: 'N', value: 7 },
        { label: 'r', value: '0.61' },
    ]);
    assert.equal(JSON.stringify(row).includes('private'), false);
    const [saved] = study.analyses;
    const changed = {
        ...study,
        analyses: [{
                ...saved,
                results: [{ ...saved.results[0], outdated: true }],
                inferentialResult: { ...saved.inferentialResult, outdated: true },
            }],
    };
    const flagged = readAnalysis(changed, { research_project_id: 'p1', section: 'results' }, TestError).results[0];
    assert.equal(flagged.measures[0].needs_recalculation, true);
    assert.equal(flagged.latest_inference.needs_recalculation, true);
});
