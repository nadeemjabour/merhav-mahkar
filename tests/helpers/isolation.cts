'use strict';
const fs: typeof import('node:fs') = require('node:fs');
const path: typeof import('node:path') = require('node:path');

function createTestDirectory(prefix: string) {
  const root = path.resolve(__dirname, '../../.preview-data/tests');
  fs.mkdirSync(root, { recursive: true });
  return fs.mkdtempSync(path.join(root, prefix));
}

// Never inherit cloud credentials, NODE_OPTIONS, NODE_PATH or snapshot paths.
function testEnvironment(dataDirectory: string) {
  const env: NodeJS.ProcessEnv = {};
  for (const key of [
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
  ]) {
    if (process.env[key]) env[key] = process.env[key];
  }
  return { ...env, CI: '1', POSTDOC_DATA: dataDirectory };
}
export = { createTestDirectory, testEnvironment };
