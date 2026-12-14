// Generated from app/qualitative-themes.cts by npm run compile.
"use strict";
const Categories = require("./qualitative-categories.cjs");
const Setup = require("./qualitative-setup.cjs");
const Evidence = require("./theme-evidence.cjs");
const errors = {
    missing: 'לא נמצאה גרסת תמות במחקר הזה.',
    invalid: 'פרטי התמות אינם תקינים.',
    conflict: 'התמות עודכנו בחלון אחר. פתחו מחדש את הגרסה העדכנית.',
    stale: 'הקטגוריות או מקורותיהן השתנו. בדקו את הקטגוריות המאושרות.',
    description: 'השלימו שם ייחודי, רעיון מארגן, משמעות וגבולות לכל תמה או ממצא.',
    hierarchy: 'בחרו תמה ראשית תקפה ונמקו את הקשר. אין ליצור קשר מעגלי.',
    evidence: 'בחרו ראיה תומכת וראיה מכל קטגוריה מקושרת.',
    countercases: 'בדקו מקרים סותרים וקולות מיעוט ונמקו שינוי בתפקיד הראיה או השמטה שלה.',
    assessment: 'השלימו את בדיקת הלכידות, הייחוד, המקרים הסותרים, החלופות והמגבלות.',
    link: 'הסבירו את הרלוונטיות ובחרו שאלה, מטרה או ממצא שעלה מהחומר.',
    corpus: 'בדקו את כל הראיונות ותעדו את הבדיקה ואת השינויים.',
    review: 'נדרשת בדיקת החוקר של הגרסה שהוגשה לפני החלטה.',
    reason: 'ציינו מה נדרש לתקן במפת התמות.',
    backup: 'נתוני התמות בגיבוי אינם תקינים.',
};
function fail(message = errors.invalid) { throw Error(message); }
function conflict(message) { throw Object.assign(Error(message), { status: 409 }); }
function fields(value, keys) {
    const allowed = keys.split(' ');
    if (!value || typeof value !== 'object' || Array.isArray(value) ||
        Object.keys(value).some(k => !allowed.includes(k)))
        fail();
}
function text(value, limit = 4000) {
    if (typeof value !== 'string' || value.length > limit || value.includes('\0'))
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
function source(result) {
    const v = result.selected;
    if (!v || !result.source || v.status !== 'approved' || !v.decision)
        fail(errors.stale);
    return { ...result.source, categoryVersionId: v.id, categoryNumber: v.number, adaptation: v.adaptation,
        categories: v.categories, unplaced: v.unplaced };
}
function read(state, { paperId, versionId }) {
    const current = Categories.read(state, { paperId });
    const register = state.qualitativeThemes?.find(r => r.paperId === paperId);
    const versions = register ? [register.current, ...register.history.toReversed()] : [];
    const selected = versionId ? versions.find(v => v.id === versionId) : register?.current;
    if (versionId && !selected)
        fail(errors.missing);
    const active = current.readyForThemes ? source(current) : undefined;
    const stale = !!selected && selected.categoryVersionId !== active?.categoryVersionId;
    const original = stale && selected ? source(Categories.read(state, { paperId, versionId: selected.categoryVersionId })) : active;
    return { revision: register?.revision || 0, selected, source: original, replacement: stale ? active : undefined, stale,
        versions: versions.map(({ id, number, status }) => ({ id, number, status })), pendingInterviews: current.pendingInterviews,
        readyForInterpretation: !!(selected && selected === register?.current && selected.status === 'approved' && !stale) };
}
function normalize(input, scope, complete, foreign) {
    if (!input || input.categoryVersionId !== scope.categoryVersionId)
        conflict(errors.stale);
    const corpusReview = text(input.corpusReview, 20000), refinement = text(input.refinement, 20000);
    const interviews = new Set(scope.interviews.map(i => i.interviewId));
    const reviewedInterviewIds = ids(input.reviewedInterviewIds, interviews, errors.corpus);
    if (complete && (reviewedInterviewIds.length !== interviews.size || !corpusReview.trim() || !refinement.trim()))
        fail(errors.corpus);
    const data = Evidence.index(scope);
    const available = new Set(data.categories.keys()), items = new Set(scope.items.map(i => i.id));
    const titles = new Set();
    const themes = list(input.themes, 2000).map((item) => {
        fields(item, 'id title kind parentId parentReason concept meaning inclusion exclusion categoryIds evidence itemIds emergent relevance coherence distinction countercases alternatives limitations');
        const id = unique(identifier(item.id), foreign, errors.description);
        const title = text(item.title, 160), kind = item.kind;
        if (kind !== 'theme' && kind !== 'finding')
            fail();
        if (title.trim())
            unique(title.trim().normalize('NFC').toLowerCase(), titles, errors.description);
        const parentId = text(item.parentId, 36), parentReason = text(item.parentReason);
        if (parentId === id || (parentId && complete && !parentReason.trim()) || (!parentId && parentReason.trim()))
            fail(errors.hierarchy);
        const concept = text(item.concept), meaning = text(item.meaning), inclusion = text(item.inclusion), exclusion = text(item.exclusion);
        if (complete && [title, concept, meaning, inclusion, exclusion].some(v => !v.trim()))
            fail(errors.description);
        const relevance = text(item.relevance), itemIds = ids(item.itemIds, items, errors.link);
        if (typeof item.emergent !== 'boolean' || (complete && (!relevance.trim() || (!itemIds.length && !item.emergent))))
            fail(errors.link);
        const coherence = text(item.coherence), distinction = text(item.distinction), countercases = text(item.countercases), alternatives = text(item.alternatives), limitations = text(item.limitations);
        if (complete && [coherence, distinction, countercases, alternatives, limitations].some(v => !v.trim()))
            fail(errors.assessment);
        const categoryIds = ids(item.categoryIds, available, errors.evidence);
        const members = new Set(categoryIds), seen = new Set();
        const evidence = list(item.evidence, data.links.size).map((link) => {
            fields(link, 'categoryId assignmentId role reason');
            const { categoryId, assignmentId, role } = link;
            if (!members.has(categoryId) || !data.assignments.has(assignmentId) ||
                !['support', 'contradiction', 'set-aside'].includes(role))
                fail(errors.evidence);
            const k = unique(Evidence.key(categoryId, assignmentId), seen, errors.evidence);
            if (!data.links.has(k))
                fail(errors.evidence);
            return { categoryId, assignmentId, role, reason: text(link.reason) };
        });
        const theme = { id, title, kind, parentId, parentReason, concept, meaning, inclusion, exclusion, categoryIds, evidence, itemIds,
            emergent: item.emergent, relevance, coherence, distinction, countercases, alternatives, limitations };
        if (complete) {
            const review = Evidence.trace(theme, data);
            if (review.pending)
                fail(errors.countercases);
            if (!review.support || review.represented.size !== categoryIds.length)
                fail(errors.evidence);
        }
        return theme;
    });
    if (complete && !themes.length)
        fail(errors.description);
    if (Evidence.order(themes).length !== themes.length)
        fail(errors.hierarchy);
    return { categoryVersionId: scope.categoryVersionId, themes, reviewedInterviewIds, corpusReview, refinement };
}
const draftKeys = 'categoryVersionId themes reviewedInterviewIds corpusReview refinement';
function reservedIds(state, paperId) {
    const reserved = new Set();
    for (const register of state.qualitativeThemes || []) {
        for (const v of [register.current, ...register.history]) {
            reserved.add(v.id);
            if (register.paperId !== paperId)
                v.themes.forEach(c => reserved.add(c.id));
        }
    }
    return reserved;
}
function save(state, input, stamp, account) {
    if (!input || !input.paperId)
        fail();
    const { paperId, action, expectedRevision } = input;
    const register = state.qualitativeThemes?.find(r => r.paperId === paperId);
    if (expectedRevision !== (register?.revision || 0))
        conflict(errors.conflict);
    const categories = Categories.read(state, { paperId });
    if (!categories.readyForThemes)
        conflict(errors.stale);
    const active = source(categories);
    const previous = register?.current;
    const stale = previous && previous.categoryVersionId !== active.categoryVersionId;
    const reserved = reservedIds(state, paperId);
    let history = register?.history || [];
    let current;
    if (action === 'approve' || action === 'reject') {
        fields(input, 'paperId action expectedRevision versionId reviewedByHuman researcherName note');
        if (!previous || previous.status !== 'in-review' || input.versionId !== previous.id)
            conflict(errors.conflict);
        if (stale)
            conflict(errors.stale);
        if (input.reviewedByHuman !== true)
            fail(errors.review);
        const note = text(input.note);
        if (action === 'reject' && !note.trim())
            fail(errors.reason);
        const actor = Setup.approvalActor(account, input.researcherName);
        normalize(previous, active, true, reserved);
        current = { ...previous, status: action === 'approve' ? 'approved' : 'rejected', updatedAt: stamp, decision: { actor, at: stamp, note } };
    }
    else if (action === 'draft' || action === 'submit') {
        fields(input, 'paperId action expectedRevision draft replaces');
        if (previous?.status === 'in-review' && !stale)
            conflict(errors.review);
        const fork = !!previous && (stale || previous.status !== 'draft');
        if (input.replaces !== (fork ? previous.id : undefined))
            conflict(stale ? errors.stale : errors.conflict);
        fields(input.draft, draftKeys);
        const draft = normalize(input.draft, active, action === 'submit', reserved);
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
        (state.qualitativeThemes ??= []).push(saved);
}
// Called after Q3 backup validation. Each version must resolve against its own approved evidence.
function validateBackup(state) {
    if (state.qualitativeThemes === undefined)
        return;
    try {
        const studies = new Set(), versions = new Set();
        if (!Array.isArray(state.qualitativeThemes))
            fail();
        for (const entry of state.qualitativeThemes) {
            fields(entry, 'id paperId revision current history');
            const paperId = unique(entry.paperId, studies);
            if (entry.id !== paperId || !Array.isArray(entry.history) ||
                !Number.isSafeInteger(entry.revision) || entry.revision <= entry.history.length)
                fail();
            const reserved = reservedIds(state, paperId);
            for (const [index, v] of [...entry.history, entry.current].entries()) {
                fields(v, draftKeys + ' id number updatedAt submittedAt status decision');
                unique(identifier(v.id), versions);
                const evidence = source(Categories.read(state, { paperId, versionId: identifier(v.categoryVersionId) }));
                if (v.number !== index + 1 || !text(v.updatedAt, 100) || !['draft', 'in-review', 'approved', 'rejected'].includes(v.status) ||
                    (v.status === 'draft' ? v.submittedAt !== undefined : !text(v.submittedAt, 100)) ||
                    ['approved', 'rejected'].includes(v.status) !== !!v.decision)
                    fail();
                if (v.decision) {
                    fields(v.decision, 'actor at note');
                    const { actor, at, note } = v.decision;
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
                normalize(v, evidence, v.status !== 'draft', new Set(reserved));
            }
        }
    }
    catch {
        fail(errors.backup);
    }
}
function preserveOnStateSave(previous, next) {
    if (previous.qualitativeThemes)
        next.qualitativeThemes = previous.qualitativeThemes;
    else
        delete next.qualitativeThemes;
}
module.exports = { read, save, validateBackup, preserveOnStateSave, errors };
