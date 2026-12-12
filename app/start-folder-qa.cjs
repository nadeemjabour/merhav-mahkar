// Generated from app/start-folder-qa.cts by npm run compile.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const fs = require('node:fs'), path = require('node:path'), { spawn } = require('node:child_process');
const root = path.join(__dirname, 'test-results', 'folder-ui-qa-' + Date.now()), source = path.join(root, 'Research');
for (let part of ['A', 'B']) {
    fs.mkdirSync(path.join(source, part), { recursive: true });
    fs.writeFileSync(path.join(source, part, part + '.txt'), 'Folder upload test ' + part);
}
const child = spawn(process.execPath, ['server.cjs'], {
    cwd: __dirname,
    env: { ...process.env, PORT: '4445', POSTDOC_DATA: path.join(root, 'data') },
    stdio: ['ignore', 'pipe', 'pipe'],
});
child.stderr.on('data', (d) => process.stderr.write(d));
child.stdout.once('data', async () => {
    try {
        let r = await fetch('http://127.0.0.1:4445/'), cookie = r.headers.get('set-cookie').split(';')[0], state = await (await fetch('http://127.0.0.1:4445/api/state', { headers: { cookie } })).json();
        delete state.storage;
        state.papers.push({
            id: 'folder-qa',
            code: 'בדיקה01',
            title: 'סביבת ניסוי להעלאת תיקייה',
            folderName: 'תיקיית בדיקה',
            status: 'תכנון',
            language: 'עברית',
            updated: new Date().toISOString(),
        });
        r = await fetch('http://127.0.0.1:4445/api/state', {
            method: 'POST',
            headers: { cookie, 'Content-Type': 'application/json' },
            body: JSON.stringify({ state, rev: state.rev }),
        });
        if (!r.ok)
            throw Error(await r.text());
        console.log(JSON.stringify({ url: 'http://127.0.0.1:4445/', folder: source, root }));
    }
    catch (e) {
        console.error(e);
        child.kill();
        process.exitCode = 1;
    }
});
process.on('SIGINT', () => {
    child.kill();
    process.exit();
});
