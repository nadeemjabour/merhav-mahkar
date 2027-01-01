// Generated from scripts/compile.cts by npm run compile.
'use strict';
const { Script } = require('node:vm');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const compilerPackage = require.resolve('typescript/package.json');
const compiler = path.resolve(path.dirname(compilerPackage), require(compilerPackage).bin.tsc);
// Only these modules have a preserved implementation and a reviewed runtime path.
const modules = [
    'test',
    'test-ui',
    'test-research-chat',
    'test-paper-backup',
    'test-record-saving',
    'test-migration',
    'test-chapter-exports',
    'server',
    'research-read',
    'aurora-tokens',
    'scalable-type',
    'research-links',
    'report-model',
    'qualitative-reports',
    'qualitative-word',
    'file-versions',
    'folder-upload',
    'conversation-storage',
    'chapter-structure',
    'record-saving',
    'workspace-actions',
    'document-libraries',
    'word',
    'chapter-exports',
    'paper-backup',
    'migrate-legacy',
    'instrument-match',
    'research-chat-language',
    'research-chat',
    'qualitative-setup',
    'transcript-review',
    'qualitative-interviews',
    'qualitative-coding',
    'category-matrix',
    'qualitative-categories',
    'theme-evidence',
    'qualitative-themes',
    'statistics-engine',
    'analysis-report-copy',
    'analysis-report',
    'mcp-research-resources',
    'standalone-window',
    'research-chat-speech',
    'render-workspace',
    'import-existing',
    'start-folder-qa',
];
const browser = [
    'studio-core-locales',
    'studio-module-locales',
    'studio-visuals',
    'instrument-studio-art',
    'workspace-page-art',
    'research-voice-sculpture',
    'dashboard-orbit',
    'studio-preferences',
    'views/activity',
    'views/opportunities',
    'views/chat',
    'views/settings',
    'views/tasks',
    'views/dashboard',
    'task-priority',
    'views/sources',
    'study-picker',
    'materials-library',
    'activity-calendar',
    'workspace-page',
    'chapter-writing-view',
    'views/papers',
    'chapter-workflow',
    'chapter-writing',
    'dashboard-desk',
    'research-progress',
    'research-progress-view',
    'research-gallery',
    'dashboard-workflow',
    'research-gantt',
    'task-workflow',
    'task-agenda',
    'task-workbench',
    'research-sections',
    'aurora-studio',
    'research-planner',
    'questionnaire-workflow',
    'publication-opportunities',
    'instrument-registry',
    'analysis-planner-page',
    'research-chat-voice',
    'research-voice-playback',
    'research-chat-ui',
    'workspace-workflows',
    'workspace-monitor',
    'workspace-refresh',
    'workspace-core',
    'workspace-messages',
    'workspace-views',
    'workspace-startup',
    'workspace-opening',
    'file-workflow',
    'file-cabinet',
    'views/files',
    'backup-center',
    'qualitative-workspace',
    'qualitative-interviews',
    'qualitative-coding',
    'qualitative-categories',
    'qualitative-themes',
    'qualitative-reports',
    'statistics-studio',
    'data-analysis',
    'statistics-workspace',
    'statistics-guided-analysis',
    'analysis-workbench',
    'next-update',
    'statistics-guided-ui',
];
const platform = [
    'test-vercel.mts',
    'test-state-version.mts',
    'tests/workspace-monitor.test.cts',
    'test-password-recovery.mts',
    'test-email-link.mts',
    'test-primary-profile.mts',
    'scripts/primary-preflight.cts',
    'test-vercel-mcp.mts',
    'test-mcp-consent.mts',
    'test-mcp-expanded.cts',
    'test-create-mcp.cts',
    'test-cloud.cts',
    'tests/browser-compat.test.cts',
    'tests/preservation.test.cts',
    'test-mcp.cts',
    'test-project-actions.cts',
    'test-mcp-study-work.cts',
    'test-mcp-research-resources.cts',
    'test-mcp-analysis.cts',
    'tests/storage-migration.test.cts',
    'tests/statistical-migration.test.cts',
    'tests/view-migration.test.cts',
    'tests/qualitative-interviews.test.cts',
    'tests/qualitative-coding.test.cts',
    'tests/helpers/qualitative.cts',
    'tests/qualitative-categories.test.cts',
    'tests/helpers/categories.cts',
    'tests/qualitative-themes.test.cts',
    'tests/helpers/themes.cts',
    'tests/helpers/reports.cts',
    'tests/qualitative-reports.test.cts',
    'tests/researcher-guide.test.cts',
    'tests/research-progress.test.cts',
    'tests/local-preservation.test.cts',
    'tests/adapter-migration.test.cts',
    'tests/entry-migration.test.cts',
    'tests/research-read.test.cts',
    'tests/management-workflows.test.cts',
    'tests/scalable-type.test.cts',
    'tests/aurora-theme.test.cts',
    'worker.mts',
    'mcp-chapter-actions.cts',
    'mcp-study-work.cts',
    'mcp-analysis.cts',
    'mcp-tasks.cts',
    'server/primary-profile.mts',
    'server/mcp-resource.mts',
    'server/auth-art.mts',
    'server/auth-style.mts',
    'server/login-cosmos.mts',
    'server/entrance-particles.mts',
    'server/login-background.mts',
    'server/research-entrance.mts',
    'server/atlas-login.mts',
    'server/auth-page.mts',
    'server/password-recovery.mts',
    'server/email-link.mts',
    'server/mcp-consent.mts',
    'server/supabase-bucket.mts',
    'server/assistant-connections.mts',
    'server/mcp-database.mts',
    'routes/mcp-resource.mts',
    'routes/mcp.mts',
    'routes/workspace.mts',
    'build.cts',
    'build-vercel.cts',
    'tests/helpers/isolation.cts',
    'scripts/check.cts',
    'scripts/check-private-workspaces.cts',
    'scripts/test.cts',
    'scripts/verify.cts',
    'scripts/preview-m04.cts',
    'scripts/compile.cts',
];
function compile(write = false) {
    const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'workspace-ts-'));
    try {
        execFileSync(process.execPath, [compiler, '-p', 'tsconfig.emit.json', '--outDir', temp], {
            cwd: root,
            stdio: 'inherit',
            windowsHide: true,
        });
        execFileSync(process.execPath, [compiler, '-p', 'tsconfig.browser.json', '--outDir', path.join(temp, 'browser')], { cwd: root, stdio: 'inherit', windowsHide: true });
        const outputs = [
            ...modules.map((name) => ['app/' + name, '.cts', '.cjs']),
            ...browser.map((name) => ['app/' + name, '.ts', '.js']),
            ...platform.map((file) => [file.slice(0, -4), file.slice(-4), file.endsWith('.mts') ? '.mjs' : '.cjs']),
        ];
        // A DOM type reference can also load a .cts file. Keep both targets separate,
        // including when a browser view and its Node domain have identical basenames.
        const sources = new Set(outputs.map(([name, source]) => name + source));
        for (const entry of fs.readdirSync(path.join(root, 'app'), { recursive: true, encoding: 'utf8' })) {
            const file = entry.replaceAll(path.sep, '/');
            if (/\.c?ts$/.test(file) && !file.endsWith('.d.ts') && !sources.has('app/' + file)) {
                throw Error('Missing compiler registration for app/' + file);
            }
        }
        for (const directory of ['.', 'server', 'routes', 'tests', 'tests/helpers', 'scripts']) {
            for (const entry of fs.readdirSync(path.join(root, directory))) {
                const file = path.posix.join(directory, entry);
                if (/\.[cm]ts$/.test(file) && !sources.has(file)) {
                    throw Error('Missing compiler registration for ' + file);
                }
            }
        }
        for (const [name, source, extension] of outputs) {
            const file = name === 'worker' ? 'worker.js' : name + extension;
            const target = path.join(root, file);
            let code = fs.readFileSync(path.join(temp, extension === '.js' ? 'browser' : '.', name + extension), 'utf8');
            // TS 7 inserts a directive that could change the entire concatenated script.
            // Preserve the original classic script context and any nested directives.
            if (extension === '.js') {
                code = code.replace(/^"use strict";\n/, '');
                // Restore both historical declarations so the last one still wins.
                if (name === 'app/next-update') {
                    if (code.split('function earlierStatisticsPreview(').length !== 2)
                        throw Error('Missing shadowed preview');
                    code = code.replace('function earlierStatisticsPreview(', 'function statisticsPreview(');
                }
                new Script(code, { filename: file });
            }
            const generated = '// Generated from ' + name + source + ' by npm run compile.\n' + code;
            if (write)
                fs.writeFileSync(target, generated);
            else if (!fs.existsSync(target) ||
                fs.readFileSync(target, 'utf8').replace(/\r\n/g, '\n') !== generated) {
                throw Error(file + ' is missing or stale. Run npm run compile and review the changes.');
            }
        }
    }
    finally {
        fs.rmSync(temp, { recursive: true, force: true });
    }
}
if (require.main === module)
    compile(process.argv[2] === '--write');
module.exports = compile;
