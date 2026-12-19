import assert from 'node:assert/strict';
import type { Page } from 'playwright';

// Measure rendered sRGB colors after the cascade, including transparent inactive tabs.
// For controls on gradients, compare against their base surface token.
export async function checkTabContrast(page: Page, label: string) {
  const result = await page.evaluate(() => {
    const groups = [
      '.materials-navigation nav', '.workspace-project-tabs', '.source-reading-tabs',
      '.task-view-switch', '.activity-view-switch', '.gantt-mode', '.analysis-track-switch',
      '.chat-rail-modes', '.gallery-switch', '.statistics-studio-steps', '.analysis-result-tabs',
      '.analysis-planner .steps', '.login-methods',
    ];
    const problems: string[] = [];
    function luminance(css: string) {
      const [r,g,b] = (css.match(/[\d.]+/g) || []).map(n => {
        const c = Number(n)/255;
        return c <= 0.04045 ? c/12.92 : ((c+0.055)/1.055)**2.4;
      });
      return .2126*r + .7152*g + .0722*b;
    }
    function contrast(a: string, b: string) {
      const x = luminance(a), y = luminance(b);
      return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
    }
    function surface(node: Element | null): string {
      if (!node) throw Error('Missing opaque background behind a tab');
      const color = getComputedStyle(node).backgroundColor;
      return color === 'rgba(0, 0, 0, 0)' ? surface(node.parentElement) : color;
    }
    const active = '.active,[aria-current=page],[aria-current=step],[aria-pressed=true]';
    const buttons = document.querySelectorAll<HTMLButtonElement>([
      ...groups.map(group => group+' > button'), '#nav button', '.spectral-step',
      '.source-status-filters button', '.agenda-periods [data-agenda-period]',
      '#study-picker .study-results button', '#app .study-trigger',
    ].join(','));
    let count = 0, min = 21;
    for (const button of buttons) {
      if (button.disabled || !button.getClientRects().length) continue;
      const group = button.parentElement!;
      const name = group.className || group.id;
      const fill = surface(button);
      for (const node of [button,...button.querySelectorAll('span,strong,small')]) {
        if (!node.getClientRects().length || getComputedStyle(node).visibility !== 'visible') continue;
        const color = getComputedStyle(node).color;
        const bg = surface(node);
        const ratio = contrast(color, bg);
        if (!(ratio >= 4.5)) problems.push(name+' text '+color+' on '+bg);
        min = Math.min(min,ratio);
      }
      if (!group.matches('.login-methods') && group.matches(groups.join(',')) && !button.matches(active)) {
        if (contrast(fill, surface(group.parentElement)) < 1.5) problems.push(name+' inactive tab '+fill+' blends into '+surface(group.parentElement));
      }
      if (button.matches(active)) {
        const panel = surface(group);
        if (!(contrast(fill,panel) >= 3)) problems.push(name+' selection '+fill+' on '+panel);
        if (button.closest('.study-results')) {
          if (!button.querySelector(':scope > svg')) problems.push('Missing current study mark');
        } else if (!button.matches('.spectral-step')) {
          const style = getComputedStyle(button);
          // The first layer may have a responsive width such as min(38%, 37.6px).
          const dimension = button.closest('#nav') ? /^([\d.]+)px / : / ([\d.]+)px(?:,|$)/;
          const thickness = Number(style.backgroundSize.match(dimension)?.[1]);
          if (style.backgroundImage === 'none' || !(thickness >= 3)) problems.push(name+' missing or thin mark');
        }
      }
      count++;
    }
    // Check the small active-study caption and utility glyphs on the indigo rail as well.
    const utilities = document.querySelectorAll(
      '#workspace-sidebar :is(.workspace-project > span,.study-trigger,.studio-icon,.sidebar-brand h2,#workspace-logout,#workspace-rail-pin,#workspace-nav-toggle)',
    );
    for (const control of utilities) {
      const style = getComputedStyle(control);
      if (!control.getClientRects().length || style.visibility !== 'visible') continue;
      const ratio = contrast(style.color,surface(control));
      if (!(ratio >= 4.5)) problems.push('sidebar '+(control.id || control.className)+' '+style.color+' on '+surface(control));
      min = Math.min(min,ratio);
    }
    return {problems, count, min};
  });
  assert.deepEqual(result.problems, [], label+' '+result.problems.join(', '));
  return result;
}
