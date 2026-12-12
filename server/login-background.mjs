// Generated from server/login-background.mts by npm run compile.
export const loginBackgroundMarkup = `<div class="login-background" aria-hidden="true">
  <video id="login-background-video" autoplay muted loop playsinline preload="none" poster="/media/login-bg.jpg" data-src="/media/login-bg.mp4" tabindex="-1" disablepictureinpicture></video>
</div>`;
export const loginBackgroundStyle = `
body.login-video-page { background:#eff3f8; }
:root[data-theme="dark"] body.login-video-page { background:#172031; }
.login-background {
  position:fixed; inset:0; z-index:-1; pointer-events:none;
  background:#eff3f8 url('/media/login-bg.jpg') center / cover no-repeat;
}
.login-background video {
  position:fixed; inset:0; width:100%; height:100%; object-fit:cover; z-index:-1;
}
.login-background::after {
  content:""; position:absolute; inset:0; background:rgba(255,255,255,.38);
}
:root[data-theme="dark"] .login-background::after { background:rgba(14,25,43,.86); }
html[data-entrance] .login-background { display:none; }
`;
export function startLoginBackground() {
    const video = document.querySelector('#login-background-video');
    if (!video)
        return;
    const root = document.documentElement;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const connection = navigator
        .connection;
    video.defaultMuted = video.muted = true;
    video.volume = 0;
    function updatePlayback() {
        if (document.hidden ||
            root.hasAttribute('data-entrance') ||
            reducedMotion.matches ||
            connection?.saveData) {
            video.pause();
            return;
        }
        if (!video.hasAttribute('src'))
            video.src = video.dataset.src;
        video.play().catch(() => { });
    }
    document.addEventListener('visibilitychange', updatePlayback);
    reducedMotion.addEventListener('change', updatePlayback);
    connection?.addEventListener('change', updatePlayback);
    new MutationObserver(updatePlayback).observe(root, {
        attributes: true,
        attributeFilter: ['data-entrance'],
    });
    video.addEventListener('error', () => {
        video.hidden = true;
    });
    window.addEventListener('pagehide', () => video.pause());
    window.addEventListener('pageshow', updatePlayback);
    updatePlayback();
}
