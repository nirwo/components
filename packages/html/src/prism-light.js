// Built from packages/react/src/motion/prismLight.ts by tools/build-light.mjs. Edit that file, then run the tool.
import { FRAGMENT_SHADER, MAX_BANDS, VERTEX_SHADER } from "./prism-light-shader.js";
const MAX_PIXELS = 2_600_000;
const MIN_QUALITY = 0.5;
const SLOW_FRAME_MS = 26;
const INTRO_SECONDS = 2.4;
const PULSE_SECONDS = 1.1;
/** The finished picture, for visitors who asked for less motion. */
const STILL_TIME = 4;
const REST = { angle: 2.86, yaw: 0.42, pitch: 0.1 };
const MAX_SWING = 0.95;
/** Renderers that draw WebGL on the processor. Browsers don't report these as slow in every case. */
const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|basic render/i;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
/** An ancestor with this attribute is the area whose pointer aims the light; otherwise the component is. */
const STAGE_SELECTOR = "[data-pz-light-stage]";
/** Without a graphics card the light would keep a processor core busy for as long as it shows. */
function isDrawnInSoftware(gl) {
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    return SOFTWARE_RENDERER.test(String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)));
}
function compile(gl) {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX_SHADER], [gl.FRAGMENT_SHADER, FRAGMENT_SHADER]]) {
        const shader = gl.createShader(type);
        if (!shader)
            return null;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
        return null;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "corner");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    return program;
}
/** Resolves CSS colours, tokens and light-dark() included, to the exact bytes the page paints. */
function createColourReader(host) {
    const context = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
    return (colours) => {
        const probe = host.appendChild(document.createElement("i"));
        // With reduced motion the kit gives every element a tiny transition, which would answer with the old colour.
        probe.style.setProperty("transition", "none", "important");
        const read = colours.map((colour) => {
            probe.style.color = colour;
            if (!context)
                return [0, 0, 0];
            context.fillStyle = getComputedStyle(probe).color;
            context.fillRect(0, 0, 1, 1);
            const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;
            return [red / 255, green / 255, blue / 255];
        });
        probe.remove();
        return read;
    };
}
const spectrumStop = (turn) => `light-dark(oklch(${turn ? 66 : 56}% 0.2 calc(var(--pz-hue) + ${turn})), oklch(78% 0.15 calc(var(--pz-hue) + ${turn})))`;
/**
 * Draws the moving light of a Refraction on its canvas with WebGL and marks the root `data-live`
 * once there is a picture. Where WebGL is missing, or drawn without a graphics card, it does nothing:
 * the drawing in the markup stays.
 */
