// Generated from tests/qualitative-coding.test.cts by npm run compile.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = require("node:test");
const assert = require("node:assert/strict");
const coding = require("../app/qualitative-coding.cjs");
const setup = require("../app/qualitative-setup.cjs");
const interviews = require("../app/qualitative-interviews.cjs");
const paperId = 'p1';
const query = { paperId };
const interviewId = 'a563abcd-1234-1234-ffff-123456789abc';
const text = '  عودة 🌍 · חזרה · חזרה  ';
function fixture(method = 'framework') {
    const state = { papers: [{ id: paperId, questions: 'How?\nHow many?', goal: 'Experience' }, { id: 'p2' }], activity: [] };
    const paper = state.papers[0];
    const design = setup.createDraft(paper);
    Object.assign(design.method, { name: method, justification: 'Synthetic accounts', approach: 'hybrid', depth: 'semantic',
        adaptation: 'Compare in context', ...(method === 'other' ? { otherName: 'Synthetic method' } : {}) });
    design.context.openIssues = 'Illustration only';
    design.items.forEach((item, i) => Object.assign(item, { classification: i === 2 ? 'quantitative' : i === 1 ? 'mixed' : 'qualitative',
        qualitativeComponent: 'Experience', quantitativeComponent: 'Count', rationale: 'Purpose', requiredEvidence: 'Records',
        availableEvidence: 'Synthetic', scope: i === 2 ? 'unassessed' : 'partial' }));
    const itemIds = design.items.slice(0, 2).map(i => i.id);
    const setupInput = { ...query, expectedRevision: 0, approve: true, draft: design, researcherName: 'Researcher', confirmedEvidence: itemIds };
    setup.save(state, setupInput, 'Q0');
    const setupVersionId = paper.qualitativeSetup.current.id;
    const intake = { ...query, action: 'import', interviewId, participantCode: 'P01', language: 'he / ar', date: '', consent: true,
        sourceText: 'Prompt?\r\n' + text + '\r\nMinority account\r\nUnknown' };
    interviews.save(state, intake, 'import');
    const tr = interviews.read(state, intake).interview.selected;
    const segments = structuredClone(tr.segments);
    const roles = ['interviewer', 'participant', 'participant', 'unknown'];
    segments.forEach((s, i) => s.speaker = roles[i]);
    Object.assign(segments[1], { timestamp: '00:00:03', speakerCode: 'A', translation: 'Return', translationLanguage: 'en' });
    const approval = { ...query, action: 'save-version', interviewId, segments, expectedRevision: 1, approve: true,
        setupVersionId, summary: 'Sample', memo: 'Checked', reviewedAll: true, researcherName: 'AB' };
    interviews.save(state, approval, 'Q1');
    const ref = { interviewId, versionId: tr.id };
    const code = { id: crypto.randomUUID(), name: 'Return', definition: 'Describes return', inclusion: 'Re-entry', exclusion: 'Departure' };
    const quote = 'חזרה', start = text.lastIndexOf(quote);
    const row = { ...ref, id: crypto.randomUUID(), segmentId: segments[1].id, codeId: code.id, participantCode: 'P01',
        timestamp: '00:00:03', speakerCode: 'A', start, end: start + quote.length, quote, itemIds, emergent: false, observation: 'minority',
        context: 'After a question', rationale: 'Explicit account', alternatives: 'Could be ironic', notes: 'Read together' };
    const draft = { setupVersionId, sources: [ref], codes: [code], assignments: [row],
        skipped: [{ ...ref, segmentId: segments[2].id, reason: 'Not relevant in this reading' }], memo: 'First pass' };
    const submit = { ...query, action: 'submit', expectedRevision: 0, draft };
    const read = () => coding.read(state, query);
    const decision = () => ({ ...query, action: 'approve', expectedRevision: read().revision,
        versionId: read().selected.id, reviewedByHuman: true, note: 'Reviewed', researcherName: '  AA  ' });
    return { state, read, row, segments, design, setupInput, approval, intake, draft, submit, decision };
}
(0, node_test_1.test)('Q2 validates speaker, scope, exact repeated range, identity, translation and real timestamps before writing', () => {
    const { state, read, submit, row, segments, design } = fixture();
    assert.equal(read().active.items.length, 2);
    assert.deepEqual(read().active.sources[0].participantSegments, segments.slice(1, 3).map(s => s.id));
    const before = structuredClone(state);
    for (const patch of [{ quote: 'Invention' }, { quote: 'Return' }, { participantCode: 'P99' }, { timestamp: '00:10:00' },
        { speakerCode: 'B' }, { interviewId: crypto.randomUUID() }, { versionId: crypto.randomUUID() }, { end: row.end - 1 },
        { start: -1 }, { start: row.start + 0.2 }, { segmentId: segments[0].id, quote: 'Prompt?', start: 0, end: 7, timestamp: undefined, speakerCode: undefined },
        { segmentId: segments[3].id, quote: 'Unknown', start: 0, end: 7, timestamp: undefined, speakerCode: undefined },
        { start: text.indexOf('🌍') + 1, quote: text.slice(text.indexOf('🌍') + 1, row.end) },
        { itemIds: [design.items[2].id] }, { itemIds: ['elsewhere'] }, { itemIds: [] }, { context: '' }, { rationale: ' ' }, { codeId: 'other' }]) {
        const payload = structuredClone(submit);
        Object.assign(payload.draft.assignments[0], patch);
        assert.throws(() => coding.save(state, payload, 'bad'));
        assert.deepEqual(state, before);
    }
    assert.throws(() => coding.save(state, { ...submit, paperId: 'p2' }, 'bad'));
    coding.save(state, submit, 'review');
    assert.deepEqual(read().selected.assignments, [row]);
    assert.throws(() => coding.read(state, { paperId: 'p2', versionId: read().selected.id }));
    assert.equal(coding.read(state, { paperId: 'p2' }).selected, undefined);
});
(0, node_test_1.test)('Q2 accepts overlapping codes, mixed and emergent links, requires a reason for every uncoded participant segment', () => {
    const { state, draft, submit, read, row } = fixture();
    const second = crypto.randomUUID();
    draft.codes.push({ ...draft.codes[0], id: second, name: 'Movement' });
    draft.assignments.push({ ...row, id: crypto.randomUUID(), emergent: true, itemIds: [], observation: 'contradiction' });
    assert.throws(() => coding.save(state, submit, 'duplicate'), { message: coding.errors.duplicate });
    Object.assign(draft.assignments[1], { codeId: second, rationale: 'Alternative meaning' });
    const skipped = draft.skipped.pop();
    assert.throws(() => coding.save(state, submit, 'gap'), { message: coding.errors.coverage });
    draft.skipped = [{ ...skipped, reason: ' ' }];
    assert.throws(() => coding.save(state, submit, 'empty'));
    draft.skipped = [skipped, { ...skipped, segmentId: row.segmentId }];
    assert.throws(() => coding.save(state, submit, 'also coded'));
    draft.skipped = [skipped];
    coding.save(state, submit, 'review');
    assert.equal(read().selected.assignments.length, 2);
    assert.equal(read().readyForCategories, false);
});
(0, node_test_1.test)('Q2 adapts codebook requirements to the chosen method and permits incomplete drafts', () => {
    for (const method of setup.methods) {
        const { state, draft, submit, read } = fixture(method);
        draft.codes[0].inclusion = '';
        draft.codes[0].exclusion = '';
        coding.save(state, { ...submit, action: 'draft' }, 'draft');
        const id = read().selected.id;
        submit.expectedRevision = 1;
        if (method === 'codebook-thematic') {
            assert.throws(() => coding.save(state, submit, 'invalid'), { message: coding.errors.rules });
            Object.assign(draft.codes[0], { inclusion: 'Include', exclusion: 'Exclude' });
        }
        coding.save(state, submit, 'submit');
        assert.equal(read().selected.id, id);
        assert.equal(read().selected.status, 'in-review');
        assert.equal(read().scope.method.name, method);
    }
});
(0, node_test_1.test)('Q2 freezes submissions, rejects self-approval by AI and preserves decisions across revision and rejection', () => {
    const { state, submit, decision, read } = fixture();
    coding.save(state, submit, 'submit');
    const frozen = structuredClone(state);
    for (const patch of [{ reviewedByHuman: false }, { actor: 'ai' }, { approvedBy: 'assistant' }, { ai: true },
        { researcherName: '' }, { draft: submit.draft }, { versionId: 'fake' }, { action: 'reject', note: '' }, { expectedRevision: 0 }]) {
        assert.throws(() => coding.save(state, { ...decision(), ...patch }, 'bad'));
        assert.deepEqual(state, frozen);
    }
    assert.throws(() => coding.save(state, { ...submit, expectedRevision: 1 }, 'replace'));
    coding.save(state, { ...decision(), action: 'reject', note: 'Compare cases' }, 'reject');
    const rejected = structuredClone(read().selected);
    assert.deepEqual(rejected.decision.actor, { source: 'self', name: 'AA' });
    assert.equal(rejected.status, 'rejected');
    coding.save(state, { ...submit, expectedRevision: 2 }, 'submit2');
    const account = 'p'.repeat(43);
    coding.save(state, decision(), 'decision', account);
    assert.deepEqual(read().selected.decision.actor, { source: 'account', reference: account });
    assert.equal(read().selected.number, 2);
    assert.equal(read().readyForCategories, true);
    const old = coding.read(state, { ...query, versionId: rejected.id });
    assert.deepEqual(old.selected, rejected);
    assert.equal(old.readyForCategories, false);
    coding.validateBackup(state);
});
(0, node_test_1.test)('Q2 stops on changes to Q0, pending interviews and revised Q1 sources, retaining original versions', () => {
    const { state, read, submit, decision, approval, intake } = fixture();
    coding.save(state, submit, 'submit');
    coding.save(state, decision(), 'approve');
    const approved = structuredClone(read().selected);
    state.papers[0].questions = 'Changed';
    assert.equal(read().stale, true);
    assert.equal(read().readyForCategories, false);
    state.papers[0].questions = 'How?\nHow many?';
    interviews.save(state, { ...intake, interviewId: crypto.randomUUID() }, 'pending');
    assert.equal(read().pendingInterviews, 1);
    assert.equal(read().readyForCategories, false);
    interviews.save(state, { ...approval, expectedRevision: 2, approve: false }, 'new draft');
    assert.equal(read().stale, true);
    assert.throws(() => coding.save(state, { ...submit, expectedRevision: 2 }, 'stale'), { status: 409 });
    interviews.save(state, { ...approval, expectedRevision: 3 }, 'approved again');
    assert.equal(read().stale, true);
    const draft = structuredClone(submit.draft);
    draft.sources[0].versionId = read().active.sources[0].versionId;
    assert.throws(() => coding.save(state, { ...submit, expectedRevision: 2, draft, replaces: approved.id }, 'silent'));
    draft.assignments = [];
    draft.skipped = [];
    const restart = { ...submit, action: 'draft', expectedRevision: 2, draft };
    assert.throws(() => coding.save(state, restart, 'unconfirmed'));
    coding.save(state, { ...restart, replaces: approved.id }, 'reset');
    assert.deepEqual(coding.read(state, { ...query, versionId: approved.id }).selected, approved);
    assert.equal(read().selected.number, 2);
    coding.validateBackup(state);
});
(0, node_test_1.test)('Q2 backup validation rechecks evidence and rejects tampering while generic state stays private', () => {
    const { state, submit, decision } = fixture();
    coding.save(state, submit, 'submit');
    coding.save(state, decision(), 'approve');
    coding.validateBackup(state);
    const stripped = interviews.publicResponse({ state });
    assert.equal(stripped.state.qualitativeInterviews, undefined);
    assert.equal(stripped.state.qualitativeCoding, undefined);
    const next = { papers: state.papers, qualitativeCoding: [] };
    coding.preserveOnStateSave(state, next);
    assert.deepEqual(next.qualitativeCoding, state.qualitativeCoding);
    for (const patch of [{ quote: 'tampered' }, { segmentId: crypto.randomUUID() }, { participantCode: 'Other' }]) {
        const broken = structuredClone(state);
        Object.assign(broken.qualitativeCoding[0].current.assignments[0], patch);
        assert.throws(() => coding.validateBackup(broken), { message: coding.errors.backup });
    }
});
(0, node_test_1.test)('Q2 keeps segment coverage distinct for two interviews with the same participant and wording', () => {
    const { state, read, submit, decision, draft, intake, approval } = fixture();
    const newId = crypto.randomUUID();
    interviews.save(state, { ...intake, interviewId: newId }, 'second import');
    const tr = interviews.read(state, { paperId, interviewId: newId }).interview.selected;
    const segments = approval.segments.map((s, i) => ({ ...s, id: tr.segments[i].id }));
    interviews.save(state, { ...approval, interviewId: newId, segments }, 'second approval');
    const second = { interviewId: newId, versionId: tr.id };
    assert.equal(read().active?.sources.length, 2);
    assert.throws(() => coding.save(state, submit, 'incomplete inventory'), { status: 409 });
    draft.sources.push(second);
    assert.throws(() => coding.save(state, submit, 'incomplete coverage'), { message: coding.errors.coverage });
    draft.assignments.push({ ...draft.assignments[0], ...second, id: crypto.randomUUID(), segmentId: segments[1].id });
    draft.skipped.push({ ...draft.skipped[0], ...second, segmentId: segments[2].id });
    coding.save(state, submit, 'complete');
    coding.save(state, decision(), 'approved');
    assert.equal(read().readyForCategories, true);
    coding.validateBackup(state);
});
(0, node_test_1.test)('Q2 preserves an earlier setup and prevents decisions after a new Q0 version even for matching text', () => {
    const { state, read, submit, decision, setupInput, design, approval } = fixture();
    coding.save(state, submit, 'frozen');
    const review = decision();
    const old = structuredClone(read().selected);
    const changed = structuredClone(design);
    changed.method.adaptation = 'Reconsider the study context';
    setup.save(state, { ...setupInput, expectedRevision: 1, draft: changed, reviewedVersionId: old.setupVersionId }, 'new setup');
    assert.equal(read().pendingInterviews, 1);
    assert.equal(read().stale, true);
    assert.throws(() => coding.save(state, review, 'old decision'), { status: 409 });
    interviews.save(state, { ...approval, setupVersionId: read().active.setupVersionId, expectedRevision: 2 }, 'confirmed again');
    assert.throws(() => coding.save(state, review, 'moved decision'), { status: 409 });
    assert.equal(read().scope.setupVersionId, old.setupVersionId);
    assert.deepEqual(read().selected, old);
    coding.validateBackup(state);
});
