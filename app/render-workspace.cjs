// Generated from app/render-workspace.cts by npm run compile.
"use strict";
const fs = require('node:fs');
const path = require('node:path');
const scalableType = require('./scalable-type.cjs');
const read = (name) => fs.readFileSync(path.join(__dirname, name), 'utf8');
module.exports = function renderWorkspace({ legacyInterface = false, writingDraftScope = '', approvalAccount = '', localChatSpeech = false, } = {}) {
    const template = read('index.html');
    const baseStyleMarker = '/* workspace-base */';
    const runtimeMarker = '/* workspace-runtime */';
    const headMarker = '<!-- workspace-theme -->';
    const scriptMarker = '/* workspace-studio */';
    if (![baseStyleMarker, runtimeMarker, headMarker].every((marker) => template.includes(marker))) {
        throw new Error('Missing research workspace asset marker');
    }
    // The classic browser script keeps the inline controls and shared bindings working.
    const statisticsEngine = 'const StatisticsEngine = (() => {\n' +
        'const module = {exports:{}};\n' +
        read('statistics-engine.cjs') +
        '\nreturn module.exports;\n})();';
    const featureScripts = [
        'research-progress.js',
        'workspace-monitor.js',
        'workspace-refresh.js',
        'workspace-core.js',
        'workspace-messages.js',
        'study-picker.js',
        'materials-library.js',
        'workspace-views.js',
        'views/dashboard.js',
        'views/papers.js',
        'views/tasks.js',
        'views/files.js',
        'views/activity.js',
        'views/settings.js',
        'views/chat.js',
        'views/opportunities.js',
        'views/sources.js',
        'workspace-workflows.js',
        'publication-opportunities.js',
        'chapter-workflow.js',
        'chapter-writing-view.js',
        'chapter-writing.js',
        'dashboard-workflow.js',
        'task-workflow.js',
        'file-workflow.js',
        'activity-calendar.js',
        'research-chat-voice.js',
        'research-voice-sculpture.js',
        'research-voice-playback.js',
        'research-planner.js',
        'analysis-planner-page.js',
        'questionnaire-workflow.js',
        'statistics-studio.js',
        'statistics-workspace.js',
        'data-analysis.js',
        'qualitative-workspace.js',
        'qualitative-interviews.js',
        'qualitative-coding.js',
        'qualitative-categories.js',
        'qualitative-themes.js',
        'qualitative-reports.js',
    ].map(read);
    const qualitativeSetup = 'const QualitativeSetup = (() => {\n' +
        'const module = {exports:{}};\n' +
        read('qualitative-setup.cjs') +
        '\nreturn module.exports;\n})();';
    const transcriptReview = 'const TranscriptReview = (() => {\n' +
        'const module = {exports:{}};\n' +
        read('transcript-review.cjs') +
        '\nreturn module.exports;\n})();';
    const runtime = [
        qualitativeSetup,
        transcriptReview,
        'const CategoryMatrix = (() => {\nconst module = {exports:{}};\n' +
            read('category-matrix.cjs') + '\nreturn module.exports;\n})();',
        'const ThemeReview = (() => {\nconst module = {exports:{}};\n' +
            read('theme-evidence.cjs') + '\nreturn module.exports;\n})();',
        'const ReportModel = (() => {\nconst module = {exports:{}};\n' +
            read('report-model.cjs') + '\nreturn module.exports;\n})();',
        ...featureScripts,
        statisticsEngine,
        ...[
            'statistics-guided-analysis.js',
            'instrument-studio-art.js',
            'instrument-registry.js',
            'workspace-startup.js',
        ].map(read),
    ].join('\n');
    if (!runtime.includes(scriptMarker)) {
        throw new Error('Missing research workspace asset marker');
    }
    const html = template
        .replace(baseStyleMarker, () => read('workspace-base.css'))
        .replace(runtimeMarker, () => runtime)
        .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, scalableType);
    const illustrations = {
        'instrument-studio.css': ['__INSTRUMENT_OBJECT_URL__', 'instrument-glass-clipboard.webp'],
        'statistics-studio.css': ['__STATISTICS_PLANET_URL__', 'statistics-planet.webp'],
    };
    const styles = [
        'workspace-theme.css',
        'studio-design.css',
        'studio-chrome.css',
        'research-gallery.css',
        'research-chat.css',
        'dashboard-desk.css',
        'file-cabinet.css',
        'backup-center.css',
        'task-workbench.css',
        'task-agenda.css',
        'research-gantt.css',
        'research-sections.css',
        'research-sources.css',
        'instrument-studio.css',
        'dashboard-orbit.css',
        'research-progress.css',
        'statistics-studio.css',
        'workspace-publications-activity.css',
        'workspace-page.css',
        'research-overview.css',
        'chapter-writing.css',
        'orbital-library.css',
        'materials-library.css',
        'study-picker.css',
        'analysis-planner.css',
        'publication-orbit.css',
        'activity-log.css',
        'data-analysis.css',
        'qualitative-workspace.css',
        'qualitative-interviews.css',
        'qualitative-coding.css',
        'qualitative-categories.css',
        'qualitative-themes.css',
        'qualitative-reports.css',
        'spectral-sidebar.css',
        'research-voice-sculpture.css',
    ].map((name) => {
        let css = read(name);
        if (illustrations[name]) {
            const [marker, file] = illustrations[name];
            const illustration = fs.readFileSync(path.join(__dirname, 'media', file)).toString('base64');
            css = css.replace(marker, 'data:image/webp;base64,' + illustration);
        }
        return '<style id="' + name.replace('.css', '') + '">\n' + scalableType(css) + '\n</style>';
    });
    styles.push('<style id="aurora-tokens">\n' + scalableType(require('./aurora-tokens.cjs').themeCSS()) + '\n</style>', '<style id="aurora-system">\n' + scalableType(read('aurora-system.css')) + '\n</style>');
    const preferences = ['studio-core-locales.js', 'studio-module-locales.js', 'studio-preferences.js'].map((name) => '<script id="' + name.replace('.js', '') + '">\n' + read(name) + '\n</script>');
    return html
        .replace('<body>', '<body' +
        (legacyInterface ? ' data-legacy-interface' : '') +
        (/^[\w-]{43}$/.test(approvalAccount) ? ' data-q0-account="' + approvalAccount + '"' : '') +
        (localChatSpeech ? ' data-local-chat-speech' : '') +
        (/^[\w-]+$/.test(writingDraftScope) ? ' data-writing-draft-scope="' + writingDraftScope + '"' : '') +
        '>')
        .replace(headMarker, () => [...styles, ...preferences].join('\n'))
        .replace(scriptMarker, () => [
        'aurora-studio.js',
        'studio-visuals.js',
        'workspace-page-art.js',
        'workspace-page.js',
        'research-gallery.js',
        'research-chat-ui.js',
        'dashboard-desk.js',
        'research-progress-view.js',
        'dashboard-orbit.js',
        'file-cabinet.js',
        'backup-center.js',
        'task-priority.js',
        'task-agenda.js',
        'task-workbench.js',
        'research-gantt.js',
        'research-sections.js',
    ]
        .map(read)
        .join('\n'));
};