export function createPrismLight(root) {
    const canvas = root.querySelector(".pz-refraction__light");
    const glass = root.querySelector(".pz-refraction__mark");
    const rows = root.querySelector(".pz-refraction__bands");
    if (!canvas || !glass || !rows)
        return null;
    const stage = root.closest(STAGE_SELECTOR) ?? root;
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
    const program = gl && !isDrawnInSoftware(gl) && compile(gl);
    if (!gl || !program)
        return null;
    const names = ["size", "ratio", "centre", "radius", "rows", "count", "source", "turn", "exitShift", "time", "intro", "pulse", "focus", "isDark", "ground", "cols", "spec"];
    const uniform = Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(program, name)]));
    const readColours = createColourReader(glass);
    const calm = window.matchMedia(REDUCED_MOTION);
    let isStill = calm.matches;
    let isPaused = false;
    let isLost = false;
    let frame = 0;
    let lastTick = 0;
    let quality = 1;
    let slowFrames = 0;
    let isOnScreen = true;
    let palette = "";
    let time = isStill ? STILL_TIME : 0;
    let pulseStart = Number.NEGATIVE_INFINITY;
    let focus = -1;
    const aim = { angle: REST.angle, yaw: REST.yaw, pitch: REST.pitch, isActive: false };
    const now = { angle: REST.angle, yaw: REST.yaw, pitch: REST.pitch };
    const measure = () => {
        const box = canvas.getBoundingClientRect();
        const limit = Math.sqrt(MAX_PIXELS / Math.max(1, box.width * box.height));
        const ratio = Math.min(window.devicePixelRatio || 1, limit) * quality;
        const [width, height] = [Math.round(box.width * ratio), Math.round(box.height * ratio)];
        if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width;
            canvas.height = height;
            gl.viewport(0, 0, width, height);
        }
        const glassBox = glass.getBoundingClientRect();
        const rowsBox = rows.getBoundingClientRect();
        gl.uniform2f(uniform.size, box.width, height / ratio);
        gl.uniform1f(uniform.ratio, ratio);
        gl.uniform2f(uniform.centre, glassBox.left + glassBox.width / 2 - box.left, glassBox.top + glassBox.height / 2 - box.top);
        gl.uniform1f(uniform.radius, glassBox.width / 2);
        gl.uniform3f(uniform.rows, rowsBox.left - box.left, rowsBox.top - box.top, rowsBox.height);
        return glassBox;
    };
    const syncPalette = () => {
        const style = getComputedStyle(glass);
        const tones = Array.from(rows.children, (row) => row.dataset.tone ?? "surface").slice(0, MAX_BANDS);
        const next = [style.getPropertyValue("--pz-hue"), style.colorScheme, style.color, style.getPropertyValue("--pz-refraction-ground"), ...tones].join("|");
        if (next === palette)
            return false;
        const isChange = palette !== "";
        palette = next;
        const [ground, ink, ...rest] = readColours([
            "var(--pz-refraction-ground, var(--pz-ground))",
            "var(--pz-ink)",
            spectrumStop(-65),
            spectrumStop(0),
            spectrumStop(65),
            ...tones.map((tone) => `var(--pz-${tone})`),
        ]);
        gl.uniform3fv(uniform.ground, ground);
        gl.uniform1f(uniform.isDark, ink[0] > ground[0] ? 1 : 0);
        gl.uniform3fv(uniform.spec, rest.slice(0, 3).flat());
        gl.uniform3fv(uniform.cols, rest.slice(3).flat());
        gl.uniform1f(uniform.count, tones.length);
        return isChange;
    };
    const draw = (elapsed) => {
        if (isLost || rows.childElementCount === 0)
            return;
        measure();
        if (syncPalette() && !isStill)
            pulseStart = time;
        const sway = isStill ? 0 : 1;
        const follow = 1 - Math.exp(-elapsed * (aim.isActive ? 5 : 1.6));
        now.angle += ((aim.isActive ? aim.angle : REST.angle + Math.sin(time * 0.35) * 0.16 * sway) - now.angle) * follow;
        now.yaw += ((aim.isActive ? aim.yaw : REST.yaw + Math.sin(time * 0.42) * 0.3 * sway) - now.yaw) * follow;
        now.pitch += ((aim.isActive ? aim.pitch : REST.pitch + Math.sin(time * 0.31) * 0.1 * sway) - now.pitch) * follow;
        gl.uniform2f(uniform.source, Math.cos(now.angle), Math.sin(now.angle));
        gl.uniform2f(uniform.turn, now.yaw, now.pitch);
        gl.uniform1f(uniform.exitShift, Math.sin(now.angle) * -26);
        gl.uniform1f(uniform.time, time);
        gl.uniform1f(uniform.intro, isStill ? 1 : Math.min(1, time / INTRO_SECONDS));
        gl.uniform1f(uniform.pulse, Math.min(9, (time - pulseStart) / PULSE_SECONDS - 0.15));
        gl.uniform1f(uniform.focus, focus);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        root.toggleAttribute("data-live", true);
    };
    /** Drops the resolution, never the frame rate, on machines that can't keep up. */
    const adapt = (elapsedMs) => {
        slowFrames = elapsedMs > SLOW_FRAME_MS ? slowFrames + 1 : Math.max(0, slowFrames - 1);
        if (slowFrames < 20 || quality <= MIN_QUALITY)
            return;
        quality = Math.max(MIN_QUALITY, quality * 0.75);
        slowFrames = 0;
    };
    const isRunning = () => !isLost && !isStill && !isPaused && isOnScreen && !document.hidden;
    const tick = (stamp) => {
        const elapsedMs = Math.min(64, stamp - (lastTick || stamp));
        lastTick = stamp;
        const elapsed = elapsedMs / 1000;
        time += elapsed;
        adapt(elapsedMs);
        draw(elapsed);
        frame = isRunning() ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
        if (frame)
            return;
        lastTick = 0;
        if (isRunning())
            frame = requestAnimationFrame(tick);
        else
            draw(0);
    };
    const onPointerMove = (event) => {
        if (isStill || event.pointerType === "touch")
            return;
        const box = glass.getBoundingClientRect();
        const x = event.clientX - (box.left + box.width / 2);
        const y = event.clientY - (box.top + box.height / 2);
        // Whichever side the pointer is on, the light comes from the left: it has to leave to the right.
        const swing = Math.max(-MAX_SWING, Math.min(MAX_SWING, Math.atan2(y, Math.max(60, Math.abs(x)))));
        aim.isActive = true;
        aim.angle = Math.PI - swing;
        aim.yaw = 0.42 + Math.max(-1, Math.min(1, x / 700)) * 0.6;
        aim.pitch = 0.1 + Math.max(-1, Math.min(1, y / 500)) * 0.4;
        const row = event.target.closest?.(".pz-refraction__band");
        focus = row ? Array.from(rows.children).indexOf(row) : -1;
    };
    const onPointerLeave = () => {
        aim.isActive = false;
        focus = -1;
    };
    const onCalmChange = () => {
        isStill = calm.matches;
        if (isStill) {
            time = STILL_TIME;
            onPointerLeave();
        }
        wake();
    };
    const onContextLost = () => {
        isLost = true;
        root.removeAttribute("data-live");
    };
    // With the loop stopped, a new hue, theme, size or set of bands still needs one new picture.
    const refresh = () => {
        if (!frame)
            draw(0);
    };
    const watcher = new MutationObserver(() => requestAnimationFrame(refresh));
    const scope = root.closest(".pz");
    if (scope)
        watcher.observe(scope, { attributes: true, attributeFilter: ["style", "data-scheme"] });
    watcher.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style"] });
    watcher.observe(rows, { attributes: true, attributeFilter: ["data-tone"], childList: true, subtree: true });
    const resizer = new ResizeObserver(refresh);
    resizer.observe(canvas);
    const onScreen = new IntersectionObserver((entries) => {
        isOnScreen = entries[entries.length - 1].isIntersecting;
        wake();
    });
    onScreen.observe(canvas);
    const listeners = new AbortController();
    const { signal } = listeners;
    stage.addEventListener("pointermove", onPointerMove, { signal });
    stage.addEventListener("pointerleave", onPointerLeave, { signal });
    canvas.addEventListener("webglcontextlost", onContextLost, { signal });
    calm.addEventListener("change", onCalmChange, { signal });
    // The system switching between light and dark changes no attribute.
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => requestAnimationFrame(refresh), { signal });
    document.addEventListener("visibilitychange", wake, { signal });
    wake();
    return {
        setPaused(next) {
            isPaused = next;
            wake();
        },
        destroy() {
            cancelAnimationFrame(frame);
            listeners.abort();
            watcher.disconnect();
            resizer.disconnect();
            onScreen.disconnect();
        },
    };
}
