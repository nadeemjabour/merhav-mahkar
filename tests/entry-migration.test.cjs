// Generated from tests/entry-migration.test.cts by npm run compile.
'use strict';
Object.defineProperty(exports, "__esModule", { value: true });
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createRequire } = require('node:module');
test('local renderer matches M04 with the same assets in each desktop variant', () => {
    const file = require.resolve('../app/render-workspace.cjs');
    const render = require(file);
    const original = fs.readFileSync(path.join(__dirname, '../compat/render-workspace.cjs'), 'utf8');
    const old = { exports: {} };
    vm.compileFunction(original, ['require', 'module', '__dirname'])(createRequire(file), old, path.dirname(file));
    for (const options of [
        {},
        { legacyInterface: true },
        { writingDraftScope: 'a_b-c', localChatSpeech: true },
        { writingDraftScope: '<unsafe>' },
    ]) {
        assert.ok(old.exports(options) === render(options));
    }
});
