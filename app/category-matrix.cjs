// Generated from app/category-matrix.cts by npm run compile.
"use strict";
function index(source) {
    const assignments = new Map(source.assignments.map(row => [row.id, row]));
    const codes = new Map(source.codes.map(code => [code.id, code]));
    const participants = new Set(source.participants);
    return { assignments, codes, participants };
}
// A quotation can have several codes. Count its exact position once within this category.
// The role is about this category, independent of any source-level Q2 observation.
function project(category, source) {
    const gaps = new Map(category.gaps.map(g => [g.participantCode, g]));
    const grouped = new Map();
    for (const link of category.evidence) {
        const row = source.assignments.get(link.assignmentId);
        if (!row)
            throw Error('Invalid assignment reference');
        let group = grouped.get(row.participantCode);
        if (!group) {
            group = { links: [], passages: new Set() };
            grouped.set(row.participantCode, group);
        }
        group.links.push(link);
        group.passages.add([row.interviewId, row.versionId, row.segmentId, row.start, row.end].join('/'));
    }
    let occurrences = 0, pending = 0;
    const rows = Array.from(source.participants, participantCode => {
        const match = grouped.get(participantCode);
        const gap = gaps.get(participantCode);
        const status = match ? 'present' : gap?.status || 'unreviewed';
        const count = match?.passages.size || 0;
        occurrences += count;
        if (status === 'unreviewed' || (!match && !gap?.reason.trim()))
            pending++;
        return { participantCode, status, count, links: match?.links || [], reason: gap?.reason || '' };
    });
    return { participants: grouped.size, occurrences, rows, pending };
}
// The progress strip needs only the number of unreviewed cells, even for a large matrix.
function pending(category, source) {
    const reviewed = new Set(category.evidence.map(e => source.assignments.get(e.assignmentId).participantCode));
    for (const gap of category.gaps)
        if (gap.reason.trim())
            reviewed.add(gap.participantCode);
    return source.participants.size - reviewed.size;
}
module.exports = { index, project, pending };
