// Generated from tests/local-preservation.test.cts by npm run compile.
'use strict';
Object.defineProperty(exports, "__esModule", { value: true });
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { DatabaseSync } = require('node:sqlite');
const test = require('node:test');
const JSZip = require('../vendor/jszip.js');
const { createTestDirectory, testEnvironment } = require('./helpers/isolation.cjs');
test('local preservation: transactional rollback, scoped chat clearing, legacy restore, backup links and orphan rejection', async (t) => {
    const dir = createTestDirectory('preservation-local-');
    const child = spawn(process.execPath, [path.resolve(__dirname, '../app/server.cjs')], {
        cwd: dir,
        env: { ...testEnvironment(dir), PORT: '0' },
        stdio: ['ignore', 'pipe', 'pipe'],
        windowsHide: true,
    });
    let database;
    try {
        const base = await new Promise((resolve, reject) => {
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
                    clearTimeout(timer);
                    resolve(match[1]);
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
        const home = await fetch(base), cookie = home.headers.get('set-cookie').split(';')[0];
        await home.text();
        const request = (route, data) => fetch(base + route, {
            method: data === undefined ? 'GET' : 'POST',
            headers: { cookie, 'Content-Type': 'application/json' },
            body: data === undefined ? undefined : JSON.stringify(data),
        });
        const api = async (route, data) => {
            const response = await request(route, data), body = await response.json();
            assert.equal(response.status, 200, JSON.stringify(body));
            return body;
        };
        let s = await api('/api/state');
        delete s.storage;
        s.papers = [
            { id: 'p1', code: 'P1', title: 'Backup title' },
            { id: 'p2', code: 'P2', title: 'Other study' },
        ];
        s.chapters = [{ id: 'c1', paperId: 'p1', title: 'פרק · فصل · Chapter' }];
        s.sources = [
            { id: 'direct', paperId: 'p1', title: 'Direct source' },
            { id: 'chapter', chapterId: 'c1', title: 'Chapter source' },
            { id: 'multi', paperIds: ['p1', 'p2'], title: 'Shared source' },
        ];
        s = await api('/api/state', { state: s, rev: s.rev });
        s = await api('/api/upload', {
            paperId: 'p1',
            name: 'preserve.txt',
            data: Buffer.from('synthetic original bytes').toString('base64'),
        });
        for (const paperId of ['', 'p1', 'p2'])
            await api('/api/chat', { paperId, question: 'What is next?', language: 'en' });
        const backup = Buffer.from(await (await request('/api/backup')).arrayBuffer());
        const scoped = Buffer.from(await (await request('/api/backup?paperId=p1')).arrayBuffer());
        const scopedZip = await JSZip.loadAsync(scoped), scopedState = JSON.parse(await scopedZip.file('state.json').async('string'));
        await t.test('scoped ZIP includes direct and chapter sources', () => {
            assert.deepEqual(scopedState.sources.map((source) => source.id), ['direct', 'chapter', 'multi']);
        });
        s = await api('/api/state');
        s.papers[0].title = 'Current title';
        s = await api('/api/state', { state: s, rev: s.rev });
        await api('/api/chat', { paperId: 'p1', question: 'Keep current conversation', language: 'en' });
        const before = await api('/api/state'), chats = await Promise.all(['', 'p1', 'p2'].map((paperId) => api('/api/chat?paperId=' + paperId)));
        const file = s.files[0], filePath = path.join(dir, file.storage), originalBytes = fs.readFileSync(filePath);
        database = new DatabaseSync(path.join(dir, 'research.sqlite'));
        // This trigger exists only in the dedicated synthetic SQLite database.
        // It fails after state save and chat deletion, exercising the real rollback.
        database.exec("CREATE TABLE preservation_test_fault(enabled INTEGER); INSERT INTO preservation_test_fault VALUES(1); CREATE TRIGGER preservation_chat_fault BEFORE INSERT ON research_chats WHEN NEW.id='research-chat:p1' AND (SELECT enabled FROM preservation_test_fault)=1 BEGIN SELECT RAISE(ABORT,'injected chat write failure'); END;");
        await t.test('failed chat insertion rolls back both state and chat replacement', async () => {
            const response = await request('/api/restore', { data: backup.toString('base64') });
            assert.equal(response.status, 400);
            assert.deepEqual(await api('/api/state'), before);
            assert.deepEqual(await Promise.all(['', 'p1', 'p2'].map((paperId) => api('/api/chat?paperId=' + paperId))), chats);
            assert.deepEqual(fs.readFileSync(filePath), originalBytes);
            const safetyFile = fs.readdirSync(dir).find((name) => name.startsWith('before-restore-'));
            const safety = JSON.parse(fs.readFileSync(path.join(dir, safetyFile), 'utf8'));
            assert.deepEqual(safety.conversations.slice().sort((a, b) => a.id.localeCompare(b.id)), chats.slice().sort((a, b) => a.id.localeCompare(b.id)));
        });
        database.prepare('UPDATE preservation_test_fault SET enabled=0').run();
        await t.test('orphan full-state and restore requests leave saved state unchanged', async () => {
            const invalid = structuredClone(before);
            invalid.notes.push({ id: 'orphan', paperId: 'missing' });
            assert.equal((await request('/api/state', { state: invalid, rev: invalid.rev })).status, 400);
            const zip = await JSZip.loadAsync(backup), incoming = JSON.parse(await zip.file('state.json').async('string'));
            incoming.sources.push({ id: 'orphan', paperIds: ['missing'] });
            zip.file('state.json', JSON.stringify(incoming));
            assert.equal((await request('/api/restore', {
                data: await zip.generateAsync({ type: 'base64', compression: 'STORE' }),
            })).status, 400);
            assert.deepEqual(await api('/api/state'), before);
            assert.deepEqual(fs.readFileSync(filePath), originalBytes);
        });
        await t.test('explicit empty scoped chats clear only the selected conversation', async () => {
            scopedState.conversations = [];
            scopedZip.file('state.json', JSON.stringify(scopedState));
            await api('/api/restore', {
                data: await scopedZip.generateAsync({ type: 'base64', compression: 'STORE' }),
            });
            assert.equal((await api('/api/chat?paperId=p1')).messages.length, 0);
            assert.deepEqual(await api('/api/chat'), chats[0]);
            assert.deepEqual(await api('/api/chat?paperId=p2'), chats[2]);
            assert.equal((await api('/api/state')).papers[1].title, 'Other study');
        });
        await t.test('legacy restore without conversations retains current chats', async () => {
            const zip = await JSZip.loadAsync(backup), incoming = JSON.parse(await zip.file('state.json').async('string'));
            delete incoming.conversations;
            zip.file('state.json', JSON.stringify(incoming));
            const beforeChat = await api('/api/chat?paperId=p1');
            await api('/api/restore', { data: await zip.generateAsync({ type: 'base64', compression: 'STORE' }) });
            assert.deepEqual(await api('/api/chat?paperId=p1'), beforeChat);
            assert.deepEqual(await api('/api/chat'), chats[0]);
            assert.deepEqual(fs.readFileSync(filePath), originalBytes);
        });
        await t.test('ordinary recycled file bytes survive a scoped ZIP and both active/bin transitions', async () => {
            const { id } = file;
            await api('/api/workspace', { action: 'delete-file', fileId: id });
            const archive = Buffer.from(await (await request('/api/backup?paperId=p1')).arrayBuffer());
            const zip = await JSZip.loadAsync(archive);
            assert.deepEqual(await zip.file('files/' + id).async('nodebuffer'), originalBytes);
            await api('/api/restore', { data: scoped.toString('base64') });
            let state = await api('/api/state');
            assert.equal(state.files.filter((row) => row.id === id).length, 1);
            assert.ok(!state.deletedFiles.some((row) => row.id === id));
            // Move the fixture aside to prove restore reads bytes from the archive.
            fs.renameSync(filePath, filePath + '.fixture-original');
            await api('/api/restore', { data: archive.toString('base64') });
            state = await api('/api/state');
            assert.ok(!state.files.some((row) => row.id === id));
            assert.equal(state.deletedFiles.filter((row) => row.id === id).length, 1);
            await api('/api/workspace', { action: 'restore-file', fileId: id });
            assert.deepEqual(Buffer.from(await (await request('/api/file/' + id)).arrayBuffer()), originalBytes);
        });
        await t.test('a file missing on disk is listed, and that backup can be restored', async () => {
            const kept = await api('/api/upload', {
                paperId: 'p2', name: 'kept.txt', data: Buffer.from('kept bytes').toString('base64'),
            });
            fs.renameSync(filePath, filePath + '.lost');
            const response = await request('/api/backup');
            assert.equal(response.status, 200);
            assert.match(response.headers.get('content-disposition'), /-missing-files\.zip/);
            const zip = await JSZip.loadAsync(Buffer.from(await response.arrayBuffer()));
            const manifest = JSON.parse(await zip.file('backup.json').async('string'));
            assert.deepEqual(manifest.missingFiles.map((row) => row.id), [file.id]);
            assert.match(await zip.file('missing-files.txt').async('string'), /preserve\.txt/);
            const other = kept.files.find((row) => row.name === 'kept.txt');
            assert.equal(await zip.file('files/' + other.id).async('string'), 'kept bytes');
            const data = await zip.generateAsync({ type: 'base64', compression: 'STORE' });
            const state = await api('/api/restore', { data });
            assert.equal(state.activity[0].missingFiles, 1);
            assert.ok(state.files.some((row) => row.id === file.id));
            // The archive names another path for a file whose local copy is intact.
            const moved = await JSZip.loadAsync(Buffer.from(data, 'base64')), archived = JSON.parse(await moved.file('state.json').async('string'));
            archived.files.find((row) => row.id === other.id).storage = 'elsewhere/kept.txt';
            moved.remove('files/' + other.id);
            moved.file('state.json', JSON.stringify(archived));
            moved.file('backup.json', JSON.stringify({
                ...manifest, missingFiles: [...manifest.missingFiles, { id: other.id }],
            }));
            await api('/api/restore', { data: await moved.generateAsync({ type: 'base64' }) });
            assert.equal(await (await request('/api/file/' + other.id)).text(), 'kept bytes');
            zip.file('backup.json', JSON.stringify({ ...manifest, missingFiles: [] }));
            const undeclared = await zip.generateAsync({ type: 'base64', compression: 'STORE' });
            assert.equal((await request('/api/restore', { data: undeclared })).status, 400);
        });
        await t.test('a crafted ID is rejected without changing saved records', async () => {
            const before = await api('/api/state'), zip = await JSZip.loadAsync(backup), incoming = JSON.parse(await zip.file('state.json').async('string'));
            incoming.papers.push({ id: "x');alert(1);('", title: 'Crafted' });
            zip.file('state.json', JSON.stringify(incoming));
            const data = await zip.generateAsync({ type: 'base64', compression: 'STORE' });
            const response = await request('/api/restore', { data });
            assert.equal(response.status, 400);
            assert.match((await response.json()).error, /מזהה לא תקין/);
            assert.deepEqual(await api('/api/state'), before);
        });
    }
    finally {
        database?.close();
        child.kill();
        if (child.exitCode === null)
            await new Promise((resolve) => child.once('exit', resolve));
    }
});
