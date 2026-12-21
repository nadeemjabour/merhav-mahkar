// Generated from build.cts by npm run compile.
"use strict";
require('./scripts/compile.cjs')();
const fs = require('node:fs'), path = require('node:path');
let out = "import {Buffer} from 'node:buffer';\n";
out += fs.readFileSync('vendor/docx.js', 'utf8') + '\n';
out +=
    'const JSZip=(()=>{const module={exports:{}};const exports=module.exports;' +
        fs.readFileSync('vendor/jszip.js', 'utf8') +
        ';return module.exports})();\n';
const base = path.resolve('app');
out +=
    'const modules={};const path={sep:"/",join:(...p)=>p.join("/").replaceAll("\\\\","/"),resolve:(...p)=>p.join("/").replaceAll("\\\\","/"),dirname:p=>p.slice(0,p.lastIndexOf("/"))};\n';
out += 'const nodeCrypto={randomUUID:()=>crypto.randomUUID()};\n';
out +=
    'function require(n){if(n==="node:crypto")return nodeCrypto;if(n==="node:path")return path;if(n==="docx")return docx;if(modules[n])return modules[n];throw Error("Unsupported module: "+n)}\n';
for (const name of [
    'file-versions',
    'qualitative-setup',
    'transcript-review',
    'qualitative-interviews',
    'qualitative-coding',
    'category-matrix',
    'qualitative-categories',
    'theme-evidence',
    'qualitative-themes',
    'research-links',
    'report-model',
    'qualitative-reports',
    'qualitative-word',
    'conversation-storage',
    'workspace-actions',
    'chapter-structure',
    'record-saving',
    'paper-backup',
    'research-chat-language',
    'research-chat',
    'folder-upload',
    'migrate-legacy',
    'word',
    'analysis-report-copy',
    'analysis-report',
    'instrument-match',
]) {
    let source = fs.readFileSync(path.join(base, name + '.cjs'), 'utf8');
    // The hosted bundle already contains these exact libraries. Keep Node's local
    // bundle loader (and its filesystem access) outside the Worker.
    if (name === 'word' || name === 'analysis-report' || name === 'qualitative-word')
        source = source
            .replaceAll("require('./document-libraries.cjs').docx", 'docx')
            .replaceAll("require('./document-libraries.cjs').JSZip", 'JSZip');
    out +=
        'modules["./' +
            name +
            '.cjs"]=(()=>{const module={exports:{}};' +
            source +
            ';return module.exports})();\n';
}
let html = require('./app/render-workspace.cjs')();
// The desktop launcher is the last function of the core script. Match the
// complete slot for both the original single line and the TypeScript output.
const coreScript = fs.readFileSync(path.join(base, 'workspace-core.js'), 'utf8');
const launcher = coreScript
    .match(/^async function openAppWindow\(\) *\{(?:[^\n]*\}|[\s\S]*?\n\})\s*$/m)?.[0]
    .trimEnd();
if (!launcher || !coreScript.trimEnd().endsWith(launcher) || html.split(launcher).length !== 2) {
    throw Error('Expected one desktop launcher at the end of workspace-core.js');
}
const hostedScript = (source) => {
    const result = source.replace(launcher, "function openAppWindow(){window.open(location.href,'_blank','noopener');}");
    if (result.includes('/api/open-window'))
        throw Error('Desktop launcher leaked into Worker');
    return result;
};
html = hostedScript(html);
const analysisUi = require('./app/scalable-type.cjs')(fs.readFileSync(path.join(base, 'analysis-workbench.js'), 'utf8'));
html = html.replace('</script></html>', '</script><script>' + analysisUi + '</script></html>');
out += 'const HTML=' + JSON.stringify(html) + ';\n';
for (const key of [
    './app/research-read.cjs',
    './app/mcp-research-resources.cjs',
    './mcp-analysis.cjs',
    './mcp-study-work.cjs',
    './mcp-chapter-actions.cjs',
]) {
    out +=
        'modules[' +
            JSON.stringify(key) +
            ']=(()=>{const module={exports:{}};' +
            fs.readFileSync(key, 'utf8') +
            ';return module.exports})();\n';
}
out +=
    'const researchMcp=(()=>{const module={exports:{}};' +
        fs.readFileSync('mcp-tasks.cjs', 'utf8') +
        ';return module.exports})();\n';
out += fs.readFileSync('worker.js', 'utf8');
fs.mkdirSync('dist/server', { recursive: true });
fs.mkdirSync('dist/.openai', { recursive: true });
fs.writeFileSync('dist/server/index.js', out);
fs.copyFileSync('.openai/hosting.json', 'dist/.openai/hosting.json');
console.log('Worker built: ' + Buffer.byteLength(out) + ' bytes');
module.exports = { hostedScript, analysisUi };
