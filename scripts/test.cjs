// Generated from scripts/test.cts by npm run compile.
'use strict';
Object.defineProperty(exports, "__esModule", { value: true });
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { createTestDirectory, testEnvironment } = require('../tests/helpers/isolation.cjs');
const root = path.resolve(__dirname, '..');
const mode = process.argv[2] || '--all';
if (!['--all', '--unit', '--integration', '--vercel'].includes(mode))
    throw Error('Unknown test selection');
const env = testEnvironment(createTestDirectory('runner-'));
function run(args) {
    const result = spawnSync(process.execPath, args, { cwd: root, env, stdio: 'inherit', windowsHide: true });
    if (result.error)
        console.error(result.error.message);
    if (result.error || result.status !== 0)
        process.exit(result.status || 1);
}
// The tests import a compiled Worker. Build once and run serially because the
// existing expanded-MCP test also rebuilds it while other tests would read it.
run(['build-vercel.cjs']);
const vercel = [
    'test-vercel.mjs',
    'test-state-version.mjs',
    'test-password-recovery.mjs',
    'test-email-link.mjs',
    'test-primary-profile.mjs',
    'test-mcp-consent.mjs',
    'test-vercel-mcp.mjs',
    'test-project-actions.cjs',
    'test-mcp-analysis.cjs',
    'test-mcp-research-resources.cjs',
    'test-mcp-expanded.cjs',
    'test-mcp-study-work.cjs',
];
const rootTests = fs
    .readdirSync(root)
    .filter((name) => /^test-.*\.(?:cjs|mjs)$/.test(name))
    .sort();
const appTests = fs
    .readdirSync(path.join(root, 'app'))
    .filter((name) => /^test-.*\.cjs$/.test(name))
    .sort()
    .map((name) => 'app/' + name);
const contractTests = fs
    .readdirSync(path.join(root, 'tests'))
    .filter((name) => /\.test\.cjs$/.test(name))
    .sort()
    .map((name) => 'tests/' + name);
const files = mode === '--integration'
    ? ['app/test.cjs']
    : mode === '--vercel'
        ? vercel
        : [...rootTests, ...appTests, ...contractTests, ...(mode === '--all' ? ['app/test.cjs'] : [])];
run(['--test', '--test-concurrency=1', ...files]);
