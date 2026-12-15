// Generated from app/qualitative-reports.cts by npm run compile.
"use strict";
const Themes = require("./qualitative-themes.cjs");
const Model = require("./report-model.cjs");
const Setup = require("./qualitative-setup.cjs");
const Links = require("./research-links.cjs");
const errors = Object.fromEntries(Object.entries(Model.terms).map(([k, v]) => [k, v[0]]));
function fail(message = errors.invalid) { throw Error(message); }
function conflict(message) { throw Object.assign(Error(message), { status: 409 }); }
function fields(value, keys) {
    const allowed = keys.split(' ');
    if (!value || typeof value !== 'object' || Array.isArray(value) ||
        Object.keys(value).some(k => !allowed.includes(k)))
        fail();
}
function text(value, limit = 4000) {
    if (typeof value !== 'string' || value.length > limit || /[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(value))
        fail();
    return value;
}
function unique(id, seen, message = errors.invalid) {
    if (typeof id !== 'string' || seen.has(id))
        fail(message);
    seen.add(id);
    return id;
}
function identifier(id) {
    if (typeof id !== 'string' || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id))
        fail();
    return id;
}
function list(items, limit) {
    if (!Array.isArray(items) || items.length > limit)
        fail();
    return items;
}
function ids(input, available, message) {
    const seen = new Set();
    return list(input, available.size).map(id => {
        if (!available.has(id))
            fail(message);
        return unique(id, seen, message);
    });
}
// A citation is always resolved from a source attached to this study, including shared sources.
function library(state, paperId) {
    return (state.sources || []).filter(row => Links.linkedPaperIds(row, state).includes(paperId))
        .map(row => ({ sourceId: row.id, citation: [row.authors, row.year, row.title || row.name, row.journal, row.bibliography, row.doi, row.link]
            .filter(x => typeof x === 'string' || typeof x === 'number').map(x => String(x).trim()).filter(Boolean).join(' · ') }))
        .filter(r => r.sourceId && r.citation);
}
function source(state, paperId, result) {
    const v = result.selected, scope = result.source;
    if (!v || !scope || v.status !== 'approved' || !v.decision)
        fail(errors.stale);
    const setup = state.papers.find(p => p.id === paperId)?.qualitativeSetup;
    const original = setup && [setup.current, ...setup.history].find(x => x.id === scope.setupVersionId && x.status === 'approved');
    if (!original)
        fail(errors.stale);
    const records = new Map((state.qualitativeInterviews || []).filter(r => r.paperId === paperId).map(r => [r.id, r]));
    const translations = [];
    const bySegment = new Map();
    const interviewsReviewed = scope.interviews.map(ref => {
        const interview = records.get(ref.interviewId);
        const version = interview && [interview.current, ...interview.history].find(r => r.id === ref.versionId);
        if (!interview || !version || version.status !== 'approved')
            fail(errors.stale);
        for (const segment of version.segments)
            if (segment.translation) {
                bySegment.set(interview.id + '/' + segment.id, { text: segment.translation, language: segment.translationLanguage || '' });
            }
        return { interviewId: interview.id, summary: version.summary || '', memo: version.memo, language: interview.language };
    });
    for (const row of scope.assignments) {
        const translation = bySegment.get(row.interviewId + '/' + row.segmentId);
        if (translation)
            translations.push({ assignmentId: row.id, ...translation });
    }
    return { ...scope, themeVersionId: v.id, themeNumber: v.number, themes: v.themes, corpusReview: v.corpusReview,
        refinement: v.refinement, allItems: original.items, interviewsReviewed, translations, library: library(state, paperId) };
}
function outdated(version, active) {
    return !active || version.themeVersionId !== active.themeVersionId ||
        version.references.some(r => !Model.validReference(r, active));
}
function read(state, { paperId, versionId }) {
    const current = Themes.read(state, { paperId });
    const register = state.qualitativeReports?.find(r => r.paperId === paperId);
    const versions = register ? [register.current, ...register.history.toReversed()] : [];
    const selected = versionId ? versions.find(v => v.id === versionId) : register?.current;
    if (versionId && !selected)
        fail(errors.missing);
    const active = current.readyForInterpretation ? source(state, paperId, current) : undefined;
    const stale = !!selected && outdated(selected, active);
    const original = stale && selected ? source(state, paperId, Themes.read(state, { paperId, versionId: selected.themeVersionId })) : active;
    return { revision: register?.revision || 0, selected, source: original, replacement: stale ? active : undefined, stale,
        versions: versions.map(({ id, number, status }) => ({ id, number, status })), pendingInterviews: current.pendingInterviews,
        approved: !!(selected && selected === register?.current && selected.status === 'approved' && !stale) };
}
function prose(values, keys, required, message) {
    fields(values, keys.join(' '));
    const result = Model.empty(keys);
    for (const key of keys) {
        result[key] = text(values[key], 20000);
        if (required.includes(key) && !result[key].trim())
            fail(message);
    }
    return result;
}
function answers(input, scope, complete) {
    const items = scope.allItems.filter(Model.inScope);
    const byId = new Map(items.map(i => [i.id, i]));
    const questionIds = new Set(items.filter(i => i.kind === 'question').map(i => i.id));
    const seen = new Set();
    const result = list(input.answers, items.length).map((row) => {
        fields(row, 'itemId coverage themeIds questionIds ' + Model.answerKeys.join(' '));
        const itemId = unique(row.itemId, seen, errors.answersError), item = byId.get(itemId);
        if (!item || !Model.choices(item).includes(row.coverage))
            fail(errors.answersError);
        const eligible = new Set(Model.availableThemes(scope, itemId).map(t => t.id));
        const themeIds = ids(row.themeIds, eligible, errors.answersError);
        const links = ids(row.questionIds, item.kind === 'objective' ? questionIds : new Set(), errors.answersError);
        const { coverage } = row;
        const narrative = Model.empty(Model.answerKeys);
        for (const key of Model.answerKeys)
            narrative[key] = text(row[key], 12000);
        if (complete) {
            if (coverage === 'pending')
                fail(errors.answersError);
            if (coverage === 'insufficient') {
                if (!narrative.gap.trim() || Model.answerKeys.some(k => k !== 'gap' && narrative[k].trim()))
                    fail(errors.answersError);
            }
            else if (!themeIds.length || Model.answerKeys.some(k => (k !== 'gap' || coverage === 'partial') && !narrative[k].trim())) {
                fail(errors.answersError);
            }
        }
        return { itemId, coverage, themeIds, questionIds: links, ...narrative };
    });
    if (seen.size !== items.length)
        fail(errors.answersError);
    return result;
}
function normalize(input, scope, complete, archived = false) {
    if (!input || input.themeVersionId !== scope.themeVersionId)
        conflict(errors.stale);
    const assessed = answers(input, scope, complete);
    const available = new Set(scope.themes.map(t => t.id)), selected = new Set();
    const references = list(input.references, 3000).map((r) => {
        fields(r, 'sourceId citation verified release verification discussion themeIds');
        const sourceId = unique(text(r.sourceId, 500), selected), citation = text(r.citation, 40000);
        const { verified, release } = r;
        if (!sourceId || !citation.trim() || typeof verified !== 'boolean' || typeof release !== 'boolean' ||
            (release && (!verified || !input.publication)))
            fail(errors.referencesError);
        if (!archived && !Model.validReference(r, scope))
            conflict(errors.stale);
        const verification = text(r.verification), discussion = text(r.discussion, 12000);
        const themeIds = ids(r.themeIds, available, errors.referencesError);
        if (complete && verified && (!verification.trim() || !discussion.trim() || !themeIds.length))
            fail(errors.referencesError);
        return { sourceId, citation, verified, release, verification, discussion, themeIds };
    });
    const required = Model.narrativeKeys.filter(k => !['appendix', 'proposals', 'literatureLimits'].includes(k));
    const narrative = prose(input.narrative, Model.narrativeKeys, complete ? required : [], errors.narrativeError);
    if (complete && !references.some(r => r.verified) && !narrative.literatureLimits.trim())
        fail(errors.referencesError);
    const { appendixAuthorized } = input;
    if (typeof appendixAuthorized !== 'boolean' || (complete && !!narrative.appendix.trim() !== appendixAuthorized))
        fail(errors.privacy);
    const publication = input.publication === null ? null : prose(input.publication, Model.publicationKeys, complete ? Model.publicationKeys : [], errors.privacy);
    return { themeVersionId: scope.themeVersionId, answers: assessed, references, narrative, appendixAuthorized, publication };
}
const draftKeys = 'themeVersionId answers references narrative appendixAuthorized publication';
function save(state, input, stamp, account) {
    if (!input || !input.paperId)
        fail();
    const { paperId, action, expectedRevision } = input;
    const register = state.qualitativeReports?.find(r => r.paperId === paperId);
    if (expectedRevision !== (register?.revision || 0))
        conflict(errors.conflict);
    const themes = Themes.read(state, { paperId });
    if (!themes.readyForInterpretation)
        conflict(errors.stale);
    const active = source(state, paperId, themes);
    const previous = register?.current;
    const stale = previous && outdated(previous, active);
    let history = register?.history || [];
    let current;
    if (action === 'approve' || action === 'reject') {
        fields(input, 'paperId action expectedRevision versionId reviewedByHuman researcherName note publicationReviewed');
        if (!previous || previous.status !== 'in-review' || input.versionId !== previous.id)
            conflict(errors.conflict);
        if (stale)
            conflict(errors.stale);
        if (input.reviewedByHuman !== true)
            fail(errors.review);
        const note = text(input.note);
        if (action === 'reject' && !note.trim())
            fail(errors.returnReason);
        const publicationReviewed = action === 'approve' && !!previous.publication;
        if (input.publicationReviewed !== publicationReviewed)
            fail(errors.privacy);
        const actor = Setup.approvalActor(account, input.researcherName);
        normalize(previous, active, true);
        current = { ...previous, status: action === 'approve' ? 'approved' : 'rejected', updatedAt: stamp, decision: { actor, at: stamp, note, publicationReviewed } };
    }
    else if (action === 'draft' || action === 'submit') {
        fields(input, 'paperId action expectedRevision draft replaces');
        if (previous?.status === 'in-review' && !stale)
            conflict(errors.review);
        const fork = !!previous && (stale || previous.status !== 'draft');
        if (input.replaces !== (fork ? previous.id : undefined))
            conflict(stale ? errors.stale : errors.conflict);
        fields(input.draft, draftKeys);
        const draft = normalize(input.draft, active, action === 'submit');
        if (previous && fork)
            history = [...history, previous];
        current = { ...draft, id: previous && !fork ? previous.id : crypto.randomUUID(), number: history.length + 1, updatedAt: stamp,
            ...(action === 'draft' ? { status: 'draft' } : { status: 'in-review', submittedAt: stamp }) };
    }
    else
        fail();
    const saved = { id: paperId, paperId, revision: expectedRevision + 1, current, history };
    if (register)
        Object.assign(register, saved);
    else
        (state.qualitativeReports ??= []).push(saved);
}
// Called after Q4 backup validation. Each version must resolve against its own approved evidence.
function validateBackup(state) {
    if (state.qualitativeReports === undefined)
        return;
    try {
        const studies = new Set(), versions = new Set();
        if (!Array.isArray(state.qualitativeReports))
            fail();
        for (const entry of state.qualitativeReports) {
            fields(entry, 'id paperId revision current history');
            const paperId = unique(entry.paperId, studies);
            if (entry.id !== paperId || !Array.isArray(entry.history) ||
                !Number.isSafeInteger(entry.revision) || entry.revision <= entry.history.length)
                fail();
            for (const [index, v] of [...entry.history, entry.current].entries()) {
                fields(v, draftKeys + ' id number updatedAt submittedAt status decision');
                unique(identifier(v.id), versions);
                const evidence = source(state, paperId, Themes.read(state, { paperId, versionId: identifier(v.themeVersionId) }));
                if (v.number !== index + 1 || !text(v.updatedAt, 100) || !['draft', 'in-review', 'approved', 'rejected'].includes(v.status) ||
                    (v.status === 'draft' ? v.submittedAt !== undefined : !text(v.submittedAt, 100)) ||
                    ['approved', 'rejected'].includes(v.status) !== !!v.decision)
                    fail();
                if (v.decision) {
                    fields(v.decision, 'actor at note publicationReviewed');
                    const { actor, at, note, publicationReviewed } = v.decision;
                    if (publicationReviewed !== (v.status === 'approved' && !!v.publication))
                        fail();
                    if (!text(at, 100) || (!text(note).trim() && v.status === 'rejected'))
                        fail();
                    if (actor.source === 'self') {
                        fields(actor, 'source name');
                        Setup.approvalActor(undefined, actor.name);
                    }
                    else if (actor.source === 'account' && typeof actor.reference === 'string') {
                        fields(actor, 'source reference');
                        Setup.approvalActor(actor.reference, undefined);
                    }
                    else
                        fail();
                }
                normalize(v, evidence, v.status !== 'draft', true);
            }
        }
    }
    catch {
        fail(errors.backup);
    }
}
function preserveOnStateSave(previous, next) {
    if (previous.qualitativeReports)
        next.qualitativeReports = previous.qualitativeReports;
    else
        delete next.qualitativeReports;
}
function forExport(state, request) {
    fields(request, 'action paperId versionId expectedRevision audience language confirmed');
    if (request.action !== 'export' || request.confirmed !== true || !['he', 'ar', 'en'].includes(request.language) ||
        !['confidential', 'publication'].includes(request.audience))
        fail(errors.exportError);
    const result = read(state, { paperId: request.paperId, versionId: identifier(request.versionId) });
    if (result.revision !== request.expectedRevision)
        conflict(errors.conflict);
    const version = result.selected, source = result.source;
    if (request.audience === 'publication' && (!result.approved || !version.publication || !version.decision?.publicationReviewed)) {
        fail(errors.privacy);
    }
    normalize(version, source, version.status !== 'draft', result.stale);
    return { version, source, approved: result.approved, stale: result.stale };
}
module.exports = { read, save, validateBackup, preserveOnStateSave, forExport, errors };
