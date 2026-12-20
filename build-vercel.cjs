// Generated from build-vercel.cts by npm run compile.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const fs = require('node:fs');
require('./build.cjs');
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
if (process.env.VERCEL === '1') {
    const preflight = require('./scripts/primary-preflight.cjs');
    preflight(process.env).catch(() => {
        console.error('Primary release checks failed. Review the private configuration before promotion.');
        process.exitCode = 1;
    });
}
