// Generated from tests/helpers/qualitative.cts by npm run compile.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.text = exports.query = exports.paperId = void 0;
exports.fixture = fixture;
const coding = require("../../app/qualitative-coding.cjs");
const setup = require("../../app/qualitative-setup.cjs");
const interviews = require("../../app/qualitative-interviews.cjs");
exports.paperId = 'p1';
exports.query = { paperId: exports.paperId };
const interviewId = 'a563abcd-1234-1234-ffff-123456789abc';
exports.text = '  عودة 🌍 · חזרה · חזרה  ';
function fixture(method = 'framework') {
    const state = { papers: [{ id: exports.paperId, questions: 'How?\nHow many?', goal: 'Experience' }, { id: 'p2' }], activity: [] };
    const paper = state.papers[0];
    const design = setup.createDraft(paper);
    Object.assign(design.method, { name: method, justification: 'Synthetic accounts', approach: 'hybrid', depth: 'semantic',
        adaptation: 'Compare in context', ...(method === 'other' ? { otherName: 'Synthetic method' } : {}) });
    design.context.openIssues = 'Illustration only';
    design.items.forEach((item, i) => Object.assign(item, { classification: i === 2 ? 'quantitative' : i === 1 ? 'mixed' : 'qualitative',
        qualitativeComponent: 'Experience', quantitativeComponent: 'Count', rationale: 'Purpose', requiredEvidence: 'Records',
        availableEvidence: 'Synthetic', scope: i === 2 ? 'unassessed' : 'partial' }));
    const itemIds = design.items.slice(0, 2).map(i => i.id);
    const setupInput = { ...exports.query, expectedRevision: 0, approve: true, draft: design, researcherName: 'Researcher', confirmedEvidence: itemIds };
    setup.save(state, setupInput, 'Q0');
    const setupVersionId = paper.qualitativeSetup.current.id;
    const intake = { ...exports.query, action: 'import', interviewId, participantCode: 'P01', language: 'he / ar', date: '', consent: true,
        sourceText: 'Prompt?\r\n' + exports.text + '\r\nMinority account\r\nUnknown' };
    interviews.save(state, intake, 'import');
    const tr = interviews.read(state, intake).interview.selected;
    const segments = structuredClone(tr.segments);
    const roles = ['interviewer', 'participant', 'participant', 'unknown'];
    segments.forEach((s, i) => s.speaker = roles[i]);
    Object.assign(segments[1], { timestamp: '00:00:03', speakerCode: 'A', translation: 'Return', translationLanguage: 'en' });
    const approval = { ...exports.query, action: 'save-version', interviewId, segments, expectedRevision: 1, approve: true,
        setupVersionId, summary: 'Sample', memo: 'Checked', reviewedAll: true, researcherName: 'AB' };
    interviews.save(state, approval, 'Q1');
    const ref = { interviewId, versionId: tr.id };
    const code = { id: crypto.randomUUID(), name: 'Return', definition: 'Describes return', inclusion: 'Re-entry', exclusion: 'Departure' };
    const quote = 'חזרה', start = exports.text.lastIndexOf(quote);
    const row = { ...ref, id: crypto.randomUUID(), segmentId: segments[1].id, codeId: code.id, participantCode: 'P01',
        timestamp: '00:00:03', speakerCode: 'A', start, end: start + quote.length, quote, itemIds, emergent: false, observation: 'minority',
        context: 'After a question', rationale: 'Explicit account', alternatives: 'Could be ironic', notes: 'Read together' };
    const draft = { setupVersionId, sources: [ref], codes: [code], assignments: [row],
        skipped: [{ ...ref, segmentId: segments[2].id, reason: 'Not relevant in this reading' }], memo: 'First pass' };
    const submit = { ...exports.query, action: 'submit', expectedRevision: 0, draft };
    const read = () => coding.read(state, exports.query);
    const decision = () => ({ ...exports.query, action: 'approve', expectedRevision: read().revision,
        versionId: read().selected.id, reviewedByHuman: true, note: 'Reviewed', researcherName: '  AA  ' });
    return { state, read, row, segments, design, setupInput, approval, intake, draft, submit, decision };
}
