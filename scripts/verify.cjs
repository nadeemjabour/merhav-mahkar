// Generated from scripts/verify.cts by npm run compile.
'use strict';
Object.defineProperty(exports, "__esModule", { value: true });
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { createTestDirectory, testEnvironment } = require('../tests/helpers/isolation.cjs');
const root = path.resolve(__dirname, '..');
const env = testEnvironment(createTestDirectory('verify-'));
const compilerPackage = require.resolve('typescript/package.json');
const compiler = path.resolve(path.dirname(compilerPackage), require(compilerPackage).bin.tsc);
for (const args of [
    [compiler, '--noEmit', '-p', 'tsconfig.json'],
    [compiler, '--noEmit', '-p', 'tsconfig.compat.json'],
    // Verify all emitted server and browser modules against the TypeScript input.
    ['scripts/compile.cjs'],
    ['scripts/check.cjs'],
    ['scripts/test.cjs'],
]) {
    const result = spawnSync(process.execPath, args, { cwd: root, env, stdio: 'inherit', windowsHide: true });
    if (result.error)
        console.error(result.error.message);
    if (result.error || result.status !== 0)
        process.exit(result.status || 1);
}
