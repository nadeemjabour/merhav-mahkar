// Generated from tests/helpers/categories.cts by npm run compile.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.scenario = scenario;
const Categories = require("../../app/qualitative-categories.cjs");
const Coding = require("../../app/qualitative-coding.cjs");
const Interviews = require("../../app/qualitative-interviews.cjs");
const qualitative_cjs_1 = require("./qualitative.cjs");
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
