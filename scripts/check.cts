'use strict';
const fs: typeof import('node:fs') = require('node:fs');
const path: typeof import('node:path') = require('node:path');
const vm = require('node:vm');
const { spawnSync }: typeof import('node:child_process') = require('node:child_process');
const root = path.resolve(__dirname, '..');
const ignored = new Set([
  '.git',
  'node_modules',
  'vendor',
  'dist',
  'public',
  '.preview-data',
  'data',
  'legacy',
  'test-results',
]);
function files(directory: string): string[] {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory()
      ? ignored.has(entry.name)
        ? []
        : files(file)
      : entry.isFile() && /\.(?:js|cjs|mjs)$/.test(entry.name)
        ? [file]
        : [];
  });
}
const sourceFiles = files(root);
for (const file of sourceFiles) {
  const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8', windowsHide: true });
  if (result.error || result.status !== 0) {
    console.error(result.error?.message || result.stderr);
    process.exit(result.status || 1);
  }
}
const html = require('../app/render-workspace.cjs')();
let browserScripts = 0;
for (const match of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)) {
  new vm.Script(match[1], { filename: 'rendered-browser-script-' + ++browserScripts });
}
console.log(`PASS syntax: ${sourceFiles.length} JavaScript files and ${browserScripts} rendered scripts.`);
