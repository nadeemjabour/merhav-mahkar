// Generated from tests/helpers/themes.cts by npm run compile.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.study = study;
const Themes = require("../../app/qualitative-themes.cjs");
const Categories = require("../../app/qualitative-categories.cjs");
const qualitative_cjs_1 = require("./qualitative.cjs");
const categories_cjs_1 = require("./categories.cjs");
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
