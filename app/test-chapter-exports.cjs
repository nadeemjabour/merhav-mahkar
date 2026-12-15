// Generated from app/test-chapter-exports.cts by npm run compile.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict'), exportWriting = require('./chapter-exports.cjs'), word = require('./word.cjs'), { JSZip } = require('./document-libraries.cjs');
const { createTestDirectory } = require('../tests/helpers/isolation.cjs');
(async () => {
    const root = createTestDirectory('chapter-exports-'), paperDir = () => path.join(root, 'מאמר01');
    fs.mkdirSync(path.join(paperDir(), 'טיוטות ופרקים'), { recursive: true });
    let s = {
        papers: [{ id: 'p', title: 'בדיקת פרקי המחקר', code: 'מאמר01', language: 'עברית' }],
        chapters: [
            { id: 'c1', paperId: 'p', title: 'מבוא ורציונל', content: 'תוכן עברי נשמר במדויק.', order: 1 },
            { id: 'c2', parentId: 'c1', paperId: 'p', title: 'סעיף משנה', content: 'מידע נוסף.', order: 2 },
            { id: 'c3', paperId: 'p', title: 'מתודולוגיה', content: 'Methodology العربية', order: 3 },
            { id: 'c4', paperId: 'p', title: 'נספח', content: '', order: 4 },
        ],
        files: [],
    };
    const original = structuredClone({ papers: s.papers, chapters: s.chapters });
    const run = (format, chapterId, documentLanguage) => exportWriting({ s, paperId: 'p', chapterId, format, documentLanguage, root, paperDir, word });
    const md = await run('md', 'c1'), txt = fs.readFileSync(path.join(root, md.storage), 'utf8');
    assert.ok(txt.includes('תוכן עברי נשמר במדויק.'));
    assert.ok(txt.includes('סעיף משנה'));
    assert.ok(!txt.includes('Methodology'));
    const md2 = await run('md', 'c1');
    assert.ok(md2.name.includes('_v2.md'));
    assert.equal(md.latest, false);
    const all = await run('md');
    assert.ok(fs.readFileSync(path.join(root, all.storage), 'utf8').includes('Methodology العربية'));
    const doc = await run('docx', 'c1'), zip = await JSZip.loadAsync(fs.readFileSync(path.join(root, doc.storage))), xml = await zip.file('word/document.xml').async('string');
    assert.ok(xml.includes('תוכן עברי נשמר במדויק.'));
    assert.ok(xml.includes('סעיף משנה'));
    assert.match(xml, /w:bidi/);
    const full = await run('docx');
    assert.ok(full.name.includes('מאמר-מלא'));
    for (const [language, tag, empty, rtl] of [
        ['en', 'en-US', 'No text entered', false],
        ['ar', 'ar', 'لم يُدخَل نص', true],
    ]) {
        const chosen = await run('docx', undefined, language);
        const result = await JSZip.loadAsync(fs.readFileSync(path.join(root, chosen.storage)));
        const document = await result.file('word/document.xml').async('string');
        assert.ok(document.includes('Methodology العربية'));
        assert.ok(document.includes('תוכן עברי נשמר במדויק.'));
        assert.ok(document.includes(empty));
        assert.ok(document.includes('w:val="' + tag + '"'));
        assert.equal(/<w:bidi\b/.test(document), rtl);
        assert.ok(document.includes('<w:jc w:val="' + (rtl ? 'start' : 'left') + '"'));
    }
    assert.deepEqual({ papers: s.papers, chapters: s.chapters }, original);
    await assert.rejects(run('md', 'unknown'));
    console.log('PASS: individual and full Markdown/Word exports, nested sections, exact content, RTL and same-day version preservation.');
})().catch((e) => {
    console.error(e);
    process.exitCode = 1;
});
