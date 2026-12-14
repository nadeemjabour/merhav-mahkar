// Generated from tests/qualitative-categories.test.cts by npm run compile.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = require("node:test");
const assert = require("node:assert/strict");
const Categories = require("../app/qualitative-categories.cjs");
const Matrix = require("../app/category-matrix.cjs");
const Coding = require("../app/qualitative-coding.cjs");
const Setup = require("../app/qualitative-setup.cjs");
const Interviews = require("../app/qualitative-interviews.cjs");
const qualitative_cjs_1 = require("./helpers/qualitative.cjs");
function scenario(method = 'framework', others = []) {
    const base = (0, qualitative_cjs_1.fixture)(method);
    const state = base.state;
    const term = { ...base.draft.codes[0], id: crypto.randomUUID(), name: 'Repeated' };
    base.draft.codes.push(term, { ...term, id: crypto.randomUUID(), name: 'Questionable' });
    const repeat = { ...base.row, id: crypto.randomUUID(), codeId: term.id, rationale: 'Another perspective' };
    base.draft.assignments.push(repeat);
    const evidence = [{ assignmentId: base.row.id, role: 'support' }, { assignmentId: repeat.id, role: 'support' }];
    for (const participantCode of others) {
        const interviewId = crypto.randomUUID();
        Interviews.save(state, { ...base.intake, interviewId, participantCode }, 'import');
        const tr = Interviews.read(state, { ...qualitative_cjs_1.query, interviewId }).interview.selected;
        const segments = base.segments.map((s, i) => ({ ...s, id: tr.segments[i].id }));
        Interviews.save(state, { ...base.approval, interviewId, segments }, 'reviewed');
        const ref = { interviewId, versionId: tr.id };
        base.draft.sources.push(ref);
        const id = crypto.randomUUID();
        base.draft.assignments.push({ ...base.row, ...ref, participantCode, segmentId: segments[1].id, id, observation: 'contradiction' });
        base.draft.skipped.push({ ...base.draft.skipped[0], ...ref, segmentId: segments[2].id });
        if (participantCode !== 'P03')
            evidence.push({ assignmentId: id, role: 'contradiction' });
    }
    Coding.save(state, base.submit, 'submit');
    Coding.save(state, base.decision(), 'approved');
    const codingVersionId = base.read().selected.id;
    const category = { id: crypto.randomUUID(), name: 'חזרה · عودة', definition: 'Coming back', rationale: 'Contrasting accounts',
        inclusion: 'Explicit return', exclusion: 'Departure', codeIds: [base.row.codeId, term.id], itemIds: [...base.row.itemIds],
        emergent: false, evidence, gaps: [] };
    const draft = { codingVersionId, adaptation: 'Compare across cases while keeping each context',
        categories: [category], unplaced: [{ codeId: base.draft.codes[2].id, status: 'ambiguous', reason: 'Needs context' }] };
    const submit = { ...qualitative_cjs_1.query, action: 'submit', expectedRevision: 0, draft };
    const read = () => Categories.read(state, qualitative_cjs_1.query);
    const decision = () => ({ ...qualitative_cjs_1.query, action: 'approve', expectedRevision: read().revision, versionId: read().selected.id,
        reviewedByHuman: true, note: 'Checked cases', researcherName: 'Reviewer' });
    return { base, state, read, category, submit, decision, draft };
}
(0, node_test_1.test)('Q3 counts exact passages once per category and preserves contradictory evidence across interviews', () => {
    const { state, read, category, submit } = scenario('content', ['P01', 'P02', 'P03']);
    const scope = read().source;
    assert.deepEqual(scope.participants, ['P01', 'P02', 'P03']);
    assert.equal(scope.interviews.filter(s => s.participantCode === 'P01').length, 2);
    assert.deepEqual(scope.interviews.map(s => s.versionId).sort(), state.qualitativeInterviews.map(i => i.current.id).sort());
    const projection = Matrix.project(category, Matrix.index(scope));
    assert.equal(projection.participants, 2);
    assert.equal(projection.occurrences, 3);
    assert.equal(projection.pending, 1);
    assert.equal(Matrix.pending(category, Matrix.index(scope)), projection.pending);
    assert.deepEqual(projection.rows.map(r => [r.status, r.count, r.links.length]), [
        ['present', 2, 3], ['present', 1, 1], ['unreviewed', 0, 0]
    ]);
    assert.equal(projection.rows[1].links[0].role, 'contradiction');
    assert.throws(() => Categories.save(state, submit, 'incomplete'), { message: Categories.errors.gap });
    category.gaps.push({ participantCode: 'P03', status: 'not-elicited', reason: '' });
    assert.throws(() => Categories.save(state, submit, 'incomplete'));
    category.gaps[0].reason = 'The question was skipped';
    assert.equal(Matrix.project(category, Matrix.index(scope)).rows[2].status, 'not-elicited');
    category.gaps[0] = { participantCode: 'P03', status: 'absent', reason: 'Asked, no linked evidence' };
    assert.equal(Matrix.project(category, Matrix.index(scope)).rows[2].status, 'absent');
    assert.equal(Matrix.pending(category, Matrix.index(scope)), 0);
    Categories.save(state, submit, 'checked');
    assert.equal(read().readyForThemes, false);
});
(0, node_test_1.test)('Q3 rejects invented quotations, counts, unsupported links and gaps for participants with evidence', () => {
    const { state, category, submit, base } = scenario();
    const before = structuredClone(state);
    const first = category.evidence[0];
    for (const patch of [{ id: 'bad' }, { codeIds: [crypto.randomUUID()] }, { codeIds: [base.row.codeId] },
        { evidence: [first, first] }, { evidence: [{ ...first, quote: 'Invented' }] }, { occurrences: 9 },
        { evidence: [{ ...first, assignmentId: crypto.randomUUID() }] }, { evidence: [{ ...first, role: 'invented' }] },
        { gaps: [{ participantCode: 'P01', status: 'absent', reason: 'No' }] },
        { gaps: [{ participantCode: 'P99', status: 'not-elicited', reason: 'None' }] },
        { itemIds: [base.design.items[2].id] }, { itemIds: [crypto.randomUUID()] }]) {
        const request = structuredClone(submit);
        Object.assign(request.draft.categories[0], patch);
        assert.throws(() => Categories.save(state, { ...request, action: 'draft' }, 'bad'));
        assert.deepEqual(state, before);
    }
    assert.throws(() => Categories.save(state, { ...submit, paperId: 'p2' }, 'bad'), { status: 409 });
    Categories.save(state, submit, 'frozen');
    assert.throws(() => Categories.read(state, { paperId: 'p2', versionId: state.qualitativeCategories[0].current.id }));
    assert.equal(Categories.read(state, { paperId: 'p2' }).source, undefined);
});
(0, node_test_1.test)('Q3 enforces complete reasoning, code coverage and relevance on submission, allowing unfinished drafts', () => {
    const { state, read, submit, category, draft } = scenario();
    for (const patch of [{ name: '' }, { definition: ' ' }, { inclusion: '' }, { exclusion: '' }, { rationale: '' }, { itemIds: [] },
        { evidence: category.evidence.map(e => ({ ...e, role: 'contradiction' })) }, { evidence: category.evidence.slice(1) }]) {
        const invalid = structuredClone(submit);
        Object.assign(invalid.draft.categories[0], patch);
        assert.throws(() => Categories.save(state, invalid, 'bad'));
    }
    for (const patch of [{ adaptation: ' ' }, { categories: [] }, { unplaced: [] },
        { unplaced: [{ ...draft.unplaced[0], reason: '' }] }, { unplaced: [{ ...draft.unplaced[0], codeId: category.codeIds[0] }] },
        { categories: [category, { ...category, id: crypto.randomUUID() }] }]) {
        const invalid = structuredClone(submit);
        Object.assign(invalid.draft, patch);
        assert.throws(() => Categories.save(state, invalid, 'bad'));
    }
    Categories.save(state, { ...submit, action: 'draft', draft: { ...draft, adaptation: '', categories: [], unplaced: [] } }, 'draft');
    const id = read().selected.id;
    assert.throws(() => Categories.save(state, submit, 'conflict'), { status: 409 });
    category.itemIds = [];
    category.emergent = true;
    draft.unplaced[0].status = 'ungrouped';
    draft.categories.push({ ...category, id: crypto.randomUUID(), name: 'Overlapping category' });
    Categories.save(state, { ...submit, expectedRevision: 1 }, 'submit');
    assert.equal(read().selected.id, id);
    assert.equal(read().selected.categories.length, 2);
});
(0, node_test_1.test)('Q3 preserves Q0 method context across all supported approaches without imposing a hierarchy', () => {
    for (const method of Setup.methods) {
        const { state, read, submit } = scenario(method);
        Categories.save(state, submit, 'submitted');
        assert.equal(read().source.method.name, method);
        assert.equal(read().source.items.length, 2);
        assert.deepEqual(read().selected.categories[0].itemIds, submit.draft.categories[0].itemIds);
    }
});
(0, node_test_1.test)('Q3 freezes review, rejects unconfirmed and forged decisions and archives the returned version', () => {
    const { state, read, submit, decision } = scenario();
    Categories.save(state, submit, 'review');
    const frozen = structuredClone(state);
    for (const patch of [{ note: '', action: 'reject' }, { reviewedByHuman: false }, { ai: true }, { actor: 'someone' },
        { researcherName: '' }, { versionId: 'wrong' }, { draft: submit.draft }, { expectedRevision: 0 }]) {
        assert.throws(() => Categories.save(state, { ...decision(), ...patch }, 'bad'));
        assert.deepEqual(state, frozen);
    }
    assert.throws(() => Categories.save(state, { ...submit, expectedRevision: 1 }, 'silent'));
    Categories.save(state, { ...decision(), action: 'reject' }, 'return');
    const prior = read().selected;
    assert.deepEqual(prior.decision?.actor, { source: 'self', name: 'Reviewer' });
    assert.throws(() => Categories.save(state, { ...submit, expectedRevision: 2 }, 'silent'));
    Categories.save(state, { ...submit, expectedRevision: 2, replaces: prior.id }, 'submit');
    Categories.save(state, decision(), 'approved', 'a'.repeat(43));
    assert.deepEqual(read().selected.decision?.actor, { source: 'account', reference: 'a'.repeat(43) });
    assert.equal(read().readyForThemes, true);
    assert.deepEqual(Categories.read(state, { ...qualitative_cjs_1.query, versionId: prior.id }).selected, prior);
    assert.equal(Categories.read(state, { ...qualitative_cjs_1.query, versionId: prior.id }).readyForThemes, false);
    Categories.validateBackup(state);
});
(0, node_test_1.test)('Q3 stops on changed setup, pending transcripts, new coding and stale approvals without silently retargeting', () => {
    const { state, read, submit, decision, base } = scenario();
    Categories.save(state, submit, 'review');
    const frozen = structuredClone(read().selected);
    const previous = decision();
    state.papers[0].questions = 'Different';
    assert.equal(read().stale, true);
    assert.throws(() => Categories.save(state, previous, 'bad'), { status: 409 });
    state.papers[0].questions = 'How?\nHow many?';
    Coding.save(state, { ...base.submit, expectedRevision: 2 }, 'new coding');
    assert.equal(read().replacement, undefined);
    Coding.save(state, base.decision(), 'approved again');
    assert.equal(read().stale, true);
    assert.throws(() => Categories.save(state, previous, 'stale'), { status: 409 });
    const replacement = read().replacement;
    const restart = { ...submit, replaces: frozen.id, expectedRevision: 1 };
    assert.throws(() => Categories.save(state, restart, 'bad'), { status: 409 });
    Categories.save(state, { ...restart, draft: { ...submit.draft, codingVersionId: replacement.codingVersionId } }, 'new');
    Categories.save(state, decision(), 'approved');
    assert.equal(read().readyForThemes, true);
    assert.deepEqual(Categories.read(state, { ...qualitative_cjs_1.query, versionId: frozen.id }).selected, frozen);
    Interviews.save(state, { ...base.intake, interviewId: crypto.randomUUID() }, 'pending');
    assert.equal(read().pendingInterviews, 1);
    assert.equal(read().readyForThemes, false);
    Categories.validateBackup(state);
});
(0, node_test_1.test)('Q3 backup checks historical references, attribution, category IDs and private state filtering', () => {
    const { state, submit, decision } = scenario();
    Categories.save(state, submit, 'review');
    Categories.save(state, decision(), 'approved');
    Categories.validateBackup(state);
    const ordinary = Interviews.publicResponse({ state, qualitativeCategories: state.qualitativeCategories });
    assert.equal(ordinary.state.qualitativeCategories, undefined);
    assert.equal(Object.hasOwn(ordinary, 'qualitativeCategories'), false);
    const next = { papers: state.papers, qualitativeCategories: [] };
    Categories.preserveOnStateSave(state, next);
    assert.deepEqual(next.qualitativeCategories, state.qualitativeCategories);
    for (const patch of [{ codingVersionId: crypto.randomUUID() }, { decision: { actor: { source: 'bad' } } },
        { categories: [{ ...submit.draft.categories[0], id: 'bad' }] },
        { categories: [{ ...submit.draft.categories[0], evidence: [{ assignmentId: 'missing', role: 'support' }] }] }]) {
        const broken = structuredClone(state);
        Object.assign(broken.qualitativeCategories[0].current, patch);
        assert.throws(() => Categories.validateBackup(broken), { message: Categories.errors.backup });
    }
});
