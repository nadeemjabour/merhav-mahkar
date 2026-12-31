// Generated from app/paper-backup.cts by npm run compile.
"use strict";
const clone = (x) => JSON.parse(JSON.stringify(x));
const { linkedPaperIds } = require('./research-links.cjs');
// Older chapter attachments can identify their project solely through the chapter.
function fileOwner(file, state) {
    return (file.paperId ||
        (file.chapterId && state.chapters.find((chapter) => chapter.id === file.chapterId)?.paperId) ||
        '');
}
function scopedShared(record, state, paperId) {
    const result = { ...clone(record), paperIds: paperId ? [paperId] : [] };
    if (result.paperId && result.paperId !== paperId)
        result.paperId = '';
    if (result.chapterId && !state.chapters.some((c) => c.id === result.chapterId && c.paperId === paperId))
        result.chapterId = '';
    return result;
}
function selectPaperBackup(state, paperId) {
    const paper = state.papers.find((p) => p.id === paperId);
    if (!paper)
        throw Error('מאמר לא נמצא');
    let result = {};
    for (let [key, value] of Object.entries(state))
        if (Array.isArray(value))
            result[key] = [];
    result.papers = [clone(paper)];
    for (let key of [
        'chapters',
        'tasks',
        'notes',
        'submissions',
        'requirements',
        'analyses',
        'qualitativeInterviews',
    ])
        result[key] = clone((state[key] || []).filter((r) => r.paperId === paperId));
    if (state.qualitativeCategories)
        result.qualitativeCategories = clone(state.qualitativeCategories.filter(r => r.paperId === paperId));
    if (state.qualitativeThemes)
        result.qualitativeThemes = clone(state.qualitativeThemes.filter(r => r.paperId === paperId));
    if (state.qualitativeReports)
        result.qualitativeReports = clone(state.qualitativeReports.filter(r => r.paperId === paperId));
    if (state.qualitativeCoding)
        result.qualitativeCoding = clone(state.qualitativeCoding.filter(r => r.paperId === paperId));
    for (let key of ['tools', 'sources', 'opportunities'])
        result[key] = (state[key] || [])
            .filter((r) => linkedPaperIds(r, state).includes(paperId))
            .map((r) => scopedShared(r, state, paperId));
    const toolIds = new Set(result.tools.map((t) => t.id));
    let added = true;
    while (added) {
        added = false;
        for (let t of [...result.tools])
            if (t.parentId && !toolIds.has(t.parentId)) {
                let parent = state.tools.find((x) => x.id === t.parentId);
                if (parent) {
                    result.tools.push(scopedShared(parent, state, ''));
                    toolIds.add(parent.id);
                    added = true;
                }
            }
    }
    const fileIds = new Set(state.files.filter((f) => fileOwner(f, state) === paperId).map((f) => f.id));
    for (let key of [
        'chapters',
        'tasks',
        'notes',
        'submissions',
        'requirements',
        'analyses',
        'tools',
        'sources',
        'opportunities',
    ])
        for (let r of result[key] || [])
            if (r.fileId)
                fileIds.add(r.fileId);
    if (paper.workingFileId)
        fileIds.add(paper.workingFileId);
    result.deletedFiles = clone((state.deletedFiles || []).filter((f) => fileOwner(f, state) === paperId));
    result.files = clone(state.files.filter((f) => fileIds.has(f.id))).map((f) => fileOwner(f, state) === paperId ? f : { ...f, paperId: '', chapterId: '' });
    result.activity = clone((state.activity || []).filter((x) => x.paperId === paperId));
    result.drafts = clone((state.drafts || []).filter((d) => d.data?.paperId === paperId || (d.key || '').split(':').includes(paperId)));
    result.conversations = clone((state.conversations || []).filter((c) => c.paperId === paperId));
    result.legacySnapshots = [];
    result.rev = state.rev;
    return result;
}
function mergePaperBackup(current, incoming, paperId) {
    if (incoming.papers.length !== 1 || incoming.papers[0].id !== paperId)
        throw Error('גיבוי המאמר אינו תקין');
    if (incoming.qualitativeInterviews?.some((interview) => interview.paperId !== paperId ||
        current.qualitativeInterviews?.some((existing) => existing.id === interview.id && existing.paperId !== paperId))) {
        throw Error('תמליל בגיבוי אינו שייך למחקר הזה.');
    }
    const merged = clone(current);
    const shared = new Set(['tools', 'sources', 'opportunities']);
    const fileIds = new Set();
    for (const [key, rows] of Object.entries(incoming)) {
        if (!Array.isArray(rows) || key === 'legacySnapshots')
            continue;
        merged[key] ??= [];
        const identity = key === 'drafts' ? 'key' : 'id';
        for (const row of rows) {
            let record = clone(row);
            if (record.paperId && record.paperId !== paperId)
                throw Error('רשומה בגיבוי אינה שייכת למחקר הזה.');
            const index = merged[key].findIndex((item) => item[identity] === record[identity]);
            const old = merged[key][index];
            if (key === 'files' || key === 'deletedFiles') {
                if (fileIds.has(record.id))
                    throw Error('מזהה קובץ כפול בגיבוי');
                fileIds.add(record.id);
                const other = key === 'files' ? 'deletedFiles' : 'files';
                const otherIndex = merged[other]?.findIndex((item) => item.id === record.id) ?? -1;
                const existing = [old, merged[other]?.[otherIndex]].filter(Boolean);
                const foreign = existing.some((file) => {
                    const owner = fileOwner(file, current);
                    return owner && owner !== paperId;
                });
                if (foreign) {
                    // An attachment exported only as a reference retains the local owner's version.
                    if (key === 'files' && !fileOwner(record, incoming))
                        continue;
                    throw Error('מזהה הרשומה כבר שייך למחקר אחר.');
                }
                if (otherIndex >= 0)
                    merged[other].splice(otherIndex, 1);
            }
            if (!old) {
                merged[key].push(record);
                continue;
            }
            if (shared.has(key)) {
                const oldIds = linkedPaperIds(old, current);
                const paperIds = [...new Set([...oldIds, ...linkedPaperIds(record, incoming)])];
                record = oldIds.some((id) => id !== paperId)
                    ? { ...record, ...old, paperIds }
                    : { ...old, ...record, paperIds };
            }
            else if (old.paperId && old.paperId !== paperId) {
                throw Error('מזהה הרשומה כבר שייך למחקר אחר.');
            }
            merged[key][index] = record;
        }
    }
    merged.rev = current.rev;
    return merged;
}
// Quotes, markup and escapes never occur in IDs created here. In a crafted archive they could
// leave an attribute or an inline handler and run code. The views encode IDs as well.
const unsafeId = /['"`<>&\\\u0000-\u001f\u007f\u2028\u2029]/;
function assertSafeIds(archive) {
    const pending = [archive];
    while (pending.length) {
        const node = pending.pop();
        if (!node || typeof node !== 'object')
            continue;
        for (const [key, value] of Object.entries(node)) {
            if (key === 'id' || /Ids?$/.test(key)) {
                const ids = Array.isArray(value) ? value.flat(Infinity) : [value];
                if (ids.some((id) => typeof id === 'string' && unsafeId.test(id)))
                    throw Error('הגיבוי לא שוחזר: יש בו מזהה לא תקין. בדקו שהקובץ הגיע ממקור מוכר.');
            }
            if (value && typeof value === 'object')
                pending.push(value);
        }
    }
}
// The archive names every file whose bytes are gone from storage, so a restore can tell
// a known gap from a damaged archive.
function describeMissing(files, state) {
    const missingFiles = files.map(({ id, name, paperId }) => ({ id, name, paperId }));
    const rows = missingFiles.map(({ id, name, paperId }) => {
        const study = state.papers.find((paper) => paper.id === paperId)?.title;
        return '- ' + (name || id) + (study ? ' (' + study + ')' : '');
    });
    const note = [
        'הקבצים הבאים לא נמצאו באחסון ולכן אינם בגיבוי. שאר הגיבוי שלם.',
        'These files were not found in storage and are not in this backup. Everything else is included.',
        '',
        ...rows,
        '',
    ].join('\r\n');
    return { missingFiles, note: '\ufeff' + note };
}
function declaredMissing(manifest) {
    const rows = Array.isArray(manifest?.missingFiles) ? manifest.missingFiles : [];
    return new Set(rows.map((file) => file?.id));
}
const missingNoteName = 'missing-files.txt';
module.exports = {
    selectPaperBackup, mergePaperBackup, assertSafeIds, describeMissing, declaredMissing, missingNoteName,
};
