// Generated from app/theme-evidence.cts by npm run compile.
"use strict";
// Category and assignment form the evidence reference. A single extract can serve several groups.
function key(categoryId, assignmentId) {
    return categoryId + '/' + assignmentId;
}
function index(source) {
    const categories = new Map(source.categories.map(c => [c.id, c]));
    const assignments = new Map(source.assignments.map(a => [a.id, a]));
    const codes = new Map(source.codes.map(c => [c.id, c]));
    const links = new Map();
    for (const c of source.categories)
        for (const link of c.evidence)
            links.set(key(c.id, link.assignmentId), link);
    return { categories, assignments, codes, links };
}
function requiresReview(source, categoryId, assignmentId) {
    return source.links.get(key(categoryId, assignmentId))?.role === 'contradiction' ||
        source.assignments.get(assignmentId)?.observation !== 'ordinary';
}
function trace(theme, source) {
    const participants = new Set(), passages = new Set(), codes = new Set();
    const seen = new Set(), represented = new Set();
    let support = 0, contradictions = 0, pending = 0;
    let firstPending;
    function needsDecision(categoryId, assignmentId, field) {
        pending++;
        firstPending ??= { categoryId, assignmentId, field };
    }
    for (const choice of theme.evidence) {
        const k = key(choice.categoryId, choice.assignmentId);
        const prior = source.links.get(k);
        const assignment = source.assignments.get(choice.assignmentId);
        seen.add(k);
        if (choice.role !== prior.role && !choice.reason.trim())
            needsDecision(choice.categoryId, choice.assignmentId, 'reason');
        if (choice.role === 'set-aside')
            continue;
        if (choice.role === 'support')
            support++;
        else
            contradictions++;
        represented.add(choice.categoryId);
        codes.add(assignment.codeId);
        participants.add(assignment.participantCode);
        passages.add([assignment.interviewId, assignment.versionId, assignment.segmentId, assignment.start, assignment.end].join('/'));
    }
    for (const id of theme.categoryIds) {
        for (const { assignmentId } of source.categories.get(id).evidence) {
            if (!seen.has(key(id, assignmentId)) && requiresReview(source, id, assignmentId))
                needsDecision(id, assignmentId, 'role');
        }
    }
    return { participants: [...participants], passages: passages.size, codes: [...codes], represented,
        support, contradictions, pending, firstPending };
}
// Stable depth-first order, with an iterative walk to handle long chains in imported data.
function order(themes) {
    const children = new Map();
    for (const theme of themes) {
        if (!children.has(theme.parentId))
            children.set(theme.parentId, []);
        children.get(theme.parentId).push(theme);
    }
    const stack = (children.get('') || []).map(theme => ({ theme, depth: 0 })).reverse();
    const result = [];
    while (stack.length) {
        const node = stack.pop();
        result.push(node);
        const nested = children.get(node.theme.id) || [];
        for (let i = nested.length - 1; i >= 0; i--)
            stack.push({ theme: nested[i], depth: node.depth + 1 });
    }
    return result;
}
module.exports = { index, key, requiresReview, trace, order };
