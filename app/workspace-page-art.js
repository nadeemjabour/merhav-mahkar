// Generated from app/workspace-page-art.ts by npm run compile.
const createWorkspacePageArt = (() => {
    "use strict";
    const tau = Math.PI * 2;
    const palette = {
        ice: [[193, 236, 255], [45, 122, 241]],
        cobalt: [[99, 168, 255], [20, 58, 162]],
        pink: [[255, 209, 237], [166, 55, 129]],
        slate: [[151, 179, 246], [34, 52, 106]],
        violet: [[192, 187, 255], [70, 76, 177]]
    };
    const v = (x, y, z) => ({ x, y, z });
    const lerp = (start, end, amount) => start + (end - start) * amount;
    const clamp = (val, low, high) => Math.min(high, Math.max(low, val));
    const modulate = (rgb, factor) => rgb.map(x => Math.round(clamp(x * factor, 0, 255)));
    const rgba = (rgb, alpha = 1) => 'rgba(' + rgb.join(',') + ',' + alpha + ')';
    function rotate(point, rx, ry, rz) {
        const cosY = Math.cos(ry), sinY = Math.sin(ry);
        const x = point.x * cosY + point.z * sinY;
        const z = point.z * cosY - point.x * sinY;
        const cosX = Math.cos(rx), sinX = Math.sin(rx);
        const y = point.y * cosX - z * sinX;
        const cosZ = Math.cos(rz), sinZ = Math.sin(rz);
        return v(x * cosZ - y * sinZ, x * sinZ + y * cosZ, point.y * sinX + z * cosX);
    }
    function offset(point, coords) {
        return v(point.x + coords.x, point.y + coords.y, point.z + coords.z);
    }
    function roundRect(width, height, radius) {
        const outline = [];
        const corners = [
            [width / 2 - radius, height / 2 - radius, 0],
            [-width / 2 + radius, height / 2 - radius, Math.PI / 2],
            [-width / 2 + radius, -height / 2 + radius, Math.PI],
            [width / 2 - radius, -height / 2 + radius, 3 * Math.PI / 2]
        ];
        corners.forEach(([cx, cy, start]) => {
            for (let i = 0; i <= 3; i++) {
                const angle = start + Math.PI * i / 6;
                outline.push([cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)]);
            }
        });
        return outline;
    }
    function lineOnFace(draw, model, coords, plane, color, width) {
        draw.line(coords.map(([x, y]) => model(v(x, y, plane))), color, width, 28);
    }
    function polygonPrism(draw, outline, model, depth, metal, transparency = 1, bevel = 4) {
        const sections = [
            [-depth / 2, 0.95], [-depth / 2 + bevel, 1],
            [depth / 2 - bevel, 1], [depth / 2, 0.95]
        ].map(([z, scale]) => outline.map(([x, y]) => model(v(x * scale, y * scale, z))));
        draw.face(sections[0].slice().reverse(), metal, Math.min(1, transparency + 0.12), null);
        draw.face(sections[3], metal, transparency, 'rgba(226,244,255,.70)');
        for (let j = 0; j < 3; j++) {
            const back = sections[j];
            const front = sections[j + 1];
            outline.forEach((_, index) => {
                const next = (index + 1) % outline.length;
                draw.face([back[index], back[next], front[next], front[index]], metal, j === 1 ? Math.min(1, transparency + 0.23) : Math.min(1, transparency + 0.15), null);
            });
        }
    }
    function plate(draw, w, h, thick, model, color, alpha) {
        polygonPrism(draw, roundRect(w, h, Math.min(w, h) * 0.1), model, thick, color, alpha, Math.min(thick / 3.5, 5));
    }
    function elliptical(draw, sizeX, sizeY, tilt, spin, time, color, dash, pearl) {
        const segments = 80;
        const path = [];
        for (let index = 0; index <= segments; index++) {
            const angle = tau * index / segments;
            const point = v(sizeX * Math.cos(angle), 0, sizeY * Math.sin(angle));
            path.push(rotate(point, tilt, 0, spin));
        }
        for (let index = 1; index < path.length; index++) {
            if (!dash || index % 4 !== 0) {
                draw.line([path[index - 1], path[index]], color, dash ? 0.9 : 1.15, 0, true);
            }
        }
        if (pearl) {
            const point = rotate(v(sizeX * Math.cos(time), 0, sizeY * Math.sin(time)), tilt, 0, spin);
            const trailLength = 0.58;
            for (let i = 1; i <= 11; i++) {
                const next = time - trailLength * (i - 1) / 11;
                const prev = time - trailLength * i / 11;
                const at = (angle) => rotate(v(sizeX * Math.cos(angle), 0, sizeY * Math.sin(angle)), tilt, 0, spin);
                draw.line([at(next), at(prev)], rgba(pearl[0], 0.65 * (1 - i / 12)), 1.95, 0, true);
            }
            draw.sphere(point, 6.2, pearl, true);
        }
    }
    function planning(draw, playhead) {
        const model = (point) => rotate(point, 0.45 + 0.11 * Math.sin(playhead * 0.78), -0.60 + 0.36 * Math.sin(playhead * 0.62), -0.11);
        const positions = [
            v(-56, -53, -43), v(56, -53, -43), v(56, 53, -43), v(-56, 53, -43),
            v(-56, -53, 43), v(56, -53, 43), v(56, 53, 43), v(-56, 53, 43)
        ].map(model);
        const faces = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [3, 7, 6, 2], [0, 4, 7, 3], [1, 2, 6, 5]];
        faces.forEach((face, index) => {
            draw.face(face.map(i => positions[i]), index % 2 === 0 ? palette.ice : palette.cobalt, 0.35, 'rgba(190,223,255,.82)');
        });
        const nodes = [v(-95, -38, -30), v(90, -74, 28), v(73, 88, -3), v(-72, 73, 88)].map(model);
        [[0, 0], [1, 5], [2, 6], [3, 7]].forEach(([node, corner]) => {
            draw.line([nodes[node], positions[corner]], 'rgba(175,226,255,.82)', 1.65, 0, true);
        });
        positions.forEach((p, index) => draw.sphere(p, index === 4 || index === 6 ? 5.5 : 3.2, palette.ice));
        nodes.forEach((p, i) => draw.sphere(p, i % 2 === 0 ? 11 : 8, i === 1 ? palette.pink : palette.ice, true));
        draw.sphere(model(v(0, 0, 0)), 25, palette.violet, true);
        draw.line([positions[0], positions[6]], 'rgba(194,190,255,.57)', 1.2, 0, true);
        draw.line([positions[3], positions[5]], 'rgba(194,190,255,.57)', 1.2, 0, true);
    }
    function publishing(draw, playhead) {
        const model = (point) => rotate(point, 0.28 + 0.10 * Math.sin(playhead * 0.79), -0.35 + 0.30 * Math.sin(playhead * 0.56), -0.14);
        const leaf = (direction, curl, layer) => point => {
            const folded = rotate(point, 0, direction * curl, 0);
            return model(offset(folded, v(direction * 3, 0, layer)));
        };
        [-1, 1].forEach(side => {
            const page = [[0, -66], [side * 17, -72], [side * 78, -77], [side * 103, -69], [side * 103, 63],
                [side * 87, 57], [side * 24, 61], [0, 70]];
            const edges = side > 0 ? page : page.slice().reverse();
            const bend = 0.28 + 0.10 * Math.sin(playhead * 1.4) * side;
            polygonPrism(draw, edges.map(([x, y]) => [x * 1.04, y * 1.05]), leaf(side, bend, -9), 12, palette.cobalt, 1, 3.1);
            polygonPrism(draw, edges, leaf(side, bend, 3), 14, palette.ice, 0.98, 3);
            for (let index = 0; index < 5; index++) {
                const y = -28 + index * 13;
                lineOnFace(draw, leaf(side, bend, 4), [[side * 15, y], [side * 37, y - 4], [side * (index === 4 ? 64 : 83), y - 6]], 7.8, 'rgba(28,64,151,.62)', 1.65);
            }
            lineOnFace(draw, leaf(side, bend, 4), [[side * 15, -45], [side * 49, -51], [side * 79, -51]], 8.4, 'rgba(33,67,161,.84)', 3.25);
            lineOnFace(draw, leaf(side, bend, 4), [[side * 80, 44], [side * 87, 44]], 7.8, 'rgba(255,255,255,.93)', 1.7);
        });
        polygonPrism(draw, [[-14, -57], [11, -58], [13, 39], [0, 27], [-12, 38]], point => model(offset(rotate(point, -0.12, 0.10, -0.18), v(11, 14, 21))), 5, palette.pink, 1, 1.3);
    }
    function activity(draw, playhead) {
        const model = (point) => rotate(point, 0.31 + 0.17 * Math.sin(playhead * 0.61), -0.4 + 0.42 * Math.sin(playhead * 0.51), -0.18);
        const circle = (radius) => Array.from({ length: 40 }, (_, i) => [radius * Math.cos(tau * i / 40), radius * Math.sin(tau * i / 40)]);
        polygonPrism(draw, circle(78), model, 30, palette.cobalt, 1, 7);
        polygonPrism(draw, circle(69), point => model(offset(point, v(0, 0, 15))), 13, palette.ice, 0.97, 4);
        polygonPrism(draw, circle(58), point => model(offset(point, v(0, 0, 23))), 7, palette.slate, 1, 2);
        for (let index = 0; index < 12; index++) {
            const angle = tau * index / 12;
            const [cx, cy] = [Math.cos(angle), Math.sin(angle)];
            lineOnFace(draw, model, [[cx * 44, cy * 44], [cx * 51, cy * 51]], 28, index % 3 === 0 ? 'rgba(235,245,255,.97)' : 'rgba(189,213,255,.70)', index % 3 === 0 ? 2.8 : 1.7);
        }
        const minute = -0.9 + playhead * 0.95;
        const hour = -1.9 + playhead * 0.085;
        lineOnFace(draw, model, [[0, 0], [35 * Math.cos(minute), 35 * Math.sin(minute)]], 31, 'rgba(252,187,225,1)', 3.2);
        lineOnFace(draw, model, [[0, 0], [25 * Math.cos(hour), 25 * Math.sin(hour)]], 31, 'rgba(241,248,255,.98)', 4.6);
        draw.sphere(model(v(0, 0, 32)), 4, palette.pink, true);
    }
    function bubbleOutline(w, h, flip) {
        const outline = roundRect(w, h, Math.min(w, h) * 0.21);
        // The four rounded corners start on the right side of the bottom edge.
        outline.splice(4, 0, [w * .28, h / 2], [w * .19, h * .72], [w * .12, h / 2]);
        return flip ? outline.map(([x, y]) => [-x, y]).reverse() : outline;
    }
    function chat(draw, playhead) {
        const model = (point) => rotate(point, 0.27 + 0.10 * Math.sin(playhead * 0.7), -0.44 + 0.36 * Math.sin(playhead * 0.63), -0.14);
        const pulse = Math.sin(playhead * 2.25);
        const back = (point) => model(offset(rotate(point, -0.12, 0.18, 0.13), v(45, -37 + pulse * 4, -31)));
        const front = (point) => model(offset(rotate(point, 0.03, -0.04, -0.04), v(-30, 32 - pulse * 4, 31)));
        polygonPrism(draw, bubbleOutline(142, 82, true), back, 21, palette.ice, .92, 4.4);
        polygonPrism(draw, bubbleOutline(171, 96, false), front, 27, palette.cobalt, .98, 5.2);
        lineOnFace(draw, back, [[-34, -10], [32, -10]], 12, 'rgba(239,248,255,.82)', 2.2);
        lineOnFace(draw, back, [[-34, 7], [15, 7]], 12, 'rgba(229,245,255,.70)', 2.2);
        [-35, 0, 35].forEach((x, i) => {
            const raised = 5 + Math.max(0, Math.sin(playhead * 3 - i * .9)) * 3;
            draw.sphere(front(v(x, 1, 16)), raised, i === 1 ? palette.pink : palette.ice, true, 25);
        });
    }
    function backup(draw, playhead) {
        const world = (point) => rotate(point, 0.28 + Math.sin(playhead * 0.61) * 0.09, -0.48 + 0.36 * Math.sin(playhead * 0.56), -0.14);
        [0, 1, 2].forEach(index => {
            const drift = Math.sin(playhead * 1.4 + index * .82) * 4;
            const layer = (point) => world(offset(point, v(-17, 47 - index * 43 + drift, -12 + index * 5)));
            plate(draw, 158, 38, 50, layer, index === 2 ? palette.ice : palette.cobalt, Math.min(1, .94 + index * .03));
            lineOnFace(draw, layer, [[-58, 0], [11, 0]], 25.8, 'rgba(217,239,255,.58)', 1.6);
            draw.sphere(layer(v(51, 0, 27)), 4, palette.pink, true);
            draw.sphere(layer(v(64, 0, 27)), 3.3, palette.ice);
        });
        const outline = [[-51, -37], [-30, -38], [0, -49], [30, -38], [51, -37], [49, -5], [42, 18], [30, 32], [14, 42], [0, 51], [-14, 42], [-30, 32], [-42, 18], [-49, -5]];
        const shield = (point) => world(offset(rotate(point, 0.10, -0.24, 0.11), v(56, -5 + Math.sin(playhead) * 7, 47)));
        polygonPrism(draw, outline, shield, 14, palette.ice, .97, 4.1);
        polygonPrism(draw, outline.map(([x, y]) => [x * .82, y * .84]), point => shield(offset(point, v(0, 0, 8))), 6, palette.cobalt, .99, 1.5);
        lineOnFace(draw, shield, [[-18, -1], [-6, 14], [22, -16]], 12.5, 'rgba(251,221,241,.98)', 4.8);
    }
    function faceNormal(points) {
        const [a, b, c] = points;
        const u = v(b.x - a.x, b.y - a.y, b.z - a.z);
        const d = v(c.x - b.x, c.y - b.y, c.z - b.z);
        const normal = v(u.y * d.z - u.z * d.y, u.z * d.x - u.x * d.z, u.x * d.y - u.y * d.x);
        const length = Math.hypot(normal.x, normal.y, normal.z) || 1;
        return v(normal.x / length, normal.y / length, normal.z / length);
    }
    function files(draw, playhead) {
        const world = (point) => rotate(point, .19 + Math.sin(playhead * .8) * .1, -.43 + Math.sin(playhead * .56) * .37, -.16);
        const shell = [[-83, -34], [-38, -34], [-24, -51], [30, -51], [43, -34], [83, -34], [83, 47], [-83, 47]];
        polygonPrism(draw, shell, point => world(offset(point, v(0, 2, -22))), 12, palette.ice, .98, 5);
        [0, 1, 2].forEach(index => {
            const drawer = (point) => world(offset(rotate(point, .06, index * .08, -.1 + index * .11), v(index * 10 - 8, -17 - index * 12 + Math.sin(playhead + index) * 3, -10 + index * 11)));
            plate(draw, 119, 81, 5, drawer, index === 2 ? palette.ice : palette.cobalt, .98);
            lineOnFace(draw, drawer, [[-45, -21], [32, -21]], 3.5, 'rgba(228,241,255,.82)', 2);
        });
        const cover = (point) => world(offset(rotate(point, -.11, 0, -.05), v(0, 31, 29)));
        plate(draw, 170, 63, 17, cover, palette.cobalt, .99);
        lineOnFace(draw, cover, [[-53, -11], [-2, -11]], 9.4, 'rgba(209,229,255,.7)', 2);
        draw.sphere(cover(v(60, -8, 11)), 5.4, palette.pink, true);
    }
    const scenes = { planning, publishing, activity, chat, backup, files };
    return function makeWorkspaceArt(canvas) {
        const context = canvas.getContext('2d', { alpha: true });
        if (!context)
            return { setMotion() { }, setScene() { }, render() { }, destroy() { } };
        let width = 0, height = 0, dpr = 1, viewScale = 1;
        let key = 'planning';
        let animate = false;
        let request = 0;
        let time = 0;
        let last = 0;
        let list = [];
        const camera = 660;
        const viewportX = () => width * 0.5;
        const viewportY = () => height * 0.49 + Math.sin(time * 0.87) * 5 * viewScale;
        function project(point) {
            const scale = camera / (camera - point.z) * viewScale;
            return { x: viewportX() + point.x * scale, y: viewportY() + point.y * scale, scale };
        }
        function trace(points) {
            context.beginPath();
            points.forEach((point, i) => i ? context.lineTo(point.x, point.y) : context.moveTo(point.x, point.y));
        }
        const draw = {
            face(points, metal, alpha, border) {
                const normal = faceNormal(points);
                if (normal.z < -0.025 && alpha > 0.78)
                    return;
                const light = clamp((normal.x * -0.45 + normal.y * -0.51 + normal.z * 0.55) * 0.38 + 0.69, .39, 1.08);
                list.push({
                    depth: points.reduce((acc, p) => acc + p.z, 0) / points.length,
                    paint() {
                        const projected = points.map(project);
                        const xs = projected.map(p => p.x), ys = projected.map(p => p.y);
                        const left = Math.min(...xs), top = Math.min(...ys), bottom = Math.max(...ys);
                        const hue = context.createLinearGradient(left, top, left + Math.max(16, (Math.max(...xs) - left) * .49), bottom + .01);
                        hue.addColorStop(0, rgba(modulate(metal[0], light), alpha));
                        hue.addColorStop(.33, rgba(modulate(metal[0], light * .84), alpha));
                        hue.addColorStop(1, rgba(modulate(metal[1], light * 1.08), alpha));
                        trace(projected);
                        context.closePath();
                        context.fillStyle = hue;
                        context.fill();
                        context.strokeStyle = border || rgba(modulate(metal[0], light * .66), alpha * .55);
                        context.lineWidth = (border ? .95 : .58) * viewScale;
                        context.stroke();
                    }
                });
            },
            line(points, color, strokeWidth, zBoost = 0, thinGlow = false) {
                list.push({
                    depth: points.reduce((acc, p) => acc + p.z, 0) / points.length + zBoost,
                    paint() {
                        trace(points.map(project));
                        context.lineWidth = strokeWidth * viewScale;
                        context.lineJoin = 'round';
                        context.lineCap = 'round';
                        context.strokeStyle = color;
                        if (thinGlow) {
                            context.shadowBlur = 2.5 * viewScale;
                            context.shadowColor = color;
                        }
                        context.stroke();
                        context.shadowBlur = 0;
                    }
                });
            },
            sphere(point, radius, metal, glow = false, zBoost = 0) {
                list.push({
                    depth: point.z + radius * 0.4 + zBoost,
                    paint() {
                        const p = project(point);
                        const r = radius * p.scale;
                        if (!r)
                            return;
                        if (glow) {
                            const halo = context.createRadialGradient(p.x, p.y, r * .2, p.x, p.y, r * 2.3);
                            halo.addColorStop(0, rgba(metal[0], .54));
                            halo.addColorStop(1, rgba(metal[0], 0));
                            context.fillStyle = halo;
                            context.fillRect(p.x - r * 2.4, p.y - r * 2.4, r * 4.8, r * 4.8);
                        }
                        const color = context.createRadialGradient(p.x - r * .35, p.y - r * .39, 0, p.x, p.y, r * 1.16);
                        color.addColorStop(0, 'rgba(253,254,255,1)');
                        color.addColorStop(.34, rgba(metal[0]));
                        color.addColorStop(.72, rgba(metal[1]));
                        color.addColorStop(1, rgba(modulate(metal[1], 0.62)));
                        context.beginPath();
                        context.arc(p.x, p.y, r, 0, tau);
                        context.fillStyle = color;
                        context.fill();
                    }
                });
            }
        };
        const stars = Array.from({ length: 57 }, (_, i) => ({
            x: (Math.sin((i + 41) * 59.53) + 1) * .5,
            y: (Math.sin((i + 2) * 13.87) + 1) * .5,
            r: i % 9 === 0 ? 1.1 : .53 + (i % 3) * .12,
            phase: i * .71
        }));
        function backdrop() {
            const radius = Math.min(width * .5, height * .65);
            if (!radius)
                return;
            const x = viewportX(), y = viewportY();
            const tint = context.createRadialGradient(x, y, 0, x, y, radius);
            tint.addColorStop(0, 'rgba(68,132,255,.41)');
            tint.addColorStop(.53, 'rgba(79,116,253,.15)');
            tint.addColorStop(1, 'rgba(29,83,212,0)');
            context.fillStyle = tint;
            context.fillRect(0, 0, width, height);
            stars.forEach(star => {
                const alpha = .16 + (.29 + .16 * Math.sin(star.phase + time * 1.2)) * (star.r > .9 ? 1 : .61);
                context.fillStyle = 'rgba(188,218,255,' + alpha + ')';
                context.beginPath();
                context.arc(star.x * width, star.y * height, star.r, 0, tau);
                context.fill();
            });
        }
        function render() {
            if (!width || !height)
                return;
            context.setTransform(dpr, 0, 0, dpr, 0, 0);
            context.clearRect(0, 0, width, height);
            backdrop();
            list = [];
            elliptical(draw, 160, 119, 0.44 + Math.sin(time * .39) * .1, -.36, time * 1.09 + .25, 'rgba(217,235,255,.40)', false, palette.pink);
            elliptical(draw, 143, 134, -.59, .43, time * .76 + 2.4, 'rgba(132,187,254,.35)', true, palette.ice);
            elliptical(draw, 130, 139, .19, .13, time * .48 + 4.2, 'rgba(154,183,253,.20)', true, null);
            scenes[key](draw, time);
            list.sort((a, b) => a.depth - b.depth);
            list.forEach(item => item.paint());
        }
        function fit() {
            const size = canvas.getBoundingClientRect();
            const nextW = Math.round(size.width), nextH = Math.round(size.height);
            const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
            if (nextW === width && nextH === height && nextDpr === dpr)
                return;
            width = nextW;
            height = nextH;
            dpr = nextDpr;
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            viewScale = Math.min(width / 435, height / 287);
            render();
        }
        function tick(now) {
            if (!animate)
                return;
            if (last)
                time += Math.min(.045, (now - last) * .001);
            last = now;
            render();
            request = window.requestAnimationFrame(tick);
        }
        const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
        if (observer)
            observer.observe(canvas);
        window.addEventListener('resize', fit);
        fit();
        function setMotion(state) {
            const next = Boolean(state);
            if (next === animate)
                return;
            animate = next;
            last = 0;
            if (animate)
                request = window.requestAnimationFrame(tick);
            else
                window.cancelAnimationFrame(request);
            render();
        }
        return {
            setScene(id) {
                const alias = { plan: 'planning', publish: 'publishing', timeline: 'activity', conversation: 'chat', storage: 'backup' };
                const requested = alias[id] || id;
                key = scenes[requested] ? requested : 'planning';
                fit();
                render();
            },
            setMotion,
            render,
            destroy() {
                setMotion(false);
                if (observer)
                    observer.disconnect();
                window.removeEventListener('resize', fit);
            }
        };
    };
})();
