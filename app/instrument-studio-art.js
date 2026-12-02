const bindInstrumentStudioMotion = (() => {
  let preference;
  let override = null;

  function update(art) {
    if (!art) return;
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
    if (!art) return;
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
  const orbit = name => `<div class="instrument-orbit${name}"><div class="instrument-orbit-turn"><span class="instrument-moon"></span></div></div>`;
  const pause = esc(uiText('השהיית תנועה'));
  return `<div class="instrument-art">
    <div class="instrument-orbit-stage" aria-hidden="true">
      <span class="instrument-object"></span>${orbit('')}${orbit(' instrument-orbit-outer')}
    </div>
    <button type="button" class="instrument-motion-toggle" data-instrument-motion aria-label="${pause}" title="${pause}">
      <svg class="instrument-motion-pause" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" aria-hidden="true"><path d="M9 5v14m6-14v14"/></svg>
      <svg class="instrument-motion-play" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 11 7-11 7z"/></svg>
    </button>
  </div>`;
}
