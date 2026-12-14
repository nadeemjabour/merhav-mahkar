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
