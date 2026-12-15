// Generated from app/transcript-review.cts by npm run compile.
"use strict";
const speakers = ['participant', 'interviewer', 'other', 'unknown'];
const limits = { speakerCode: 32, timestamp: 9, language: 100, translationLanguage: 80, translation: 160000, reviewNote: 2000 };
const invalidTime = 'הזינו זמן בתבנית שעות, דקות ושניות (00:00:00).';
function seconds(value) {
    if (typeof value !== 'string' || !/^\d{2,3}:[0-5]\d:[0-5]\d$/.test(value))
        return NaN;
    const [hours, minutes, seconds] = value.split(':').map(Number);
    return hours * 3600 + minutes * 60 + seconds;
}
function lines(source) {
    return source.split(/\r\n|\r|\n/).filter(line => line.trim());
}
function uncertain(value) {
    return /\[\s*(?:inaudible|uncertain|unclear|unintelligible|לא ברור|לא נשמע|غير واضح|غير مسموع)\s*\]/iu.test(value);
}
function needsNote(segment, original) {
    return segment.text !== original || uncertain(original) || uncertain(segment.text);
}
function firstIssue(segments, originals, duration, approve) {
    let previousTime = 0;
    let translationLength = 0;
    let noteLength = 0;
    for (const [index, item] of segments.entries()) {
        if (!item.text.trim())
            return { index, field: 'text', message: 'כל קטע בתמליל חייב להכיל טקסט.' };
        if (item.timestamp) {
            const value = seconds(item.timestamp);
            if (!Number.isFinite(value))
                return { index, field: 'timestamp', message: invalidTime };
            if (value < previousTime || (duration && value > seconds(duration))) {
                return { index, field: 'timestamp', message: 'בדקו את סדר הזמנים ואת משך ההקלטה.' };
            }
            previousTime = value;
        }
        translationLength += item.translation?.length || 0;
        noteLength += item.reviewNote?.length || 0;
        if (translationLength > 160000 || noteLength > 160000) {
            return { index, field: translationLength > 160000 ? 'translation' : 'reviewNote', message: 'סך התרגומים או הערות הבדיקה חורג מ־160,000 תווים.' };
        }
        if (!approve)
            continue;
        if (item.review)
            return { index, field: 'review', message: 'סיימו לבדוק את הקטעים המסומנים לפני האישור.' };
        if (!item.speaker)
            return { index, field: 'speaker', message: 'בחרו מי דיבר בקטע. אפשר לציין שהדובר אינו ידוע.' };
        if (!!item.translation?.trim() !== !!item.translationLanguage?.trim()) {
            return { index, field: item.translation?.trim() ? 'translationLanguage' : 'translation', message: 'יש לציין גם את התרגום וגם את שפת התרגום.' };
        }
        if (needsNote(item, originals[index]) && !item.reviewNote?.trim()) {
            return { index, field: 'reviewNote', message: 'תעדו את התיקון או את מה שנשאר לא ברור בקטע.' };
        }
    }
}
module.exports = { speakers, limits, seconds, invalidTime, lines, uncertain, needsNote, firstIssue };
