// Generated from app/instrument-studio-art.ts by npm run compile.
const bindInstrumentStudioMotion = (() => {
    let preference;
    let override = null;
    function update(art) {
        if (!art)
            return;
        const paused = override ?? preference.matches;
        const label = uiText(paused ? 'הפעלת תנועה' : 'השהיית תנועה');
        art.toggleAttribute('data-paused', paused);
        art.toggleAttribute('data-user-motion', override === false);
        const button = art.querySelector('[data-instrument-motion]');
        button.setAttribute('aria-label', label);
        button.title = label;
    }
    return function bind(root) {
        const art = root?.querySelector('.instrument-art');
        if (!art)
            return;
        if (!preference) {
            preference = window.matchMedia('(prefers-reduced-motion: reduce)');
            preference.addEventListener('change', () => {
                override = null;
                update(document.querySelector('.instrument-studio .instrument-art'));
            });
        }
        art.querySelector('[data-instrument-motion]').addEventListener('click', () => {
            override = !(override ?? preference.matches);
            update(art);
        });
        update(art);
    };
})();
function instrumentStudioArt() {
    const pause = esc(uiText('השהיית תנועה'));
    const use = esc(uiText('אופן השימוש'));
    return `<div class="instrument-art">
    <span class="instrument-orbit" aria-hidden="true"><span class="instrument-satellite"></span></span>
    <span class="instrument-orbit instrument-orbit-outer" aria-hidden="true"></span>
    <button type="button" class="instrument-use-toggle" data-instrument-use aria-expanded="false" aria-controls="instrument-use">
      <span class="instrument-use-icon" aria-hidden="true"><i></i><i></i><i></i></span>
      <span>${use}</span><span class="instrument-use-arrow" aria-hidden="true">⌄</span>
    </button>

    <button type="button" class="instrument-motion-toggle" data-instrument-motion aria-label="${pause}" title="${pause}">
      <svg class="instrument-motion-pause" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" aria-hidden="true"><path d="M9 5v14m6-14v14"/></svg>
      <svg class="instrument-motion-play" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 11 7-11 7z"/></svg>
    </button>
  </div>`;
}
