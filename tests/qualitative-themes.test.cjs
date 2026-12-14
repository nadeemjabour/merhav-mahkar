// Generated from tests/qualitative-themes.test.cts by npm run compile.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = require("node:test");
const assert = require("node:assert/strict");
const Themes = require("../app/qualitative-themes.cjs");
const Categories = require("../app/qualitative-categories.cjs");
const Interviews = require("../app/qualitative-interviews.cjs");
const Evidence = require("../app/theme-evidence.cjs");
const Setup = require("../app/qualitative-setup.cjs");
const qualitative_cjs_1 = require("./helpers/qualitative.cjs");
const categories_cjs_1 = require("./helpers/categories.cjs");
function study(method = 'framework') {
    const prior = (0, categories_cjs_1.scenario)(method, ['P01', 'P02']);
    const state = prior.state;
    Categories.save(state, prior.submit, 'submit');
    Categories.save(state, prior.decision(), 'approved');
    const read = () => Themes.read(state, qualitative_cjs_1.query);
    const source = read().source;
    const category = source.categories[0];
    const theme = { id: crypto.randomUUID(), title: 'Returning · عودة', kind: 'theme', parentId: '', parentReason: '',
        concept: 'Continuity', meaning: 'Returning carries earlier experience', inclusion: 'Explicit return', exclusion: 'Departure',
        categoryIds: [category.id], evidence: category.evidence.map(e => ({ ...e, categoryId: category.id, reason: '' })),
        itemIds: [...category.itemIds], emergent: false, relevance: 'Explores continuity', coherence: 'Shared experience',
        distinction: 'Different from leaving', countercases: 'P02 describes a break', alternatives: 'Familiarity', limitations: 'Few accounts' };
    const draft = { categoryVersionId: source.categoryVersionId, themes: [theme],
        reviewedInterviewIds: source.interviews.map(s => s.interviewId), corpusReview: 'Reviewed context', refinement: 'Narrowed boundaries' };
    const submit = { ...qualitative_cjs_1.query, action: 'submit', expectedRevision: 0, draft };
    const decision = () => ({ ...qualitative_cjs_1.query, action: 'approve', expectedRevision: read().revision, versionId: read().selected.id,
        reviewedByHuman: true, note: 'Checked themes', researcherName: 'Reviewer' });
    return { state, prior, read, source, theme, draft, submit, decision };
}
(0, node_test_1.test)('Q4 counts distinct extracts and participants, keeps code links and exposes opposing accounts', () => {
    const { source, theme, state, submit, read } = study();
    const data = Evidence.index(source);
    const result = Evidence.trace(theme, data);
    assert.deepEqual(result.participants, ['P01', 'P02']);
    assert.equal(result.passages, 3);
    assert.equal(result.codes.length, 2);
    assert.equal(result.support, 2);
    assert.equal(result.contradictions, 2);
    assert.equal(result.pending, 0);
    assert.equal(data.assignments.get(theme.evidence[0].assignmentId).quote, 'חזרה');
    assert.equal(source.unplaced[0].status, 'ambiguous');
    Themes.save(state, submit, 'check');
    assert.equal(read().readyForInterpretation, false);
});
(0, node_test_1.test)('Q4 requires review of minority and contrary accounts and explains role changes and exclusions', () => {
    const { source, theme, state, submit } = study();
    const data = Evidence.index(source);
    for (const pos of [0, theme.evidence.length - 1]) {
        const [link] = theme.evidence.splice(pos, 1);
        assert.equal(Evidence.trace(theme, data).pending, 1);
        assert.deepEqual(Evidence.trace(theme, data).firstPending, { categoryId: link.categoryId, assignmentId: link.assignmentId, field: 'role' });
        assert.throws(() => Themes.save(state, submit, 'omitted'), { message: Themes.errors.countercases });
        theme.evidence.splice(pos, 0, { ...link, role: 'set-aside' });
        assert.throws(() => Themes.save(state, submit, 'silent'), { message: Themes.errors.countercases });
        assert.deepEqual(Evidence.trace(theme, data).firstPending, { categoryId: link.categoryId, assignmentId: link.assignmentId, field: 'reason' });
        theme.evidence[pos].role = link.role === 'support' ? 'contradiction' : 'support';
        assert.throws(() => Themes.save(state, submit, 'reversed'), { message: Themes.errors.countercases });
        theme.evidence[pos].role = 'set-aside';
        theme.evidence[pos].reason = 'Not about continuity';
    }
    assert.deepEqual(Evidence.trace(theme, data).participants, ['P01']);
    Themes.save(state, submit, 'explained');
});
(0, node_test_1.test)('Q4 reviews overlapping categories independently and counts the same passages once', () => {
    const { theme, prior, state, draft, submit, read } = study();
    const category = { ...prior.category, id: crypto.randomUUID(), name: 'Second grouping' };
    prior.draft.categories.push(category);
    Categories.save(state, { ...prior.submit, replaces: prior.read().selected.id, expectedRevision: 2 }, 'revision');
    Categories.save(state, prior.decision(), 'approved');
    const scope = read().source;
    draft.categoryVersionId = scope.categoryVersionId;
    theme.categoryIds.push(category.id);
    const index = Evidence.index(scope);
    const missing = Evidence.trace(theme, index);
    assert.equal(missing.firstPending.categoryId, category.id);
    assert.equal(missing.pending, 4);
    assert.throws(() => Themes.save(state, submit, 'missing'), { message: Themes.errors.countercases });
    const other = theme.evidence.map(e => ({ ...e, categoryId: category.id }));
    theme.evidence.push(...other.map(e => ({ ...e, role: 'set-aside', reason: 'No evidence retained' })));
    assert.throws(() => Themes.save(state, submit, 'unrepresented'), { message: Themes.errors.evidence });
    theme.evidence.splice(4, 4, ...other);
    const stats = Evidence.trace(theme, index);
    assert.equal(stats.passages, 3);
    assert.equal(stats.support, 4);
    assert.equal(stats.represented.size, 2);
    assert.equal(stats.firstPending, undefined);
    Themes.save(state, submit, 'review');
});
(0, node_test_1.test)('Q4 rejects invented evidence, counts, links, quantitative-only items, duplicate or foreign IDs', () => {
    const { theme, state, submit, prior } = study();
    const before = structuredClone(state), first = theme.evidence[0];
    for (const patch of [{ id: 'bad' }, { categoryIds: [crypto.randomUUID()] }, { categoryIds: [] },
        { evidence: [first, first] }, { evidence: [{ ...first, quote: 'Invented' }] }, { participants: 9 }, { saturated: true },
        { evidence: [{ ...first, assignmentId: crypto.randomUUID() }] }, { evidence: [{ ...first, role: 'unrelated' }] },
        { evidence: [{ ...first, categoryId: crypto.randomUUID() }] }, { kind: 'unrelated' },
        { itemIds: [prior.base.design.items[2].id] }, { itemIds: [crypto.randomUUID()] }]) {
        const request = structuredClone(submit);
        Object.assign(request.draft.themes[0], patch);
        assert.throws(() => Themes.save(state, { ...request, action: 'draft' }, 'bad'));
        assert.deepEqual(state, before);
    }
    assert.throws(() => Themes.save(state, { ...submit, paperId: 'p2' }, 'bad'), { status: 409 });
    theme.evidence.forEach(link => Object.assign(link, { role: 'contradiction', reason: 'Opposing account' }));
    assert.throws(() => Themes.save(state, submit, 'unsupported'), { message: Themes.errors.evidence });
    assert.deepEqual(state, before);
});
(0, node_test_1.test)('Q4 accepts incomplete drafts but checks the entire corpus, relevance and every analytic field on submission', () => {
    const { state, submit, draft, read } = study();
    for (const patch of [{ corpusReview: '' }, { refinement: '  ' }, { themes: [] }, { reviewedInterviewIds: draft.reviewedInterviewIds.slice(1) },
        { reviewedInterviewIds: [...draft.reviewedInterviewIds.slice(1), draft.reviewedInterviewIds[1]] }]) {
        assert.throws(() => Themes.save(state, { ...submit, draft: { ...draft, ...patch } }, 'missing'));
    }
    for (const key of ['title', 'concept', 'meaning', 'inclusion', 'exclusion', 'relevance', 'coherence', 'distinction', 'countercases', 'alternatives', 'limitations', 'itemIds']) {
        const request = structuredClone(submit);
        Object.assign(request.draft.themes[0], { [key]: key === 'itemIds' ? [] : '  ' });
        assert.throws(() => Themes.save(state, request, 'missing'));
    }
    Themes.save(state, { ...submit, action: 'draft', draft: { ...draft, corpusReview: '', themes: [], reviewedInterviewIds: [] } }, 'draft');
    const id = read().selected.id;
    assert.throws(() => Themes.save(state, submit, 'stale'), { status: 409 });
    Themes.save(state, { ...submit, expectedRevision: 1 }, 'submit');
    assert.equal(read().selected.id, id);
});
(0, node_test_1.test)('Q4 orders justified subthemes, rejects cycles, missing parents and ambiguous titles', () => {
    const { state, submit, draft, theme } = study();
    const child = { ...theme, title: 'A narrower pattern', id: crypto.randomUUID(), parentId: theme.id };
    draft.themes.unshift(child);
    assert.throws(() => Themes.save(state, submit, 'unexplained'), { message: Themes.errors.hierarchy });
    child.parentReason = 'Specific case of continuity';
    const saveDraft = () => Themes.save(state, { ...submit, action: 'draft' }, 'bad');
    theme.parentId = child.id;
    assert.throws(saveDraft, { message: Themes.errors.hierarchy });
    theme.parentId = '';
    child.parentId = crypto.randomUUID();
    assert.throws(saveDraft, { message: Themes.errors.hierarchy });
    child.parentId = theme.id;
    child.title = ' ' + theme.title.toUpperCase();
    assert.throws(saveDraft, { message: Themes.errors.description });
    child.title = 'Re-entry';
    assert.deepEqual(Evidence.order(draft.themes).map(n => [n.theme.id, n.depth]), [[theme.id, 0], [child.id, 1]]);
    Themes.save(state, submit, 'check');
});
(0, node_test_1.test)('Q4 allows independent emergent findings without imposing a hierarchy or a specific method', () => {
    for (const method of Setup.methods) {
        const { state, submit, theme, read } = study(method);
        Object.assign(theme, { kind: 'finding', itemIds: [], emergent: true });
        Themes.save(state, submit, 'submitted');
        assert.equal(read().source.method.name, method);
        assert.equal(read().selected.themes[0].kind, 'finding');
    }
});
(0, node_test_1.test)('Q4 freezes submissions, requires human decisions and preserves prior versions on revision', () => {
    const { state, submit, read, decision } = study();
    Themes.save(state, submit, 'submitted');
    for (const patch of [{ versionId: crypto.randomUUID() }, { reviewedByHuman: false }, { researcherName: '' }, { action: 'reject', note: '' },
        { draft: submit.draft }, { actor: 'spoof' }]) {
        assert.throws(() => Themes.save(state, { ...decision(), ...patch }, 'bad'));
    }
    assert.throws(() => Themes.save(state, { ...submit, expectedRevision: 1 }, 'silent'));
    Themes.save(state, { ...decision(), action: 'reject' }, 'return');
    const prior = read().selected;
    assert.throws(() => Themes.save(state, { ...submit, expectedRevision: 2 }, 'silent'));
    Themes.save(state, { ...submit, expectedRevision: 2, replaces: prior.id }, 'submitted');
    Themes.save(state, decision(), 'approved', 'a'.repeat(43));
    assert.equal(read().readyForInterpretation, true);
    assert.deepEqual(read().selected.decision.actor, { source: 'account', reference: 'a'.repeat(43) });
    assert.deepEqual(Themes.read(state, { ...qualitative_cjs_1.query, versionId: prior.id }).selected, prior);
    assert.equal(Themes.read(state, { ...qualitative_cjs_1.query, versionId: prior.id }).readyForInterpretation, false);
    assert.throws(() => Themes.read(state, { paperId: 'p2', versionId: prior.id }));
    Themes.validateBackup(state);
});
(0, node_test_1.test)('Q4 revalidates dependencies and retains an exact historical chain after Q3 changes or pending interviews', () => {
    const { state, prior, read, submit, decision } = study();
    Themes.save(state, submit, 'submitted');
    const frozen = read().selected, old = read().source;
    Categories.save(state, { ...prior.submit, replaces: prior.read().selected.id, expectedRevision: 2 }, 'revision');
    assert.equal(read().stale, true);
    assert.throws(() => Themes.save(state, decision(), 'bad'), { status: 409 });
    Categories.save(state, prior.decision(), 'approved');
    assert.deepEqual(read().source, old);
    assert.throws(() => Themes.save(state, decision(), 'bad'), { status: 409 });
    const restart = { ...submit, expectedRevision: 1, replaces: frozen.id };
    assert.throws(() => Themes.save(state, restart, 'stale'), { status: 409 });
    const categoryVersionId = read().replacement.categoryVersionId;
    Themes.save(state, { ...restart, draft: { ...submit.draft, categoryVersionId } }, 'review');
    Themes.save(state, decision(), 'approved');
    assert.equal(read().readyForInterpretation, true);
    assert.deepEqual(Themes.read(state, { ...qualitative_cjs_1.query, versionId: frozen.id }).source, old);
    Interviews.save(state, { ...prior.base.intake, interviewId: crypto.randomUUID() }, 'pending');
    assert.equal(read().pendingInterviews, 1);
    assert.equal(read().readyForInterpretation, false);
    assert.equal(read().selected.status, 'approved');
    Themes.validateBackup(state);
});
(0, node_test_1.test)('Q4 stays private in generic responses and writes, and restores only intact references and decisions', () => {
    const { state, submit, decision } = study();
    Themes.save(state, submit, 'submitted');
    Themes.save(state, decision(), 'approved');
    Themes.validateBackup(state);
    const ordinary = Interviews.publicResponse({ state, qualitativeThemes: state.qualitativeThemes });
    assert.equal(ordinary.state.qualitativeThemes, undefined);
    assert.equal(Object.hasOwn(ordinary, 'qualitativeThemes'), false);
    const next = { papers: state.papers, qualitativeThemes: [] };
    Themes.preserveOnStateSave(state, next);
    assert.deepEqual(next.qualitativeThemes, state.qualitativeThemes);
    for (const patch of [{ categoryVersionId: crypto.randomUUID() }, { themes: [] }, { id: 'bad' }, { number: 7 }, { reviewedInterviewIds: [] },
        { status: 'in-review' }, { decision: { actor: { source: 'self', name: '' }, at: 'now', note: '' } }, { unverified: true }]) {
        const broken = structuredClone(state);
        Object.assign(broken.qualitativeThemes[0].current, patch);
        assert.throws(() => Themes.validateBackup(broken), { message: Themes.errors.backup });
    }
});
