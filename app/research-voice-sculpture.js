// Generated from app/research-voice-sculpture.ts by npm run compile.
/* Parametric surfaces and depth-sorted seams for the voice waveform artwork. */
function createResearchVoiceSculpture(canvas) {
    const document = canvas?.ownerDocument;
    const view = document?.defaultView;
    if (!view?.requestAnimationFrame || !view?.cancelAnimationFrame || !canvas?.getContext)
        return null;
    let ctx;
    try {
        ctx = canvas.getContext('2d');
    }
    catch {
        return null;
    }
    if (!ctx)
        return null;
    const reduced = view.matchMedia?.('(prefers-reduced-motion: reduce)');
    const tau = Math.PI * 2;
    const limit = 52 * Math.PI / 180;
    const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
    const lerp = (a, b, t) => a + (b - a) * t;
    const add = (a, b, s = 1) => a.map((x, i) => x + s * b[i]);
    const sub = (a, b) => add(a, b, -1);
    const norm = (a) => {
        const length = Math.hypot(...a) || 1;
        return a.map(x => x / length);
    };
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const rgb = (r, g, b, a = 1) => `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${a})`;
    const ribbons = [
        {
            points: [[-2.19, .42, -.35], [-1.68, .86, .10], [-1.11, .63, .58], [-.44, -.42, .72], [.29, -.32, .14], [.92, .69, -.39], [1.51, .43, -.29], [2.25, -.20, .27]],
            width: .49, roll: -.53, twists: 1.04, bulb: .072, palette: [64, 24, 142], light: [156, 96, 249], seam: ['#f8d9ff', '#ffb88b']
        },
        {
            points: [[-2.37, -.24, .23], [-1.78, -.57, -.12], [-1.14, .06, -.65], [-.59, .61, -.43], [.11, .26, .47], [.77, -.60, .58], [1.50, -.45, .27], [2.35, .40, -.21]],
            width: .40, roll: 1.12, twists: -.85, bulb: .048, palette: [45, 34, 107], light: [159, 140, 247], seam: ['#d2c8ff', '#f2e7ff']
        },
        {
            points: [[-2.24, -.56, -.48], [-1.57, .23, -.50], [-.91, .45, -.37], [-.50, -.10, .20], [.23, -.65, .28], [.98, -.19, -.52], [1.56, .44, -.66], [2.23, .53, -.51]],
            width: .15, roll: .12, twists: .66, bulb: .025, palette: [100, 30, 109], light: [187, 76, 180], seam: ['#f4a0c6', '#ffc2a2']
        }
    ];
    let state = 'ready';
    let motion = !reduced?.matches;
    let motionOverride;
    let yaw = 0, pitch = 0, targetYaw = 0, targetPitch = 0;
    let w = 0, h = 0, ratio = 1;
    let drag;
    let frame = 0, last = -1000, energy = 0, amplitude, frozenTime = 0;
    let visible = true;
    let destroyed = false;
    const dispose = [];
    function listen(target, event, handler) {
        if (!target?.addEventListener)
            return;
        target.addEventListener(event, handler);
        dispose.push(() => target.removeEventListener(event, handler));
    }
    function spline(points, t) {
        const near = clamp(t, 0, 1) * (points.length - 1);
        const i = Math.min(points.length - 2, Math.floor(near));
        const u = near - i, v = u * u, s = v * u;
        const a = points[Math.max(0, i - 1)], b = points[i], c = points[i + 1], d = points[Math.min(i + 2, points.length - 1)];
        return b.map((value, j) => .5 * ((2 * value) + (-a[j] + c[j]) * u
            + (2 * a[j] - 5 * value + 4 * c[j] - d[j]) * v + (-a[j] + 3 * value - 3 * c[j] + d[j]) * s));
    }
    function centerline(ribbon, t, time, e) {
        const [x, y, z] = spline(ribbon.points, t);
        const envelope = Math.sin(Math.PI * clamp(t, 0, 1)) ** .72;
        const wave = Math.sin(t * 14 - time * 3.8 + ribbon.roll) * envelope;
        return [x, y * (1 + .28 * e) + wave * (.035 + .36 * e), z + wave * (.020 + .15 * e)];
    }
    function section(ribbon, t, time, e) {
        const center = centerline(ribbon, t, time, e);
        const tangent = norm(sub(centerline(ribbon, t + .006, time, e), centerline(ribbon, t - .006, time, e)));
        const up = norm(cross([0, 0, 1], tangent));
        const plane = norm(cross(tangent, up));
        const roll = ribbon.roll + ribbon.twists * Math.sin(t * 5.65 - .8) +
            Math.sin(t * 11.3 - time * 2.4 + ribbon.roll) * (.080 + .39 * e);
        const side = norm(add(up.map(x => x * Math.cos(roll)), plane, Math.sin(roll)));
        const face = cross(tangent, side);
        const taper = .030 + .970 * (Math.sin(Math.PI * t) ** .51);
        const swell = 1 + .16 * Math.sin(t * 12.8 + ribbon.roll) + e * .19;
        return { center, side, face, width: ribbon.width * taper * swell };
    }
    function surface(section, ribbon, across) {
        const lateral = add(section.center, section.side, section.width * across);
        return add(lateral, section.face, ribbon.bulb * (1 - across ** 2) * Math.sin(section.width * Math.PI));
    }
    function trace(points, close = false) {
        ctx.beginPath();
        ctx.moveTo(points[0][0], points[0][1]);
        for (let i = 1; i < points.length; i++)
            ctx.lineTo(points[i][0], points[i][1]);
        if (close)
            ctx.closePath();
    }
    function stageLights(x, y, scale, e) {
        const haze = ctx.createRadialGradient(x - scale * .05, y - scale * .1, scale * .13, x, y, scale * 2.45);
        haze.addColorStop(0, `rgba(94,52,193,${.20 + e * .12})`);
        haze.addColorStop(.64, 'rgba(77,35,146,.09)');
        haze.addColorStop(1, 'rgba(50,24,95,0)');
        ctx.fillStyle = haze;
        ctx.fillRect(0, 0, w, h);
        const reflected = ctx.createRadialGradient(x + scale * .29, y + scale * .83, scale * .14, x + scale * .29, y + scale * .83, scale * 1.9);
        reflected.addColorStop(0, 'rgba(209,110,196,.10)');
        reflected.addColorStop(1, 'rgba(151,79,180,0)');
        ctx.save();
        ctx.translate(0, y + scale * .83);
        ctx.scale(1, .31);
        ctx.translate(0, -y - scale * .83);
        ctx.fillStyle = reflected;
        ctx.fillRect(0, -h, w, h * 3);
        ctx.restore();
    }
    function shade(normal, ribbon, across, t, time, e) {
        const face = normal[2] >= 0 ? normal : normal.map(x => -x);
        const key = clamp(dot(face, [-.40, .64, .66]), 0, 1);
        const reflection = clamp(dot(face, [.28, .56, .77]), 0, 1);
        const broad = key ** 1.15;
        const foil = clamp(dot(face, [-.23, .38, .895]), 0, 1) ** 35;
        const spec = (key ** 14) * .55 + (reflection ** 27) * .51 + foil * .36;
        const scuff = (.50 + .50 * Math.sin(14 * t - 5 * across + .3)) * Math.max(0, .64 - Math.abs(across));
        const stripe = Math.exp(-(((across + .24 + .14 * Math.sin(t * 6.8)) / .23) ** 2)) * .36;
        const edge = Math.max(0, Math.abs(across) - .68) / .32;
        const glow = clamp(spec + stripe * .54 + edge * .46, 0, 1);
        const warm = across > .42 ? edge * .63 : 0;
        const scan = state === 'thinking' || state === 'listening' ?
            Math.max(0, 1 - Math.abs(t - ((time * .29 + .18) % 1)) / .14) * .17 : 0;
        const opacity = .93 + edge * .055;
        const mixLight = clamp(.12 + .54 * broad + .14 * scuff + .11 * e + scan, 0, 1);
        return rgb(clamp(lerp(ribbon.palette[0], ribbon.light[0], mixLight) + glow * 93 + warm * 55, 0, 255), clamp(lerp(ribbon.palette[1], ribbon.light[1], mixLight) + glow * 117 + warm * 41, 0, 255), clamp(lerp(ribbon.palette[2], ribbon.light[2], mixLight) + glow * 59 - warm * 34, 0, 255), opacity);
    }
    function render(ms) {
        frame = 0;
        if (destroyed || !visible || document.hidden || canvas.isConnected === false || !w || !h)
            return;
        const elapsed = ms - last;
        if (motion && elapsed < 18) {
            schedule();
            return;
        }
        last = ms;
        if (motion)
            frozenTime += Math.min(elapsed, 60) / 1000;
        const time = frozenTime;
        const base = { ready: .007, listening: .10, thinking: .056, speaking: .10 }[state];
        const signal = state === 'speaking' && motion ?
            (amplitude ?? .25 * Math.abs(Math.sin(time * 12.3) * Math.sin(time * 4.7))) : 0;
        energy = motion ? lerp(energy, base + signal * .95, .22) : base;
        yaw = motion ? lerp(yaw, targetYaw, .16) : targetYaw;
        pitch = motion ? lerp(pitch, targetPitch, .16) : targetPitch;
        const viewY = yaw - .21 + (motion && !drag ? .044 * Math.sin(time * 1.2) : 0);
        const viewX = pitch + .22;
        const cosY = Math.cos(viewY), sinY = Math.sin(viewY), cosX = Math.cos(viewX), sinX = Math.sin(viewX);
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.clearRect(0, 0, w, h);
        function rotate([i, j, k]) {
            const xx = i * cosY + k * sinY, zz = k * cosY - i * sinY;
            return [xx, j * cosX - zz * sinX, j * sinX + zz * cosX];
        }
        function plane([i, j, k]) {
            const depth = 6.55 / (6.55 - k);
            return [i * depth, -j * depth, k];
        }
        const slices = 100, intervals = 11;
        const layers = ribbons.map(ribbon => {
            const sections = Array.from({ length: slices + 1 }, (_, i) => section(ribbon, i / slices, time, energy));
            return sections.map(current => Array.from({ length: intervals + 1 }, (_, j) => rotate(surface(current, ribbon, -1 + 2 * j / intervals))));
        });
        let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
        for (const rows of layers) {
            for (const row of rows) {
                for (const point of [row[0], row[5], row[intervals]]) {
                    const [x, y] = plane(point);
                    left = Math.min(left, x);
                    right = Math.max(right, x);
                    top = Math.min(top, y);
                    bottom = Math.max(bottom, y);
                }
            }
        }
        const scale = Math.min(w / 5.03, h / 2.88, w * .89 / (right - left), h * .86 / (bottom - top));
        const x = w * .493 - (left + right) * scale * .5;
        const y = h * .504 - (top + bottom) * scale * .5;
        stageLights(w * .5, h * .5, scale, energy);
        const project = (point) => {
            const [u, v, z] = plane(point);
            return [x + u * scale, y + v * scale, z];
        };
        const queue = [];
        for (const [index, ribbon] of ribbons.entries()) {
            const rows = layers[index];
            for (let i = 0; i < slices; i++) {
                for (let j = 0; j < intervals; j++) {
                    const a = rows[i][j], b = rows[i + 1][j], c = rows[i + 1][j + 1], d = rows[i][j + 1];
                    const normal = norm(cross(sub(b, a), sub(d, a)));
                    queue.push({ depth: (a[2] + b[2] + c[2] + d[2]) / 4,
                        color: shade(normal, ribbon, -1 + 2 * (j + .5) / intervals, (i + .5) / slices, time, energy),
                        path: [a, b, c, d].map(project) });
                }
                for (const side of [0, intervals]) {
                    const a = rows[i][side], b = rows[i + 1][side];
                    queue.push({ depth: (a[2] + b[2]) / 2 + .005, path: [a, b].map(project), edge: ribbon.seam[side ? 1 : 0],
                        alpha: .25 + .61 * Math.sin((i / slices) * Math.PI) });
                }
            }
        }
        // Two fine auxiliary paths stay separate from the broad surface.
        for (const [index, offset] of [-.20, .22].entries()) {
            const ribbon = ribbons[index];
            const steps = 80;
            const strand = Array.from({ length: steps + 1 }, (_, i) => {
                const t = i / steps;
                const current = section(ribbon, t, time - .135, energy * .60);
                return rotate(add(add(current.center, current.side, offset * (.68 + Math.sin(t * Math.PI))), current.face, .25 * Math.sin(t * Math.PI * 1.6 + index)));
            });
            for (let i = 0; i < steps; i++) {
                const a = strand[i], b = strand[i + 1];
                queue.push({ depth: (a[2] + b[2]) / 2, path: [a, b].map(project), edge: index ? '#ffc5a2' : '#ece1ff',
                    alpha: .16 + .42 * (Math.sin(i / steps * Math.PI) ** 1.2), fine: true });
            }
        }
        queue.sort((a, b) => a.depth - b.depth);
        for (const item of queue) {
            if (item.edge) {
                trace(item.path);
                ctx.strokeStyle = item.edge;
                ctx.lineWidth = item.fine ? .62 : Math.max(.65, scale * .009);
                ctx.globalAlpha = item.alpha;
                ctx.stroke();
                ctx.globalAlpha = 1;
            }
            else {
                trace(item.path, true);
                ctx.fillStyle = item.color;
                ctx.strokeStyle = item.color;
                ctx.lineWidth = .55;
                ctx.fill();
                ctx.stroke();
            }
        }
        if (motion)
            schedule();
    }
    function schedule() {
        if (!frame && !destroyed && visible && !document.hidden && canvas.isConnected !== false) {
            frame = view.requestAnimationFrame(render);
        }
    }
    function stopFrame() {
        if (frame)
            view.cancelAnimationFrame(frame);
        frame = 0;
    }
    function measure() {
        if (destroyed)
            return;
        const bounds = canvas.getBoundingClientRect();
        if (!bounds.width || !bounds.height)
            return;
        w = bounds.width;
        h = bounds.height;
        ratio = Math.min(2, view.devicePixelRatio || 1);
        canvas.width = Math.round(w * ratio);
        canvas.height = Math.round(h * ratio);
        schedule();
    }
    function emitAngle() {
        if (!destroyed && typeof view.CustomEvent === 'function') {
            canvas.dispatchEvent(new view.CustomEvent('research-avatar-angle', { detail: Math.round(targetYaw * 180 / Math.PI) }));
        }
    }
    function reset() { targetYaw = 0; targetPitch = 0; emitAngle(); schedule(); }
    function setAngle(value) { targetYaw = clamp((Number(value) || 0) * Math.PI / 180, -limit, limit); schedule(); }
    listen(canvas, 'pointerdown', event => {
        if (event.button !== 0)
            return;
        drag = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw: targetYaw, pitch: targetPitch };
        canvas.setPointerCapture?.(event.pointerId);
        canvas.dataset.dragging = 'true';
        schedule();
    });
    listen(canvas, 'pointermove', event => {
        if (drag?.id !== event.pointerId)
            return;
        targetYaw = clamp(drag.yaw + (event.clientX - drag.x) * .012, -limit, limit);
        targetPitch = clamp(drag.pitch - (event.clientY - drag.y) * .009, -.41, .45);
        emitAngle();
        schedule();
    });
    const stop = () => { drag = undefined; delete canvas.dataset.dragging; };
    listen(canvas, 'lostpointercapture', stop);
    listen(canvas, 'pointercancel', stop);
    listen(canvas, 'pointerup', stop);
    listen(canvas, 'keydown', event => {
        if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home'].includes(event.key))
            return;
        event.preventDefault();
        if (event.key === 'Home')
            return reset();
        if (event.key === 'ArrowLeft')
            targetYaw = clamp(targetYaw - .12, -limit, limit);
        if (event.key === 'ArrowRight')
            targetYaw = clamp(targetYaw + .12, -limit, limit);
        if (event.key === 'ArrowUp')
            targetPitch = clamp(targetPitch + .07, -.41, .45);
        if (event.key === 'ArrowDown')
            targetPitch = clamp(targetPitch - .07, -.41, .45);
        emitAngle();
        schedule();
    });
    listen(document, 'visibilitychange', () => {
        if (document.hidden)
            stopFrame();
        else
            schedule();
    });
    const preferenceChanged = (event) => {
        if (motionOverride === undefined)
            motion = !event.matches;
        schedule();
    };
    if (reduced?.addEventListener)
        listen(reduced, 'change', preferenceChanged);
    else if (reduced?.addListener) {
        reduced.addListener(preferenceChanged);
        dispose.push(() => reduced.removeListener(preferenceChanged));
    }
    if (typeof view.ResizeObserver === 'function') {
        const observer = new view.ResizeObserver(measure);
        observer.observe(canvas);
        dispose.push(() => observer.disconnect());
    }
    else
        listen(view, 'resize', measure);
    if (typeof view.IntersectionObserver === 'function') {
        const observer = new view.IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            if (visible)
                schedule();
            else
                stopFrame();
        });
        observer.observe(canvas);
        dispose.push(() => observer.disconnect());
    }
    measure();
    return {
        setAngle,
        setState(next) {
            if (!['ready', 'listening', 'thinking', 'speaking'].includes(next))
                return;
            state = next;
            if (next !== 'speaking')
                amplitude = undefined;
            schedule();
        },
        setMotion(value) {
            motionOverride = typeof value === 'boolean' ? value : undefined;
            motion = motionOverride ?? !reduced?.matches;
            schedule();
        },
        setEnergy(level) {
            amplitude = Number.isFinite(level) ? clamp(level, 0, 1) : undefined;
            schedule();
        },
        reset,
        destroy() {
            if (destroyed)
                return;
            destroyed = true;
            stopFrame();
            for (const release of dispose.splice(0))
                release();
            if (drag && canvas.hasPointerCapture?.(drag.id))
                canvas.releasePointerCapture(drag.id);
            stop();
        }
    };
}
