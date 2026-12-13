// Generated from server/research-entrance.mts by npm run compile.
export function entranceMarkup(mark, localized) {
    return `<dialog id="entrance" aria-labelledby="entrance-name">
  <div class="entrance-bar"><div class="brand" id="entrance-name">${mark}${localized('brand')}</div><button type="button" data-skip autofocus>${localized('skipFilm')}</button></div>
  <div class="entrance-stage"><svg width="0" height="0" class="entrance-grade" aria-hidden="true"><defs><filter id="entrance-palette" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="table" tableValues=".125 .259 .443 .667 .890 .965 1"/><feFuncG type="table" tableValues=".173 .329 .522 .749 .584 .694 .945"/><feFuncB type="table" tableValues=".259 .447 .659 .855 .686 .808 .969"/></feComponentTransfer></filter></defs></svg>
    <div class="entrance-film"><video playsinline preload="none" data-src="/media/research-space-loop.mp4" data-poster="/media/research-space-poster.webp" aria-hidden="true"></video><div class="entrance-title" aria-label="אטלס המחקר, Research Atlas"><span dir="rtl" data-origin="right">אטלס המחקר</span><span dir="ltr" data-origin="left">Research Atlas</span></div></div>
  </div>
</dialog>`;
}
export function startEntrance() {
    const screen = document.querySelector('#entrance');
    const opener = document.querySelector('[data-play-entrance]');
    if (!opener || !screen)
        return;
    if (!screen.showModal) {
        opener.hidden = true;
        return;
    }
    const video = screen.querySelector('video');
    let stopTitle;
    let attempt = 0;
    function closeFilm() {
        if (screen.open)
            screen.close();
    }
    function playClip(current) {
        video.play().catch((error) => {
            if (!screen.open || current !== attempt)
                return;
            if (error.name === 'NotAllowedError' && !video.muted) {
                video.muted = true;
                playClip(current);
            }
            else {
                closeFilm();
            }
        });
    }
    opener.addEventListener('click', () => {
        if (screen.open || stopTitle)
            return;
        screen.showModal();
        stopTitle = mountEntranceTitle(screen, video);
        video.muted = false;
        video.volume = 1;
        video.poster = video.dataset.poster;
        video.src = video.dataset.src;
        playClip(++attempt);
    });
    screen.querySelector('[data-skip]').addEventListener('click', closeFilm);
    video.addEventListener('ended', closeFilm);
    video.addEventListener('error', closeFilm);
    screen.addEventListener('close', () => {
        stopTitle?.();
        stopTitle = undefined;
        video.pause();
        video.removeAttribute('src');
        video.removeAttribute('poster');
        video.load();
        opener.focus({ preventScroll: true });
    });
}
