// Generated from scripts/preview-m04.cts by npm run compile.
'use strict';
Object.defineProperty(exports, "__esModule", { value: true });
const allowedEnv = new Set([
    'PATH',
    'Path',
    'SystemRoot',
    'SYSTEMROOT',
    'WINDIR',
    'COMSPEC',
    'PATHEXT',
    'TEMP',
    'TMP',
    'USERPROFILE',
    'APPDATA',
    'LOCALAPPDATA',
    'ProgramFiles',
    'ProgramFiles(x86)',
    'ProgramW6432',
]);
for (const key of Object.keys(process.env))
    if (!allowedEnv.has(key))
        delete process.env[key];
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const { pathToFileURL } = require('node:url');
const source = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const openBrowser = args.includes('--open');
const portArg = args.find((arg) => arg.startsWith('--port='));
const portText = portArg ? portArg.slice(7) : '59041';
if (!/^\d{1,5}$/.test(portText) || Number(portText) > 65535)
    throw Error('Invalid local preview port');
const port = Number(portText);
const samplePath = '/#paper/fixture-2';
async function isSampleRunning(base) {
    try {
        const opts = { redirect: 'error', signal: AbortSignal.timeout(20000) };
        const marker = await fetch(base + '/__m04_preview', opts);
        if (marker.ok && (await marker.text()) === 'M04 synthetic preview dfe337c')
            return true;
        // Recognize the earlier review server which predates the marker endpoint.
        const reply = await fetch(base + '/api/state', {
            redirect: 'error',
            signal: AbortSignal.timeout(20000),
        });
        if (!reply.ok || !reply.headers.get('content-type')?.includes('application/json'))
            return false;
        const sample = (await reply.json());
        return (sample.papers?.some((p) => p.id === 'fixture-2' && p.code === 'M04-2') &&
            sample.sources?.some((s) => s.id === 'chapter-source' && s.chapterId === 'chapter-2'));
    }
    catch {
        return false;
    }
}
function showSample(base) {
    const url = base + samplePath;
    console.log(url);
    if (!openBrowser)
        return;
    const chrome = [
        process.env.ProgramW6432,
        process.env.ProgramFiles,
        process.env['ProgramFiles(x86)'],
        process.env.LOCALAPPDATA,
    ]
        .filter(Boolean)
        .map((dir) => path.join(dir, 'Google', 'Chrome', 'Application', 'chrome.exe'))
        .find((file) => fs.existsSync(file));
    if (!chrome) {
        console.log('Open the address above in Google Chrome.');
        return;
    }
    const browser = require('node:child_process').spawn(chrome, ['--new-window', '--start-maximized', url], { detached: true, stdio: 'ignore', windowsHide: false });
    browser.on('error', () => console.error('Open the address above in Google Chrome.'));
    browser.unref();
}
class Bucket {
    constructor() {
        this.objects = new Map();
        this.rev = 0;
    }
    async get(key) {
        const o = this.objects.get(key);
        if (!o)
            return null;
        return {
            etag: o.etag,
            size: o.data.length,
            json: async () => JSON.parse(o.data),
            arrayBuffer: async () => o.data,
            body: new Response(o.data).body,
        };
    }
    async head(key) {
        const o = this.objects.get(key);
        return o ? { etag: o.etag, size: o.data.length } : null;
    }
    async put(key, value, opt) {
        const old = this.objects.get(key);
        if (opt?.onlyIf?.etagMatches && old?.etag !== opt.onlyIf.etagMatches)
            return null;
        if (opt?.onlyIf?.etagDoesNotMatch === '*' && old)
            return null;
        const etag = String(++this.rev);
        this.objects.set(key, {
            data: typeof value === 'string' ? Buffer.from(value) : Buffer.from(value),
            etag,
        });
        return { etag };
    }
    async delete(key) {
        this.objects.delete(key);
    }
}
(async () => {
    if (port && (await isSampleRunning('http://127.0.0.1:' + port))) {
        showSample('http://127.0.0.1:' + port);
        return;
    }
    const workerPath = path.join(source, 'dist/server/workspace.mjs');
    let buildTime = fs.statSync(workerPath).mtimeMs;
    let worker = (await import(pathToFileURL(workerPath) + '?build=' + buildTime)).default;
    const env = { BUCKET: new Bucket() };
    const state = {
        rev: 1,
        ...Object.fromEntries([
            'papers',
            'chapters',
            'tasks',
            'notes',
            'files',
            'tools',
            'sources',
            'opportunities',
            'submissions',
            'activity',
            'drafts',
            'requirements',
            'analyses',
            'legacySnapshots',
        ].map((k) => [k, []])),
    };
    for (const [i, language, title] of [
        [1, 'עברית', 'בדיקת M04 — נתונים סינתטיים'],
        [2, 'العربية', 'اختبار M04 — بيانات اصطناعية'],
        [3, 'English', 'M04 — synthetic research'],
    ]) {
        state.papers.push({
            id: 'fixture-' + i,
            code: 'M04-' + i,
            title,
            goal: 'Explore synthetic experiences',
            questions: 'How is the synthetic workflow used?',
            language,
            status: 'כתיבה',
            work: 'טרם התחיל',
            updated: new Date().toISOString(),
        });
        state.chapters.push({
            id: 'chapter-' + i,
            paperId: 'fixture-' + i,
            title: 'Synthetic chapter',
            content: 'Synthetic text only. טקסט בדיקה. نص تجريبي.',
            status: 'טרם התחיל',
            order: 1,
        });
        state.tasks.push({
            id: 'task-' + i,
            paperId: 'fixture-' + i,
            title: 'Synthetic review ' + i,
            status: 'לביצוע',
            priority: 'רגילה',
            work: 'טרם התחיל',
            start: '2026-12-01',
            due: '2026-12-31',
        });
    }
    state.sources.push({
        id: 'synthetic-source',
        title: 'Synthetic source — not a citation · מקור לבדיקה · مصدر تجريبي',
        paperIds: ['fixture-1'],
        readingStatus: 'טרם נקרא',
        authors: 'Synthetic author',
        year: '2026',
        notes: 'Synthetic material only; no real citation. DOI 10.0000/test-only.',
    });
    state.sources.push({
        id: 'chapter-source',
        title: 'Chapter-linked synthetic source',
        chapterId: 'chapter-2',
        readingStatus: 'נקרא',
        notes: 'العربية · English · עברית',
    });
    state.tools.push({
        id: 'synthetic-tool',
        name: 'Synthetic interview guide · כלי בדיקה',
        paperIds: ['fixture-1'],
        type: 'מדריך ריאיון',
        purpose: 'Synthetic fixture only',
        validity: 'Not a validated instrument',
    });
    state.notes.push({
        id: 'synthetic-note',
        paperId: 'fixture-1',
        title: 'Synthetic research note',
        content: 'Preserve this exact text: עברית · العربية · English · ID-2026-03',
    });
    state.opportunities.push({
        id: 'synthetic-opportunity',
        title: 'Synthetic publication entry — not a real journal',
        paperIds: ['fixture-1'],
        status: 'לבדיקה',
    });
    state.activity.push({
        id: 'synthetic-activity',
        paperId: 'fixture-1',
        date: '2026-12-11T10:00:00Z',
        message: 'Synthetic milestone · בדיקה · اختبار',
        important: true,
    });
    const fileId = '11111111-2222-4333-8444-555555555555', data = Buffer.from('score,group\n1,A\n2,A\n3,B\n4,B');
    state.files.push({
        id: fileId,
        chapterId: 'chapter-2',
        name: 'SYNTHETIC-data.csv',
        category: 'נתונים וניתוח',
        storage: 'cloud',
        size: data.length,
        latest: true,
        date: '2026-12-11T10:00:00Z',
    });
    state.submissions.push({
        id: 'synthetic-submission',
        paperId: 'fixture-2',
        title: 'Sample submission',
        status: 'בהכנה',
        date: '2026-12-11',
        taskId: 'task-2',
    });
    state.tasks.push({
        id: 'sample-dependent',
        paperId: 'fixture-2',
        title: 'Sample follow-up after review',
        dependency: 'task-2',
        status: 'לביצוע',
        priority: 'רגילה',
        start: '2026-12-15',
        due: '2026-12-31',
    });
    await env.BUCKET.put('files/' + fileId, data);
    require(path.join(source, 'app/qualitative-interviews.cjs')).save(state, {
        action: 'import',
        paperId: 'fixture-1',
        interviewId: 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',
        participantCode: 'SYNTHETIC-P01',
        language: 'עברית / العربية / English',
        date: '2026-12-11',
        consent: true,
        sourceText: 'SYNTHETIC interview only.\nמראיינת: זו בדיקה בלבד.\nمشارك: هذه بيانات اصطناعية فقط.',
    }, '2026-12-11T10:00:00Z');
    await env.BUCKET.put('state.json', JSON.stringify(state));
    const server = http.createServer(async (req, res) => {
        try {
            const url = new URL(req.url, 'http://' + req.headers.host);
            let response;
            if (url.pathname === '/__m04_preview') {
                response = new Response('M04 synthetic preview dfe337c');
            }
            else if (url.pathname.startsWith('/media/')) {
                const name = path.basename(url.pathname);
                const file = path.join(source, 'app/media', name);
                response = fs.existsSync(file)
                    ? new Response(fs.readFileSync(file), {
                        headers: {
                            'Content-Type': name.endsWith('.mp4')
                                ? 'video/mp4'
                                : name.endsWith('.jpg')
                                    ? 'image/jpeg'
                                    : 'image/webp',
                        },
                    })
                    : new Response('Not found', { status: 404 });
            }
            else {
                const nextBuild = fs.statSync(workerPath).mtimeMs;
                if (nextBuild !== buildTime) {
                    buildTime = nextBuild;
                    worker = (await import(pathToFileURL(workerPath) + '?build=' + buildTime)).default;
                }
                const bytes = [];
                for await (const c of req)
                    bytes.push(c);
                const body = Buffer.concat(bytes);
                response = await worker.fetch(new Request(url, {
                    method: req.method,
                    headers: req.headers,
                    ...(body.length ? { body } : {}),
                }), env);
            }
            res.writeHead(response.status, Object.fromEntries(response.headers));
            res.end(Buffer.from(await response.arrayBuffer()));
        }
        catch (e) {
            res.writeHead(500);
            res.end(e.message);
        }
    });
    server.once('error', (error) => {
        if (error.code === 'EADDRINUSE' && port) {
            server.listen(0, '127.0.0.1');
            return;
        }
        throw error;
    });
    server.once('listening', () => {
        const base = 'http://127.0.0.1:' + server.address().port;
        console.log('Keep this window open while using the sample. Close it to stop the preview.');
        showSample(base);
    });
    server.listen(port, '127.0.0.1');
    const stop = () => server.close(() => process.exit(0));
    process.on('SIGINT', stop);
    process.on('SIGTERM', stop);
})().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
});
