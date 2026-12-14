// Generated from tests/qualitative-interviews.test.cts by npm run compile.
'use strict';
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = require("node:test");
const assert = require("node:assert/strict");
const interviews = require("../app/qualitative-interviews.cjs");
const query = { paperId: 'study', interviewId: 'a1234567-1234-1234-1234-123456789abc' };
const intake = {
    ...query, action: 'import', participantCode: 'P01', language: 'العربية / עברית', date: '2026-12-10', consent: true,
    sourceText: '  السؤال؟\r\n\r\n  [לא ברור] إجابة  ',
    source: { kind: 'recording', recordingCode: 'REC-01', duration: '00:12:10', restrictions: 'No publication / محدود' },
};
function fixture() {
    const state = { papers: [{ id: 'study' }, { id: 'other' }] };
    interviews.save(state, intake, '2026-12-10T10:00:00Z');
    return state;
}
(0, node_test_1.test)('Q1 private source details, consent, safe retries and legacy text sources', () => {
    const state = fixture();
    const record = interviews.read(state, query).interview;
    assert.equal(record.sourceText, intake.sourceText);
    assert.deepEqual(record.source, intake.source);
    assert.equal(record.consentConfirmedAt, '2026-12-10T10:00:00Z');
    const list = interviews.read(state, { paperId: 'study' });
    assert.equal(list.interviews[0].sourceKind, 'recording');
    assert.equal(list.interviews[0].consentRecorded, true);
    assert.doesNotMatch(JSON.stringify(list), /REC-01|No publication|السؤال|إجابة/);
    assert.equal(interviews.read(state, { paperId: 'other' }).interviews.length, 0);
    assert.throws(() => interviews.read(state, { ...query, paperId: 'other' }));
    assert.equal(interviews.save(state, intake, 'later'), false);
    const saved = structuredClone(state);
    assert.throws(() => interviews.save(state, { ...intake, source: { kind: 'text' } }, 'later'));
    assert.deepEqual(state, saved);
    interviews.validateBackup(state);
    delete state.qualitativeInterviews[0].source;
    interviews.validateBackup(state);
    assert.equal(interviews.read(state, query).interview.sourceKind, undefined);
    assert.equal(interviews.read(state, query).interview.sourceText, intake.sourceText);
});
(0, node_test_1.test)('Q1 refuses invalid recording metadata or absent consent before storing any material', () => {
    const state = { papers: [{ id: 'study' }] };
    for (const change of [{ consent: false }, { source: { kind: 'recording', recordingCode: '  ' } },
        { source: { kind: 'text', recordingCode: 'hidden' } }, { source: { kind: 'file' } },
        { source: { kind: 'text', restrictions: 'x'.repeat(1001) } },
        ...['00:60:00', '00:00:00', '-1:00:00', '00:00:60', '12:11', '12:10:00x'].map(duration => ({ source: { ...intake.source, duration } }))]) {
        assert.throws(() => interviews.save(state, { ...intake, ...change }, 'stamp'));
        assert.equal(state.qualitativeInterviews, undefined);
    }
    const input = { ...intake, source: { kind: 'txt', filename: 'hidden.txt', audio: 'hidden' } };
    interviews.save(state, input, 'stamp');
    assert.deepEqual(interviews.read(state, query).interview.source, { kind: 'txt' });
    assert.doesNotMatch(JSON.stringify(state), /hidden/);
});
function versionInput(state) {
    const detail = interviews.read(state, query).interview;
    const segments = structuredClone(detail.selected.segments);
    Object.assign(segments[0], { speaker: 'interviewer', timestamp: '00:00:05' });
    Object.assign(segments[1], { speaker: 'participant', speakerCode: 'P01', language: 'עברית / العربية', review: false,
        translationLanguage: 'English', translation: '  [unclear] answer  ', reviewNote: 'Uncertain passage retained.' });
    return { ...query, action: 'save-version', segments, approve: true, memo: 'Synthetic observations',
        summary: 'Approved interview summary', reviewedAll: true, researcherName: 'AA', expectedRevision: detail.revision };
}
(0, node_test_1.test)('Q1 preserves originals, segments, researcher edits and separate translations across versions', () => {
    const state = fixture();
    const request = versionInput(state);
    interviews.save(state, request, 'one');
    const approved = structuredClone(interviews.read(state, query).interview.selected);
    assert.equal(approved.segments[1].translation, '  [unclear] answer  ');
    assert.equal(approved.segments[1].text, '  [לא ברור] إجابة  ');
    assert.equal(approved.segments[1].timestamp, undefined);
    const revision = versionInput(state);
    revision.segments[0].text = '  السؤال مرة أخرى؟';
    assert.throws(() => interviews.save(state, revision, 'invalid'), /תעדו/);
    revision.segments[0].reviewNote = 'Synthetic correction';
    interviews.save(state, revision, 'two');
    const detail = interviews.read(state, query).interview;
    assert.equal(detail.sourceText, intake.sourceText);
    assert.equal(detail.selected.number, 2);
    assert.notEqual(detail.selected.id, approved.id);
    assert.deepEqual(detail.selected.segments.map(s => s.id), approved.segments.map(s => s.id));
    assert.deepEqual(interviews.read(state, { ...query, versionId: approved.id }).interview.selected, approved);
    interviews.validateBackup(state);
    const corrupted = structuredClone(state);
    corrupted.qualitativeInterviews[0].history[0].segments.reverse();
    assert.throws(() => interviews.validateBackup(corrupted));
    assert.throws(() => interviews.save(state, revision, 'conflict'), { status: 409 });
});
(0, node_test_1.test)('Q1 validates known times, role, uncertainty and paired translation on the server', () => {
    const state = fixture();
    const before = structuredClone(state);
    for (const patch of [{ review: true }, { reviewNote: ' ' }, { speaker: 'invented' }, { speaker: '' }, { timestamp: '1' },
        { timestamp: '00:12:11' }, { timestamp: '00:00:04' }, { translationLanguage: ' ' }, { translation: '' },
        { language: 7 }, { speakerCode: 'A'.repeat(33) }, { id: 'wrong' }]) {
        const request = versionInput(state);
        Object.assign(request.segments[1], patch);
        assert.throws(() => interviews.save(state, request, 'rejected'));
        assert.deepEqual(state, before);
    }
    const incomplete = versionInput(state);
    delete incomplete.segments[1].translationLanguage;
    interviews.save(state, { ...incomplete, approve: false }, 'draft');
    assert.equal(interviews.read(state, query).interview.selected.segments[1].translation, '  [unclear] answer  ');
    const legacy = versionInput(state);
    const fields = legacy.segments.map(({ id, text, review }) => ({ id, text, review }));
    interviews.save(state, { ...legacy, segments: fields, approve: false }, 'from older client');
    assert.equal(interviews.read(state, query).interview.selected.segments[1].translation, '  [unclear] answer  ');
});
(0, node_test_1.test)('Q1 separates repeated lines and marks supported uncertainties without inferring a speaker', () => {
    const state = { papers: [{ id: query.paperId }] };
    interviews.save(state, { ...intake, sourceText: 'same\nsame\n[ غير مسموع ]\n[לא נשמע]\n[Unclear]' }, 'stamp');
    const rows = interviews.read(state, query).interview.selected.segments;
    assert.notEqual(rows[0].id, rows[1].id);
    assert.deepEqual(rows.map(s => s.review), [false, false, true, true, true]);
    assert.ok(rows.every(s => s.speaker === undefined && s.timestamp === undefined));
});
(0, node_test_1.test)('Q1 requires an attributed whole-interview review and keeps it out of drafts and generic records', () => {
    const state = fixture();
    const before = structuredClone(state);
    const command = versionInput(state);
    for (const patch of [{ summary: ' ' }, { memo: '' }, { reviewedAll: false }, { researcherName: ' ' },
        { researcherName: '\u202eA' }, { summary: 'x'.repeat(20001) }, { paperId: 'other' }, { setupVersionId: 'stale' }]) {
        assert.throws(() => interviews.save(state, { ...command, ...patch }, 'bad'));
        assert.deepEqual(state, before);
    }
    const spoof = { ...command, approvedBy: { source: 'account', reference: 'a'.repeat(43) } };
    interviews.save(state, { ...spoof, approve: false }, 'draft');
    const draft = interviews.read(state, query).interview.selected;
    assert.equal(draft.reviewedAll, undefined);
    assert.equal(draft.approvedBy, undefined);
    interviews.save(state, { ...spoof, expectedRevision: 2 }, 'approval');
    const authorized = interviews.read(state, query).interview;
    assert.equal(authorized.selected.reviewedAll, true);
    assert.deepEqual(authorized.selected.approvedBy, { source: 'self', name: 'AA' });
    assert.equal(authorized.readyForCoding, false);
    assert.doesNotMatch(JSON.stringify(interviews.read(state, { paperId: query.paperId })), /summary|Synthetic observations|AA|reviewNote|approvedBy/);
    assert.equal(interviews.publicResponse({ state }).state.qualitativeInterviews, undefined);
    interviews.validateBackup(state);
    const broken = structuredClone(state);
    broken.qualitativeInterviews[0].current.summary = ' ';
    assert.throws(() => interviews.validateBackup(broken));
    const prior = structuredClone(state);
    const legacy = prior.qualitativeInterviews[0].current;
    delete legacy.summary;
    delete legacy.approvedBy;
    delete legacy.reviewedAll;
    interviews.validateBackup(prior);
    assert.equal(interviews.read(prior, query).interview.readyForCoding, false);
});
(0, node_test_1.test)('Q1 readiness belongs to the exact approved Q0 and transcript, with no silent revalidation', () => {
    const setup = require('../app/qualitative-setup.cjs');
    const state = { ...fixture(), activity: [] };
    const paper = state.papers[0];
    paper.questions = 'First question';
    const draft = setup.createDraft(paper);
    draft.context.openIssues = 'Synthetic only';
    Object.assign(draft.method, { name: 'framework', justification: 'Compare cases', approach: 'hybrid',
        depth: 'semantic', adaptation: 'Examine the whole context' });
    Object.assign(draft.items[0], { classification: 'qualitative', rationale: 'Cases', requiredEvidence: 'Accounts',
        availableEvidence: 'Synthetic example', scope: 'partial' });
    const approveSetup = { paperId: query.paperId, expectedRevision: 0, approve: true, draft, researcherName: 'AA',
        confirmedEvidence: [draft.items[0].id] };
    setup.save(state, approveSetup, 'first');
    const setupVersionId = paper.qualitativeSetup.current.id;
    const command = versionInput(state);
    assert.throws(() => interviews.save(state, command, 'missing'), { status: 409 });
    const approve = { ...command, setupVersionId };
    interviews.save(state, approve, 'one', 'a'.repeat(43));
    const approved = structuredClone(interviews.read(state, query).interview);
    assert.deepEqual(approved.selected.approvedBy, { source: 'account', reference: 'a'.repeat(43) });
    assert.equal(approved.selected.setupVersionId, setupVersionId);
    assert.equal(approved.readyForCoding, true);
    const list = () => interviews.read(state, { paperId: query.paperId }).interviews[0];
    paper.questions = 'Replacement';
    assert.equal(list().readyForCoding, false);
    paper.questions = 'First question';
    draft.method.adaptation = 'Review alternate accounts';
    setup.save(state, { ...approveSetup, expectedRevision: 1, reviewedVersionId: setupVersionId }, 'changed');
    const newId = paper.qualitativeSetup.current.id;
    assert.notEqual(newId, setupVersionId);
    assert.equal(list().readyForCoding, false);
    const old = structuredClone(state);
    assert.throws(() => interviews.save(state, { ...approve, expectedRevision: 2 }, 'stale'), { status: 409 });
    assert.deepEqual(state, old);
    interviews.save(state, { ...approve, expectedRevision: 2, setupVersionId: newId }, 'two');
    assert.equal(list().readyForCoding, true);
    const archived = interviews.read(state, { ...query, versionId: approved.selected.id }).interview;
    assert.deepEqual(archived.selected, approved.selected);
    assert.equal(archived.readyForCoding, false);
    interviews.validateBackup(state);
    interviews.save(state, { ...command, approve: false, expectedRevision: 3 }, 'new draft');
    assert.equal(list().readyForCoding, false);
    interviews.validateBackup(state);
});
