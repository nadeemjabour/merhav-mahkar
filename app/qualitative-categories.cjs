// Generated from app/qualitative-categories.cts by npm run compile.
"use strict";
const Coding = require("./qualitative-coding.cjs");
const Setup = require("./qualitative-setup.cjs");
const Matrix = require("./category-matrix.cjs");
const errors = {
    missing: 'לא נמצאה גרסת קטגוריות במחקר הזה.',
    invalid: 'פרטי הקטגוריות אינם תקינים.',
    conflict: 'הקטגוריות עודכנו בחלון אחר. פתחו מחדש את הגרסה העדכנית.',
    stale: 'הקידוד או מקורותיו השתנו. בדקו את הקידוד המאושר.',
    group: 'השלימו שם ייחודי, הגדרה, גבולות ונימוק לכל קטגוריה.',
    method: 'הסבירו איך הקיבוץ מתאים לשיטת הניתוח שנבחרה.',
    code: 'קשרו כל קוד לקטגוריה או נמקו מדוע נותר מחוץ לקבוצות.',
    link: 'קשרו את הקטגוריה לשאלה או למטרה מאושרת, או סמנו תובנה שעלתה מהחומר.',
    evidence: 'בחרו ציטוט תומך לקטגוריה וראיה לכל קוד משויך מתוך הקידוד המאושר.',
    gap: 'השלימו את הבדיקה והנימוק לכל משתתף ללא ראיה מקושרת.',
    review: 'נדרשת בדיקת החוקר של הגרסה שהוגשה לפני החלטה.',
    reason: 'ציינו מה נדרש לתקן בקטגוריות.',
    backup: 'נתוני הקטגוריות בגיבוי אינם תקינים.',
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
    const version = result.selected;
    const scope = result.scope;
    if (!version || !scope || version.status !== 'approved' || !version.decision)
        fail(errors.stale);
    return { codingVersionId: version.id, number: version.number, setupVersionId: scope.setupVersionId, method: scope.method,
        items: scope.items, participants: [...new Set(scope.sources.map(s => s.participantCode))],
        interviews: scope.sources.map(({ interviewId, versionId, participantCode, version }) => ({ interviewId, versionId, participantCode, version })),
        codes: version.codes, assignments: version.assignments };
}
function read(state, { paperId, versionId }) {
    const current = Coding.read(state, { paperId });
    const register = state.qualitativeCategories?.find(r => r.paperId === paperId);
    const versions = register ? [register.current, ...register.history.toReversed()] : [];
    const selected = versionId ? versions.find(v => v.id === versionId) : register?.current;
    if (versionId && !selected)
        fail(errors.missing);
    const active = current.readyForCategories ? source(current) : undefined;
    const stale = !!selected && selected.codingVersionId !== active?.codingVersionId;
    const original = stale && selected ? source(Coding.read(state, { paperId, versionId: selected.codingVersionId })) : active;
    return { revision: register?.revision || 0, selected, source: original, replacement: stale ? active : undefined, stale,
        versions: versions.map(({ id, number, status }) => ({ id, number, status })), pendingInterviews: current.pendingInterviews,
        readyForThemes: !!(selected && selected === register?.current && selected.status === 'approved' && !stale) };
}
function normalize(input, scope, complete, foreign) {
    if (!input || input.codingVersionId !== scope.codingVersionId)
        conflict(errors.stale);
    const adaptation = text(input.adaptation, 20000);
    if (complete && !adaptation.trim())
        fail(errors.method);
    const data = Matrix.index(scope);
    const grouped = new Set();
    const codeIds = new Set(data.codes.keys());
    const itemIds = new Set(scope.items.map(i => i.id));
    const names = new Set();
    const categories = list(input.categories, 2000).map((item) => {
        fields(item, 'id name definition inclusion exclusion rationale codeIds itemIds emergent evidence gaps');
        const id = unique(identifier(item.id), foreign);
        const name = text(item.name, 160);
        if (name.trim())
            unique(name.trim().normalize('NFC').toLowerCase(), names, errors.group);
        const definition = text(item.definition), inclusion = text(item.inclusion), exclusion = text(item.exclusion), rationale = text(item.rationale);
        if (complete && [name, definition, inclusion, exclusion, rationale].some(v => !v.trim()))
            fail(errors.group);
        const codes = ids(item.codeIds, codeIds, errors.code);
        codes.forEach(c => grouped.add(c));
        const items = ids(item.itemIds, itemIds, errors.link);
        if (typeof item.emergent !== 'boolean' || (complete && !items.length && !item.emergent))
            fail(errors.link);
        const linked = new Set(), outstanding = new Set(codes), cited = new Set();
        const members = new Set(codes);
        const evidence = list(item.evidence, data.assignments.size).map((link) => {
            fields(link, 'assignmentId role');
            const assignmentId = unique(link.assignmentId, linked, errors.evidence);
            const row = data.assignments.get(assignmentId);
            if (!row || !members.has(row.codeId) || !['support', 'contradiction'].includes(link.role))
                fail(errors.evidence);
            outstanding.delete(row.codeId);
            cited.add(row.participantCode);
            return { assignmentId, role: link.role };
        });
        if (complete && (outstanding.size || !evidence.some(e => e.role === 'support')))
            fail(errors.evidence);
        const gaps = list(item.gaps, data.participants.size).map((gap) => {
            fields(gap, 'participantCode status reason');
            const participantCode = unique(gap.participantCode, cited, errors.gap);
            if (!data.participants.has(participantCode) || !['absent', 'not-elicited'].includes(gap.status))
                fail(errors.gap);
            return { participantCode, status: gap.status, reason: text(gap.reason) };
        });
        const category = { id, name, definition, inclusion, exclusion, rationale, codeIds: codes, itemIds: items,
            emergent: item.emergent, evidence, gaps };
        if (complete && Matrix.project(category, data).pending)
            fail(errors.gap);
        return category;
    });
    if (complete && !categories.length)
        fail(errors.group);
    const unplaced = list(input.unplaced, codeIds.size).map((entry) => {
        fields(entry, 'codeId status reason');
        const codeId = unique(entry.codeId, grouped, errors.code);
        const reason = text(entry.reason);
        if (!codeIds.has(codeId) || !['ungrouped', 'ambiguous'].includes(entry.status) ||
            (complete && !reason.trim()))
            fail(errors.code);
        return { codeId, status: entry.status, reason };
    });
    if (complete && grouped.size !== codeIds.size)
        fail(errors.code);
    return { codingVersionId: scope.codingVersionId, adaptation, categories, unplaced };
}
const draftKeys = 'codingVersionId adaptation categories unplaced';
function reservedIds(state, paperId) {
    const reserved = new Set();
    for (const register of state.qualitativeCategories || []) {
        for (const v of [register.current, ...register.history]) {
            reserved.add(v.id);
            if (register.paperId !== paperId)
                v.categories.forEach(c => reserved.add(c.id));
        }
    }
    return reserved;
}
function save(state, input, stamp, account) {
    if (!input || !input.paperId)
        fail();
    const { paperId, action, expectedRevision } = input;
    const register = state.qualitativeCategories?.find(r => r.paperId === paperId);
    if (expectedRevision !== (register?.revision || 0))
        conflict(errors.conflict);
    const coding = Coding.read(state, { paperId });
    if (!coding.readyForCategories)
        conflict(errors.stale);
    const active = source(coding);
    const previous = register?.current;
    const stale = previous && previous.codingVersionId !== active.codingVersionId;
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
        (state.qualitativeCategories ??= []).push(saved);
}
// Called after Q2 backup validation. Each version must resolve against its own approved evidence.
function validateBackup(state) {
    if (state.qualitativeCategories === undefined)
        return;
    try {
        const studies = new Set(), versions = new Set();
        if (!Array.isArray(state.qualitativeCategories))
            fail();
        for (const entry of state.qualitativeCategories) {
            fields(entry, 'id paperId revision current history');
            const paperId = unique(entry.paperId, studies);
            if (entry.id !== paperId || !Array.isArray(entry.history) ||
                !Number.isSafeInteger(entry.revision) || entry.revision <= entry.history.length)
                fail();
            const reserved = reservedIds(state, paperId);
            for (const [index, v] of [...entry.history, entry.current].entries()) {
                fields(v, draftKeys + ' id number updatedAt submittedAt status decision');
                unique(identifier(v.id), versions);
                const evidence = source(Coding.read(state, { paperId, versionId: identifier(v.codingVersionId) }));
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
    if (previous.qualitativeCategories)
        next.qualitativeCategories = previous.qualitativeCategories;
    else
        delete next.qualitativeCategories;
}
module.exports = { read, save, validateBackup, preserveOnStateSave, errors };
