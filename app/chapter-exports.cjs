// Generated from app/chapter-exports.cts by npm run compile.
"use strict";
const path = require('node:path'), fs = require('node:fs'), crypto = require('node:crypto');
const { orderedChapters } = require('./chapter-structure.cjs');
module.exports = async function exportChapter({ s, paperId, chapterId, format, documentLanguage, root, paperDir, word, }) {
    if (!['md', 'docx'].includes(format))
        throw Error('פורמט ייצוא לא נתמך');
    const p = s.papers.find((p) => p.id === paperId);
    if (!p)
        throw Error('מחקר לא נמצא');
    let all = s.chapters.filter((c) => c.paperId === paperId), selected = chapterId ? all.find((c) => c.id === chapterId) : null;
    if (chapterId && !selected)
        throw Error('פרק לא נמצא במחקר שנבחר');
    if (!all.length)
        throw Error('הוסיפו פרק לפני ייצוא המחקר');
    const chapters = orderedChapters(all, selected);
    const date = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Jerusalem',
        day: '2-digit',
        month: '2-digit',
        year: '2-digit',
    })
        .format(new Date())
        .replaceAll('/', '.'), safe = (s) => s
        .replace(/[<>:"/\\|?*\x00-\x1f]/g, '-')
        .slice(0, 100)
        .replaceAll(' ', '-'), label = selected?.title || 'מאמר-מלא', base = p.code + '_' + safe(label) + '_' + date, dir = path.join(paperDir(p), 'טיוטות ופרקים');
    let version = 1, name = base + '.' + format;
    while (fs.existsSync(path.join(dir, name)))
        name = base + '_v' + ++version + '.' + format;
    let buffer;
    if (format === 'docx')
        buffer = await word(p, chapters, documentLanguage);
    else {
        let byId = new Map(all.map((c) => [c.id, c]));
        buffer = Buffer.from('# ' +
            p.title +
            '\n\n' +
            chapters
                .map((c) => {
                let depth = 2, parent = c.parentId, seen = new Set([c.id]);
                while (parent && byId.has(parent) && !seen.has(parent)) {
                    seen.add(parent);
                    depth = Math.min(6, depth + 1);
                    parent = byId.get(parent).parentId;
                }
                return '#'.repeat(depth) + ' ' + c.title + '\n\n' + (c.content || '');
            })
                .join('\n\n---\n\n') +
            '\n', 'utf8');
    }
    const dest = path.join(dir, name);
    fs.writeFileSync(dest, buffer, { flag: 'wx' });
    if (fs.statSync(dest).size !== buffer.length)
        throw Error('ייצוא הקובץ לא הושלם');
    for (let f of s.files)
        if (f.paperId === p.id &&
            f.chapterId === (chapterId || 'full') &&
            f.generated &&
            f.name.endsWith('.' + format))
            f.latest = false;
    let file = {
        id: crypto.randomUUID(),
        name,
        paperId: p.id,
        chapterId: chapterId || 'full',
        category: 'טיוטות ופרקים',
        storage: path.relative(root, dest),
        date: new Date().toISOString(),
        size: buffer.length,
        latest: true,
        generated: true,
        format,
    };
    s.files.push(file);
    return file;
};
