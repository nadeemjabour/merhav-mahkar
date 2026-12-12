// Generated from server/research-entrance.mts by npm run compile.
export function entranceMarkup(mark, localized) {
    return `<section id="entrance" aria-labelledby="entrance-name">
  <div class="entrance-bar"><div class="brand" id="entrance-name">${mark}${localized('brand')}</div><button type="button" data-skip>${localized('skipFilm')}</button></div>
  <div class="entrance-stage"><svg width="0" height="0" class="entrance-grade" aria-hidden="true"><defs><filter id="entrance-palette" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="table" tableValues=".125 .259 .443 .667 .890 .965 1"/><feFuncG type="table" tableValues=".173 .329 .522 .749 .584 .694 .945"/><feFuncB type="table" tableValues=".259 .447 .659 .855 .686 .808 .969"/></feComponentTransfer></filter></defs></svg>
    <div class="entrance-film"><video playsinline preload="none" data-src="/media/research-space-loop.mp4" poster="/media/research-space-poster.webp" aria-hidden="true"></video><div class="entrance-title" aria-label="אטלס המחקר, Research Atlas"><span dir="rtl" data-origin="right">אטלס המחקר</span><span dir="ltr" data-origin="left">Research Atlas</span></div></div>
  </div>
</section>`;
}
export function startEntrance() {
    const screen = document.querySelector('#entrance');
    if (!screen)
        return;
    const video = screen.querySelector('video');
    const skip = screen.querySelector('[data-skip]');
    const login = document.querySelector('.shell');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const stopTitle = mountEntranceTitle(screen, video);
    let closed = false;
    let ending = false;
    let playerTimer;
    let endingTimer;
    let playbackFrame = 0;
    let attempt = 0;
    function finish() {
        if (closed)
            return;
        closed = true;
        clearTimeout(playerTimer);
        clearTimeout(endingTimer);
        cancelAnimationFrame(playbackFrame);
        stopTitle();
        video.pause();
        video.removeAttribute('src');
        video.load();
        screen.remove();
        delete document.documentElement.dataset.entrance;
        login.inert = false;
        const heading = document.querySelector('.paper h1');
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
    }
    function endFilm() {
        if (closed || ending)
            return;
        ending = true;
        clearTimeout(playerTimer);
        cancelAnimationFrame(playbackFrame);
        stopTitle();
        endingTimer = setTimeout(() => {
            if (closed)
                return;
            login.inert = true;
            screen.inert = true;
            document.documentElement.dataset.entrance = 'leaving';
            endingTimer = setTimeout(finish, reduced.matches ? 180 : 1100);
        }, 1600);
    }
    function waitForMedia() {
        clearTimeout(playerTimer);
        playerTimer = setTimeout(finish, 15000);
    }
    function playClip() {
        if (closed || ending)
            return;
        const current = ++attempt;
        if (!video.hasAttribute('src'))
            video.src = video.dataset.src;
        if (video.paused)
            waitForMedia();
        video.play().catch((error) => {
            if (closed || ending || current !== attempt)
                return;
            if (error.name === 'NotAllowedError') {
                if (!video.muted) {
                    video.muted = true;
                    playClip();
                    return;
                }
                finish();
            }
            else if (error.name !== 'AbortError')
                finish();
        });
    }
    function updateVolume() {
        if (closed || video.muted || !Number.isFinite(video.duration) || video.duration <= 0)
            return;
        const volume = Math.min(1, Math.max(0, video.duration - video.currentTime) / 0.8);
        if (Math.abs(video.volume - volume) > 0.002)
            video.volume = volume;
    }
    function tickPlayback() {
        updateVolume();
        if (!closed && !video.paused && !video.ended)
            playbackFrame = requestAnimationFrame(tickPlayback);
    }
    video.defaultMuted = false;
    video.muted = false;
    video.volume = 1;
    skip.addEventListener('click', finish);
    video.addEventListener('playing', () => {
        clearTimeout(playerTimer);
        cancelAnimationFrame(playbackFrame);
        playbackFrame = requestAnimationFrame(tickPlayback);
    });
    video.addEventListener('pause', () => {
        clearTimeout(playerTimer);
        cancelAnimationFrame(playbackFrame);
        updateVolume();
    });
    video.addEventListener('timeupdate', updateVolume);
    video.addEventListener('seeked', updateVolume);
    video.addEventListener('loadedmetadata', updateVolume);
    video.addEventListener('ended', endFilm, { once: true });
    video.addEventListener('waiting', () => {
        if (!video.paused)
            waitForMedia();
    });
    video.addEventListener('error', () => {
        if (video.error && !ending)
            finish();
    });
    screen.addEventListener('keydown', (event) => {
        if (event.key === 'Escape')
            finish();
    });
    if (reduced.matches)
        finish();
    else
        playClip();
}
