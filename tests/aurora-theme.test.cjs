// Generated from tests/aurora-theme.test.cts by npm run compile.
'use strict';
Object.defineProperty(exports, "__esModule", { value: true });
const test = require('node:test');
const assert = require('node:assert/strict');
const { themes } = require('../app/aurora-tokens.cjs');
function luminance(hex) {
    const channels = hex
        .slice(1)
        .match(/../g)
        .map((channel) => parseInt(channel, 16) / 255)
        .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
    return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}
function contrast(a, b) {
    const pair = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (pair[0] + 0.05) / (pair[1] + 0.05);
}
for (const [name, theme] of Object.entries(themes)) {
    test('Aurora ' + name + ' semantic text/feedback colors meet normal text contrast', () => {
        for (const value of Object.values(theme))
            assert.match(value, /^#[a-f\d]{6}$/i);
        const pairs = [
            ...[
                'canvas',
                'surface',
                'low',
                'high',
                'tint',
                'successSurface',
                'warningSurface',
                'dangerSurface',
                'rail',
            ].map((background) => ['ink', background]),
            ...['surface', 'low', 'canvas', 'rail'].map((background) => ['muted', background]),
            ['accentDeep', 'surface'],
            ['accentDeep', 'low'],
            ['accentDeep', 'tint'],
            ['onAccent', 'accent'],
            ['success', 'successSurface'],
            ['warning', 'warningSurface'],
            ['danger', 'dangerSurface'],
        ];
        for (const [foreground, background] of pairs) {
            const ratio = contrast(theme[foreground], theme[background]);
            assert.ok(ratio >= 4.5, `${name} ${foreground}/${background}: ${ratio.toFixed(2)} < 4.5`);
        }
    });
    test('Aurora ' + name + ' control boundaries and focus indicators meet 3:1 contrast', () => {
        for (const [foreground, background] of [
            ['controlBorder', 'surface'],
            ['accentDeep', 'high'],
            ['focus', 'surface'],
            ['focus', 'low'],
            ['focus', 'canvas'],
            ['focus', 'rail'],
        ]) {
            const ratio = contrast(theme[foreground], theme[background]);
            assert.ok(ratio >= 3, `${name} ${foreground}/${background}: ${ratio.toFixed(2)} < 3`);
        }
    });
}
test('Aurora preserves the full M04 cascade, aliases and immutable palettes', () => {
    const original = require('../compat/aurora-tokens.cjs');
    const current = require('../app/aurora-tokens.cjs');
    assert.deepStrictEqual(Object.keys(current), Object.keys(original));
    assert.deepStrictEqual(current.themes, original.themes);
    assert.ok(Object.isFrozen(current.themes));
    for (const theme of Object.values(current.themes))
        assert.ok(Object.isFrozen(theme));
    assert.equal(current.themeCSS(), original.themeCSS());
    assert.ok(require('../app/render-workspace.cjs')().includes(original.themeCSS()));
});
