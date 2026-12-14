// Generated from app/qualitative-coding.cts by npm run compile.
"use strict";
const Setup = require("./qualitative-setup.cjs");
const Interviews = require("./qualitative-interviews.cjs");
const errors = {
    missing: 'לא נמצאה גרסת קידוד במחקר הזה.',
    invalid: 'פרטי הקידוד אינם תקינים.',
    conflict: 'הקידוד השתנה בחלון אחר. פתחו את הגרסה העדכנית.',
    stale: 'מקורות הקידוד השתנו. בדקו את הגדרת המחקר ואת גרסאות התמלילים.',
    participant: 'אפשר לקודד רק קטע של משתתף בתמליל מאושר של המחקר.',
    quote: 'הציטוט, הדובר או הזמן אינם תואמים לקטע המאושר.',
    code: 'הזינו שמות קוד שונים והגדרה לכל קוד שבשימוש.',
    rules: 'הוסיפו לכל קוד כללים להכללה ולהחרגה.',
    duplicate: 'אותו קוד כבר משויך לציטוט הזה.',
    link: 'קשרו כל ציטוט לשאלה או למטרה איכותנית, או סמנו תובנה שעלתה מהחומר.',
    explain: 'השלימו הקשר ונימוק לכל שיוך קוד.',
    coverage: 'נדרש לפחות שיוך קוד אחד. לכל קטע משתתף ללא קוד ציינו סיבה.',
    review: 'בדיקת החוקר נדרשת לפני החלטה על גרסת הקידוד.',
    reason: 'ציינו מדוע נדרש תיקון לפני החזרת הקידוד.',
    backup: 'נתוני הקידוד בגיבוי אינם תקינים.',
};
function conflict(message) {
    throw Object.assign(Error(message), { status: 409 });
}
function field(value, limit = 4000) {
    if (typeof value !== 'string' || value.length > limit || value.includes('\0'))
        throw Error(errors.invalid);
    return value;
}
function identifier(value) {
    if (typeof value !== 'string' || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(value))
        throw Error(errors.invalid);
    return value;
}
function uniqueId(value, ids) {
    const id = identifier(value);
    if (ids.has(id))
        throw Error(errors.invalid);
    ids.add(id);
    return id;
}
function paperFor(state, paperId) {
    const paper = state.papers.find(row => row.id === paperId);
    if (!paper)
        throw Error(errors.missing);
    return paper;
}
function setupById(paper, id) {
    const setup = paper.qualitativeSetup;
    const version = setup && [setup.current, ...setup.history].find(v => v.id === id);
    if (!version || version.status !== 'approved' || (version.paperId && version.paperId !== paper.id))
        throw Error(errors.stale);
    return version;
}
function sameSources(left, right) {
    if (!Array.isArray(left) || left.length !== right.length)
        return false;
    const sources = new Map(right.map(r => [r.interviewId, r.versionId]));
    return left.every(r => r && sources.get(r.interviewId) === r.versionId && sources.delete(r.interviewId));
}
function references(value) {
    return value.map(({ interviewId, versionId }) => ({ interviewId, versionId }));
}
// Resolve saved evidence against its own immutable versions. New writes use current sources only.
function corpus(state, paper, setup, sources) {
    const records = new Map();
    const interviews = new Map((state.qualitativeInterviews || []).filter(r => r.paperId === paper.id).map(r => [r.id, r]));
    const choices = sources.map(({ interviewId, versionId }) => {
        const interview = interviews.get(interviewId);
        if (!interview || records.has(interviewId) || !interview.consentConfirmedAt)
            throw Error(errors.stale);
        const version = [interview.current, ...interview.history].find(v => v.id === versionId);
        if (!version || version.status !== 'approved' || version.setupVersionId !== setup.id || !version.reviewedAll ||
            !version.approvedBy || !version.memo.trim() || !version.summary?.trim())
            throw Error(errors.stale);
        const segments = new Map(version.segments.map(s => [s.id, s]));
        records.set(interviewId, { interview, version, segments });
        return { interviewId, versionId, participantCode: interview.participantCode, version: version.number,
            participantSegments: version.segments.filter(s => s.speaker === 'participant' && !s.review).map(s => s.id) };
    });
    const items = setup.items.filter(Setup.claimsCoverage).map(({ id, original, kind, classification, qualitativeComponent }) => ({ id, original, kind, classification, qualitativeComponent }));
    return { scope: { setupVersionId: setup.id, method: setup.method, items, sources: choices }, records };
}
function activeCorpus(state, paper) {
    const { interviews, setupVersionId } = Interviews.read(state, { paperId: paper.id });
    const refs = interviews.filter(r => r.readyForCoding).map(r => ({ interviewId: r.id, versionId: r.current.id }));
    return { pendingInterviews: interviews.length - refs.length,
        active: setupVersionId ? corpus(state, paper, setupById(paper, setupVersionId), refs) : undefined };
}
function matches(version, active) {
    return !!active && version.setupVersionId === active.scope.setupVersionId &&
        sameSources(version.sources, active.scope.sources);
}
function participant(row, data) {
    const record = data.records.get(row?.interviewId);
    const segment = record?.segments.get(row?.segmentId);
    if (!record || record.version.id !== row.versionId || !segment || segment.speaker !== 'participant' || segment.review) {
        throw Error(errors.participant);
    }
    const ref = { interviewId: record.interview.id, versionId: record.version.id, segmentId: segment.id };
    return { ref, segment, code: record.interview.participantCode, key: ref.interviewId + '/' + segment.id };
}
function boundary(value, at) {
    return Number.isSafeInteger(at) && at >= 0 && at <= value.length &&
        !(at > 0 && at < value.length && /[\uD800-\uDBFF]/.test(value[at - 1]) && /[\uDC00-\uDFFF]/.test(value[at]));
}
function normalize(draft, data, complete, foreign) {
    const { scope } = data;
    if (!draft || !matches(draft, data) || !draft.sources.length)
        conflict(errors.stale);
    if (![draft.codes, draft.assignments, draft.skipped].every(Array.isArray) || draft.codes.length > 2000 ||
        draft.assignments.length > 20000 || draft.skipped.length > 50000)
        throw Error(errors.invalid);
    const ids = new Set(foreign);
    const names = new Set();
    const codes = draft.codes.map(item => {
        const id = uniqueId(item?.id, ids);
        const name = field(item.name, 160).trim();
        const key = name.normalize('NFC').toLowerCase();
        if (!name || names.has(key))
            throw Error(errors.code);
        names.add(key);
        const definition = field(item.definition), inclusion = field(item.inclusion), exclusion = field(item.exclusion);
        if (complete && !definition.trim())
            throw Error(errors.code);
        if (complete && scope.method.name === 'codebook-thematic' && (!inclusion.trim() || !exclusion.trim()))
            throw Error(errors.rules);
        return { id, name, definition, inclusion, exclusion };
    });
    const codeIds = new Set(codes.map(c => c.id));
    const questions = new Set(scope.items.map(item => item.id));
    const assigned = new Set(), reviewed = new Set();
    const assignments = draft.assignments.map((row) => {
        const id = uniqueId(row?.id, ids);
        const { ref, segment, code, key } = participant(row, data);
        const { start, end, codeId, observation, emergent } = row;
        if (!codeIds.has(codeId) || !['ordinary', 'minority', 'contradiction'].includes(observation) ||
            typeof emergent !== 'boolean')
            throw Error(errors.invalid);
        if (!boundary(segment.text, start) || !boundary(segment.text, end) || start >= end ||
            typeof row.quote !== 'string' || !row.quote.trim() || row.quote !== segment.text.slice(start, end) ||
            row.participantCode !== code || row.timestamp !== segment.timestamp || row.speakerCode !== segment.speakerCode) {
            throw Error(errors.quote);
        }
        const tag = [key, start, end, codeId].join('/');
        if (assigned.has(tag))
            throw Error(errors.duplicate);
        assigned.add(tag);
        reviewed.add(key);
        if (!Array.isArray(row.itemIds) || new Set(row.itemIds).size !== row.itemIds.length ||
            row.itemIds.some(item => !questions.has(item)) || (complete && !row.itemIds.length && !emergent))
            throw Error(errors.link);
        const context = field(row.context), rationale = field(row.rationale);
        if (complete && (!context.trim() || !rationale.trim()))
            throw Error(errors.explain);
        return { id, codeId, ...ref, start, end, quote: segment.text.slice(start, end), participantCode: code,
            ...(segment.timestamp ? { timestamp: segment.timestamp } : {}), ...(segment.speakerCode ? { speakerCode: segment.speakerCode } : {}),
            itemIds: [...row.itemIds], emergent, observation, context, rationale, alternatives: field(row.alternatives), notes: field(row.notes) };
    });
    const skipped = draft.skipped.map(row => {
        const { ref, key } = participant(row, data);
        const reason = field(row.reason);
        if (!reason.trim() || reviewed.has(key))
            throw Error(errors.coverage);
        reviewed.add(key);
        return { ...ref, reason };
    });
    const total = scope.sources.reduce((count, r) => count + r.participantSegments.length, 0);
    if (complete && (!assignments.length || reviewed.size !== total))
        throw Error(errors.coverage);
    return { setupVersionId: scope.setupVersionId, sources: references(scope.sources), codes, assignments, skipped, memo: field(draft.memo, 20000) };
}
function read(state, { paperId, versionId }) {
    const paper = paperFor(state, paperId);
    const { active, pendingInterviews } = activeCorpus(state, paper);
    const register = state.qualitativeCoding?.find(row => row.paperId === paperId);
    const versions = register ? [register.current, ...register.history.toReversed()] : [];
    const selected = versionId ? versions.find(v => v.id === versionId) : register?.current;
    if (versionId && !selected)
        throw Error(errors.missing);
    const stale = !!selected && !matches(selected, active);
    const scope = selected && stale
        ? corpus(state, paper, setupById(paper, selected.setupVersionId), selected.sources).scope : active?.scope;
    return { revision: register?.revision || 0, active: active?.scope, scope, selected, pendingInterviews, stale,
        versions: versions.map(({ id, number, status }) => ({ id, number, status })),
        readyForCategories: !!(selected && selected === register?.current && selected.status === 'approved' && !stale && !pendingInterviews) };
}
function otherIds(state, paperId) {
    const ids = new Set();
    for (const register of state.qualitativeCoding || []) {
        if (register.paperId === paperId)
            continue;
        for (const v of [register.current, ...register.history]) {
            ids.add(v.id);
            for (const row of [...v.codes, ...v.assignments])
                ids.add(row.id);
        }
    }
    return ids;
}
function save(state, input, stamp, account) {
    const paper = paperFor(state, input?.paperId);
    const register = state.qualitativeCoding?.find(row => row.paperId === paper.id);
    if (input.expectedRevision !== (register?.revision || 0))
        conflict(errors.conflict);
    const { active } = activeCorpus(state, paper);
    if (!active || !active.scope.sources.length)
        conflict(errors.stale);
    const previous = register?.current;
    let current;
    let history = register?.history || [];
    if (input.action === 'approve' || input.action === 'reject') {
        if (!previous || previous.status !== 'in-review' || input.versionId !== previous.id)
            conflict(errors.conflict);
        if (!matches(previous, active))
            conflict(errors.stale);
        if (input.reviewedByHuman !== true || 'draft' in input || 'approvedBy' in input || 'actor' in input || 'ai' in input) {
            throw Error(errors.review);
        }
        const note = field(input.note);
        if (input.action === 'reject' && !note.trim())
            throw Error(errors.reason);
        const actor = Setup.approvalActor(account, input.researcherName);
        // The decision body cannot supply replacement evidence or a new version.
        normalize(previous, active, true, new Set());
        current = { ...previous, status: input.action === 'approve' ? 'approved' : 'rejected', updatedAt: stamp, decision: { actor, at: stamp, note } };
    }
    else if (input.action === 'draft' || input.action === 'submit') {
        const stale = previous && !matches(previous, active);
        if (stale && input.replaces !== previous.id)
            conflict(errors.stale);
        if (previous?.status === 'in-review' && !stale)
            conflict(errors.review);
        const data = normalize(input.draft, active, input.action === 'submit', otherIds(state, paper.id));
        const fork = !!previous && (previous.status !== 'draft' || stale);
        if (previous && fork)
            history = [...history, previous];
        current = { ...data, id: previous && !fork ? previous.id : crypto.randomUUID(),
            number: previous ? previous.number + Number(fork) : 1, updatedAt: stamp,
            ...(input.action === 'submit' ? { status: 'in-review', submittedAt: stamp } : { status: 'draft' }) };
    }
    else
        throw Error(errors.invalid);
    const result = { id: paper.id, paperId: paper.id, revision: input.expectedRevision + 1, current, history };
    if (!register)
        (state.qualitativeCoding ??= []).push(result);
    else
        Object.assign(register, result);
}
function validateBackup(state) {
    if (state.qualitativeCoding === undefined)
        return;
    try {
        const seen = new Set();
        if (!Array.isArray(state.qualitativeCoding))
            throw Error();
        for (const entry of state.qualitativeCoding) {
            const paper = paperFor(state, entry.paperId);
            if (entry.id !== paper.id || seen.has(paper.id) || !Array.isArray(entry.history) ||
                !Number.isSafeInteger(entry.revision) || entry.revision <= entry.history.length)
                throw Error();
            seen.add(paper.id);
            const ids = otherIds(state, paper.id);
            for (const [index, v] of [...entry.history, entry.current].entries()) {
                uniqueId(v.id, ids);
                const setup = setupById(paper, v.setupVersionId);
                const data = corpus(state, paper, setup, v.sources);
                if (v.number !== index + 1 || !['draft', 'in-review', 'approved', 'rejected'].includes(v.status) ||
                    !field(v.updatedAt, 100) || ((v.status !== 'draft') !== !!v.submittedAt) ||
                    (['approved', 'rejected'].includes(v.status) !== !!v.decision))
                    throw Error();
                if (v.decision) {
                    const { actor, at, note } = v.decision;
                    if (!field(at, 100) || (!field(note).trim() && v.status === 'rejected'))
                        throw Error();
                    if (actor.source === 'self')
                        Setup.approvalActor(undefined, actor.name);
                    else if (actor.source === 'account' && typeof actor.reference === 'string')
                        Setup.approvalActor(actor.reference, undefined);
                    else
                        throw Error();
                }
                normalize(v, data, v.status !== 'draft', ids);
            }
        }
    }
    catch {
        throw Error(errors.backup);
    }
}
function preserveOnStateSave(previous, next) {
    if (previous.qualitativeCoding)
        next.qualitativeCoding = previous.qualitativeCoding;
    else
        delete next.qualitativeCoding;
}
module.exports = { read, save, validateBackup, preserveOnStateSave, errors };
