// Generated from tests/helpers/isolation.cts by npm run compile.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
function createTestDirectory(prefix) {
    const root = path.resolve(__dirname, '../../.preview-data/tests');
    fs.mkdirSync(root, { recursive: true });
    return fs.mkdtempSync(path.join(root, prefix));
}
// Never inherit cloud credentials, NODE_OPTIONS, NODE_PATH or snapshot paths.
function testEnvironment(dataDirectory) {
    const env = {};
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
        if (process.env[key])
            env[key] = process.env[key];
    }
    return { ...env, CI: '1', POSTDOC_DATA: dataDirectory };
}
module.exports = { createTestDirectory, testEnvironment };
