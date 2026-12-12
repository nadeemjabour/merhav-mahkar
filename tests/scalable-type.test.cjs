// Generated from tests/scalable-type.test.cts by npm run compile.
'use strict';
Object.defineProperty(exports, "__esModule", { value: true });
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const scale = require('../app/scalable-type.cjs');
const original = require('../compat/scalable-type.cjs');
test('font scaling preserves ordering, units and layout dimensions', () => {
    for (const [input, output] of [
        ['font-size:16px; margin:16px', 'font-size:1rem; margin:16px'],
        [
            'FONT-size : 0.5PX; font:italic 700 20px/24px Arial',
            'FONT-size : 0.03125rem; font:italic 700 1.25rem/24px Arial',
        ],
        ['font: normal 0px Arial; font-size:12px', 'font: normal 0rem Arial; font-size:0.75rem'],
        [
            'font-size:1rem; font-size:calc(12px + 1em); border:2px solid',
            'font-size:1rem; font-size:calc(12px + 1em); border:2px solid',
        ],
    ]) {
        assert.equal(scale(input), output);
        assert.equal(scale(output), output);
    }
});
test('all workspace styles and hosted analysis UI scale exactly as in M04', () => {
    const dir = path.resolve(__dirname, '../app');
    for (const name of fs
        .readdirSync(dir)
        .filter((n) => n.endsWith('.css') || n === 'analysis-workbench.js')) {
        const input = fs.readFileSync(path.join(dir, name), 'utf8');
        assert.equal(scale(input), original(input), name);
    }
});
