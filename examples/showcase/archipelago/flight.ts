import { addToScene, createBankedFreeCamera, type SceneContext } from "@babylonjs/lite";
import { clamp, mix, type Sample } from "./terrain.js";

// Each knot holds eye, look-at and bank. Both curves wrap across the same seam.
const knots = [
    [-11, 36, -146, -8, 18, -3, 0.015],
    [14, 30, -98, 25, 22, -47, 0.084],
    [12, 36, -56, 27, 22, -33, -0.12],
    [2, 56, -23, -10, 37, 16, -0.085],
    [-8, 81, 9, -19, 38, 31, -0.05],
    [-26, 86, 48, -35, 36, 28, -0.11],
    [-65, 55, 45, -46, 18, 2, 0.09],
    [-82, 39, 2, -60, 15, -38, 0.08],
    [-82, 32, -44, -53, 18, -55, 0.14],
    [-60, 37, -86, -33, 16, -49, 0.06],
    [-35, 41, -127, -13, 17, -36, -0.04],
];

function spline(t: number, axis: number) {
    const i = Math.floor(t), f = t - i;
    const at = (offset: number) => knots[(i + offset + knots.length) % knots.length][axis];
    const a = at(-1), b = at(0), c = at(1), d = at(2);
    return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
}

export function flight(scene: SceneContext, canvas: HTMLCanvasElement, sample: Sample, reduced: boolean, signal: AbortSignal) {
    const [x, y, z, tx, ty, tz] = knots[0];
    const camera = createBankedFreeCamera({ x, y, z }, { x: tx, y: ty, z: tz });
    function frame() {
        const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
        camera.fov = clamp(0.85 / Math.max(0.5, aspect), 0.85, 1.46);
    }
    frame();
    window.addEventListener("resize", frame, { signal });
    camera.nearPlane = 0.18;
    camera.farPlane = 1800;
    addToScene(scene, camera);
    const eye = camera.position;
    const buttons = document.querySelectorAll<HTMLButtonElement>("[data-mode]");
    const keys = new Set<string>();
    let mode = reduced ? "free" : "tour";
    let progress = 0, yaw = 0, pitch = 0, bank = 0;
    let azimuth = -0.28, elevation = 0.64, radius = 235;
    let drag: PointerEvent | undefined;
    let transition = 0;

    function aim(dx: number, dy: number, dz: number) {
        yaw = Math.atan2(dx, dz);
        pitch = Math.atan2(dy, Math.hypot(dx, dz));
    }
    aim(tx - x, ty - y, tz - z);
    function choose(next: string) {
        if (mode !== next) {
            transition = next === "free" || reduced ? 0 : 1;
            mode = next;
            keys.clear();
        }
        for (const button of buttons) button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
    }
    choose(mode);
    for (const button of buttons) {
        button.addEventListener("click", () => {
            choose(button.dataset.mode!);
            canvas.focus({ preventScroll: true });
        }, { signal });
    }
    window.addEventListener("keydown", (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]")) return;
        if (e.target instanceof HTMLInputElement && e.code.startsWith("Arrow")) return;
        if (e.target instanceof HTMLButtonElement && e.code === "Space") return;
        if (!/^(Key[WASDQE]|Arrow(Up|Down|Left|Right)|Space|ShiftLeft|ShiftRight)$/.test(e.code)) return;
        e.preventDefault();
        if (mode !== "free") choose("free");
        keys.add(e.code);
    }, { signal });
    window.addEventListener("keyup", e => keys.delete(e.code), { signal });
    window.addEventListener("blur", () => { keys.clear(); drag = undefined; }, { signal });
    canvas.addEventListener("pointerdown", e => {
        if (!e.isPrimary) return;
        canvas.setPointerCapture(e.pointerId);
        drag = e;
    }, { signal });
    canvas.addEventListener("lostpointercapture", () => { drag = undefined; }, { signal });
    canvas.addEventListener("pointermove", e => {
        if (!drag || drag.pointerId !== e.pointerId) return;
        const dx = (e.clientX - drag.clientX) * 0.004, dy = (e.clientY - drag.clientY) * 0.004;
        if (!dx && !dy) return;
        drag = e;
        if (mode === "orbit") {
            azimuth -= dx;
            elevation = clamp(elevation + dy, 0.26, 1.42);
        } else {
            if (mode === "tour") choose("free");
            yaw += dx;
            pitch = clamp(pitch - dy, -1.49, 1.49);
        }
    }, { signal });
    canvas.addEventListener("wheel", e => {
        if (mode !== "orbit") return;
        e.preventDefault();
        radius = clamp(radius * Math.exp(e.deltaY * 0.001), 124, 310);
    }, { signal, passive: false });

    const held = (a: string, b?: string) => Number(keys.has(a) || (b !== undefined && keys.has(b)));
    function update(dt: number) {
        if (mode === "free") {
            const forward = held("KeyW", "ArrowUp") - held("KeyS", "ArrowDown");
            const strafe = held("KeyD", "ArrowRight") - held("KeyA", "ArrowLeft");
            const rise = held("Space") - held("ShiftLeft", "ShiftRight");
            const step = 23 * dt / Math.max(1, Math.hypot(forward, strafe, rise));
            const along = forward * Math.cos(pitch);
            eye.x = clamp(eye.x + step * (along * Math.sin(yaw) + strafe * Math.cos(yaw)), -320, 320);
            eye.z = clamp(eye.z + step * (along * Math.cos(yaw) - strafe * Math.sin(yaw)), -320, 320);
            eye.y = Math.min(250, eye.y + step * (rise + forward * Math.sin(pitch)));
            bank = mix(bank, (held("KeyE") - held("KeyQ")) * 0.58, 1 - Math.exp(-5 * dt));
        } else {
            const orbit = mode === "orbit";
            if (orbit && !drag && !reduced) azimuth += dt * 0.048;
            if (!orbit) progress = (progress + dt / 8.5) % knots.length;
            const path = (axis: number) => spline(progress, axis);
            const r = radius * Math.cos(elevation);
            const weight = transition ? 1 - Math.exp(-dt * 2.25) : 1;
            transition = Math.max(0, transition - dt * 0.32);
            eye.set(
                mix(eye.x, orbit ? r * Math.sin(azimuth) : path(0), weight),
                mix(eye.y, orbit ? radius * Math.sin(elevation) + 8 : path(1), weight),
                mix(eye.z, orbit ? -r * Math.cos(azimuth) : path(2), weight),
            );
            const prevYaw = yaw, prevPitch = pitch;
            aim((orbit ? 0 : path(3)) - eye.x, (orbit ? 8 : path(4)) - eye.y, (orbit ? 0 : path(5)) - eye.z);
            yaw = prevYaw + Math.atan2(Math.sin(yaw - prevYaw), Math.cos(yaw - prevYaw)) * weight;
            pitch = mix(prevPitch, pitch, weight);
            bank = mix(bank, orbit ? 0 : path(6), weight);
        }
        eye.y = Math.max(eye.y, 1.5, sample(eye.x, eye.z).h + 2.2);
        const sin = Math.sin(yaw), cos = Math.cos(yaw);
        camera.target.set(eye.x + sin * Math.cos(pitch), eye.y + Math.sin(pitch), eye.z + cos * Math.cos(pitch));
        const tilt = Math.sin(pitch) * Math.cos(bank);
        camera.upVector.set(cos * Math.sin(bank) - sin * tilt, Math.cos(pitch) * Math.cos(bank), -sin * Math.sin(bank) - cos * tilt);
        return mode === "tour" ? "Scenic Autopilot" : mode === "orbit" ? "Overview Orbit" : "Free Flight";
    }
    update(0);
    return { camera, update };
}
