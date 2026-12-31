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
.brand{display:flex;align-items:center;gap:8px}
.brand svg{width:56px;height:53px;overflow:visible}
.word{display:flex;flex-direction:column;text-align:center;line-height:1.18;font-size:23px;letter-spacing:-.65px;font-weight:800;white-space:nowrap}
.word small{font:700 10px Heebo;letter-spacing:2.35px;color:#60658a;margin-top:3px}
.lang{font-size:15px;display:flex;align-items:center;gap:7px;color:#424969;position:relative;font-weight:500;height:40px}
.lang svg{width:18px}
.lang svg:last-of-type{width:15px}
.lang select{position:absolute;inset:0;opacity:0;width:100%}
.lang:focus-within{outline:2px solid #9685e3;border-radius:8px}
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
footer svg{width:16px}
[lang=en] main,[lang=en] footer,[lang=en] header{direction:ltr}
[lang=en] .primary svg{transform:rotate(180deg)}
[lang=en] h1{font-size:30px;letter-spacing:-.9px}
[lang=en] .word{font-size:18px}
[lang=en] .word small{display:none}
[lang=ar] .word,[lang=ar] h1{letter-spacing:0}
[hidden]{display:none!important}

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
/* A night sky: the planet spins above a centred card and the strip closes the page. */
.screen{display:flex;flex-direction:column;min-height:100vh;min-height:100svh;--strip:#0f1026;--card-edge:#ffffff26;background:radial-gradient(1200px 700px at 50% 20%,#3b3478,#171936 70%)}
html[dir=rtl] :is(header,main,footer,figcaption){direction:rtl}
header{order:0;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:18px 40px 0;color:#fff}
header :is(.lang,#theme,.word small){color:#d9d7ee}
.lang option{color:#1d2244;background:#fff}
.hero{display:contents}
#atlas-planet{order:1;flex:none;display:block;position:relative;z-index:2;width:320px;aspect-ratio:320/210;margin:0 auto -44px;pointer-events:none}
main{order:2;align-self:center;width:min(440px,calc(100% - 28px));margin-bottom:24px;padding:48px 38px 18px;text-align:center;background:var(--paper);border:1px solid var(--card-edge);border-radius:24px;box-shadow:0 24px 60px -24px #000b}
h1{font-size:32px}
.lead{margin-bottom:16px}
.field{text-align:start}
.signup{margin-top:14px}
.demo-entry{display:block;text-align:center;padding:12px;border:1px solid var(--purple);border-radius:12px;margin-bottom:18px;color:var(--purple)}
.hero figcaption{order:3;margin-top:auto;padding:14px 24px 10px;background:var(--strip);color:#fff;text-align:center;line-height:1.4}
footer{order:4;display:flex;align-items:center;justify-content:center;gap:7px;padding:0 24px max(12px,env(safe-area-inset-bottom));background:var(--strip);color:#d9d7ee;font-size:14px}
footer svg{width:16px}
@media(max-height:760px) and (min-width:761px){
header{padding-top:10px}
#atlas-planet{width:230px;margin-bottom:-32px}
main{margin-bottom:14px;padding-block:34px 12px}
.lead{margin-bottom:10px}
.box,.primary,.secondary{min-height:46px}
.divider{margin:12px 0}
}
@media(max-width:760px){
header{padding:max(12px,env(safe-area-inset-top)) 22px 0}
.brand{gap:4px}
.brand svg{width:43px;height:40px}
.word{font-size:19px}
.word small{font-size:8px;letter-spacing:1.9px}
.lang{font-size:14px}
#atlas-planet{width:240px;margin-bottom:-32px}
main{padding:36px 20px 16px;border-radius:20px;margin-bottom:18px}
h1{font-size:30px}
.lead{font-size:15px;margin:5px 0 18px}
.box,.primary,.secondary{min-height:49px;border-radius:11px}
.box{margin-top:5px}
.primary,.secondary{font-size:16px}
.field{margin-bottom:14px;font-size:14px}
.divider{margin:13px 0;font-size:14px}
.login-methods{grid-template-columns:1fr 49px}
.hero figcaption{padding:12px 20px 6px;font-size:14px}
footer{font-size:13px}
}
@media(max-width:380px){
header{padding-inline:14px}
.preferences{gap:5px}
.brand{gap:2px}
.brand svg{width:36px}
.word{font-size:16px}
.word small{font-size:7px}
main{padding-inline:16px}
.primary{font-size:15px}
}
`;
export const atlasMark = `<svg aria-hidden="true" viewBox="0 0 62 55" stroke="none" style="stroke:none"><defs><radialGradient id="orb" cx=".68" cy=".23" r=".85"><stop stop-color="#ffd3ec"/><stop offset=".45" stop-color="#ff81b4"/><stop offset=".8" stop-color="#ed528f"/><stop offset="1" stop-color="#bc4f9e"/></radialGradient></defs><g transform="rotate(-26 31 27)"><ellipse cx="31" cy="27" rx="30" ry="9" stroke="#8b80e1" stroke-width="2.5"/><circle cx="31" cy="27" r="19" fill="url(#orb)"/><path d="M1 27a30 9 0 0 0 60 0" stroke="#7064c8" stroke-width="3.4"/><path d="M1 25a30 9 0 0 0 60 0" stroke="#ffffff" stroke-opacity=".75" stroke-width="1.5"/></g><circle cx="51" cy="8" r="3.5" fill="#7467cc"/></svg>`;
export const atlasPlanet = `<canvas id="atlas-planet" aria-hidden="true"></canvas>`;
// Serialized into the login response after form setup. Keep closure dependencies explicit.
export function startAtlas() {
    const canvas = document.querySelector('#atlas-planet');
    const context = canvas.getContext('2d');
    // Never let the decorative planet block the auth listeners.
    if (!context)
        return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const tilt = -0.35;
    const spinSeconds = 16;
    // Surface noise is sampled around a cylinder, so the map has no seam as it turns.
    const width = 512, height = 256;
    const hash = (x, y, z) => {
        const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
        return n - Math.floor(n);
    };
    const noise = (x, y, z) => {
        const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
        const ease = (t) => t * t * (3 - 2 * t);
        const u = ease(x - xi), v = ease(y - yi), w = ease(z - zi);
        const mix = (a, b, t) => a + (b - a) * t;
        const plane = (k) => mix(mix(hash(xi, yi, k), hash(xi + 1, yi, k), u), mix(hash(xi, yi + 1, k), hash(xi + 1, yi + 1, k), u), v);
        return mix(plane(zi), plane(zi + 1), w);
    };
    const colors = [[164, 38, 122], [237, 74, 150], [255, 150, 201]];
    const map = new Uint8ClampedArray(width * height * 3);
    for (let row = 0; row < height; row++) {
        for (let column = 0; column < width; column++) {
            const angle = (column / width) * Math.PI * 2;
            const x = Math.cos(angle) * 2.2, z = Math.sin(angle) * 2.2, y = (row / height) * 6;
            const value = noise(x, y, z) * 0.55 + noise(x * 2.3, y * 2.3, z * 2.3) * 0.3 + noise(x * 5, y * 5, z * 5) * 0.15;
            const level = Math.min(1.999, Math.max(0, (value - 0.28) * 4.6));
            const from = colors[Math.floor(level)], to = colors[Math.floor(level) + 1];
            for (let c = 0; c < 3; c++)
                map[(row * width + column) * 3 + c] = from[c] + (to[c] - from[c]) * (level % 1);
        }
    }
    const sphere = document.createElement('canvas');
    const sphereContext = sphere.getContext('2d');
    let image, pixels = [];
    let size = 0, scale = 1, radius = 0;
    function resize() {
        scale = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(canvas.clientWidth * scale);
        canvas.height = Math.round(canvas.clientHeight * scale);
        radius = canvas.height * 0.4;
        size = Math.ceil(radius * 2);
        sphere.width = sphere.height = size;
        if (!size)
            return;
        image = sphereContext.createImageData(size, size);
        pixels = [];
        for (let py = 0; py < size; py++) {
            for (let px = 0; px < size; px++) {
                const x = (px + 0.5 - radius) / radius, y = (py + 0.5 - radius) / radius;
                const distance = Math.hypot(x, y);
                if (distance > 1)
                    continue;
                const z = Math.sqrt(1 - distance * distance);
                // Turn the screen point into the planet's tilted frame.
                const across = x * Math.cos(tilt) + y * Math.sin(tilt);
                const down = y * Math.cos(tilt) - x * Math.sin(tilt);
                const index = (py * size + px) * 4;
                image.data[index + 3] = Math.min(1, (1 - distance) * radius) * 255;
                pixels.push({
                    index,
                    row: Math.min(height - 1, Math.floor((Math.asin(down) / Math.PI + 0.5) * height)),
                    column: Math.floor((Math.atan2(across, z) / (Math.PI * 2) + 1) * width),
                    light: 0.42 + 0.68 * Math.max(0, x * 0.45 - y * 0.55 + z * 0.7),
                    rim: Math.pow(1 - z, 2.5),
                });
            }
        }
    }
    function ring(front, moon) {
        const c = context;
        c.save();
        c.translate(canvas.width / 2, canvas.height / 2);
        c.rotate(tilt);
        for (const [reach, weight, color] of [[1.75, 0.1, '#b9b0ffcc'], [1.6, 0.035, '#8b80e1'], [1.46, 0.06, '#a79df0aa']]) {
            c.beginPath();
            c.ellipse(0, 0, radius * reach, radius * reach * 0.24, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2);
            c.strokeStyle = color;
            c.lineWidth = radius * weight;
            c.stroke();
        }
        if (Math.sin(moon) >= 0 === front) {
            c.beginPath();
            c.arc(Math.cos(moon) * radius * 1.75, Math.sin(moon) * radius * 1.75 * 0.24, radius * 0.075, 0, Math.PI * 2);
            c.fillStyle = '#e9e6ff';
            c.fill();
        }
        c.restore();
    }
    function draw(seconds) {
        if (!size)
            return;
        const shift = Math.floor((seconds / spinSeconds) * width);
        for (const pixel of pixels) {
            const source = (pixel.row * width + ((pixel.column - shift) % width + width) % width) * 3;
            for (let c = 0; c < 3; c++)
                image.data[pixel.index + c] = map[source + c] * pixel.light + [190, 175, 255][c] * pixel.rim;
        }
        sphereContext.putImageData(image, 0, 0);
        const moon = 1 + seconds * 0.55;
        context.clearRect(0, 0, canvas.width, canvas.height);
        ring(false, moon);
        context.save();
        context.shadowColor = '#ff81b4aa';
        context.shadowBlur = radius * 0.4;
        context.drawImage(sphere, canvas.width / 2 - radius, canvas.height / 2 - radius);
        context.restore();
        ring(true, moon);
    }
    let frame = 0, last = 0, elapsed = 0;
    function tick(now) {
        frame = requestAnimationFrame(tick);
        if (last && now - last < 30)
            return;
        // A hidden tab resumes where it stopped instead of jumping ahead.
        elapsed += last ? Math.min(now - last, 100) / 1000 : 0;
        last = now;
        draw(elapsed);
        canvas.dataset.turn = String(Math.floor(elapsed * 10));
    }
    function update() {
        cancelAnimationFrame(frame);
        last = 0;
        if (motion.matches)
            draw(elapsed);
        else
            frame = requestAnimationFrame(tick);
    }
    motion.addEventListener('change', update);
    new ResizeObserver(() => { resize(); draw(elapsed); }).observe(canvas);
    resize();
    update();
}
