// Generated from build-vercel.cts by npm run compile.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const fs = require('node:fs');
// Vercel treats sibling .mts and .mjs modules as competing functions.
const routes = fs.readdirSync('api').sort();
if (routes.join(',') !== 'mcp-resource.mjs,mcp.mjs,workspace.mjs')
    throw Error('Expected exactly three compiled Vercel API routes.');
const hosted = require('./build.cjs');
const { createHash } = require('node:crypto');
fs.copyFileSync('dist/server/index.js', 'dist/server/workspace.mjs');
// Keep hosted design styles out of the general HTML and desktop renderer.
const agendaStyle = ['agenda-studio', 'agenda-library', 'agenda-research']
    .map((sheet) => fs.readFileSync('app/' + sheet + '.css', 'utf8'))
    .join('\n');
if (/<\/style/i.test(agendaStyle))
    throw Error('Invalid workspace stylesheet');
fs.appendFileSync('dist/server/workspace.mjs', '\nexport const agendaStyle = ' + JSON.stringify(agendaStyle) + ';\n');
fs.mkdirSync('public', { recursive: true });
fs.mkdirSync('public/media', { recursive: true });
for (const name of [
    'research-space-loop.mp4',
    'research-space-poster.webp',
    'login-bg.mp4',
    'login-bg.jpg',
    'atlas-1152.mp4',
    'atlas-640.mp4',
    'atlas-heebo-OFL.txt',
    'atlas-heebo.woff',
    'atlas-poster.webp',
]) {
    fs.copyFileSync('app/media/' + name, 'public/media/' + name);
}
fs.writeFileSync('public/robots.txt', 'User-agent: *\nDisallow: /\n');
async function buildTestShell() {
    const { onTestSite } = await import('./server/email-link.mjs');
    if (process.env.VERCEL === '1' && !onTestSite(process.env, process.env.APP_URL?.replace(/\/$/, '') ?? '')) {
        // The server bundler still resolves the conditional module on other hosts.
        fs.writeFileSync('dist/server/startup.mjs', "export const html = '', agendaStyle = '';\n");
        return;
    }
    const render = require('./app/render-workspace.cjs');
    fs.mkdirSync('public/startup', { recursive: true });
    const shell = render({ assets: {
            ...hosted,
            emit(name, extension, source) {
                const hash = createHash('sha256').update(source).digest('hex').slice(0, 24);
                const url = '/startup/' + name + '-' + hash + '.' + extension;
                fs.writeFileSync('public' + url, source);
                return url;
            },
        } });
    if (shell.split('__PAGE_SCOPE__').length !== 2 || !shell.includes('<!-- signed-in-account -->') ||
        shell.includes('/* workspace-') || shell.includes('/api/open-window'))
        throw Error('Invalid startup template');
    fs.writeFileSync('dist/server/startup.mjs', 'export const html = ' + JSON.stringify(shell) + ';\nexport const agendaStyle = ' + JSON.stringify(agendaStyle) + ';\n');
}
buildTestShell().catch(() => {
    console.error('Could not build the test workspace assets.');
    process.exitCode = 1;
});
if (process.env.VERCEL === '1') {
    const preflight = require('./scripts/primary-preflight.cjs');
    preflight(process.env).catch(() => {
        console.error('Primary release checks failed. Review the private configuration before promotion.');
        process.exitCode = 1;
    });
}
