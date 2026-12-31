// Generated from test-cloud.cts by npm run compile.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const fs = require('node:fs'), assert = require('node:assert/strict');
const JSZip = require('./vendor/jszip.js');
class Bucket {
    constructor() {
        this.map = new Map();
        this.rev = 0;
    }
    async get(k) {
        const x = this.map.get(k);
        return x
            ? {
                etag: x.etag,
                size: x.data.length,
                json: async () => JSON.parse(x.data),
                arrayBuffer: async () => x.data,
                body: new Response(x.data).body,
            }
            : null;
    }
    async head(k) {
        const x = this.map.get(k);
        return x ? { etag: x.etag, size: x.data.length } : null;
    }
    async put(k, data, opt) {
        const x = this.map.get(k);
        if (opt?.onlyIf?.etagMatches && x?.etag !== opt.onlyIf.etagMatches)
            return null;
        if (opt?.onlyIf?.etagDoesNotMatch === '*' && x)
            return null;
        const buf = typeof data === 'string' ? Buffer.from(data) : Buffer.from(data);
        const etag = String(++this.rev);
        this.map.set(k, { data: buf, etag });
        return { etag };
    }
    async delete(k) {
        this.map.delete(k);
    }
}
(async () => {
    const worker = (await import('data:text/javascript;base64,' + fs.readFileSync('dist/server/index.js').toString('base64'))).default, env = { BUCKET: new Bucket(), Q0_ACCOUNT_REF: 'a'.repeat(43) };
    const request = async (path, b) => {
        let r = await worker.fetch(new Request('https://example.test' + path, b === undefined
            ? {}
            : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }), env);
        if (r.status !== 200)
            throw Error(await r.text());
        return r;
    };
    let s = await (await request('/api/state')).json();
    assert.equal(s.papers.length, 0);
    s = await (await request('/api/save-record', {
        kind: 'papers',
        data: { id: 'paper1', code: 'P1', title: 'בדיקת ענן' },
        baseline: {},
    })).json();
    assert.equal(s.chapters.length, 9);
    s = await (await request('/api/upload', {
        paperId: 'paper1',
        name: 'test.txt',
        data: Buffer.from('hello').toString('base64'),
    })).json();
    const f = s.files[0];
    assert.equal(await (await request('/api/file/' + f.id)).text(), 'hello');
    s = await (await request('/api/workspace', { action: 'delete-file', fileId: f.id })).json();
    assert.equal(s.files.length, 0);
    assert.equal(s.deletedFiles[0].id, f.id);
    s = await (await request('/api/workspace', { action: 'restore-file', fileId: f.id })).json();
    assert.equal(s.files[0].id, f.id);
    assert.equal(await (await request('/api/file/' + f.id)).text(), 'hello');
    s = await (await request('/api/workspace', { action: 'paper-order', ids: ['paper1'] })).json();
    assert.deepEqual(s.dashboard.paperOrder, ['paper1']);
    s = await (await request('/api/workspace', {
        action: 'activity',
        day: '2026-11-10',
        message: 'תכנון פגישה',
        paperId: 'paper1',
    })).json();
    assert.equal(s.activity[0].date.slice(0, 10), '2026-11-10');
    const parent = s.chapters[0];
    s = await (await request('/api/save-record', {
        kind: 'chapters',
        data: {
            id: 'child1',
            paperId: 'paper1',
            parentId: parent.id,
            title: 'שאלת מחקר',
            content: 'תוכן תת פרק',
            order: 1,
        },
        baseline: {},
    })).json();
    assert.equal(s.chapters.find((c) => c.id === 'child1').parentId, parent.id);
    const cyclic = await worker.fetch(new Request('https://example.test/api/save-record', {
        method: 'POST',
        body: JSON.stringify({ kind: 'chapters', data: { ...parent, parentId: 'child1' }, baseline: parent }),
    }), env);
    assert.equal(cyclic.status, 400);
    const chat = await (await request('/api/chat', { paperId: 'paper1', question: 'מה חסר להשלמה?' })).json();
    assert.equal(chat.messages.length, 2);
    // Export order follows the tree even when subsection order starts at 1 under each parent.
    const newSibling = {
        id: 'child2',
        paperId: 'paper1',
        parentId: parent.id,
        title: 'בדיקת סדר אחים',
        content: 'תוכן הסעיף השני',
        order: 2,
    };
    s = await (await request('/api/save-record', { kind: 'chapters', data: newSibling, baseline: {} })).json();
    s = await (await request('/api/save-record', {
        kind: 'chapters',
        data: {
            id: 'nested-child',
            paperId: 'paper1',
            parentId: 'child1',
            title: 'בדיקת סדר מקונן',
            content: 'תוכן הסעיף המקונן',
            order: 1,
        },
        baseline: {},
    })).json();
    s = await (await request('/api/save-record', {
        kind: 'chapters',
        data: { ...newSibling, order: 0 },
        baseline: newSibling,
    })).json();
    const ex = await (await request('/api/export-writing', { paperId: 'paper1', format: 'docx' })).json();
    assert(ex.file.size > 1000);
    const exportedWord = await JSZip.loadAsync(await (await request('/api/file/' + ex.file.id)).arrayBuffer());
    const exportedXml = await exportedWord.file('word/document.xml').async('string');
    const expectedOrder = [parent.title, newSibling.title, 'שאלת מחקר', 'בדיקת סדר מקונן', 'מבוא'];
    const actualOrder = Array.from(exportedXml.matchAll(/<w:t(?: [^>]*)?>(.*?)<\/w:t>/g), (match) => match[1]).filter((title) => expectedOrder.includes(title));
    assert.deepEqual(actualOrder, expectedOrder);
    const backup = Buffer.from(await (await request('/api/backup')).arrayBuffer());
    const zip = await JSZip.loadAsync(backup);
    assert.equal(await zip.file('files/' + f.id).async('string'), 'hello');
    let restored = await worker.fetch(new Request('https://example.test/api/restore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/zip' },
        body: backup,
    }), env);
    assert.equal(restored.status, 200, await restored.clone().text());
    assert.equal(await (await request('/api/file/' + f.id)).text(), 'hello');
    // A paper ZIP must restore its chat and recycled files without replacing the workspace chat.
    await request('/api/workspace', { action: 'delete-file', fileId: f.id });
    await request('/api/chat', { question: 'מה תמונת המצב הכללית?' });
    const scopedResponse = await request('/api/backup?paperId=paper1');
    const scopedBytes = await scopedResponse.arrayBuffer();
    const scopedZip = await JSZip.loadAsync(scopedBytes);
    const manifest = JSON.parse(await scopedZip.file('backup.json').async('string'));
    const snapshot = JSON.parse(await scopedZip.file('state.json').async('string'));
    assert.equal(manifest.scope, 'paper');
    assert.equal(manifest.paperId, 'paper1');
    assert.deepEqual(snapshot.conversations.map((c) => c.paperId), ['paper1']);
    assert.ok(snapshot.deletedFiles.some((file) => file.id === f.id));
    assert.equal(await scopedZip.file('files/' + f.id).async('string'), 'hello');
    const workspaceChat = await (await request('/api/chat', { question: 'What should I work on next?', language: 'en' })).json();
    assert.doesNotMatch(workspaceChat.messages.at(-1).text, /[\u0590-\u05ff]/);
    await request('/api/chat', { paperId: 'paper1', question: 'אילו מקורות יש?' });
    const restoredPaper = await worker.fetch(new Request('https://example.test/api/restore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/zip' },
        body: scopedBytes,
    }), env);
    assert.equal(restoredPaper.status, 200, await restoredPaper.clone().text());
    assert.deepEqual((await (await request('/api/chat?paperId=paper1')).json()).messages, chat.messages);
    assert.deepEqual((await (await request('/api/chat')).json()).messages, workspaceChat.messages);
    await request('/api/workspace', { action: 'restore-file', fileId: f.id });
    assert.equal(await (await request('/api/file/' + f.id)).text(), 'hello');
    const uploadOptions = { paperId: 'paper1', name: 'responses.csv', returnFile: true };
    const firstCsv = await (await request('/api/upload', { ...uploadOptions, data: Buffer.from('score\n1').toString('base64') })).json();
    const nextCsv = await (await request('/api/upload', { ...uploadOptions, data: Buffer.from('score\n2').toString('base64') })).json();
    assert.notEqual(firstCsv.file.id, nextCsv.file.id);
    assert.deepEqual(nextCsv.state.files.find((file) => file.id === nextCsv.file.id), nextCsv.file);
    assert.equal(await (await request('/api/file/' + nextCsv.file.id)).text(), 'score\n2');
    const folderOptions = {
        ...uploadOptions,
        relativePath: 'surveys/responses.csv',
        folderId: crypto.randomUUID(),
        data: Buffer.from('score\n3').toString('base64'),
    };
    const uploadedFolderFile = await (await request('/api/upload', folderOptions)).json();
    const retriedFolderFile = await (await request('/api/upload', folderOptions)).json();
    assert.deepEqual(retriedFolderFile, uploadedFolderFile);
    // Appending to an attachment is explicit. Simultaneous appends must keep both
    // revisions, leave one current head, and never change a separate same-name upload.
    const uploadCopy = (name, data, options = {}) => request('/api/upload', {
        ...uploadOptions,
        ...options,
        name,
        data: Buffer.from(data).toString('base64'),
    }).then((response) => response.json());
    const [revision2, revision3] = await Promise.all([
        uploadCopy('revision-a.csv', 'score\n20', { versionOf: firstCsv.file.id }),
        uploadCopy('revision-b.csv', 'score\n30', { versionOf: firstCsv.file.id }),
    ]);
    assert.deepEqual([revision2.file.versionNumber, revision3.file.versionNumber].sort(), [2, 3]);
    let versionState = await (await request('/api/state')).json();
    let family = versionState.files.filter((file) => file.versionGroupId === firstCsv.file.id);
    assert.equal(family.length, 3);
    assert.equal(family.filter((file) => file.latest).length, 1);
    const latest = family.find((file) => file.latest);
    assert.equal(latest.versionNumber, 3);
    assert.equal(latest.versionGroupName, 'responses.csv');
    assert.equal(await (await request('/api/file/' + firstCsv.file.id)).text(), 'score\n1');
    assert.equal(await (await request('/api/file/' + revision2.file.id)).text(), 'score\n20');
    assert.equal(await (await request('/api/file/' + revision3.file.id)).text(), 'score\n30');
    assert.equal(versionState.files.find((file) => file.id === nextCsv.file.id).versionGroupId, undefined);
    await request('/api/workspace', { action: 'delete-file', fileId: latest.id });
    await request('/api/reassign-file', {
        fileId: firstCsv.file.id,
        paperId: '',
        chapterId: '',
        category: 'מקורות',
    });
    versionState = await (await request('/api/state')).json();
    family = [...versionState.files, ...versionState.deletedFiles].filter((file) => file.versionGroupId === firstCsv.file.id);
    assert.equal(family.find((file) => file.latest).versionNumber, 2);
    assert.ok(family.every((file) => file.paperId === '' && file.category === 'מקורות'));
    await request('/api/workspace', { action: 'restore-file', fileId: latest.id });
    versionState = await (await request('/api/state')).json();
    assert.equal(versionState.files.find((file) => file.id === latest.id).latest, true);
    const internal = await uploadCopy('internal.txt', 'internal sample', { sensitive: true });
    const internalVersion = await uploadCopy('internal-revision.txt', 'internal revision', {
        versionOf: internal.file.id,
        paperId: '',
        sensitive: false,
    });
    assert.equal(internalVersion.file.paperId, 'paper1');
    assert.equal(internalVersion.file.sensitive, true);
    const setupModel = require('./app/qualitative-setup.cjs');
    const study = {
        id: 'qualitative-fixture',
        code: 'Q1',
        title: 'Qualitative test study',
        goal: '  Identify barriers described by learners.  ',
        questions: 'How do learners describe barriers?',
    };
    await request('/api/save-record', { kind: 'papers', data: study });
    const draft = setupModel.createDraft(study);
    const setupAction = (revision, value, approve = false, confirmedEvidence = []) => ({
        confirmedEvidence,
        action: 'save-qualitative-setup',
        researcherName: 'Ignore this name for a verified account',
        approvedBy: { source: 'account', reference: 'b'.repeat(43) },
        analysisLinks: [{ itemId: 'unrelated', track: 'quantitative', method: 'ignored' }],
        paperId: study.id,
        expectedRevision: revision,
        draft: value,
        approve,
    });
    const readSetup = async () => {
        const state = await (await request('/api/state')).json();
        assert.equal(state.papers.find((paper) => paper.id === 'paper1').qualitativeSetup, undefined);
        return state.papers.find((paper) => paper.id === study.id).qualitativeSetup;
    };
    const rejectedSetup = async (payload) => {
        const reply = await worker.fetch(new Request('https://example.test/api/workspace', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        }), env);
        assert.equal(reply.status, 400);
    };
    await rejectedSetup(setupAction(0, draft, true));
    await request('/api/workspace', setupAction(0, draft));
    assert.equal((await readSetup()).current.status, 'draft');
    assert.deepEqual((await readSetup()).current.items.map((item) => item.original), [study.goal, study.questions]);
    for (const item of draft.items) {
        Object.assign(item, {
            classification: 'qualitative',
            rationale: 'Participant experiences',
            requiredEvidence: 'Interview transcripts',
            availableEvidence: 'Planned interviews',
            scope: 'partial',
        });
    }
    const mixed = draft.items[1];
    mixed.classification = 'mixed';
    mixed.qualitativeComponent = 'Reported experiences';
    await rejectedSetup(setupAction(1, draft, true));
    mixed.quantitativeComponent = 'Survey scores';
    draft.method = {
        name: 'reflexive-thematic',
        approach: 'inductive',
        depth: 'semantic',
        justification: 'Identify shared and divergent accounts',
        adaptation: 'Review the patterns against the transcripts',
    };
    const planned = await readSetup();
    const ids = draft.items.map(item => item.id);
    await rejectedSetup(setupAction(1, draft, true));
    await rejectedSetup(setupAction(1, draft, true, [ids[0]]));
    mixed.availableEvidence = '  ';
    await rejectedSetup(setupAction(1, draft, true, ids));
    assert.deepEqual(await readSetup(), planned);
    draft.items[0].availableEvidence = '  Synthetic observation A  ';
    mixed.availableEvidence = 'Synthetic interview excerpt B';
    await rejectedSetup(setupAction(1, draft, true, ids));
    draft.context.openIssues = 'Synthetic context only. Restrict interpretation to the sample.';
    const withMethod = (changes) => ({
        ...draft, method: { ...draft.method, ...changes },
    });
    for (const changes of [
        { approach: '' }, { depth: 'not-applicable', depthReason: '  ' }, { adaptation: '   ' },
        { name: 'other' }, { approach: 'invalid' }, { depth: 'invalid' },
    ])
        await rejectedSetup(setupAction(1, withMethod(changes), true, ids));
    assert.deepEqual(await readSetup(), planned);
    await request('/api/workspace', setupAction(1, draft, true, ids));
    const approved = (await readSetup()).current;
    assert.equal(approved.status, 'approved');
    assert.deepEqual(approved.confirmedEvidence, ids);
    assert.deepEqual(approved.approvedBy, { source: 'account', reference: env.Q0_ACCOUNT_REF });
    assert.deepEqual(approved.analysisLinks, [
        { itemId: ids[0], track: 'qualitative', method: 'reflexive-thematic' },
        { itemId: ids[1], track: 'mixed', method: 'reflexive-thematic' },
    ]);
    assert.deepEqual(approved.method, draft.method);
    assert.equal(approved.context.openIssues, draft.context.openIssues);
    await rejectedSetup(setupAction(2, withMethod({ adaptation: '  ' }), true, ids));
    assert.equal(approved.items[0].availableEvidence, '  Synthetic observation A  ');
    await rejectedSetup(setupAction(2, { ...approved, confirmedEvidence: ids }, true));
    assert.deepEqual((await readSetup()).current, approved);
    assert.equal(approved.items[1].quantitativeComponent, 'Survey scores');
    await rejectedSetup(setupAction(1, draft));
    const updatedStudy = { ...study, questions: 'How do learners describe support?' };
    await request('/api/save-record', {
        kind: 'papers',
        data: { id: study.id, questions: updatedStudy.questions },
        baseline: study,
    });
    await rejectedSetup(setupAction(2, draft));
    const synced = setupModel.syncSource(draft, updatedStudy);
    assert.equal(synced.items[0].id, draft.items[0].id);
    assert.notEqual(synced.items[1].id, draft.items[1].id);
    await request('/api/workspace', setupAction(2, synced));
    let storedSetup = await readSetup();
    assert.equal(storedSetup.current.version, 2);
    assert.deepEqual(storedSetup.history, [approved]);
    const genericState = await (await request('/api/state')).json();
    delete genericState.papers.find((paper) => paper.id === study.id).qualitativeSetup;
    await request('/api/state', { state: genericState, rev: genericState.rev });
    assert.deepEqual(await readSetup(), storedSetup);
    console.log('PASS qualitative setup: exact source wording, draft, mixed-method approval, concurrency, study scope and version history');
    const interviewsApi = '/api/qualitative-interviews';
    const readInterviews = async (paperId, params = {}) => (await request(interviewsApi + '?' + new URLSearchParams({ paperId, ...params }))).json();
    const writeInterview = async (payload) => (await request(interviewsApi, payload)).json();
    const expectInterviewError = async (payload, status) => {
        const reply = await worker.fetch(new Request('https://example.test' + interviewsApi, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        }), env);
        assert.equal(reply.status, status, await reply.text());
    };
    const intake = {
        action: 'import',
        paperId: study.id,
        interviewId: crypto.randomUUID(),
        participantCode: 'P01',
        language: 'עברית וערבית',
        date: '2026-12-01',
        consent: true,
        sourceText: '  מראיינת: מה זכור לך?\r\n\r\nמשתתפת: [לא ברור] ثم عدت.  ',
    };
    await expectInterviewError({ ...intake, consent: false }, 400);
    let transcript = await writeInterview(intake);
    const firstVersionId = transcript.interview.selected.id;
    assert.equal(transcript.interview.sourceText, intake.sourceText);
    assert.equal(transcript.interview.selected.segments.length, 2);
    assert.equal(transcript.interview.selected.segments[1].review, true);
    assert.equal(transcript.setupApproved, false);
    assert.equal(transcript.state.qualitativeInterviews, undefined);
    assert.equal((await writeInterview(intake)).interviews.length, 1);
    const otherIntake = {
        ...intake,
        paperId: 'paper1',
        interviewId: crypto.randomUUID(),
        sourceText: 'סיפור של מחקר נפרד',
    };
    await writeInterview(otherIntake);
    assert.deepEqual((await readInterviews('paper1')).interviews.map((row) => row.id), [otherIntake.interviewId]);
    assert.deepEqual((await readInterviews(study.id)).interviews.map((row) => row.id), [intake.interviewId]);
    const foreignRead = await worker.fetch(new Request('https://example.test' + interviewsApi + '?paperId=paper1&interviewId=' + intake.interviewId), env);
    assert.equal(foreignRead.status, 400);
    const confirmation = {
        action: 'save-version',
        paperId: study.id,
        interviewId: intake.interviewId,
        expectedRevision: 1,
        segments: transcript.interview.selected.segments,
        memo: 'סקירת הריאיון',
        summary: 'Private synthetic interview summary', reviewedAll: true, researcherName: 'Ignored',
        approvedBy: { source: 'account', reference: 'fake' },
        approve: true,
    };
    await expectInterviewError(confirmation, 400);
    await expectInterviewError({ ...confirmation, paperId: 'paper1' }, 400);
    confirmation.segments[0] = { ...confirmation.segments[0], speaker: 'interviewer', timestamp: '00:00:00' };
    confirmation.segments[1] = {
        ...confirmation.segments[1],
        speaker: 'participant', language: 'עברית / العربية', reviewNote: 'Checked synthetic correction',
        translation: 'Then I returned.', translationLanguage: 'English',
        text: 'משתתפת: ואז חזרתי. ثم عدت.',
        review: false,
    };
    transcript = await writeInterview(confirmation);
    assert.equal(transcript.interview.selected.status, 'approved');
    assert.equal(transcript.interview.selected.id, firstVersionId);
    assert.equal(transcript.setupApproved, false);
    assert.deepEqual(transcript.interview.selected.approvedBy, { source: 'account', reference: env.Q0_ACCOUNT_REF });
    assert.equal(transcript.interview.readyForCoding, false);
    assert.doesNotMatch(JSON.stringify(transcript.interviews), /Private synthetic|סקירת הריאיון|approvedBy/);
    const approvedSegments = transcript.interview.selected.segments;
    assert.equal(approvedSegments[1].translation, 'Then I returned.');
    assert.equal(approvedSegments[0].timestamp, '00:00:00');
    assert.equal(approvedSegments[1].timestamp, undefined);
    assert.equal(transcript.interview.sourceText, intake.sourceText);
    assert.doesNotMatch(JSON.stringify(await readInterviews(study.id)), /Then I returned|synthetic correction/);
    const setupReadyDraft = setupModel.createDraft(updatedStudy, storedSetup.current);
    Object.assign(setupReadyDraft.items[1], {
        classification: 'qualitative',
        rationale: 'Reported support',
        requiredEvidence: 'Approved transcripts',
        scope: 'partial',
    });
    const readyIds = setupReadyDraft.items.map(item => item.id);
    await rejectedSetup(setupAction(3, setupReadyDraft, true, readyIds));
    assert.equal((await readInterviews(study.id)).setupApproved, false);
    setupReadyDraft.items[1].availableEvidence = 'Approved synthetic transcript';
    await rejectedSetup(setupAction(3, setupReadyDraft, true, readyIds));
    assert.equal((await readInterviews(study.id)).setupReviewPending, true);
    await request('/api/workspace', { ...setupAction(3, setupReadyDraft, true, readyIds), reviewedVersionId: approved.id });
    const reviewed = await readSetup();
    assert.equal(reviewed.current.review.previousId, approved.id);
    assert.deepEqual(reviewed.current.review.removedIds, [ids[1]]);
    assert.deepEqual(reviewed.current.review.affectedIds, [setupReadyDraft.items[1].id]);
    assert.deepEqual(reviewed.history, [approved]);
    assert.equal((await readInterviews(study.id)).setupReviewPending, undefined);
    assert.equal((await readInterviews(study.id)).setupApproved, true);
    const revised = {
        ...confirmation,
        expectedRevision: 2,
        approve: false,
        segments: approvedSegments.map((segment, i) => i ? { ...segment, text: segment.text + ' שוב.' } : segment),
    };
    transcript = await writeInterview(revised);
    assert.equal(transcript.interview.selected.number, 2);
    assert.equal(transcript.interview.selected.status, 'draft');
    assert.deepEqual(transcript.interview.selected.segments.map((line) => line.id), approvedSegments.map((line) => line.id));
    await expectInterviewError(revised, 409);
    const archived = await readInterviews(study.id, {
        interviewId: intake.interviewId,
        versionId: firstVersionId,
    });
    assert.deepEqual(archived.interview.selected.segments, approvedSegments);
    assert.equal(archived.interview.selected.status, 'approved');
    assert.equal(archived.interview.sourceText, intake.sourceText);
    const currentTranscript = await writeInterview({ ...revised, approve: true, expectedRevision: 3, setupVersionId: reviewed.current.id });
    const q2 = '/api/qualitative-coding';
    const q2Read = q2 + '?paperId=' + study.id;
    const sourceRef = { interviewId: intake.interviewId, versionId: currentTranscript.interview.selected.id };
    const passage = currentTranscript.interview.selected.segments[1];
    const term = { id: crypto.randomUUID(), name: 'Return', definition: 'Synthetic example', inclusion: 'Return', exclusion: 'Leave' };
    const evidence = { ...sourceRef, id: crypto.randomUUID(), segmentId: passage.id, codeId: term.id, participantCode: 'P01',
        start: 0, end: passage.text.length, quote: passage.text, itemIds: [], emergent: true, observation: 'minority',
        context: 'After a prompt', rationale: 'Stated experience', alternatives: '', notes: '' };
    const payload = { paperId: study.id, action: 'submit', expectedRevision: 0, draft: { setupVersionId: reviewed.current.id,
            codes: [term], assignments: [evidence], skipped: [], sources: [sourceRef], memo: 'Private coding memo' } };
    const sent = await (await request(q2, payload)).json();
    const decision = { paperId: study.id, action: 'approve', expectedRevision: 1, versionId: sent.selected.id,
        reviewedByHuman: true, note: 'Test review', researcherName: 'Ignored' };
    const q2Approved = await (await request(q2, decision)).json();
    assert.deepEqual(q2Approved.selected.decision.actor, { source: 'account', reference: env.Q0_ACCOUNT_REF });
    assert.equal(q2Approved.readyForCategories, true);
    const replay = await worker.fetch(new Request('https://example.test' + q2, { method: 'POST', body: JSON.stringify(decision) }), env);
    assert.equal(replay.status, 409);
    assert.equal((await (await request(q2 + '?paperId=paper1')).json()).selected, undefined);
    const q3 = '/api/qualitative-categories';
    const q3Read = q3 + '?paperId=' + study.id;
    const grouping = { paperId: study.id, action: 'submit', expectedRevision: 0, draft: { codingVersionId: q2Approved.selected.id,
            adaptation: 'Confidential grouping memo', unplaced: [], categories: [{ id: crypto.randomUUID(), name: 'Coming back',
                    definition: 'Return', inclusion: 'Present', exclusion: 'Departure', rationale: 'Case review', itemIds: [], emergent: true,
                    codeIds: [term.id], evidence: [{ assignmentId: evidence.id, role: 'support' }], gaps: [] }] } };
    const submittedCategories = await (await request(q3, grouping)).json();
    const q3Decision = { ...decision, versionId: submittedCategories.selected.id };
    const q3Approved = await (await request(q3, q3Decision)).json();
    assert.deepEqual(q3Approved.selected.decision.actor, { source: 'account', reference: env.Q0_ACCOUNT_REF });
    assert.equal(q3Approved.readyForThemes, true);
    assert.equal((await worker.fetch(new Request('https://example.test' + q3, { method: 'POST', body: JSON.stringify(q3Decision) }), env)).status, 409);
    assert.equal((await (await request(q3 + '?paperId=paper1')).json()).selected, undefined);
    const q4 = '/api/qualitative-themes';
    const q4Read = q4 + '?paperId=' + study.id;
    const group = q3Approved.selected.categories[0];
    const q4Submission = { paperId: study.id, action: 'submit', expectedRevision: 0, draft: {
            categoryVersionId: q3Approved.selected.id, corpusReview: 'Confidential dataset review', refinement: 'Kept the central idea',
            reviewedInterviewIds: q3Approved.source.interviews.map((s) => s.interviewId),
            themes: [{ id: crypto.randomUUID(), kind: 'theme', title: 'Returning', parentId: '', parentReason: '', concept: 'Continuity',
                    meaning: 'Returning matters', inclusion: 'Explicit return', exclusion: 'Departure', categoryIds: [group.id],
                    itemIds: group.itemIds, emergent: group.emergent, relevance: 'Reported experience', coherence: 'Shared account',
                    distinction: 'Separate from departure', countercases: 'Considered exceptions', alternatives: 'Nostalgia', limitations: 'Small sample',
                    evidence: [{ categoryId: group.id, assignmentId: group.evidence[0].assignmentId, role: 'support', reason: '' }] }]
        } };
    const themeReview = await (await request(q4, q4Submission)).json();
    const q4Decision = { ...decision, versionId: themeReview.selected.id };
    const q4Approved = await (await request(q4, q4Decision)).json();
    assert.deepEqual(q4Approved.selected.decision.actor, { source: 'account', reference: env.Q0_ACCOUNT_REF });
    assert.equal(q4Approved.readyForInterpretation, true);
    assert.equal((await worker.fetch(new Request('https://example.test' + q4, { method: 'POST', body: JSON.stringify(q4Decision) }), env)).status, 409);
    assert.equal((await (await request(q4 + '?paperId=paper1')).json()).selected, undefined);
    const q5 = '/api/qualitative-reports';
    const q5Read = q5 + '?paperId=' + study.id;
    const reportDraft = require('./tests/helpers/reports.cjs').example((await (await request(q5Read)).json()).source);
    const submittedReport = await (await request(q5, { action: 'submit', draft: reportDraft, paperId: study.id, expectedRevision: 0 })).json();
    const q5Decision = { ...decision, publicationReviewed: true, versionId: submittedReport.selected.id };
    const q5Approved = await (await request(q5, q5Decision)).json();
    assert.deepEqual(q5Approved.selected.decision.actor, { source: 'account', reference: env.Q0_ACCOUNT_REF });
    assert.equal(q5Approved.approved, true);
    assert.equal((await worker.fetch(new Request('https://example.test' + q5, { method: 'POST', body: JSON.stringify(q5Decision) }), env)).status, 409);
    assert.equal((await (await request(q5 + '?paperId=paper1')).json()).selected, undefined);
    const reportDownload = await request(q5, { action: 'export', paperId: study.id, expectedRevision: 2, versionId: q5Approved.selected.id,
        confirmed: true, language: 'he', audience: 'confidential' });
    assert.match(reportDownload.headers.get('Cache-Control') || '', /no-store/);
    assert.match(reportDownload.headers.get('Content-Type') || '', /wordprocessingml/);
    const reportFiles = await JSZip.loadAsync(await reportDownload.arrayBuffer());
    assert.match(await reportFiles.file('word/document.xml').async('string'), /Private sample/);
    const stateAfterInterviews = await (await request('/api/state')).json();
    assert.equal(stateAfterInterviews.qualitativeCoding, undefined);
    assert.equal(stateAfterInterviews.qualitativeReports, undefined);
    assert.doesNotMatch(JSON.stringify(stateAfterInterviews), /Private sample/);
    assert.equal(stateAfterInterviews.qualitativeThemes, undefined);
    assert.doesNotMatch(JSON.stringify(stateAfterInterviews), /Confidential dataset review/);
    assert.equal(stateAfterInterviews.qualitativeCategories, undefined);
    assert.doesNotMatch(JSON.stringify(stateAfterInterviews), /Confidential grouping memo/);
    assert.doesNotMatch(JSON.stringify(stateAfterInterviews), /Private coding memo/);
    assert.equal(stateAfterInterviews.qualitativeInterviews, undefined);
    assert.ok(!JSON.stringify(stateAfterInterviews).includes(intake.sourceText));
    await request('/api/state', {
        rev: stateAfterInterviews.rev,
        state: { ...stateAfterInterviews, qualitativeInterviews: [], qualitativeCoding: [], qualitativeCategories: [], qualitativeThemes: [], qualitativeReports: [] },
    });
    assert.equal((await readInterviews(study.id)).interviews.length, 1);
    assert.deepEqual((await (await request(q2Read)).json()).selected, q2Approved.selected);
    const transcriptBackupBytes = await (await request('/api/backup?paperId=' + study.id)).arrayBuffer();
    const transcriptBackup = await JSZip.loadAsync(transcriptBackupBytes);
    const transcriptSnapshot = JSON.parse(await transcriptBackup.file('state.json').async('string'));
    assert.deepEqual(transcriptSnapshot.qualitativeInterviews.map((row) => row.id), [intake.interviewId]);
    assert.equal(transcriptSnapshot.qualitativeInterviews[0].sourceText, intake.sourceText);
    assert.deepEqual(transcriptSnapshot.qualitativeCoding[0].current, q2Approved.selected);
    assert.deepEqual(transcriptSnapshot.qualitativeReports[0].current, q5Approved.selected);
    assert.deepEqual(transcriptSnapshot.qualitativeThemes[0].current, q4Approved.selected);
    assert.deepEqual(transcriptSnapshot.qualitativeCategories[0].current, q3Approved.selected);
    const restoredTranscript = await worker.fetch(new Request('https://example.test/api/restore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/zip' },
        body: transcriptBackupBytes,
    }), env);
    assert.equal(restoredTranscript.status, 200, await restoredTranscript.text());
    assert.deepEqual((await (await request(q5Read)).json()).selected, q5Approved.selected);
    assert.deepEqual((await (await request(q4Read)).json()).selected, q4Approved.selected);
    assert.deepEqual((await (await request(q3Read)).json()).selected, q3Approved.selected);
    assert.deepEqual((await (await request(q2Read)).json()).selected, q2Approved.selected);
    assert.equal((await readInterviews(study.id, { interviewId: intake.interviewId })).interview.selected.number, 2);
    assert.deepEqual((await readInterviews('paper1')).interviews.map((row) => row.id), [otherIntake.interviewId]);
    console.log('PASS qualitative transcripts: consent, source preservation, study scope, readiness, versioning, conflicted saves, private reads and scoped backup');
    const csv = 'score\n2\n3\n4\n';
    const sourceFile = (await uploadCopy('localized-report.csv', csv)).file;
    // Each study keeps its own analysis of one file. A record saved under the former id stays in use.
    const saveWorkbench = async (paperId, name) => (await (await request('/api/analysis-workbench', {
        paperId, fileId: sourceFile.id, sourceKey: 'key', mapping: [], measures: [{ name }],
    })).json()).analyses
        .filter((row) => row.type === 'analysis_workbench_state' && row.fileId === sourceFile.id)
        .map((row) => [row.id, row.paperId, row.measures[0].name]);
    const ownId = (paperId) => `analysis-workbench-${sourceFile.id}-${paperId}`;
    await saveWorkbench(study.id, 'first');
    await saveWorkbench('paper1', 'second');
    assert.deepEqual(await saveWorkbench(study.id, 'edited'), [
        [ownId(study.id), study.id, 'edited'],
        [ownId('paper1'), 'paper1', 'second'],
    ]);
    const reportRequest = {
        paperId: study.id,
        fileId: sourceFile.id,
        measures: [{ name: 'درجة · Score', valid: 3, mean: 3, missing: 0 }],
    };
    const priorStorageRevision = env.BUCKET.rev;
    const invalidLanguage = await worker.fetch(new Request('https://example.test/api/analysis-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...reportRequest, reportLanguage: 'de' }),
    }), env);
    assert.equal(invalidLanguage.status, 400);
    assert.equal((await invalidLanguage.json()).error, 'שפת הדוח אינה נתמכת.');
    assert.equal(env.BUCKET.rev, priorStorageRevision);
    for (const [reportLanguage, title, rtl] of [
        ['en', 'Data analysis report', false],
        ['ar', 'تقرير تحليل البيانات', true],
    ]) {
        const savedReport = await (await request('/api/analysis-report', { ...reportRequest, reportLanguage })).json();
        assert.equal(savedReport.file.paperId, study.id);
        assert.equal(savedReport.state.files.find((entry) => entry.id === sourceFile.id).paperId, 'paper1');
        const content = await (await request('/api/file/' + savedReport.file.id)).arrayBuffer();
        const xml = await (await JSZip.loadAsync(content)).file('word/document.xml').async('string');
        assert.ok(xml.includes(title));
        assert.ok(xml.includes(study.title));
        assert.ok(xml.includes(sourceFile.name));
        assert.equal(/<w:bidiVisual\b/.test(xml), rtl);
    }
    assert.equal(await (await request('/api/file/' + sourceFile.id)).text(), csv);
    console.log('PASS statistical Word export: output language, direction, source association and unchanged CSV.');
    const previousStudy = (await (await request('/api/state')).json()).papers.find((entry) => entry.id === study.id);
    for (const [route, language, tag] of [
        ['/api/export-writing', 'en', 'en-US'],
        ['/api/session', 'ar', 'ar'],
    ]) {
        const reply = await (await request(route, {
            paperId: study.id,
            format: 'docx',
            documentLanguage: language,
        })).json();
        const file = reply.file ?? reply.outputs.at(-1);
        const content = await (await request('/api/file/' + file.id)).arrayBuffer();
        const xml = await (await JSZip.loadAsync(content)).file('word/document.xml').async('string');
        assert.ok(xml.includes(study.title));
        assert.ok(xml.includes('w:val="' + tag + '"'));
        assert.equal(/<w:bidi\b/.test(xml), language === 'ar');
        assert.deepEqual(reply.state.papers.find((entry) => entry.id === study.id), previousStudy);
    }
    console.log('PASS chapter and session Word exports: selected output language without modifying the study.');
    console.log('PASS cloud: records, chapters, file recovery, scoped conversations, Word export, full and paper ZIP restore');
})().catch((e) => {
    console.error(e.message.slice(0, 1200));
    process.exit(1);
});
