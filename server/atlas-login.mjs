// Generated from server/atlas-login.mts by npm run compile.
/// <reference lib="dom" />
// Only the anonymous Atlas screen uses these assets. No external font or player.
export const atlasStyle = `
@font-face{font-family:Heebo;src:url(/media/atlas-heebo.woff) format('woff');font-weight:100 900;font-display:swap}
:root{--ink:#1d2244;--purple:#5649bf;--primary:#5753ab;--paper:#fff;--edge:#c9ccdf;--muted:#5e6582;--error:#ab254b}
:root[data-theme=dark]{color-scheme:dark;--ink:#f1f1ff;--purple:#c4bcff;--paper:#191d32;--edge:#656d8e;--muted:#bac2df;--error:#ff9cbb}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font:16px Heebo,Arial,sans-serif}
button,select,input{font:inherit;color:inherit}
button,select{cursor:pointer}
button{border:0;background:none;display:inline-flex;align-items:center;justify-content:center;gap:9px;padding:0}
button:hover{filter:brightness(.93)}
button:focus-visible,select:focus-visible{outline:3px solid #e85a99;outline-offset:3px}
svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round;stroke-width:1.7;flex-shrink:0}
.screen{display:grid;grid-template-columns:58% 42%;grid-template-rows:auto 1fr auto;direction:ltr}
header{display:flex;justify-content:space-between;align-items:center;padding:36px 8.3% 0;grid-column:2;grid-row:1}
.brand{display:flex;align-items:center;gap:8px}
.brand svg{width:56px;height:53px;overflow:visible}
.word{display:flex;flex-direction:column;text-align:center;line-height:1.18;font-size:23px;letter-spacing:-.65px;font-weight:800;white-space:nowrap}
.word small{font:700 10px Heebo;letter-spacing:2.35px;color:#60658a;margin-top:3px}
.lang{font-size:15px;display:flex;align-items:center;gap:7px;color:#424969;position:relative;font-weight:500;height:40px}
.lang svg{width:18px}
.lang svg:last-of-type{width:15px}
.lang select{position:absolute;inset:0;opacity:0;width:100%}
.lang:focus-within{outline:2px solid #9685e3;border-radius:8px}
.visual{position:relative;isolation:isolate;background:#d8def7;grid-column:1;grid-row:1/4;overflow:hidden}
.visual video.loading{opacity:0}
.visual canvas,.stars{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.visual video,.visual img{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:100%;height:auto;display:block;aspect-ratio:16/9;object-fit:contain}
.stars{stroke:white;stroke-width:1;opacity:.72}
main{grid-column:2;grid-row:2;align-self:center;justify-self:center;width:min(75%,398px);padding:24px 0;}
h1{font-size:40px;letter-spacing:-1.2px;margin:0;line-height:1.25;font-weight:800}
.lead{color:#656b87;font-size:17px;margin:7px 0 30px;line-height:1.5}
.field{display:block;font-weight:600;font-size:15px;margin:0 0 17px}
.box{display:flex;gap:11px;align-items:center;padding:0 16px;min-height:54px;border:1px solid #c9ccdf;border-radius:13px;margin-top:7px;box-shadow:0 2px 4px #31336b05;color:#8589a3;font-weight:400;font-size:16px}
.box svg{color:#797e9a}
.primary,.secondary{font-size:17px;min-height:54px;border-radius:13px;width:100%;font-weight:600;position:relative}
.primary{background-image:linear-gradient(110deg,#5143b1,#6355cb);color:white;box-shadow:0 6px 16px -6px #4531b762}
.primary svg{position:absolute;inset-inline-end:19px;width:21px}
.secondary{border:1px solid var(--edge)}
.divider{display:flex;gap:17px;align-items:center;color:#787f99;font-size:15px;margin:20px 0}
.divider:before,.divider:after{content:'';height:1px;background:#e1e3ee;flex:1}
.signup{text-align:center;color:#636a86;margin-top:29px;font-size:16px}
.signup button{margin-inline-start:5px;color:#5546ba;font-weight:700}
footer{grid-column:2;grid-row:3;display:flex;align-items:center;justify-content:center;gap:7px;color:#717895;font-size:14px;padding:0 0 32px;}
footer svg{width:16px}
[lang=en] main,[lang=en] footer,[lang=en] header{direction:ltr}
[lang=en] .primary svg{transform:rotate(180deg)}
[lang=en] h1{font-size:30px;letter-spacing:-.9px}
[lang=en] .word{font-size:18px}
[lang=en] .word small{display:none}
[lang=ar] .word,[lang=ar] h1{letter-spacing:0}
[hidden]{display:none!important}

.screen{height:auto;min-height:100vh;min-height:100svh;background:var(--paper)}
html[dir=rtl] :is(header,main,footer){direction:rtl}
.visual{background:linear-gradient(120deg,#adb2d4,#bdbedc)}
.visual canvas{filter:blur(14px);transform:scale(1.12)}
.visual video,.visual img{max-height:100%;mask-image:linear-gradient(transparent,#000 10%,#000 93%,transparent)}
.preferences{display:flex;align-items:center;gap:12px}
#theme{height:40px;width:32px}
[data-theme=dark] .moon,[data-theme=light] .sun{display:none}
.lang,.word small,.lead,.signup,footer,#theme,.divider{color:var(--muted)}
.box,.secondary{background:var(--paper);border-color:var(--edge);color:var(--ink)}
.box svg{color:var(--muted)}
.box:focus-within{border-color:var(--purple);box-shadow:0 0 0 3px #9586dc30}
input{width:100%;min-width:0;flex:1;background:none;border:none;color:var(--ink);padding:0;outline:none;font-size:16px;min-height:44px}
input::placeholder{color:var(--muted);opacity:1}
input[type=email]{direction:ltr;text-align:right}
[dir=ltr] input[type=email]{text-align:left}
.password-input{padding-inline-end:6px}
.password-input button{width:42px;height:42px}
#password-toggle[aria-pressed=true] .password-slash{display:none}
a,.signup button{color:var(--purple);font-weight:600}
#forgot-password{display:block;width:fit-content;font-size:14px;margin:-6px 0 16px}
.primary{background-color:var(--primary);padding-inline:40px}
.login-methods{display:grid;grid-template-columns:1fr 54px;column-gap:10px}
.primary,.divider{grid-column:1/-1}
#google-signin{width:100%}
button:disabled{opacity:.65;cursor:wait}
#message{font-size:15px;overflow-wrap:anywhere;text-align:center;line-height:1.45;margin:16px 0 0;color:var(--purple)}
#message:empty{display:none}
#message[data-error=true]{color:var(--error)}
.by-email :is(.password-field,#forgot-password,[data-method=link]),#login:not(.by-email) [data-method=password]{display:none}
.signup button{min-height:32px}
.register :is(#forgot-password,.signup > span,.divider,.secondary){display:none}
#google-signin svg{fill:currentColor;stroke:none}
@media(max-width:1080px) and (min-width:761px){
.screen{grid-template-columns:minmax(0,1fr) 435px}
main{width:84%}
 header{padding-inline:6%}
}
@media(max-width:760px){
.screen{display:flex;flex-direction:column;height:auto}
header{padding:12px 22px 14px}
.brand{gap:4px}
.brand svg{width:43px;height:40px}
.word{font-size:19px}
.word small{font-size:8px;letter-spacing:1.9px}
.lang{font-size:14px}
.visual{flex:none;aspect-ratio:16/9;width:100%}
.stars{display:none}
main{padding:27px 25px 20px;width:100%;margin:auto 0}
h1{font-size:31px}
.lead{font-size:15px;margin:5px 0 20px}
.box,.primary,.secondary{min-height:49px;border-radius:11px}
.primary,.secondary{font-size:16px}
.field{margin-bottom:14px;font-size:14px}
.divider{margin:13px 0;font-size:14px}
.signup{margin-top:20px;font-size:15px}
footer{padding-bottom:13px;font-size:13px}
.box{margin-top:5px}

.screen{min-height:100vh;min-height:100svh}
header{padding-top:max(12px,env(safe-area-inset-top))}
.visual video,.visual img{mask-image:none}
main{max-width:470px}
.login-methods{grid-template-columns:1fr 49px}
footer{padding-bottom:max(14px,env(safe-area-inset-bottom))}
}
/* The caption leaves the figure box so the closing strip can span both columns. */
.screen{--form:42%;--strip:#302d50;--wash:#f3f1fc;--card-edge:#e4e2f4;--orbit:#8f84d8;position:relative;isolation:isolate;grid-template-columns:minmax(0,1fr) var(--form);background:linear-gradient(200deg,var(--paper) 15%,var(--wash) 85%)}
[data-theme=dark] .screen{--strip:#0f1224;--wash:#262a4a;--card-edge:#3a4066;--orbit:#a99df0}
.film-panel{display:contents}
.visual{grid-row:1/3}
.film-panel figcaption{grid-column:1/-1;grid-row:3;padding:17px 24px;padding-right:calc(var(--form) + 24px);background:var(--strip);color:#fff;text-align:center;line-height:1.4}
html[dir=rtl] .film-panel figcaption{direction:rtl}
footer{position:relative;padding:10px 24px;color:#d9d7ee}
.orbits{grid-column:2;grid-row:1/3;position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;fill:none;stroke:var(--orbit);opacity:.32}
.orbits path{vector-effect:non-scaling-stroke;stroke-width:1}
main{width:min(84%,474px);margin:20px 0 28px;padding:34px 38px 30px;background:var(--paper);border:1px solid var(--card-edge);border-radius:24px;box-shadow:0 24px 60px -28px #40338a57}
[data-theme=dark] main{box-shadow:0 24px 60px -28px #000a}
.demo-entry{display:block;text-align:center;padding:12px;border:1px solid var(--purple);border-radius:12px;margin-bottom:18px;color:var(--purple)}
@media(max-width:1080px) and (min-width:761px){
.screen{--form:435px}
main{width:88%;padding-inline:26px}
}
@media(max-height:760px) and (min-width:761px){
header{padding-top:18px}
main{margin:10px 0 14px;padding-block:20px 18px}
.lead{margin-bottom:16px}
.signup{margin-top:16px}
}
@media(max-width:760px){
.orbits{display:none}
main{width:calc(100% - 28px);margin:14px auto 18px;padding:22px 20px 16px;border-radius:20px;position:relative}
.film-panel figcaption{order:1;margin-top:auto;padding:12px 20px 2px;font-size:14px}
footer{order:2;background:var(--strip);padding-top:2px}
}
@media(max-width:380px){
header{padding-inline:14px}
.preferences{gap:5px}
.brand{gap:2px}
.brand svg{width:36px}
.word{font-size:16px}
.word small{font-size:7px}
main{padding:20px 16px 14px}
.primary{font-size:15px}
}
`;
export const atlasMark = `<svg aria-hidden="true" viewBox="0 0 62 55" stroke="none" style="stroke:none"><defs><radialGradient id="orb" cx=".68" cy=".23" r=".85"><stop stop-color="#ffd3ec"/><stop offset=".45" stop-color="#ff81b4"/><stop offset=".8" stop-color="#ed528f"/><stop offset="1" stop-color="#bc4f9e"/></radialGradient></defs><g transform="rotate(-26 31 27)"><ellipse cx="31" cy="27" rx="30" ry="9" stroke="#8b80e1" stroke-width="2.5"/><circle cx="31" cy="27" r="19" fill="url(#orb)"/><path d="M1 27a30 9 0 0 0 60 0" stroke="#7064c8" stroke-width="3.4"/><path d="M1 25a30 9 0 0 0 60 0" stroke="#ffffff" stroke-opacity=".75" stroke-width="1.5"/></g><circle cx="51" cy="8" r="3.5" fill="#7467cc"/></svg>`;
export const atlasVisual = `<div class="visual">
  <canvas width="80" height="80" aria-hidden="true"></canvas>
  <img src="/media/atlas-poster.webp" alt="" fetchpriority="low" width="960" height="540">
  <video id="atlas-video" class="loading" muted playsinline loop preload="none" aria-hidden="true"></video>
  <svg aria-hidden="true" class="stars" viewBox="0 0 800 800" preserveAspectRatio="none">
<g stroke-width="1" opacity=".48"><path d="M-40 214Q310 -13 915 100M-60 239Q240 20 830 73M-20 690Q460 815 860 527M-20 661Q414 800 860 552"/></g>
<g fill="white" stroke="none"><circle cx="162" cy="117" r="4"/><circle cx="720" cy="74" r="3"/><circle cx="499" cy="688" r="3"/><circle cx="305" cy="64" r="1.8"/><circle cx="339" cy="725" r="2"/><circle cx="616" cy="144" r="1.5"/><circle cx="46" cy="304" r="2"/><circle cx="738" cy="298" r="2.7"/><circle cx="225" cy="660" r="1.8"/><path d="m97 475 2.7 10 10 2.7-10 2.7L97 501l-2.7-10.6-10-2.7 10-2.7ZM666 187l2 8 8 2-8 2-2 8-2-8-8-2 8-2Z"/></g></svg>
</div>`;
// Continues the film's orbit lines behind the form. Same vertical scale as .stars.
export const atlasOrbits = `<svg class="orbits" aria-hidden="true" viewBox="800 0 580 800" preserveAspectRatio="none"><path d="M-40 214Q310 -13 915 100T1500 330M-60 239Q240 20 830 73T1500 270M-20 690Q460 815 860 527T1500 60M-20 661Q414 800 860 552T1500 120"/></svg>`;
// Serialized into the login response after form setup. Keep closure dependencies explicit.
export function startAtlas() {
    const video = document.querySelector('#atlas-video');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const phone = matchMedia('(max-width: 760px)');
    const connection = navigator.connection;
    const limited = connection?.saveData || ['slow-2g', '2g', '3g'].includes(connection?.effectiveType || '');
    // Never let an error in a decorative player block the auth listeners.
    const still = document.querySelector('.visual img');
    let resume = false;
    function start() {
        if (!video.src)
            video.src = phone.matches ? '/media/atlas-640.mp4' : '/media/atlas-1152.mp4';
        video.play().catch(() => { });
    }
    video.addEventListener('error', () => {
        video.hidden = true;
        still.hidden = false;
    }, { once: true });
    // Extend the edge colours above and below the film at the native progress cadence.
    const context = document.querySelector('.visual canvas')?.getContext('2d');
    function extendEdges(source, width, height) {
        context?.drawImage(source, 0, 0, width, 2, 0, 0, 80, 40);
        context?.drawImage(source, 0, height - 2, width, 2, 0, 40, 80, 40);
    }
    video.addEventListener('timeupdate', () => {
        if (video.readyState < 2 || video.error)
            return;
        // The source begins with a white fade. Keep the still until the planet is visible.
        if (!still.hidden && video.currentTime >= 0.75) {
            video.classList.remove('loading');
            still.hidden = true;
        }
        if (phone.matches || !still.hidden)
            return;
        extendEdges(video, video.videoWidth, video.videoHeight);
    });
    // The still needs the same treatment, before the film starts or when it never does.
    const extendStill = () => {
        if (!phone.matches && !still.hidden && still.naturalWidth)
            extendEdges(still, still.naturalWidth, still.naturalHeight);
    };
    still.addEventListener('load', extendStill);
    if (still.complete)
        extendStill();
    motion.addEventListener('change', () => {
        if (motion.matches) {
            resume = false;
            video.pause();
        }
    });
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            resume = !video.paused;
            video.pause();
        }
        else if (resume) {
            resume = false;
            start();
        }
    });
    const autoplay = () => {
        if (!document.hidden && !motion.matches && !limited && !document.querySelector('input:focus'))
            start();
    };
    requestAnimationFrame(() => requestAnimationFrame(() => {
        if (typeof requestIdleCallback === 'function')
            requestIdleCallback(autoplay);
        else
            setTimeout(autoplay, 100);
    }));
}
