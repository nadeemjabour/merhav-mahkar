// Generated from tests/qualitative-reports.test.cts by npm run compile.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = require("node:test");
const assert = require("node:assert/strict");
const Reports = require("../app/qualitative-reports.cjs");
const Word = require("../app/qualitative-word.cjs");
const Model = require("../app/report-model.cjs");
const Themes = require("../app/qualitative-themes.cjs");
const Interviews = require("../app/qualitative-interviews.cjs");
const document_libraries_cjs_1 = require("../app/document-libraries.cjs");
const qualitative_cjs_1 = require("./helpers/qualitative.cjs");
const themes_cjs_1 = require("./helpers/themes.cjs");
const reports_cjs_1 = require("./helpers/reports.cjs");
async function xml(data) {
    const zip = await document_libraries_cjs_1.JSZip.loadAsync(data);
    const doc = await zip.file('word/document.xml').async('string');
    const parts = await Promise.all(Object.keys(zip.files).filter(k => k.endsWith('.xml')).map(k => zip.file(k).async('string')));
    return { doc, all: parts.join('') };
}
(0, node_test_1.test)('Q5 requires approval and preserves every original, with no quantitative answers', () => {
    const { state } = (0, themes_cjs_1.study)();
    assert.equal(Reports.read(state, qualitative_cjs_1.query).source, undefined);
    const { source, submit } = (0, reports_cjs_1.reportStudy)();
    assert.throws(() => Reports.save(state, submit, 'bad'), { status: 409 });
    assert.deepEqual(source.allItems.map(i => i.original), ['Experience', 'How?', 'How many?']);
    assert.deepEqual(submit.draft.answers.map(a => a.itemId), source.allItems.slice(0, 2).map(i => i.id));
    assert.equal(source.translations[0].text, 'Return');
    assert.equal(Model.choices({ ...source.allItems[1], scope: 'complete' }).includes('supported'), false);
    assert.ok(Model.choices({ ...source.allItems[0], scope: 'complete' }).includes('supported'));
    assert.deepEqual(Model.choices({ ...source.allItems[0], scope: 'not-answerable' }), ['pending', 'insufficient']);
});
(0, node_test_1.test)('Q5 rejects invented evidence, partial overclaims, duplicate or foreign links and missing explanations', () => {
    const { state, source, submit } = (0, reports_cjs_1.reportStudy)();
    const before = structuredClone(state);
    for (const patch of [{ coverage: 'supported' }, { coverage: 'pending' }, { coverage: 'insufficient' }, { gap: ' ' },
        { itemId: source.allItems[2].id }, { itemId: source.allItems[0].id }, { questionIds: [source.allItems[0].id] },
        { themeIds: [] }, { themeIds: [crypto.randomUUID()] }, { themeIds: [source.themes[0].id, source.themes[0].id] },
        { quote: 'Fabricated' }, { conclusion: '' }, { interpretation: '' }, { finding: '' }, { recommendation: '' }]) {
        const input = structuredClone(submit);
        Object.assign(input.draft.answers[1], patch);
        assert.throws(() => Reports.save(state, input, 'bad'));
        assert.deepEqual(state, before);
    }
    const input = structuredClone(submit);
    input.draft.answers.pop();
    assert.throws(() => Reports.save(state, input, 'incomplete'));
    assert.throws(() => Reports.save(state, { ...submit, paperId: 'p2' }, 'wrong study'));
    Object.assign(submit.draft.answers[1], { coverage: 'insufficient', themeIds: [], finding: '', interpretation: '', conclusion: '', recommendation: '' });
    Reports.save(state, submit, 'review');
});
(0, node_test_1.test)('Q5 separates verified study sources from suggestions and requires transparent gaps', () => {
    const { state, source, draft, submit } = (0, reports_cjs_1.reportStudy)();
    assert.equal(source.library.length, 2);
    for (const patch of [{ sourceId: 'other' }, { citation: 'Invented' }, { verification: '  ' }, { discussion: '' },
        { themeIds: [] }, { themeIds: ['bad'] }, { release: true, verified: false }]) {
        const input = structuredClone(submit);
        Object.assign(input.draft.references[0], patch);
        assert.throws(() => Reports.save(state, input, 'bad'));
    }
    draft.references = [];
    draft.narrative.literatureLimits = '';
    assert.throws(() => Reports.save(state, submit, 'missing'));
    draft.narrative.literatureLimits = 'No verified sources available';
    draft.appendixAuthorized = false;
    assert.throws(() => Reports.save(state, submit, 'private appendix'));
    draft.narrative.appendix = '';
    Reports.save(state, submit, 'review');
});
(0, node_test_1.test)('Q5 saves incomplete drafts, freezes submissions and requires attributed human and privacy decisions', () => {
    const { state, draft, submit, source, read, decision } = (0, reports_cjs_1.reportStudy)();
    Reports.save(state, { ...submit, action: 'draft', draft: Model.blank(source) }, 'draft');
    assert.throws(() => Reports.save(state, submit, 'old'), { status: 409 });
    const id = read().selected.id;
    Reports.save(state, { ...submit, expectedRevision: 1 }, 'submit');
    assert.equal(read().selected.id, id);
    assert.throws(() => Reports.save(state, { ...submit, expectedRevision: 2 }, 'overwrite'));
    for (const patch of [{ versionId: crypto.randomUUID() }, { reviewedByHuman: false }, { researcherName: '' }, { publicationReviewed: false },
        { draft }, { actor: 'AI' }, { action: 'reject', publicationReviewed: false, note: '' }]) {
        assert.throws(() => Reports.save(state, { ...decision(), ...patch }, 'bad'));
    }
    Reports.save(state, { ...decision(), action: 'reject', publicationReviewed: false }, 'return');
    const first = read().selected;
    assert.throws(() => Reports.save(state, { ...submit, expectedRevision: 3 }, 'silent'));
    Reports.save(state, { ...submit, expectedRevision: 3, replaces: first.id }, 'submit');
    Reports.save(state, decision(), 'approved', 'a'.repeat(43));
    assert.deepEqual(read().selected.decision.actor, { source: 'account', reference: 'a'.repeat(43) });
    assert.equal(read().approved, true);
    assert.deepEqual(Reports.read(state, { ...qualitative_cjs_1.query, versionId: first.id }).selected, first);
    assert.throws(() => Reports.read(state, { paperId: 'p2', versionId: first.id }));
    Reports.validateBackup(state);
});
(0, node_test_1.test)('Q5 revalidates changed references while retaining the original bibliographic snapshot', () => {
    const { state, submit, read, decision, download } = (0, reports_cjs_1.reportStudy)();
    Reports.save(state, submit, 'submit');
    Reports.save(state, decision(), 'approved');
    const previous = read().selected;
    state.sources[0].title = 'Changed edition';
    assert.equal(read().approved, false);
    assert.equal(read().stale, true);
    assert.throws(() => Reports.forExport(state, download('publication')));
    const draft = Model.blank(read().replacement, previous);
    assert.equal(draft.references.length, 1);
    Reports.save(state, { ...submit, draft, expectedRevision: 2, action: 'draft', replaces: previous.id }, 'review');
    assert.deepEqual(Reports.read(state, { ...qualitative_cjs_1.query, versionId: previous.id }).selected, previous);
    assert.match(previous.references[0].citation, /Synthetic reference/);
    Reports.validateBackup(state);
});
(0, node_test_1.test)('Q5 stops approval after an upstream change and starts a fresh report on replacement themes', () => {
    const { state, submit, q4, decision, read } = (0, reports_cjs_1.reportStudy)();
    Reports.save(state, submit, 'submit');
    const previous = read().selected;
    Themes.save(state, { ...q4.submit, expectedRevision: 2, replaces: q4.read().selected.id }, 'new');
    assert.equal(read().stale, true);
    assert.throws(() => Reports.save(state, decision(), 'stale'), { status: 409 });
    Themes.save(state, q4.decision(), 'review');
    const draft = Model.blank(read().replacement, previous);
    assert.equal(draft.narrative.title, '');
    assert.equal(draft.publication, null);
    Reports.save(state, { ...submit, action: 'draft', draft, replaces: previous.id, expectedRevision: 1 }, 'new');
    Interviews.save(state, { ...q4.prior.base.intake, interviewId: crypto.randomUUID() }, 'pending');
    assert.equal(read().stale, true);
    assert.equal(read().pendingInterviews, 1);
    Reports.validateBackup(state);
});
(0, node_test_1.test)('Q5 confidential Word exports preserve originals, full-segment translations, audit links and all 17 sections', async () => {
    const { state, submit, source, download, decision } = (0, reports_cjs_1.reportStudy)();
    Reports.save(state, submit, 'submit');
    const provisional = await xml(await Word.generate(state, download()));
    assert.match(provisional.all, /Provisional copy/);
    assert.throws(() => Reports.forExport(state, download('publication')));
    Reports.save(state, decision(), 'approved');
    for (const [i, language] of ['he', 'en', 'ar'].entries()) {
        const { doc, all } = await xml(await Word.generate(state, download('confidential', language)));
        for (const key of Model.sections)
            assert.ok(doc.includes(Model.terms[key][i]), key);
        for (const literal of ['How many?', 'How?', source.assignments[0].quote, source.assignments[0].segmentId,
            'Return', 'Private sample appendix', 'Synthetic reference', 'Private assessment conclusion', 'Private assessment recommendation']) {
            assert.ok(doc.includes(literal), literal);
        }
        assert.doesNotMatch(all, /Unverified work|Private sample proposals|Different project/);
        if (language !== 'en') {
            assert.match(doc, /<w:bidi[ />]/);
            assert.match(doc, /<w:rtl[ />]/);
            assert.match(doc, /<w:bidiVisual[ />]/);
        }
        assert.equal((doc.match(/w:pStyle w:val="Heading1"/g) || []).length, 17);
    }
});
(0, node_test_1.test)('Q5 publication output uses only cleared narrative, structural aliases and specifically released verified citations', async () => {
    const { state, submit, source, download, decision } = (0, reports_cjs_1.reportStudy)();
    submit.draft.references[0].release = true;
    Reports.save(state, submit, 'submit');
    Reports.save(state, decision(), 'approved');
    const { all } = await xml(await Word.generate(state, download('publication')));
    assert.match(all, /Anonymous example summary/);
    assert.match(all, /Synthetic reference/);
    assert.match(all, /Identifiers and private source material withheld/);
    for (const secret of ['Private', 'Unverified work', 'P01', 'How many?', 'How?', source.assignments[0].quote, source.themes[0].title,
        source.setupVersionId, source.interviews[0].interviewId, source.assignments[0].segmentId])
        assert.ok(!all.includes(secret), secret);
    for (const patch of [{ expectedRevision: 0 }, { confirmed: false }, { audience: 'summary' }, { language: 'es' }, { paperId: 'p2' },
        { publication: { title: 'bypass' } }])
        assert.throws(() => Reports.forExport(state, { ...download('publication'), ...patch }));
});
(0, node_test_1.test)('Q5 rejects publication without a cleared edition and marks a stale private copy provisional', async () => {
    const { state, submit, decision, download } = (0, reports_cjs_1.reportStudy)();
    submit.draft.publication = null;
    Reports.save(state, submit, 'submitted');
    Reports.save(state, { ...decision(), publicationReviewed: false }, 'approved');
    assert.throws(() => Reports.forExport(state, download('publication')));
    state.sources[0].year = '2027';
    const { all } = await xml(await Word.generate(state, download()));
    assert.match(all, /Revalidation required/);
    assert.doesNotMatch(all, /2027 · Synthetic/);
});
(0, node_test_1.test)('Q5 stays private in generic reads and saves and rejects invalid backups', () => {
    const { state, submit, decision } = (0, reports_cjs_1.reportStudy)();
    Reports.save(state, submit, 'submitted');
    Reports.save(state, decision(), 'approved');
    const response = Interviews.publicResponse({ state, qualitativeReports: state.qualitativeReports });
    assert.equal(response.state.qualitativeReports, undefined);
    assert.equal(Object.hasOwn(response, 'qualitativeReports'), false);
    const next = { papers: state.papers, qualitativeReports: [] };
    Reports.preserveOnStateSave(state, next);
    assert.deepEqual(next.qualitativeReports, state.qualitativeReports);
    Reports.validateBackup(state);
    for (const patch of [{ themeVersionId: crypto.randomUUID() }, { answers: [] }, { number: 6 }, { id: 'bad' },
        { publication: null }, { status: 'in-review' }, { approvedBy: 'invented' }]) {
        const broken = structuredClone(state);
        Object.assign(broken.qualitativeReports[0].current, patch);
        assert.throws(() => Reports.validateBackup(broken), { message: Reports.errors.backup });
    }
});
