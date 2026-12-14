// Generated from app/qualitative-interviews.cts by npm run compile.
"use strict";
const QualitativeSetup = require('./qualitative-setup.cjs');
const maxTranscriptLength = 160000;
const maxSegments = 2000;
const uuidPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const statuses = ['draft', 'approved'];
function study(state, paperId) {
    const paper = state.papers.find(item => item.id === paperId);
    if (!paper)
        throw Error('המחקר לא נמצא.');
    return paper;
}
function setupApproved(paper) {
    const setup = paper.qualitativeSetup?.current;
    return setup?.status === 'approved' &&
        QualitativeSetup.sameSource(setup.source, QualitativeSetup.sourceWording(paper)) &&
        setup.items.some(QualitativeSetup.claimsCoverage) && !QualitativeSetup.needsEvidenceReview(setup) &&
        !QualitativeSetup.methodIssue(setup);
}
function text(value, limit, error, allowEmpty = false) {
    if (typeof value !== 'string' || value.length > limit || (!allowEmpty && !value.trim()) || value.includes('\0')) {
        throw Error(error);
    }
    return value;
}
function sourceLines(value) {
    const transcript = text(value, maxTranscriptLength, 'הזינו תמליל תקין עד 160,000 תווים.');
    const lines = transcript.split(/\r\n|\r|\n/).filter(line => line.trim());
    if (lines.length > maxSegments)
        throw Error('התמליל כולל יותר מ־2,000 קטעים. חלקו את הקובץ לפני העלאה.');
    return lines;
}
function timeInSeconds(value) {
    if (typeof value !== 'string' || !/^\d{2,3}:[0-5]\d:[0-5]\d$/.test(value)) {
        throw Error('הזינו זמן בתבנית שעות, דקות ושניות (00:00:00).');
    }
    const [hours, minutes, seconds] = value.split(':').map(Number);
    return hours * 3600 + minutes * 60 + seconds;
}
function sourceDetails(source) {
    if (source === undefined)
        return { kind: 'text' };
    if (!source || !['text', 'txt', 'recording'].includes(source.kind))
        throw Error('סוג המקור אינו תקין.');
    const result = { kind: source.kind };
    if (source.restrictions !== undefined) {
        const restrictions = text(source.restrictions, 1000, 'תנאי השימוש מוגבלים ל־1,000 תווים.', true);
        if (restrictions.trim())
            result.restrictions = restrictions;
    }
    if (source.kind === 'recording') {
        result.recordingCode = text(source.recordingCode, 64, 'הזינו קוד הקלטה ללא שם מזהה.').trim();
        if (source.duration !== undefined && source.duration !== '') {
            if (!timeInSeconds(source.duration))
                throw Error('משך ההקלטה חייב להיות גדול מאפס.');
            result.duration = source.duration;
        }
    }
    else if (source.recordingCode !== undefined || source.duration !== undefined) {
        throw Error('סוג המקור אינו תקין.');
    }
    return result;
}
function interviewDate(value) {
    if (value === '')
        return '';
    const formatted = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
    const timestamp = formatted ? Date.parse(value + 'T00:00:00Z') : NaN;
    if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== value) {
        throw Error('תאריך הריאיון אינו תקין.');
    }
    return value;
}
function versionSummary(version) {
    const { id, number, status, updatedAt, approvedAt } = version;
    return { id, number, status, updatedAt, approvedAt,
        segmentCount: version.segments.length, reviewCount: version.segments.filter(segment => segment.review).length };
}
function interviewSummary(interview) {
    const { id, paperId, participantCode, language, date, revision } = interview;
    return { id, paperId, participantCode, language, date, revision, current: versionSummary(interview.current),
        consentRecorded: !!interview.consentConfirmedAt, sourceKind: interview.source?.kind };
}
function read(state, { paperId, interviewId = '', versionId = '' }) {
    const paper = study(state, paperId);
    const interviews = (state.qualitativeInterviews || []).filter(interview => interview.paperId === paperId);
    const result = { setupApproved: setupApproved(paper), interviews: interviews.map(interviewSummary) };
    if (QualitativeSetup.pendingReview(paper))
        result.setupReviewPending = true;
    if (!interviewId)
        return result;
    const interview = interviews.find(item => item.id === interviewId);
    if (!interview)
        throw Error('הריאיון לא נמצא במחקר הזה.');
    const versions = [interview.current, ...interview.history.toReversed()];
    const selected = versionId ? versions.find(version => version.id === versionId) : interview.current;
    if (!selected)
        throw Error('גרסת התמליל לא נמצאה.');
    result.interview = { ...interviewSummary(interview), sourceText: interview.sourceText, source: interview.source,
        consentConfirmedAt: interview.consentConfirmedAt, versions: versions.map(versionSummary), selected };
    return result;
}
function importTranscript(state, input, stamp) {
    if (input.consent !== true)
        throw Error('אשרו שיש הרשאה לשמירת התמליל ולעבודה איתו במחקר.');
    if (typeof input.interviewId !== 'string' || !uuidPattern.test(input.interviewId))
        throw Error('מזהה הריאיון אינו תקין.');
    const participantCode = text(input.participantCode, 32, 'הזינו קוד משתתף עד 32 תווים.').trim();
    const language = text(input.language, 80, 'הזינו את שפת הריאיון.').trim();
    const date = interviewDate(input.date);
    const lines = sourceLines(input.sourceText);
    const source = sourceDetails(input.source);
    const interviews = state.qualitativeInterviews ??= [];
    const existing = interviews.find(interview => interview.id === input.interviewId);
    if (existing) {
        if (existing.paperId === input.paperId && existing.sourceText === input.sourceText &&
            existing.participantCode === participantCode && existing.language === language && existing.date === date &&
            JSON.stringify(sourceDetails(existing.source)) === JSON.stringify(source))
            return false;
        throw Error('כבר קיים ריאיון עם המזהה הזה.');
    }
    const segments = lines.map(line => ({
        id: crypto.randomUUID(), text: line,
        review: /\[(?:inaudible|uncertain|לא ברור|غير واضح)\]/iu.test(line)
    }));
    interviews.push({
        id: input.interviewId, paperId: input.paperId, participantCode, language, date,
        revision: 1, source, sourceText: input.sourceText, consentConfirmedAt: stamp,
        current: { id: crypto.randomUUID(), number: 1, status: 'draft', segments, memo: '', updatedAt: stamp },
        history: []
    });
    return true;
}
function transcriptSegments(segments, previous) {
    if (!Array.isArray(segments) || segments.length !== previous.length)
        throw Error('רשימת קטעי התמליל אינה תקינה.');
    let length = 0;
    return segments.map((segment, index) => {
        if (segment?.id !== previous[index].id || typeof segment.review !== 'boolean')
            throw Error('מזהה קטע התמליל אינו תקין.');
        const value = text(segment.text, maxTranscriptLength, 'כל קטע בתמליל חייב להכיל טקסט.');
        length += value.length;
        if (length > maxTranscriptLength)
            throw Error('הזינו תמליל תקין עד 160,000 תווים.');
        return { id: segment.id, text: value, review: segment.review };
    });
}
function saveVersion(state, input, stamp) {
    const interview = (state.qualitativeInterviews || []).find(item => item.paperId === input.paperId && item.id === input.interviewId);
    if (!interview)
        throw Error('הריאיון לא נמצא במחקר הזה.');
    if (input.expectedRevision !== interview.revision) {
        throw Object.assign(Error('התמליל עודכן בחלון אחר. פתחו את הגרסה העדכנית.'), { status: 409 });
    }
    if (typeof input.approve !== 'boolean')
        throw Error('החלטת השמירה אינה תקינה.');
    const previous = interview.current;
    const segments = transcriptSegments(input.segments, previous.segments);
    const memo = text(input.memo, 20000, 'מזכר הריאיון ארוך מדי.', true);
    if (input.approve && segments.some(segment => segment.review))
        throw Error('סיימו לבדוק את הקטעים המסומנים לפני האישור.');
    const newVersion = previous.status === 'approved';
    if (newVersion)
        interview.history.push(previous);
    interview.current = {
        id: newVersion ? crypto.randomUUID() : previous.id,
        number: previous.number + Number(newVersion), status: input.approve ? 'approved' : 'draft',
        segments, memo, updatedAt: stamp, ...(input.approve ? { approvedAt: stamp } : {})
    };
    interview.revision += 1;
    return true;
}
function save(state, input, stamp) {
    study(state, input.paperId);
    if (input.action === 'import')
        return importTranscript(state, input, stamp);
    if (input.action === 'save-version')
        return saveVersion(state, input, stamp);
    throw Error('פעולת תמלול אינה נתמכת.');
}
function publicState(value) {
    if (!value || typeof value !== 'object' || !Object.hasOwn(value, 'qualitativeInterviews'))
        return value;
    const { qualitativeInterviews, ...publicValue } = value;
    return publicValue;
}
function publicResponse(value) {
    return value?.state && Object.hasOwn(value.state, 'qualitativeInterviews')
        ? { ...value, state: publicState(value.state) } : publicState(value);
}
function preserveOnStateSave(previous, next) {
    if (previous.qualitativeInterviews)
        next.qualitativeInterviews = previous.qualitativeInterviews;
    else
        delete next.qualitativeInterviews;
}
function validateBackup(state) {
    const interviews = state.qualitativeInterviews;
    if (interviews === undefined)
        return;
    const ids = new Set();
    const papers = new Set(state.papers?.map(paper => paper.id));
    const validVersion = (version) => version && uuidPattern.test(version.id) &&
        Number.isInteger(version.number) && version.number >= 1 && statuses.includes(version.status) &&
        typeof version.memo === 'string' && Array.isArray(version.segments) && version.segments.length > 0 &&
        version.segments.length <= maxSegments && version.segments.every(segment => segment && uuidPattern.test(segment.id) && typeof segment.text === 'string' && typeof segment.review === 'boolean');
    if (!Array.isArray(interviews) || interviews.some(interview => {
        if (!interview || !uuidPattern.test(interview.id) || ids.has(interview.id) ||
            !papers.has(interview.paperId) || !Number.isInteger(interview.revision) || interview.revision < 1 ||
            typeof interview.language !== 'string' || typeof interview.participantCode !== 'string' ||
            !Array.isArray(interview.history) || typeof interview.sourceText !== 'string' ||
            ![interview.current, ...interview.history].every(validVersion))
            return true;
        try {
            sourceDetails(interview.source);
        }
        catch {
            return true;
        }
        ids.add(interview.id);
        return false;
    }))
        throw Error('נתוני התמלילים בגיבוי אינם תקינים.');
}
module.exports = { read, save, publicResponse, preserveOnStateSave, validateBackup };
