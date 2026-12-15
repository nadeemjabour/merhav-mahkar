// Generated from app/qualitative-setup.cts by npm run compile.
"use strict";
const contextFields = [
    'problem', 'rationale', 'design', 'hypotheses', 'theory', 'concepts', 'sampling',
    'interviewProtocol', 'instruments', 'literature', 'analysisLanguage', 'reportLanguage', 'ethics', 'openIssues'
];
const classifications = ['undetermined', 'qualitative', 'quantitative', 'mixed'];
const scopes = ['unassessed', 'complete', 'partial', 'not-answerable'];
const methods = ['reflexive-thematic', 'codebook-thematic', 'framework', 'content', 'grounded', 'narrative', 'phenomenology', 'other'];
const approaches = ['inductive', 'deductive', 'hybrid', 'not-applicable'];
const depths = ['semantic', 'latent', 'both', 'not-applicable'];
const validationMessages = {
    addItem: 'הוסיפו לפחות שאלת מחקר או מטרה.',
    wordingAndRationale: 'השלימו נוסח ונימוק סיווג לכל שאלה ומטרה.',
    requiredEvidence: 'תארו אילו ראיות נדרשות לכל שאלה או מטרה שסווגה.',
    evidenceScope: 'העריכו את היקף הראיות לכל שאלה או מטרה איכותנית.',
    availableEvidence: 'תארו אילו ראיות כבר זמינות או בחרו באפשרות ״אין ראיות מספיקות״.',
    confirmEvidence: 'אשרו שהראיות כבר זמינות. אם האיסוף עדיין בתכנון, שמרו טיוטה או בחרו באפשרות ״אין ראיות מספיקות״.',
    wrongStudy: 'הטיוטה אינה משויכת למחקר הזה. פתחו את הגדרת המחקר מחדש.',
    mixedComponents: 'פרטו את הרכיב האיכותני ואת הרכיב הכמותי בכל סעיף משולב.',
    methodRationale: 'בחרו שיטת ניתוח איכותנית ונמקו את הבחירה.',
    otherName: 'ציינו את שם שיטת הניתוח שבחרתם.',
    approach: 'בחרו גישת ניתוח או ציינו שהאפשרויות אינן מתאימות לשיטה.',
    approachReason: 'הסבירו מדוע גישות הניתוח המוצעות אינן מתאימות לשיטה.',
    depth: 'בחרו עומק פרשנות או ציינו שהאפשרויות אינן מתאימות לשיטה.',
    depthReason: 'הסבירו מדוע רמות הפרשנות המוצעות אינן מתאימות לשיטה.',
    adaptation: 'תארו כיצד תיישמו את השיטה במחקר ואילו התאמות נדרשות, אם יש כאלה.',
    openIssues: 'השלימו את פרטי ההקשר החסרים או הסבירו כיצד החוסר משפיע על הפרשנות.',
    invalidField: 'השדה האיכותני אינו תקין.',
    invalidChoice: 'הבחירה האיכותנית אינה תקינה.',
    invalidDraft: 'טיוטת ניתוח אינה תקינה.',
    staleWording: 'פרטי המחקר השתנו. עדכנו את ההגדרה מהמחקר לפני השמירה.',
    invalidItem: 'מזהה שאלה או מטרה אינו תקין.',
    preserveWording: 'יש לשמור על נוסח השאלות והמטרות של המחקר.',
    studyNotFound: 'המחקר לא נמצא.',
    staleRevision: 'ההגדרה האיכותנית עודכנה בחלון אחר. פתחו את הגרסה העדכנית.',
    review: 'בדקו כיצד השינויים משפיעים על העבודה הקודמת וסמנו שבדקתם לפני האישור.',
    researcherName: 'הזינו שם או ראשי תיבות לאישור זה, עד 80 תווים.',
    invalidDecision: 'החלטת השמירה אינה תקינה.',
};
function sourceWording(paper) {
    const wording = (value) => typeof value === 'string' ? value : Array.isArray(value) ? value.join('\n') : '';
    return { objective: wording(paper.goal), question: wording(paper.questions),
        ...(typeof paper.method === 'string' && paper.method ? { design: paper.method } : {}),
        ...(paper.language ? { language: paper.language } : {}) };
}
function sourceItems(source) {
    return Object.entries({ objective: source.objective, question: source.question }).flatMap(([kind, text]) => text.split(/\r?\n/).filter(line => line.trim()).map(original => ({ kind, original })));
}
function sameSource(left, right) {
    return left?.question === right.question && left?.objective === right.objective &&
        left?.design === right.design && left?.language === right.language;
}
function newItem(kind, original = '', origin = 'manual') {
    return { id: crypto.randomUUID(), kind, original, origin, classification: 'undetermined', rationale: '',
        requiredEvidence: '', availableEvidence: '', scope: 'unassessed', qualitativeComponent: '', quantitativeComponent: '' };
}
// Consume matches in order so identical lines keep their separate IDs.
function sourceMatcher(items) {
    const remaining = items.filter(item => item.origin === 'project');
    return (kind, original) => {
        const index = remaining.findIndex(item => item.kind === kind && item.original === original);
        return index < 0 ? undefined : remaining.splice(index, 1)[0];
    };
}
function syncSource(draft, paper) {
    if (draft.paperId !== undefined && draft.paperId !== paper.id)
        throw Error(validationMessages.wrongStudy);
    const source = sourceWording(paper);
    const match = sourceMatcher(draft.items);
    const imported = sourceItems(source).map(({ kind, original }) => match(kind, original) ?? newItem(kind, original, 'project'));
    const context = { ...draft.context };
    // Only update inherited values. Keep the researcher's own context edits.
    if (draft.source) {
        if (context.design === (draft.source.design || ''))
            context.design = source.design || '';
        if (context.reportLanguage === (draft.source.language || ''))
            context.reportLanguage = source.language || '';
    }
    return { ...draft, paperId: paper.id, source, context, items: [...imported, ...draft.items.filter(item => item.origin === 'manual')] };
}
function createDraft(paper, saved) {
    if (saved) {
        if (saved.paperId !== undefined && saved.paperId !== paper.id)
            throw Error(validationMessages.wrongStudy);
        // Version metadata and researcher confirmations belong to the original approval.
        return { paperId: paper.id, source: { ...saved.source }, context: { ...saved.context },
            method: { ...saved.method }, items: saved.items.map(item => ({ ...item })) };
    }
    const context = Object.fromEntries(contextFields.map(field => [field, '']));
    if (typeof paper.method === 'string')
        context.design = paper.method;
    if (typeof paper.language === 'string')
        context.reportLanguage = paper.language;
    return syncSource({ context, items: [], method: { name: '', approach: '', depth: '', justification: '', adaptation: '' } }, paper);
}
const hasQualitativeScope = (items) => items.some(item => ['qualitative', 'mixed'].includes(item.classification));
function analysisLink(item, method) {
    return { itemId: item.id, track: item.classification, method: hasQualitativeScope([item]) ? method.name || null : null };
}
function claimsCoverage(item) {
    return hasQualitativeScope([item]) && ['complete', 'partial'].includes(item.scope);
}
function needsEvidenceReview(version) {
    const confirmed = new Set(Array.isArray(version.confirmedEvidence) ? version.confirmedEvidence : []);
    return version.items.some(item => claimsCoverage(item) && (!item.availableEvidence?.trim() || !confirmed.has(item.id)));
}
const hasText = (value) => typeof value === 'string' && !!value.trim();
function contextGaps({ context, method }) {
    const gaps = ['problem', 'rationale', 'design', 'sampling', 'analysisLanguage', 'reportLanguage', 'ethics']
        .filter(field => !hasText(context[field]));
    if (!hasText(context.interviewProtocol) && !hasText(context.instruments))
        gaps.push('collection');
    if ((method.name === 'framework' || ['deductive', 'hybrid'].includes(method.approach)) &&
        !hasText(context.theory) && !hasText(context.concepts))
        gaps.push('basis');
    return gaps;
}
function methodIssue(draft) {
    if (!hasQualitativeScope(draft.items))
        return;
    const { method, context } = draft;
    const issue = (field) => ({
        field, message: field === 'name' || field === 'justification'
            ? validationMessages.methodRationale : validationMessages[field]
    });
    if (!methods.some(name => name === method.name))
        return issue('name');
    if (method.name === 'other' && !hasText(method.otherName))
        return issue('otherName');
    if (!approaches.includes(method.approach))
        return issue('approach');
    if (method.approach === 'not-applicable' && !hasText(method.approachReason))
        return issue('approachReason');
    if (!depths.includes(method.depth))
        return issue('depth');
    if (method.depth === 'not-applicable' && !hasText(method.depthReason))
        return issue('depthReason');
    if (!hasText(method.justification))
        return issue('justification');
    if (!hasText(method.adaptation))
        return issue('adaptation');
    if (!hasText(context.openIssues) && contextGaps(draft).length)
        return issue('openIssues');
}
function approvalIssue(draft, confirmedEvidence = []) {
    if (!draft.items.length)
        return { message: validationMessages.addItem, field: 'add' };
    const confirmed = new Set(confirmedEvidence);
    for (const item of draft.items) {
        const issue = (message, field) => ({ message, field, itemId: item.id });
        if (!item.original.trim())
            return issue(validationMessages.wordingAndRationale, 'original');
        if (!item.rationale.trim())
            return issue(validationMessages.wordingAndRationale, 'rationale');
        if (item.classification !== 'undetermined' && !item.requiredEvidence.trim()) {
            return issue(validationMessages.requiredEvidence, 'requiredEvidence');
        }
        if (hasQualitativeScope([item]) && item.scope === 'unassessed')
            return issue(validationMessages.evidenceScope, 'scope');
        if (item.classification === 'mixed' && (!item.qualitativeComponent.trim() || !item.quantitativeComponent.trim())) {
            return issue(validationMessages.mixedComponents, item.qualitativeComponent.trim() ? 'quantitativeComponent' : 'qualitativeComponent');
        }
        if (claimsCoverage(item)) {
            if (!item.availableEvidence.trim())
                return issue(validationMessages.availableEvidence, 'availableEvidence');
            if (!confirmed.has(item.id))
                return issue(validationMessages.confirmEvidence, 'confirmEvidence');
        }
    }
    return methodIssue(draft);
}
function approvalError(draft, confirmedEvidence = []) {
    return approvalIssue(draft, confirmedEvidence)?.message || '';
}
function text(value) {
    if (typeof value !== 'string' || value.length > 20000)
        throw Error(validationMessages.invalidField);
    return value;
}
function choice(value, options) {
    if (!options.includes(value))
        throw Error(validationMessages.invalidChoice);
    return value;
}
function normalizeDraft(draft, paper) {
    const source = sourceWording(paper);
    if (!draft || !Array.isArray(draft.items) || !draft.context || !draft.method)
        throw Error(validationMessages.invalidDraft);
    if (draft.paperId !== paper.id)
        throw Error(validationMessages.wrongStudy);
    if (!sameSource(draft.source, source))
        throw Error(validationMessages.staleWording);
    const seen = new Set();
    const items = draft.items.map(item => {
        if (!item || typeof item.id !== 'string' || !/^[a-zA-Z0-9-]{1,80}$/.test(item.id) || seen.has(item.id)) {
            throw Error(validationMessages.invalidItem);
        }
        seen.add(item.id);
        return {
            id: item.id, kind: choice(item.kind, ['question', 'objective']), origin: choice(item.origin, ['project', 'manual']),
            original: text(item.original), classification: choice(item.classification, classifications),
            rationale: text(item.rationale), requiredEvidence: text(item.requiredEvidence), availableEvidence: text(item.availableEvidence),
            scope: choice(item.scope, scopes), qualitativeComponent: text(item.qualitativeComponent), quantitativeComponent: text(item.quantitativeComponent)
        };
    });
    const imported = items.filter(item => item.origin === 'project').map(({ kind, original }) => ({ kind, original }));
    if (JSON.stringify(imported) !== JSON.stringify(sourceItems(source)))
        throw Error(validationMessages.preserveWording);
    return {
        paperId: paper.id, source, items,
        context: Object.fromEntries(contextFields.map(field => [field, text(draft.context[field])])),
        method: {
            name: choice(draft.method.name, ['', ...methods]), approach: choice(draft.method.approach, ['', ...approaches]),
            depth: choice(draft.method.depth, ['', ...depths]), justification: text(draft.method.justification), adaptation: text(draft.method.adaptation),
            ...Object.fromEntries(['otherName', 'approachReason', 'depthReason']
                .filter(field => Object.hasOwn(draft.method, field))
                .map(field => [field, text(draft.method[field])]))
        }
    };
}
function checkItemIds(state, paper, items) {
    const previous = paper.qualitativeSetup?.current.items || [];
    const match = sourceMatcher(previous);
    const existing = new Map(previous.map(item => [item.id, item]));
    const added = new Set();
    for (const item of items) {
        const old = existing.get(item.id);
        if (old && (old.origin !== item.origin || old.kind !== item.kind))
            throw Error(validationMessages.invalidItem);
        if (item.origin === 'project' && match(item.kind, item.original)?.id !== old?.id)
            throw Error(validationMessages.invalidItem);
        if (!old)
            added.add(item.id);
    }
    if (!added.size)
        return;
    for (const other of state.papers) {
        const setup = other.qualitativeSetup;
        if (!setup || other.id === paper.id)
            continue;
        if ([setup.current, ...setup.history].some(record => record.items.some(item => added.has(item.id)))) {
            throw Error(validationMessages.wrongStudy);
        }
    }
}
function lastApproval(paper) {
    const setup = paper.qualitativeSetup;
    return setup?.current.status === 'approved' ? setup.current : setup?.history?.at(-1);
}
function pendingReview(paper, draft = paper.qualitativeSetup?.current) {
    const prior = lastApproval(paper);
    if (!prior || !draft)
        return;
    const source = sourceWording(paper);
    if (draft === prior && sameSource(prior.source, source))
        return;
    const changes = new Set();
    const affected = new Set();
    const oldItems = new Map(prior.items.map(item => [item.id, item]));
    const wording = prior.source.objective !== source.objective || prior.source.question !== source.question;
    const context = prior.source.design !== source.design || prior.source.language !== source.language ||
        contextFields.some(key => draft.context[key] !== prior.context[key]);
    const methodKeys = ['name', 'approach', 'depth', 'justification', 'adaptation'];
    if (draft.method.name === 'other')
        methodKeys.push('otherName');
    if (draft.method.approach === 'not-applicable')
        methodKeys.push('approachReason');
    if (draft.method.depth === 'not-applicable')
        methodKeys.push('depthReason');
    const method = methodKeys.some(key => draft.method[key] !== prior.method[key]);
    if (wording)
        changes.add('wording');
    if (context)
        changes.add('context');
    if (method)
        changes.add('method');
    // Detect edited or removed project lines even before the researcher has synchronized the editor.
    const match = sourceMatcher(draft.items);
    const retained = !sameSource(draft.source, source)
        ? new Set(sourceItems(source).map(({ kind, original }) => match(kind, original)?.id)) : undefined;
    for (const item of draft.items) {
        const old = oldItems.get(item.id);
        oldItems.delete(item.id);
        if (context || (method && hasQualitativeScope([item])))
            affected.add(item.id);
        if (!old || old.original !== item.original || (retained && item.origin === 'project' && !retained.has(item.id))) {
            changes.add('wording');
            affected.add(item.id);
        }
        if (!old)
            continue;
        if (old.classification !== item.classification || old.rationale !== item.rationale ||
            old.qualitativeComponent !== item.qualitativeComponent || old.quantitativeComponent !== item.quantitativeComponent) {
            changes.add('classification');
            affected.add(item.id);
        }
        if (old.scope !== item.scope || old.requiredEvidence !== item.requiredEvidence || old.availableEvidence !== item.availableEvidence) {
            changes.add('evidence');
            affected.add(item.id);
        }
    }
    if (oldItems.size)
        changes.add('wording');
    if (!changes.size)
        return;
    return { previousId: prior.id, previousVersion: prior.version, changes: [...changes],
        affectedIds: [...affected], removedIds: [...oldItems.keys()] };
}
function validResearcherName(value) {
    return typeof value === 'string' && value.length <= 80 && !!value.trim() &&
        !/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u.test(value);
}
function approvalActor(approvalAccount, researcherName) {
    if (approvalAccount !== undefined) {
        if (!/^[\w-]{43}$/.test(approvalAccount))
            throw Error(validationMessages.invalidDecision);
        return { source: 'account', reference: approvalAccount };
    }
    if (!validResearcherName(researcherName))
        throw Error(validationMessages.researcherName);
    return { source: 'self', name: researcherName.trim() };
}
function save(state, request, stamp, approvalAccount) {
    const { paperId, expectedRevision, draft, approve, confirmedEvidence = [] } = request;
    const paper = state.papers.find(item => item.id === paperId);
    if (!paper)
        throw Error(validationMessages.studyNotFound);
    const setup = paper.qualitativeSetup;
    const revision = setup?.revision ?? 0;
    if (expectedRevision !== revision)
        throw Error(validationMessages.staleRevision);
    if (typeof approve !== 'boolean')
        throw Error(validationMessages.invalidDecision);
    const normalized = normalizeDraft(draft, paper);
    checkItemIds(state, paper, normalized.items);
    const claims = normalized.items.filter(claimsCoverage).map(item => item.id);
    if (approve) {
        if (!Array.isArray(confirmedEvidence))
            throw Error(validationMessages.invalidDecision);
        const error = approvalError(normalized, confirmedEvidence);
        if (error)
            throw Error(error);
        if (claims.length !== confirmedEvidence.length)
            throw Error(validationMessages.invalidDecision);
    }
    const previous = setup?.current;
    const opensVersion = previous?.status === 'approved';
    const current = {
        ...normalized,
        id: opensVersion || !previous ? crypto.randomUUID() : previous.id,
        version: (previous?.version || 1) + Number(opensVersion),
        status: approve ? 'approved' : 'draft', updatedAt: stamp
    };
    if (approve) {
        // Keep alternate explanations in drafts. Approve only the selected decisions.
        if (current.method.name !== 'other')
            delete current.method.otherName;
        if (current.method.approach !== 'not-applicable')
            delete current.method.approachReason;
        if (current.method.depth !== 'not-applicable')
            delete current.method.depthReason;
        current.approvedBy = approvalActor(approvalAccount, request.researcherName);
        const review = pendingReview(paper, current);
        if (review) {
            if (request.reviewedVersionId !== review.previousId)
                throw Error(validationMessages.review);
            current.review = review;
        }
        current.analysisLinks = current.items.map(item => analysisLink(item, current.method));
        current.approvedAt = stamp;
        current.confirmedEvidence = claims;
    }
    const history = setup?.history || [];
    paper.qualitativeSetup = { revision: revision + 1, current, history: opensVersion ? [...history, previous] : history };
    if (approve) {
        state.activity.unshift({ id: crypto.randomUUID(), date: stamp, type: 'qualitative', paperId,
            message: 'אושרה הגדרת מחקר איכותני · גרסה ' + current.version });
    }
}
// Full-state editors use a separate API. Retain the approved analysis versions
// when an older interface submits the rest of a research record.
function preserveOnStateSave(previous, next) {
    const current = new Map(previous.papers.map(paper => [paper.id, paper.qualitativeSetup]));
    for (const paper of next.papers) {
        const setup = current.get(paper.id);
        if (setup)
            paper.qualitativeSetup = setup;
        else
            delete paper.qualitativeSetup;
    }
}
module.exports = { contextFields, classifications, scopes, methods, approaches, depths, validationMessages, sourceWording, sameSource,
    newItem, syncSource, createDraft, hasQualitativeScope, analysisLink, claimsCoverage, needsEvidenceReview, contextGaps, methodIssue, approvalIssue, approvalError, lastApproval, pendingReview, validResearcherName, approvalActor, save, preserveOnStateSave };
