// Generated from app/aurora-tokens.cts by npm run compile.
"use strict";
const themes = Object.freeze({
    light: Object.freeze({
        ink: '#302947', muted: '#625873', canvas: '#f4f0fa', surface: '#ffffff',
        low: '#f4effb', high: '#e6dcf4', border: '#d7cde4', controlBorder: '#8f7ca7',
        accent: '#7350ae', accentDeep: '#5a398c', onAccent: '#ffffff', tint: '#ece2fa',
        success: '#226649', successSurface: '#e3f2e9', warning: '#865310', warningSurface: '#fbf0d7',
        danger: '#af334f', dangerSurface: '#fce8ee', focus: '#6840a0', rail: '#fbf8ff'
    }),
    dark: Object.freeze({
        ink: '#f3effa', muted: '#c7bcd9', canvas: '#171320', surface: '#231c30',
        low: '#2c233c', high: '#3c2d53', border: '#5f4e77', controlBorder: '#9c88b5',
        accent: '#b89ae6', accentDeep: '#d4bcf5', onAccent: '#241b32', tint: '#403054',
        success: '#9dd8bb', successSurface: '#20382f', warning: '#efca84', warningSurface: '#3d311c',
        danger: '#ffadc0', dangerSurface: '#462936', focus: '#dbc3ff', rail: '#241c33'
    })
});
const aliases = Object.freeze({
    'workspace-ink': 'ink', 'workspace-muted': 'muted', 'workspace-canvas': 'canvas',
    'workspace-surface': 'surface', 'workspace-low': 'low', 'workspace-high': 'high',
    'workspace-border': 'border', 'workspace-accent': 'accent', 'workspace-accent-deep': 'accentDeep',
    'workspace-tint': 'tint', 'workspace-success': 'success', 'workspace-rail': 'rail',
    'brand-berry': 'accent', 'brand-rose': 'accent', 'brand-blush': 'tint',
    'brand-slate': 'muted', 'brand-powder': 'high', 'desk-paper': 'surface',
    'desk-ink': 'ink', 'desk-highlight': 'tint', 'studio-status-fill': 'successSurface',
    'studio-status-ink': 'success', 'studio-mid': 'controlBorder', 'studio-stamp': 'accent',
    'studio-warning': 'warning', 'studio-answer': 'ink', 'studio-paperline': 'border'
});
// Preserve the component variables and their declaration order.
const componentAliases = {
    '.archive-center': {
        'archive-panel': 'surface', 'archive-quiet': 'muted', 'archive-line': 'controlBorder', 'archive-emphasis': 'accentDeep',
        'archive-ink': 'ink', 'archive-pale': 'low', 'archive-primary': 'accent', 'archive-hover': 'accentDeep', 'archive-on-primary': 'onAccent', 'archive-selection': 'tint'
    },
    '.file-cabinet, #modal:has(> :is(.cab-version-dialog,.cab-upload-dialog))': {
        'cab-paper': 'surface', 'cab-ink': 'ink', 'cab-quiet': 'muted', 'cab-line': 'controlBorder', 'cab-soft-line': 'border',
        'cab-tint': 'low', 'cab-soft-blue': 'high', 'cab-selected': 'tint', 'cab-blue': 'accent', 'cab-pin': 'accentDeep', 'cab-on-blue': 'onAccent',
        'cab-current-ink': 'success', 'cab-current-surface': 'successSurface', 'cab-amber': 'warningSurface', 'cab-amber-ink': 'warning', 'cab-amber-line': 'warning',
        'cab-lavender': 'tint', 'cab-lavender-hover': 'high', 'cab-lavender-ink': 'accentDeep', 'cab-lavender-line': 'controlBorder'
    },
    '.instrument-studio': {
        'instrument-surface': 'surface', 'instrument-list': 'low', 'instrument-ice': 'tint', 'instrument-line': 'controlBorder', 'instrument-divider': 'border',
        'instrument-ink': 'ink', 'instrument-muted': 'muted', 'instrument-accent': 'accentDeep', 'instrument-blue': 'accent', 'instrument-blue-hover': 'accentDeep',
        'instrument-on-blue': 'onAccent', 'instrument-input': 'surface', 'instrument-notice': 'warningSurface', 'instrument-notice-ink': 'warning',
        'instrument-berry': 'accentDeep', 'instrument-rose': 'tint', 'instrument-rose-edge': 'border', 'instrument-orange': 'accent',
        'instrument-cover-start': 'high', 'instrument-cover-wash': 'low', 'instrument-warm-edge': 'border', 'instrument-warm-surface': 'surface'
    },
    '.publication-workspace': {
        'publication-ink': 'ink', 'publication-muted': 'muted', 'publication-line': 'controlBorder', 'publication-paper': 'surface', 'publication-field': 'low',
        'publication-tint': 'low', 'publication-selected': 'tint', 'publication-rail': 'muted', 'publication-on-blue': 'onAccent', 'publication-blue': 'accent',
        'publication-primary': 'accent', 'publication-primary-text': 'onAccent', 'publication-pink': 'tint', 'publication-ring': 'focus'
    },
    '.activity-log': {
        'journal-ink': 'ink', 'journal-muted': 'muted', 'journal-line': 'controlBorder', 'journal-border': 'border', 'journal-paper': 'surface', 'journal-field': 'low',
        'journal-row': 'low', 'journal-selected': 'tint', 'journal-accent': 'accentDeep', 'journal-clock': 'tint', 'journal-clock-ink': 'accentDeep',
        'journal-primary': 'accent', 'journal-primary-ink': 'onAccent', 'journal-ring': 'focus'
    },
    '.research-gantt': {
        'gantt-ink': 'ink', 'gantt-muted': 'muted', 'gantt-line': 'controlBorder', 'gantt-sheet': 'surface', 'gantt-axis': 'tint', 'gantt-label': 'low',
        'gantt-secondary': 'high', 'gantt-chip': 'tint', 'gantt-chip-ink': 'accentDeep', 'gantt-action': 'accent', 'gantt-on-action': 'onAccent',
        'gantt-bar-ink': 'ink', 'gantt-ready': 'tint', 'gantt-done': 'successSurface', 'gantt-waiting': 'warningSurface', 'gantt-urgent': 'dangerSurface',
        'gantt-late-ink': 'danger', 'gantt-active': 'tint', 'gantt-focus': 'focus'
    },
    '.conversation-workspace, .conversation-workspace:has(> .research-voice-panel)': {
        'chat-line': 'controlBorder', 'chat-surface': 'surface', 'chat-rail': 'low', 'chat-head': 'tint', 'chat-faint': 'high', 'chat-soft': 'low',
        'chat-note': 'successSurface', 'chat-muted': 'muted', 'chat-ink': 'ink', 'chat-pen': 'accentDeep', 'chat-action': 'accent', 'chat-hover': 'accentDeep'
    },
    '.research-voice-panel': {
        'voice-paper': 'surface', 'voice-ink': 'ink', 'voice-muted': 'muted', 'voice-dim': 'muted', 'voice-edge': 'border', 'voice-lilac': 'tint', 'voice-talk': 'success'
    },
    '.statistics-workspace.statistics-studio': {
        'stats-surface': 'surface', 'stats-tint': 'low', 'stats-border': 'controlBorder', 'stats-ink': 'ink', 'stats-muted': 'muted',
        'stats-blue': 'accent', 'stats-active': 'tint', 'stats-active-ink': 'accentDeep'
    }
};
function themeCSS() {
    const declarations = (theme) => Object.entries(theme).map(([key, value]) => `--aurora-${key}:${value};`).join('\n');
    return `:root,html[data-theme]{${declarations(themes.light)}\n` +
        Object.entries(aliases).map(([key, value]) => `--${key}:var(--aurora-${value});`).join('\n') +
        '\n--aurora-font:"Segoe UI",Tahoma,Arial,sans-serif;--aurora-writing-font:Georgia,"Times New Roman",serif;' +
        '\n--aurora-radius-control:.75rem;--aurora-radius-card:1.25rem;--aurora-radius-dialog:1.5rem;' +
        '\n--aurora-space-1:.25rem;--aurora-space-2:.5rem;--aurora-space-3:.75rem;--aurora-space-4:1rem;--aurora-space-6:1.5rem;' +
        '\n--aurora-shadow:0 8px 28px -19px #30294738;color-scheme:light;}\n' +
        `html[data-theme="dark"]{${declarations(themes.dark)}\n--aurora-shadow:0 8px 28px -19px #00000080;color-scheme:dark;}\n` +
        Object.entries(componentAliases).map(([selector, values]) => `@media screen{html[data-theme] body :is(${selector}){` +
            Object.entries(values).map(([key, value]) => `--${key}:var(--aurora-${value});`).join('\n') + '}}').join('\n');
}
module.exports = { themes, themeCSS };
