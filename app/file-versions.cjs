// Generated from app/file-versions.cts by npm run compile.
"use strict";
// Explicit attachment versions share a stable identity. Generated exports have
// their own chapter-and-format history and continue to use the export flow.
function versionFamily(state, file) {
    if (!file.versionGroupId || file.generated)
        return [file];
    return [...state.files, ...(state.deletedFiles || [])]
        .filter(member => !member.generated && member.versionGroupId === file.versionGroupId);
}
function numberOf(file) {
    return Number.isSafeInteger(file.versionNumber) && file.versionNumber > 0 ? file.versionNumber : 0;
}
function newest(files) {
    return files.reduce((latest, file) => !latest || numberOf(file) > numberOf(latest) ||
        (numberOf(file) === numberOf(latest) && String(file.date || '') > String(latest.date || ''))
        ? file : latest, null);
}
function versionUpload(state, data) {
    const requested = typeof data.versionOf === 'string' && data.versionOf &&
        state.files.find(file => file.id === data.versionOf);
    if (!requested)
        throw Error('הקובץ שנבחר לגרסה לא נמצא');
    if (requested.generated)
        throw Error('לקובץ זה יש להפיק גרסה חדשה מתהליך הייצוא');
    if (data.relativePath || data.folderId)
        throw Error('יש לבחור קובץ יחיד לגרסה החדשה');
    if (typeof data.name !== 'string' || !data.name.trim() || data.name.length > 255)
        throw Error('שם קובץ הגרסה אינו תקין');
    const group = versionFamily(state, requested);
    const archived = new Set(state.deletedFiles || []);
    const latest = newest(group.filter(file => !archived.has(file)));
    const groupId = requested.versionGroupId || requested.id;
    const original = group.find(file => file.id === groupId);
    const name = original?.versionGroupName || original?.name || latest.versionGroupName || latest.name;
    const number = group.reduce((max, file) => Math.max(max, numberOf(file)), 1) + 1;
    return { group, latest, groupId, name, number, sensitive: group.some(file => file.sensitive) };
}
function appendVersion(state, version, upload) {
    version.paperId = upload.latest.paperId || '';
    version.chapterId = upload.latest.chapterId || '';
    version.category = upload.latest.category;
    version.sensitive = upload.sensitive;
    version.latest = true;
    version.versionGroupId = upload.groupId;
    version.versionGroupName = upload.name;
    version.versionNumber = upload.number;
    for (const file of upload.group) {
        file.versionGroupId = upload.groupId;
        file.versionGroupName = upload.name;
        file.versionNumber ||= 1;
        file.latest = false;
        if (upload.sensitive)
            file.sensitive = true;
    }
    state.files.push(version);
}
function repairVersionHeads(state, groupId) {
    const groups = new Map();
    for (const [records, active] of [[state.files, true], [state.deletedFiles || [], false]]) {
        for (const file of records) {
            if (!file.versionGroupId || file.generated || (groupId && file.versionGroupId !== groupId))
                continue;
            if (!groups.has(file.versionGroupId))
                groups.set(file.versionGroupId, { members: [], live: [] });
            const { members, live } = groups.get(file.versionGroupId);
            members.push(file);
            if (active)
                live.push(file);
        }
    }
    for (const [id, { members, live }] of groups) {
        const scope = newest(live) || newest(members);
        const sensitive = members.some(file => file.sensitive);
        const original = members.find(file => file.id === id);
        const name = original?.versionGroupName || original?.name ||
            members.find(file => file.versionGroupName)?.versionGroupName || scope.name;
        const highest = members.reduce((max, file) => Math.max(max, numberOf(file)), 0);
        let nextNumber = highest;
        for (const file of members) {
            if (!numberOf(file))
                file.versionNumber = ++nextNumber;
            file.versionGroupName = name;
            file.paperId = scope.paperId;
            file.chapterId = scope.chapterId;
            file.category = scope.category;
            if (sensitive)
                file.sensitive = true;
        }
        const latest = newest(live);
        for (const file of members)
            file.latest = file === latest;
    }
}
function reassignFileFamily(state, members, { paperId, chapterId, category }) {
    const ids = new Set(members.map(file => file.id));
    for (const paper of state.papers) {
        if (paper.id !== paperId && ids.has(paper.workingFileId))
            delete paper.workingFileId;
    }
    const isInternal = members.some(file => file.sensitive);
    for (const file of members) {
        file.paperId = paperId;
        file.chapterId = chapterId;
        file.category = category;
        if (isInternal)
            file.sensitive = true;
    }
    if (category === 'כלי מחקר' && paperId && !isInternal) {
        for (const tool of state.tools.filter(record => ids.has(record.fileId))) {
            tool.paperIds = [...new Set([...(tool.paperIds || []), paperId])];
        }
    }
}
module.exports = { versionFamily, versionUpload, appendVersion, repairVersionHeads, reassignFileFamily };
