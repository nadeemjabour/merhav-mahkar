// Generated from app/render-workspace.cts by npm run compile.
"use strict";
const fs = require('node:fs');
const path = require('node:path');
const scalableType = require('./scalable-type.cjs');
const read = (name) => fs.readFileSync(path.join(__dirname, name), 'utf8');
module.exports = function renderWorkspace({ legacyInterface = false, writingDraftScope = '', approvalAccount = '', localChatSpeech = false, assets = undefined, } = {}) {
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
    const interviewScripts = [
        'qualitative-interviews.js',
        'qualitative-coding.js',
        'qualitative-categories.js',
        'qualitative-themes.js',
        'qualitative-reports.js',
    ].map(read);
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
    ].map(read);
    const qualitativeSetup = 'const QualitativeSetup = (() => {\n' +
        'const module = {exports:{}};\n' +
        read('qualitative-setup.cjs') +
        '\nreturn module.exports;\n})();';
    const transcriptReview = 'const TranscriptReview = (() => {\n' +
        'const module = {exports:{}};\n' +
        read('transcript-review.cjs') +
        '\nreturn module.exports;\n})();';
    const reviewHelpers = [
        transcriptReview,
        'const CategoryMatrix = (() => {\nconst module = {exports:{}};\n' +
            read('category-matrix.cjs') + '\nreturn module.exports;\n})();',
        'const ThemeReview = (() => {\nconst module = {exports:{}};\n' +
            read('theme-evidence.cjs') + '\nreturn module.exports;\n})();',
        'const ReportModel = (() => {\nconst module = {exports:{}};\n' +
            read('report-model.cjs') + '\nreturn module.exports;\n})();',
    ];
    const statistics = [statisticsEngine, read('statistics-guided-analysis.js')];
    const runtime = [
        qualitativeSetup,
        ...(assets ? [] : reviewHelpers),
        ...featureScripts,
        ...(assets ? [] : [...interviewScripts, ...statistics]),
        ...[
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
        if (illustrations[name] && css.includes(illustrations[name][0])) {
            const [marker, file] = illustrations[name];
            const illustration = fs.readFileSync(path.join(__dirname, 'media', file));
            css = css.replace(marker, assets
                ? assets.emit(file.replace('.webp', ''), 'webp', illustration)
                : 'data:image/webp;base64,' + illustration.toString('base64'));
        }
        return '<style id="' + name.replace('.css', '') + '">\n' + scalableType(css) + '\n</style>';
    });
    styles.push('<style id="aurora-tokens">\n' + scalableType(require('./aurora-tokens.cjs').themeCSS()) + '\n</style>', '<style id="aurora-system">\n' + scalableType(read('aurora-system.css')) + '\n</style>');
    const preferenceScripts = ['studio-core-locales.js', 'studio-module-locales.js', 'studio-preferences.js'];
    const preferences = preferenceScripts.map((name) => '<script id="' + name.replace('.js', '') + '">\n' + read(name) + '\n</script>');
    const studio = [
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
    ].map(read).join('\n');
    if (assets) {
        // This build runs before any request or account exists. Only application
        // code, styles and artwork may ever enter these immutable files.
        const css = assets.emit('workspace', 'css', [
            scalableType(read('workspace-base.css')),
            ...styles.map(tag => tag.slice(tag.indexOf('>') + 1, tag.lastIndexOf('</style>'))),
        ].join('\n'));
        const main = assets.emit('workspace', 'js', [
            ...preferenceScripts.map(read),
            assets.hostedScript(runtime.replace(scriptMarker, () => studio)),
        ].join('\n'));
        const quantitative = assets.emit('statistics', 'js', [...statistics, assets.analysisUi].join('\n'));
        const qualitative = assets.emit('qualitative', 'js', [...reviewHelpers, ...interviewScripts].join('\n'));
        const opening = read('workspace-opening.js');
        if (/<\/script/i.test(opening))
            throw Error('Invalid startup script');
        const head = [
            `<script data-scope="__PAGE_SCOPE__" data-statistics="${quantitative}" data-qualitative="${qualitative}">${opening}</script>`,
            `<link rel="stylesheet" href="${css}" data-startup>`,
            `<link rel="preload" as="script" href="${main}">`,
        ].join('\n');
        return template.replace('<style>' + baseStyleMarker + '</style>', () => head)
            .replace(headMarker, '').replace('<script>' + runtimeMarker + '</script>', `<script src="${main}" data-startup></script>`);
    }
    return html
        .replace('<body>', '<body' +
        (legacyInterface ? ' data-legacy-interface' : '') +
        (/^[\w-]{43}$/.test(approvalAccount) ? ' data-q0-account="' + approvalAccount + '"' : '') +
        (localChatSpeech ? ' data-local-chat-speech' : '') +
        (/^[\w-]+$/.test(writingDraftScope) ? ' data-writing-draft-scope="' + writingDraftScope + '"' : '') +
        '>')
        .replace(headMarker, () => [...styles, ...preferences].join('\n'))
        .replace(scriptMarker, () => studio);
};
