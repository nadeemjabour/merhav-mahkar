import current = require('../../app/aurora-tokens.cjs');
import original = require('../../compat/aurora-tokens.cjs');

const previousSurface: typeof original = current;
const currentSurface: typeof current = original;
const css: string = current.themeCSS();
void previousSurface; void currentSurface; void css;

// @ts-expect-error The light palette is immutable.
current.themes.light.ink = '#ffffff';
// @ts-expect-error There is no third theme.
current.themes.extra;
// @ts-expect-error The original dark palette is immutable too.
original.themes.dark.ink = '#ffffff';
