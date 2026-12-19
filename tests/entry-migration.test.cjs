// Generated from tests/entry-migration.test.cts by npm run compile.
'use strict';
Object.defineProperty(exports, "__esModule", { value: true });
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createRequire } = require('node:module');
test('local renderer preserves M04 composition and includes the agenda, dashboard and transcript review assets in each desktop variant', () => {
    const file = require.resolve('../app/render-workspace.cjs');
    const render = require(file);
    const app = path.dirname(file);
    const readAsset = (name) => fs.readFileSync(path.join(app, name), 'utf8');
    const scalableType = require('../app/scalable-type.cjs');
    const addedAssets = [
        readAsset('study-picker.js') + '\n',
        '<style id="study-picker">\n' + scalableType(readAsset('study-picker.css')) + '\n</style>\n',
        readAsset('task-agenda.js') + '\n',
        '<style id="task-agenda">\n' + scalableType(readAsset('task-agenda.css')) + '\n</style>\n',
        readAsset('qualitative-categories.js') + '\n',
        readAsset('qualitative-themes.js') + '\n',
        readAsset('qualitative-reports.js') + '\n',
        '<style id="qualitative-categories">\n' + scalableType(readAsset('qualitative-categories.css')) + '\n</style>\n',
        '<style id="qualitative-themes">\n' + scalableType(readAsset('qualitative-themes.css')) + '\n</style>\n',
        '<style id="qualitative-reports">\n' + scalableType(readAsset('qualitative-reports.css')) + '\n</style>\n',
        'const CategoryMatrix = (() => {\nconst module = {exports:{}};\n' +
            readAsset('category-matrix.cjs') + '\nreturn module.exports;\n})();\n',
        'const ThemeReview = (() => {\nconst module = {exports:{}};\n' +
            readAsset('theme-evidence.cjs') + '\nreturn module.exports;\n})();\n',
        'const ReportModel = (() => {\nconst module = {exports:{}};\n' +
            readAsset('report-model.cjs') + '\nreturn module.exports;\n})();\n',
        readAsset('qualitative-coding.js') + '\n',
        '<style id="qualitative-coding">\n' + scalableType(readAsset('qualitative-coding.css')) + '\n</style>\n',
        'const TranscriptReview = (() => {\nconst module = {exports:{}};\n' +
            readAsset('transcript-review.cjs') + '\nreturn module.exports;\n})();\n',
        readAsset('workspace-messages.js') + '\n',
        readAsset('workspace-monitor.js') + '\n',
        readAsset('workspace-refresh.js') + '\n',
        '<style id="research-progress">\n' + scalableType(readAsset('research-progress.css')) + '\n</style>\n',
        readAsset('research-progress.js') + '\n',
        readAsset('research-progress-view.js') + '\n',
    ];
    const original = fs.readFileSync(path.join(__dirname, '../compat/render-workspace.cjs'), 'utf8');
    const old = { exports: {} };
    vm.compileFunction(original, ['require', 'module', '__dirname'])(createRequire(file), old, app);
    for (const options of [
        {},
        { legacyInterface: true },
        { writingDraftScope: 'a_b-c', localChatSpeech: true },
        { writingDraftScope: '<unsafe>' },
    ]) {
        let actual = render(options);
        for (const asset of addedAssets) {
            assert.ok(actual.includes(asset), 'Workspace asset is missing');
            actual = actual.replace(asset, '');
        }
        assert.ok(old.exports(options) === actual, 'Other rendered assets or desktop options changed');
    }
});
