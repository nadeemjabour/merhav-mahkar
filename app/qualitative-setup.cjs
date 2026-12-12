// Generated from app/qualitative-setup.cts by npm run compile.
"use strict";
const contextFields = [
    'problem', 'rationale', 'design', 'hypotheses', 'theory', 'concepts', 'sampling',
    'interviewProtocol', 'instruments', 'literature', 'analysisLanguage', 'reportLanguage', 'ethics', 'openIssues'
];
const classifications = ['undetermined', 'qualitative', 'quantitative', 'mixed'];
const scopes = ['unassessed', 'complete', 'partial', 'not-answerable'];
const methods = ['reflexive-thematic', 'codebook-thematic', 'framework', 'content', 'grounded', 'narrative', 'phenomenology', 'other'];
const approaches = ['inductive', 'deductive', 'hybrid'];
const depths = ['semantic', 'latent', 'both'];
const validationMessages = {
    addItem: 'הוסיפו לפחות שאלת מחקר או מטרה.',
    wordingAndRationale: 'השלימו נוסח ונימוק סיווג לכל שאלה ומטרה.',
    requiredEvidence: 'תארו אילו ראיות נדרשות לכל שאלה או מטרה שסווגה.',
    evidenceScope: 'העריכו את היקף הראיות לכל שאלה או מטרה איכותנית.',
    mixedComponents: 'פרטו את הרכיב האיכותני ואת הרכיב הכמותי בכל סעיף משולב.',
    methodRationale: 'בחרו שיטת ניתוח איכותנית ונמקו את הבחירה.',
    invalidField: 'השדה האיכותני אינו תקין.',
    invalidChoice: 'הבחירה האיכותנית אינה תקינה.',
    invalidDraft: 'טיוטת ניתוח אינה תקינה.',
    staleWording: 'שאלות המחקר או המטרות עודכנו. טענו את הנוסחים העדכניים לפני השמירה.',
    invalidItem: 'מזהה שאלה או מטרה אינו תקין.',
    preserveWording: 'יש לשמור על נוסח השאלות והמטרות של המחקר.',
    studyNotFound: 'המחקר לא נמצא.',
    staleRevision: 'ההגדרה האיכותנית עודכנה בחלון אחר. פתחו את הגרסה העדכנית.',
    invalidDecision: 'החלטת השמירה אינה תקינה.',
};
function sourceWording(paper) {
    const wording = (value) => typeof value === 'string' ? value : Array.isArray(value) ? value.join('\n') : '';
    return { objective: wording(paper.goal), question: wording(paper.questions) };
}
function sourceItems(source) {
    return Object.entries(source).flatMap(([kind, text]) => text.split(/\r?\n/).filter(line => line.trim()).map(original => ({ kind, original })));
}
function sameSource(left, right) {
    return left?.question === right.question && left?.objective === right.objective;
}
function newItem(kind, original = '', origin = 'manual') {
    return { id: crypto.randomUUID(), kind, original, origin, classification: 'undetermined', rationale: '',
        requiredEvidence: '', availableEvidence: '', scope: 'unassessed', qualitativeComponent: '', quantitativeComponent: '' };
}
function syncSource(draft, paper) {
    const source = sourceWording(paper);
    const existing = draft.items.filter(item => item.origin === 'project');
    const imported = sourceItems(source).map(({ kind, original }) => {
        const index = existing.findIndex(item => item.kind === kind && item.original === original);
        return index < 0 ? newItem(kind, original, 'project') : existing.splice(index, 1)[0];
    });
    return { ...draft, source, items: [...imported, ...draft.items.filter(item => item.origin === 'manual')] };
}
function createDraft(paper, saved) {
    if (saved)
        return { ...saved, context: { ...saved.context }, method: { ...saved.method }, items: saved.items.map(item => ({ ...item })) };
    const context = Object.fromEntries(contextFields.map(field => [field, '']));
    if (typeof paper.method === 'string')
        context.design = paper.method;
    if (typeof paper.language === 'string')
        context.reportLanguage = paper.language;
    return syncSource({ context, items: [], method: { name: '', approach: '', depth: '', justification: '', adaptation: '' } }, paper);
}
const hasQualitativeScope = (items) => items.some(item => ['qualitative', 'mixed'].includes(item.classification));
function approvalError(draft) {
    if (!draft.items.length)
        return validationMessages.addItem;
    for (const item of draft.items) {
        if (!item.original.trim() || !item.rationale.trim())
            return validationMessages.wordingAndRationale;
        if (item.classification !== 'undetermined' && !item.requiredEvidence.trim())
            return validationMessages.requiredEvidence;
        if (['qualitative', 'mixed'].includes(item.classification) && item.scope === 'unassessed')
            return validationMessages.evidenceScope;
        if (item.classification === 'mixed' && (!item.qualitativeComponent.trim() || !item.quantitativeComponent.trim())) {
            return validationMessages.mixedComponents;
        }
    }
    if (hasQualitativeScope(draft.items) && (!draft.method.name || !draft.method.justification.trim())) {
        return validationMessages.methodRationale;
    }
    return '';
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
function normalizeDraft(draft, source) {
    if (!draft || !Array.isArray(draft.items) || !draft.context || !draft.method)
        throw Error(validationMessages.invalidDraft);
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
        source, items,
        context: Object.fromEntries(contextFields.map(field => [field, text(draft.context[field])])),
        method: {
            name: choice(draft.method.name, ['', ...methods]), approach: choice(draft.method.approach, ['', ...approaches]),
            depth: choice(draft.method.depth, ['', ...depths]), justification: text(draft.method.justification), adaptation: text(draft.method.adaptation)
        }
    };
}
function save(state, { paperId, expectedRevision, draft, approve }, stamp) {
    const paper = state.papers.find(item => item.id === paperId);
    if (!paper)
        throw Error(validationMessages.studyNotFound);
    const setup = paper.qualitativeSetup;
    const revision = setup?.revision ?? 0;
    if (expectedRevision !== revision)
        throw Error(validationMessages.staleRevision);
    if (typeof approve !== 'boolean')
        throw Error(validationMessages.invalidDecision);
    const normalized = normalizeDraft(draft, sourceWording(paper));
    if (approve) {
        const error = approvalError(normalized);
        if (error)
            throw Error(error);
    }
    const previous = setup?.current;
    const opensVersion = previous?.status === 'approved';
    const current = {
        ...normalized,
        id: opensVersion || !previous ? crypto.randomUUID() : previous.id,
        version: (previous?.version || 1) + Number(opensVersion),
        status: approve ? 'approved' : 'draft', updatedAt: stamp
    };
    if (approve)
        current.approvedAt = stamp;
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
    newItem, syncSource, createDraft, hasQualitativeScope, approvalError, save, preserveOnStateSave };
