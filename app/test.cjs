// Generated from app/test.cts by npm run compile.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), { spawn } = require('node:child_process');
const { JSZip } = require('./document-libraries.cjs');
const { createTestDirectory, testEnvironment } = require('../tests/helpers/isolation.cjs');
const dir = createTestDirectory('local-integration-');
let child, cookie, base;
function start() {
    child = spawn(process.execPath, [path.join(__dirname, 'server.cjs')], {
        cwd: dir,
        env: { ...testEnvironment(dir), PORT: '0' },
        stdio: ['ignore', 'pipe', 'pipe'],
    });
    return new Promise((resolve, reject) => {
        let output = '', errors = '';
        const timer = setTimeout(() => {
            child.kill();
            reject(Error('Synthetic server startup timed out: ' + errors));
        }, 10000);
        child.stderr.on('data', (chunk) => {
            errors += chunk;
        });
        child.stdout.on('data', (chunk) => {
            output += chunk;
            const match = output.match(/Postdoc: (http:\/\/127\.0\.0\.1:\d+)\//);
            if (match) {
                base = match[1];
                clearTimeout(timer);
                resolve();
            }
        });
        child.once('error', (error) => {
            clearTimeout(timer);
            reject(error);
        });
        child.once('exit', (code) => {
            clearTimeout(timer);
            reject(Error('Server exited ' + code + ': ' + errors));
        });
    });
}
async function open() {
    let r = await fetch(base);
    assert.equal(r.status, 200);
    cookie = r.headers.get('set-cookie').split(';')[0];
    let html = await r.text();
    new Function(html.split('<script>')[1].split('</script>')[0]);
}
async function api(url, data, ok = true) {
    let r = await fetch(base + url, {
        method: data ? 'POST' : 'GET',
        headers: { cookie, 'Content-Type': 'application/json' },
        body: data ? JSON.stringify(data) : undefined,
    });
    let b = await r.json();
    if (ok)
        assert.equal(r.status, 200, JSON.stringify(b));
    else
        assert.notEqual(r.status, 200);
    return b;
}
const persist = (s) => api('/api/state', { state: s, rev: s.rev });
(async () => {
    try {
        await start();
        await open();
        let s = await api('/api/state');
        delete s.storage;
        for (let i = 1; i <= 3; i++) {
            let pid = 'p' + i;
            s.papers.push({
                id: pid,
                code: 'מאמר0' + i,
                title: ['מחקר עברי', 'بحث عربي', 'English research'][i - 1],
                folderName: 'Research ' + i,
                language: ['עברית', 'العربية', 'English'][i - 1],
                updated: new Date().toISOString(),
            });
            s.chapters.push({
                id: 'c' + i,
                paperId: pid,
                title: ['מבוא', 'مقدمة', 'Introduction'][i - 1],
                content: [
                    'פסקה בעברית עם מקורות אמיתיים בלבד.',
                    'هذه فقرة بحثية باللغة العربية.',
                    'An editable English paragraph.',
                ][i - 1],
                status: 'טרם התחיל',
                order: 1,
                updated: new Date().toISOString(),
            });
        }
        s.tasks.push({
            id: 't1',
            title: 'בדיקת משימה',
            paperId: 'p1',
            start: '2026-10-01',
            due: '2026-10-30',
            status: 'לביצוע',
            work: 'דרוש עדכון או תיקון',
        });
        s.tools.push({ id: 'tool1', name: 'כלי לבדיקה', paperIds: ['p1', 'p2'], validity: 'נדרש אימות' });
        s.tools.push({ id: 'tool2', name: 'כלי מותאם', parentId: 'tool1', validity: 'נדרש אימות לגרסה המותאמת' });
        s.opportunities.push({
            id: 'o1',
            title: 'רשומת בדיקה בלבד',
            field: 'חינוך',
            ranking: 'Q1 Example 2025 Education',
            checked: '2026-10-31',
        });
        s = await persist(s);
        const setup = require('./qualitative-setup.cjs');
        const draft = setup.createDraft(s.papers[0]);
        const question = setup.newItem('question', '  מה השתנה؟  ');
        draft.items.push(question);
        const setupRequest = { action: 'save-qualitative-setup', paperId: 'p1', draft, expectedRevision: 0, approve: false };
        const wrongStudy = await api('/api/workspace', { ...setupRequest, paperId: 'p2' }, false);
        assert.equal(wrongStudy.error, setup.validationMessages.wrongStudy);
        s = await api('/api/workspace', setupRequest);
        const stored = s.papers[0].qualitativeSetup;
        assert.deepEqual(stored.current.items, [question]);
        Object.assign(question, { classification: 'qualitative', rationale: 'Experience', requiredEvidence: 'Observations', scope: 'complete' });
        Object.assign(draft.method, { name: 'narrative', justification: 'Compare accounts' });
        const approval = { ...setupRequest, expectedRevision: 1, approve: true };
        const blank = await api('/api/workspace', approval, false);
        assert.equal(blank.error, setup.validationMessages.availableEvidence);
        question.availableEvidence = 'Planned session';
        const planned = await api('/api/workspace', approval, false);
        assert.equal(planned.error, setup.validationMessages.confirmEvidence);
        const afterErrors = await api('/api/state');
        assert.equal(afterErrors.rev, s.rev);
        assert.deepEqual(afterErrors.papers[0].qualitativeSetup, stored);
        assert.equal(afterErrors.papers[1].qualitativeSetup, undefined);
        question.availableEvidence = '  Synthetic observation 1  ';
        const confirmed = { ...approval, confirmedEvidence: [question.id], researcherName: '  باحث · א  ' };
        const incomplete = await api('/api/workspace', confirmed, false);
        assert.equal(incomplete.error, setup.validationMessages.approach);
        Object.assign(draft.method, {
            approach: 'inductive', depth: 'not-applicable', adaptation: '  Preserve the sequence of each account  ',
        });
        const noReason = await api('/api/workspace', confirmed, false);
        assert.equal(noReason.error, setup.validationMessages.depthReason);
        draft.method.depthReason = '  נשמור את רצף הסיפור · سنحافظ على تسلسل السرد  ';
        const noContext = await api('/api/workspace', confirmed, false);
        assert.equal(noContext.error, setup.validationMessages.openIssues);
        assert.deepEqual((await api('/api/state')).papers[0].qualitativeSetup, stored);
        draft.context.openIssues = 'Synthetic trial only. No conclusions about other settings.';
        const anonymous = await api('/api/workspace', { ...confirmed, researcherName: ' ', approvedBy: { source: 'account', reference: 'fake' } }, false);
        assert.equal(anonymous.error, setup.validationMessages.researcherName);
        s = await api('/api/workspace', confirmed);
        const approvedSetup = s.papers[0].qualitativeSetup;
        assert.equal(approvedSetup.current.status, 'approved');
        assert.deepEqual(approvedSetup.current.items, [question]);
        assert.deepEqual(approvedSetup.current.method, draft.method);
        assert.deepEqual(approvedSetup.current.approvedBy, { source: 'self', name: 'باحث · א' });
        assert.equal(approvedSetup.current.context.openIssues, draft.context.openIssues);
        assert.deepEqual(approvedSetup.current.confirmedEvidence, [question.id]);
        const q1 = '/api/qualitative-interviews';
        const interviewIds = { paperId: 'p1', interviewId: crypto.randomUUID() };
        const sourceText = '  [غير واضح] דוגמה  ';
        const q1Read = q1 + '?' + new URLSearchParams(interviewIds);
        const imported = await api(q1, { ...interviewIds, action: 'import', participantCode: 'P01', date: '', language: 'ar/he',
            sourceText, consent: true, source: { kind: 'recording', recordingCode: 'R01', restrictions: 'Synthetic only' } });
        const version = { ...interviewIds, action: 'save-version', expectedRevision: 1, approve: true,
            setupVersionId: approvedSetup.current.id, reviewedAll: true, summary: 'Translated synthetic case', memo: 'Read in full',
            segments: [{ ...imported.interview.selected.segments[0], review: false, reviewNote: 'Kept marker', speaker: 'unknown',
                    translation: '[unclear] example', translationLanguage: 'English' }] };
        assert.equal((await api(q1, version, false)).error, setup.validationMessages.researcherName);
        const confirmedInterview = await api(q1, { ...version, researcherName: 'BB' });
        assert.equal(confirmedInterview.interview.readyForCoding, true);
        assert.deepEqual(confirmedInterview.interview.selected.approvedBy, { source: 'self', name: 'BB' });
        assert.equal(confirmedInterview.state.qualitativeInterviews, undefined);
        assert.doesNotMatch(JSON.stringify(await api(q1 + '?paperId=p1')), /Kept marker|Translated synthetic case|Synthetic only/);
        const q2 = '/api/qualitative-coding';
        const q2Read = q2 + '?paperId=p1';
        const eligible = await api(q1, { ...version, expectedRevision: 2, researcherName: 'BB',
            segments: [{ ...version.segments[0], speaker: 'participant' }] });
        const reference = { interviewId: interviewIds.interviewId, versionId: eligible.interview.selected.id };
        const term = { id: crypto.randomUUID(), name: 'Local coding', definition: 'Synthetic definition', inclusion: 'Use', exclusion: 'Omit' };
        const record = { ...reference, id: crypto.randomUUID(), segmentId: version.segments[0].id, participantCode: 'P01', codeId: term.id,
            start: sourceText.indexOf('דוגמה'), end: sourceText.indexOf('דוגמה') + 5, quote: 'דוגמה', observation: 'ordinary',
            itemIds: [question.id], emergent: false, context: 'Synthetic context', rationale: 'Explicit example', alternatives: '', notes: '' };
        const submission = { action: 'submit', paperId: 'p1', expectedRevision: 0, draft: { setupVersionId: approvedSetup.current.id,
                sources: [reference], codes: [term], assignments: [record], skipped: [], memo: 'Confidential analysis' } };
        const toReview = await api(q2, submission);
        assert.equal(toReview.selected.status, 'in-review');
        const approvedCoding = await api(q2, { action: 'approve', paperId: 'p1', expectedRevision: 1, versionId: toReview.selected.id,
            researcherName: 'RC', reviewedByHuman: true, note: 'Reviewed locally' });
        assert.deepEqual(approvedCoding.selected.decision.actor, { source: 'self', name: 'RC' });
        assert.equal(approvedCoding.state.qualitativeCoding, undefined);
        assert.equal((await api(q2Read)).readyForCategories, true);
        assert.equal((await api(q2 + '?paperId=p2')).selected, undefined);
        const q3 = '/api/qualitative-categories';
        const q3Read = q3 + '?paperId=p1';
        const q3Submission = { paperId: 'p1', action: 'submit', expectedRevision: 0, draft: {
                codingVersionId: approvedCoding.selected.id, adaptation: 'Private local reasoning', unplaced: [],
                categories: [{ id: crypto.randomUUID(), name: 'Local grouping', definition: 'Example', inclusion: 'Present', exclusion: 'Other',
                        rationale: 'Reviewed', itemIds: [question.id], emergent: false, codeIds: [term.id],
                        evidence: [{ assignmentId: record.id, role: 'support' }], gaps: [] }]
            } };
        const q3Review = await api(q3, q3Submission);
        assert.equal(q3Review.selected.status, 'in-review');
        const approvedCategories = await api(q3, { action: 'approve', paperId: 'p1', expectedRevision: 1, versionId: q3Review.selected.id,
            researcherName: 'Local', reviewedByHuman: true, note: 'Verified' });
        assert.deepEqual(approvedCategories.selected.decision.actor, { source: 'self', name: 'Local' });
        assert.equal(approvedCategories.state.qualitativeCategories, undefined);
        assert.equal((await api(q3Read)).readyForThemes, true);
        assert.equal((await api(q3 + '?paperId=p2')).selected, undefined);
        const q4 = '/api/qualitative-themes';
        const q4Read = q4 + '?paperId=' + 'p1';
        const group = approvedCategories.selected.categories[0];
        const q4Submission = { paperId: 'p1', action: 'submit', expectedRevision: 0, draft: {
                categoryVersionId: approvedCategories.selected.id, corpusReview: 'Confidential dataset review', refinement: 'Kept the central idea',
                reviewedInterviewIds: approvedCategories.source.interviews.map((s) => s.interviewId),
                themes: [{ id: crypto.randomUUID(), kind: 'theme', title: 'Returning', parentId: '', parentReason: '', concept: 'Continuity',
                        meaning: 'Returning matters', inclusion: 'Explicit return', exclusion: 'Departure', categoryIds: [group.id],
                        itemIds: group.itemIds, emergent: group.emergent, relevance: 'Reported experience', coherence: 'Shared account',
                        distinction: 'Separate from departure', countercases: 'Considered exceptions', alternatives: 'Nostalgia', limitations: 'Small sample',
                        evidence: [{ categoryId: group.id, assignmentId: group.evidence[0].assignmentId, role: 'support', reason: '' }] }]
            } };
        const themeReview = await api(q4, q4Submission);
        const approvedThemes = await api(q4, { action: 'approve', paperId: 'p1', expectedRevision: 1, versionId: themeReview.selected.id,
            researcherName: 'Local', reviewedByHuman: true, note: 'Checked dataset' });
        assert.deepEqual(approvedThemes.selected.decision.actor, { source: 'self', name: 'Local' });
        assert.equal(approvedThemes.state.qualitativeThemes, undefined);
        assert.equal((await api(q4Read)).readyForInterpretation, true);
        assert.equal((await api(q4 + '?paperId=p2')).selected, undefined);
        const q5 = '/api/qualitative-reports';
        const q5Read = q5 + '?paperId=p1';
        const reportDraft = require('../tests/helpers/reports.cjs').example((await api(q5Read)).source);
        const sentReport = await api(q5, { paperId: 'p1', action: 'submit', expectedRevision: 0, draft: reportDraft });
        const approvedReport = await api(q5, { action: 'approve', paperId: 'p1', expectedRevision: 1, versionId: sentReport.selected.id,
            researcherName: 'Local', reviewedByHuman: true, publicationReviewed: true, note: 'Reviewed both copies' });
        assert.deepEqual(approvedReport.selected.decision.actor, { source: 'self', name: 'Local' });
        assert.equal(approvedReport.state.qualitativeReports, undefined);
        assert.equal((await api(q5Read)).approved, true);
        assert.equal((await api(q5 + '?paperId=p2')).selected, undefined);
        const reportDownload = await fetch(base + q5, { method: 'POST', headers: { cookie, 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'export', paperId: 'p1', expectedRevision: 2, versionId: approvedReport.selected.id,
                confirmed: true, language: 'ar', audience: 'publication' }) });
        assert.equal(reportDownload.status, 200);
        assert.match(reportDownload.headers.get('Cache-Control') || '', /no-store/);
        const reportFiles = await JSZip.loadAsync(await reportDownload.arrayBuffer());
        const reportXML = await reportFiles.file('word/document.xml').async('string');
        assert.match(reportXML, /Anonymous example/);
        assert.doesNotMatch(reportXML, /Private sample/);
        s = approvedReport.state;
        let conflict = await api('/api/state', { state: s, rev: s.rev - 1 }, false);
        assert.match(conflict.error, /השתנו/);
        for (let i = 1; i <= 2; i++)
            s = await api('/api/upload', {
                paperId: 'p' + i,
                chapterId: 'c' + i,
                category: 'מקורות',
                name: 'same-name.txt',
                data: Buffer.from('paper ' + i).toString('base64'),
            });
        assert.notEqual(s.files[0].storage.split(path.sep)[1], s.files[1].storage.split(path.sep)[1]);
        for (let f of s.files) {
            let r = await fetch(base + '/api/file/' + f.id, { headers: { cookie } });
            assert.equal(r.status, 200);
            assert.match(await r.text(), /paper/);
        }
        await api('/api/upload', { paperId: 'p1', chapterId: 'c2', name: 'bad.txt', data: 'YQ==' }, false);
        const linkedFile = s.files[0], beforeCount = s.files.length;
        s = await api('/api/reassign-file', {
            fileId: linkedFile.id,
            paperId: 'p2',
            chapterId: 'c2',
            category: 'מקורות',
        });
        assert.equal(s.files.length, beforeCount);
        let reassigned = s.files.find((f) => f.id === linkedFile.id);
        assert.equal(reassigned.paperId, 'p2');
        assert.equal(reassigned.chapterId, 'c2');
        assert.equal(fs.readFileSync(path.join(dir, reassigned.storage), 'utf8'), 'paper 1');
        await api('/api/reassign-file', { fileId: linkedFile.id, paperId: 'p1', chapterId: 'c2', category: 'מקורות' }, false);
        s = await api('/api/reassign-file', {
            fileId: linkedFile.id,
            paperId: 'p1',
            chapterId: 'c1',
            category: 'מקורות',
        });
        let folderId = require('node:crypto').randomUUID();
        for (let part of ['A', 'B'])
            s = await api('/api/upload', {
                paperId: 'p1',
                chapterId: 'c1',
                category: 'טיוטות ופרקים',
                name: 'same.txt',
                relativePath: 'Research/' + part + '/same.txt',
                folderId,
                data: Buffer.from(part).toString('base64'),
            });
        let folderFiles = s.files.filter((f) => f.folderUploadId === folderId);
        assert.equal(folderFiles.length, 2);
        assert.notEqual(folderFiles[0].storage, folderFiles[1].storage);
        for (let f of folderFiles) {
            assert.ok(f.storage.includes(path.dirname(f.relativePath).split('/').pop()));
            assert.equal(fs.readFileSync(path.join(dir, f.storage), 'utf8'), f.relativePath.includes('/A/') ? 'A' : 'B');
        }
        let folderCount = s.files.length;
        s = await api('/api/upload', {
            paperId: 'p1',
            chapterId: 'c1',
            category: 'טיוטות ופרקים',
            name: 'same.txt',
            relativePath: 'Research/A/same.txt',
            folderId,
            data: Buffer.from('A').toString('base64'),
        });
        assert.equal(s.files.length, folderCount);
        await api('/api/upload', { paperId: 'p1', name: 'bad.txt', relativePath: '../bad.txt', folderId, data: 'YQ==' }, false);
        let chat = await api('/api/chat', { question: 'מה מצב מאמר01?', paperId: '' });
        assert.equal(chat.messages.length, 2);
        assert.equal(chat.contextPaperId, 'p1');
        assert.equal((await api('/api/state')).rev, s.rev);
        let paperChat = await api('/api/chat', { question: 'מה חסר?', paperId: 'p1' });
        assert.equal(paperChat.messages.length, 2);
        for (let i = 1; i <= 2; i++)
            s = await api('/api/upload', {
                paperId: 'p' + i,
                category: 'כלי מחקר',
                name: 'shared-tool.txt',
                data: Buffer.from('Research instrument excerpt').toString('base64'),
            });
        let tool = s.tools.find((t) => t.name === 'shared-tool.txt');
        assert.ok(tool);
        assert.equal(tool.paperIds.length, 2);
        assert.equal(s.tools.filter((t) => t.name === 'shared-tool.txt').length, 1);
        s.drafts.push({
            key: 'chapters:c1:p1',
            date: new Date().toISOString(),
            data: { content: 'טיוטה אוטומטית' },
        });
        s.requirements.push({
            id: 'r1',
            paperId: 'p1',
            title: 'אישור אתיקה',
            reason: 'נדרש לפני איסוף נתונים',
            status: 'חסר',
        });
        s.chapters[0].content += '\n## כותרת משנה\n| מדד | ערך |\n| --- | --- |\n| מבחן | 3 |';
        s = await persist(s);
        for (let i = 1; i <= 3; i++) {
            let b = await api('/api/session', { paperId: 'p' + i });
            assert.equal(b.outputs.length, 2);
            for (let f of b.outputs) {
                let buf = fs.readFileSync(path.join(dir, f.storage));
                let z = await JSZip.loadAsync(buf), xml = await z.file('word/document.xml').async('string');
                assert.match(xml, /w:document/);
                assert.match(xml, /w:pgMar/);
                assert.ok(xml.includes(i === 1 ? 'פסקה' : i === 2 ? 'هذه' : 'editable'));
                if (i < 3)
                    assert.match(xml, /w:bidi/);
                let header = await z.file('word/footer1.xml').async('string');
                assert.match(header, /PAGE/);
            }
            s = b.state;
        }
        s.chapters[0].content += '\nתוספת נוספת';
        s.chapters[0].updated = new Date().toISOString();
        s = await persist(s);
        let v = await api('/api/session', { paperId: 'p1' });
        assert.equal(v.outputs.length, 2);
        assert.ok(v.outputs.every((f) => f.name.includes('_v2.docx')));
        s = v.state;
        let scopedResponse = await fetch(base + '/api/backup?paperId=p1', { headers: { cookie } });
        assert.equal(scopedResponse.status, 200);
        let scopedBuffer = Buffer.from(await scopedResponse.arrayBuffer()), scopedZip = await JSZip.loadAsync(scopedBuffer), scopedState = JSON.parse(await scopedZip.file('state.json').async('string')), manifest = JSON.parse(await scopedZip.file('backup.json').async('string'));
        assert.equal(manifest.scope, 'paper');
        assert.equal(scopedState.papers.length, 1);
        assert.equal(scopedState.qualitativeInterviews.length, 1);
        assert.deepEqual(scopedState.qualitativeInterviews[0].current, eligible.interview.selected);
        assert.deepEqual(scopedState.qualitativeInterviews[0].history[0], confirmedInterview.interview.selected);
        assert.deepEqual(scopedState.qualitativeCoding[0].current, approvedCoding.selected);
        assert.deepEqual(scopedState.qualitativeReports[0].current, approvedReport.selected);
        assert.deepEqual(scopedState.qualitativeThemes[0].current, approvedThemes.selected);
        assert.deepEqual(scopedState.qualitativeCategories[0].current, approvedCategories.selected);
        assert.equal(scopedState.papers[0].id, 'p1');
        assert.ok(scopedState.files.every((f) => f.paperId === 'p1' || !f.paperId));
        assert.equal(scopedState.conversations.length, 1);
        assert.equal(scopedState.conversations[0].paperId, 'p1');
        s.papers[1].title = 'מאמר שני נשמר';
        s = await persist(s);
        s = await api('/api/restore', { data: scopedBuffer.toString('base64') });
        assert.equal(s.papers[1].title, 'מאמר שני נשמר');
        assert.equal(s.papers.length, 3);
        assert.equal((await api('/api/chat?paperId=p1')).messages.length, 2);
        assert.equal((await api('/api/chat')).messages.length, 2);
        let backup = await fetch(base + '/api/backup', { headers: { cookie } }), buf = Buffer.from(await backup.arrayBuffer());
        let zip = await JSZip.loadAsync(buf);
        assert.equal(Object.keys(zip.files).filter((n) => n.startsWith('files/') && !zip.files[n].dir).length, s.files.length);
        fs.writeFileSync(path.join(dir, 'test-backup.zip'), buf);
        s.papers[0].title = 'שינוי זמני';
        s = await persist(s);
        s = await api('/api/restore', { data: buf.toString('base64') });
        assert.equal(s.papers[0].title, 'מחקר עברי');
        assert.equal(s.tools[0].paperIds.length, 2);
        assert.equal(s.tools[1].parentId, 'tool1');
        let rawRestore = await fetch(base + '/api/restore', {
            method: 'POST',
            headers: { cookie, 'Content-Type': 'application/zip' },
            body: buf,
        });
        assert.equal(rawRestore.status, 200);
        let rawState = await rawRestore.json();
        assert.equal(rawState.files.length, s.files.length);
        assert.equal(rawState.papers[0].title, 'מחקר עברי');
        await new Promise((r) => {
            child.once('exit', r);
            child.kill();
        });
        await start();
        await open();
        let fresh = await api('/api/state');
        assert.equal(fresh.papers.length, 3);
        assert.deepEqual(fresh.papers[0].qualitativeSetup, approvedSetup);
        assert.equal(fresh.qualitativeInterviews, undefined);
        const restoredInterview = (await api(q1Read)).interview;
        assert.deepEqual(restoredInterview, eligible.interview);
        assert.deepEqual((await api(q2Read)).selected, approvedCoding.selected);
        assert.equal(fresh.qualitativeCoding, undefined);
        assert.equal(fresh.qualitativeReports, undefined);
        assert.deepEqual((await api(q5Read)).selected, approvedReport.selected);
        assert.equal((await fetch(base + q5Read)).status, 403);
        assert.equal(fresh.qualitativeThemes, undefined);
        assert.deepEqual((await api(q4Read)).selected, approvedThemes.selected);
        assert.equal((await fetch(base + q4Read)).status, 403);
        assert.equal(fresh.qualitativeCategories, undefined);
        assert.deepEqual((await api(q3Read)).selected, approvedCategories.selected);
        assert.equal((await fetch(base + q3Read)).status, 403);
        assert.equal((await fetch(base + q2Read)).status, 403);
        assert.equal(restoredInterview.sourceText, sourceText);
        assert.equal((await fetch(base + q1Read)).status, 403);
        assert.equal(fresh.chapters[0].content, s.chapters[0].content);
        assert.equal(fresh.files.length, s.files.length);
        assert.equal(fresh.drafts[0].data.content, 'טיוטה אוטומטית');
        assert.equal(fresh.requirements[0].status, 'חסר');
        let unauthorized = await fetch(base + '/api/state');
        assert.equal(unauthorized.status, 403);
        let origin = await fetch(base + '/api/state', {
            method: 'POST',
            headers: { cookie, origin: 'https://example.com' },
            body: '{}',
        });
        assert.equal(origin.status, 403);
        console.log('PASS: persistence, restart, isolated folders, uploads/downloads, conflict protection, 3-language DOCX structure, same-day versions, streaming backup, JSON and binary restore, automatic shared tool links, drafts, missing files and local access.');
        console.log('Test artifacts: ' + dir);
    }
    finally {
        child?.kill();
    }
})().catch((e) => {
    console.error(e);
    process.exitCode = 1;
});
