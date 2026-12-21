// Generated from app/qualitative-interviews.cts by npm run compile.
"use strict";
const QualitativeSetup = require('./qualitative-setup.cjs');
const TranscriptReview = require('./transcript-review.cjs');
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
    const lines = TranscriptReview.lines(transcript);
    if (lines.length > maxSegments)
        throw Error('התמליל כולל יותר מ־2,000 קטעים. חלקו את הקובץ לפני העלאה.');
    return lines;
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
            const seconds = TranscriptReview.seconds(source.duration);
            if (!Number.isFinite(seconds))
                throw Error(TranscriptReview.invalidTime);
            if (!seconds)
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
function interviewSummary(interview, setupVersionId) {
    const { id, paperId, participantCode, language, date, revision } = interview;
    return { id, paperId, participantCode, language, date, revision, current: versionSummary(interview.current),
        consentRecorded: !!interview.consentConfirmedAt, sourceKind: interview.source?.kind,
        readyForCoding: !!(setupVersionId && interview.consentConfirmedAt && interview.current.status === 'approved' &&
            interview.current.setupVersionId === setupVersionId && interview.current.reviewedAll && interview.current.approvedBy &&
            interview.current.summary?.trim() && interview.current.memo.trim()) };
}
// Count the same documented current versions as countProgressInterviews.
// Omit unreadable counts so the interface can show them as unavailable.
function documentedCounts(state) {
    const interviews = state.qualitativeInterviews ?? [];
    if (!Array.isArray(interviews) || !Array.isArray(state.papers))
        return [];
    const counts = new Map();
    for (const study of state.papers)
        if (typeof study?.id === 'string' && study.id.trim())
            counts.set(study.id, new Set());
    for (const row of interviews) {
        const ids = counts.get(row?.paperId);
        if (!ids)
            continue;
        if (!Array.isArray(row.current?.segments)) {
            counts.delete(row.paperId);
            continue;
        }
        if (typeof row.id === 'string' && row.id.trim() && statuses.includes(row.current.status) &&
            row.current.segments.length > 0)
            ids.add(row.id);
    }
    return Array.from(counts, ([id, ids]) => [id, ids.size]);
}
function read(state, { paperId, interviewId = '', versionId = '' }) {
    const paper = study(state, paperId);
    const interviews = (state.qualitativeInterviews || []).filter(interview => interview.paperId === paperId);
    const setupVersionId = setupApproved(paper) ? paper.qualitativeSetup?.current.id : undefined;
    const result = { setupApproved: !!setupVersionId, setupVersionId,
        interviews: interviews.map(row => interviewSummary(row, setupVersionId)) };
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
    result.interview = { ...interviewSummary(interview, selected === interview.current ? setupVersionId : undefined),
        sourceText: interview.sourceText, source: interview.source,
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
        review: TranscriptReview.uncertain(line)
    }));
    interviews.push({
        id: input.interviewId, paperId: input.paperId, participantCode, language, date,
        revision: 1, source, sourceText: input.sourceText, consentConfirmedAt: stamp,
        current: { id: crypto.randomUUID(), number: 1, status: 'draft', segments, memo: '', updatedAt: stamp },
        history: []
    });
    return true;
}
function segmentMetadata(item, previous) {
    const metadata = {};
    const speaker = Object.hasOwn(item, 'speaker') ? item.speaker : previous?.speaker;
    if (speaker !== undefined && speaker !== '') {
        if (!TranscriptReview.speakers.includes(speaker))
            throw Error('תפקיד הדובר אינו תקין.');
        metadata.speaker = speaker;
    }
    // A legacy client may omit fields it cannot display. Explicit empty fields clear an annotation.
    for (const key of Object.keys(TranscriptReview.limits)) {
        const value = Object.hasOwn(item, key) ? item[key] : previous?.[key];
        if (value !== undefined && value !== '') {
            metadata[key] = text(value, TranscriptReview.limits[key], 'פרטי הקטע אינם תקינים.', true);
        }
    }
    return metadata;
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
        return { id: segment.id, text: value, review: segment.review, ...segmentMetadata(segment, previous[index]) };
    });
}
function saveVersion(state, paper, input, stamp, approvalAccount) {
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
    const issue = TranscriptReview.firstIssue(segments, sourceLines(interview.sourceText), interview.source?.duration, input.approve);
    if (issue)
        throw Error(issue.message);
    const summary = text(input.summary === undefined ? previous.summary || '' : input.summary, 20000, 'סיכום הריאיון ארוך מדי.', true);
    let approval = {};
    if (input.approve) {
        if (!interview.consentConfirmedAt)
            throw Error('לא תועד אישור שימוש');
        if (!summary.trim() || !memo.trim())
            throw Error('השלימו סיכום ומזכר קריאה לריאיון המלא.');
        if (input.reviewedAll !== true)
            throw Error('אשרו שבדקתם את הריאיון המלא לפני האישור.');
        const setupVersionId = setupApproved(paper) ? paper.qualitativeSetup?.current.id : undefined;
        if (input.setupVersionId !== setupVersionId) {
            throw Object.assign(Error('הגדרת המחקר התעדכנה. שמרו טיוטה ופתחו אותה מחדש לפני האישור.'), { status: 409 });
        }
        approval = { approvedAt: stamp, reviewedAll: true, approvedBy: QualitativeSetup.approvalActor(approvalAccount, input.researcherName),
            ...(setupVersionId ? { setupVersionId } : {}) };
    }
    const newVersion = previous.status === 'approved';
    if (newVersion)
        interview.history.push(previous);
    interview.current = {
        id: newVersion ? crypto.randomUUID() : previous.id,
        number: previous.number + Number(newVersion), status: input.approve ? 'approved' : 'draft',
        segments, memo, summary, updatedAt: stamp, ...approval
    };
    interview.revision += 1;
    return true;
}
function save(state, input, stamp, approvalAccount) {
    const paper = study(state, input.paperId);
    if (input.action === 'import')
        return importTranscript(state, input, stamp);
    if (input.action === 'save-version')
        return saveVersion(state, paper, input, stamp, approvalAccount);
    throw Error('פעולת תמלול אינה נתמכת.');
}
function publicState(value) {
    if (!value || typeof value !== 'object' || (!Object.hasOwn(value, 'qualitativeInterviews') && !Object.hasOwn(value, 'qualitativeCoding') && !Object.hasOwn(value, 'qualitativeCategories') && !Object.hasOwn(value, 'qualitativeThemes') && !Object.hasOwn(value, 'qualitativeReports')))
        return value;
    const { qualitativeInterviews, qualitativeCoding, qualitativeCategories, qualitativeThemes, qualitativeReports, ...publicValue } = value;
    return publicValue;
}
function publicResponse(value) {
    return value?.state ? { ...publicState(value), state: publicState(value.state) } : publicState(value);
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
            const source = sourceDetails(interview.source);
            const originals = sourceLines(interview.sourceText);
            const segments = interview.current.segments;
            if (segments.length !== originals.length || new Set(segments.map(s => s.id)).size !== segments.length)
                return true;
            const versions = [interview.current, ...interview.history];
            if (new Set(versions.map(v => v.id)).size !== versions.length)
                return true;
            for (const version of versions) {
                if (version.segments.some((s, i) => s.id !== segments[i]?.id))
                    return true;
                const checked = transcriptSegments(version.segments, version.segments);
                if (version.summary !== undefined)
                    text(version.summary, 20000, 'סיכום הריאיון ארוך מדי.', true);
                const hasApproval = version.reviewedAll !== undefined || version.approvedBy !== undefined || version.setupVersionId !== undefined;
                if (hasApproval) {
                    const actor = version.approvedBy;
                    if (version.status !== 'approved' || version.reviewedAll !== true || !actor || !version.summary?.trim() ||
                        !version.memo.trim() || !version.approvedAt || !interview.consentConfirmedAt)
                        return true;
                    if (actor.source === 'account' && typeof actor.reference === 'string')
                        QualitativeSetup.approvalActor(actor.reference, undefined);
                    else if (actor.source === 'self')
                        QualitativeSetup.approvalActor(undefined, actor.name);
                    else
                        return true;
                    if (version.setupVersionId !== undefined && !uuidPattern.test(version.setupVersionId))
                        return true;
                }
                if (TranscriptReview.firstIssue(checked, originals, source.duration, hasApproval))
                    return true;
            }
        }
        catch {
            return true;
        }
        ids.add(interview.id);
        return false;
    }))
        throw Error('נתוני התמלילים בגיבוי אינם תקינים.');
}
module.exports = { read, save, documentedCounts, publicResponse, preserveOnStateSave, validateBackup };
