import { addToScene, createFreeCamera, type SceneContext } from "@babylonjs/lite";

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export function createTour(scene: SceneContext, canvas: HTMLCanvasElement, reduced: boolean, signal: AbortSignal) {
    // Keep one camera for the cluster grid, depth reconstruction and both HDR passes.
    const camera = createFreeCamera({ x: 0, y: 2, z: -95 }, { x: 0, y: 4, z: -65 });
    camera.nearPlane = 0.16;
    camera.farPlane = 520;
    camera.fov = 1.04;
    addToScene(scene, camera);

    const mode = document.querySelector<HTMLSelectElement>("#camera")!;
    const hint = document.querySelector<HTMLElement>("#hint")!;
    const keys = new Set<string>();
    let drag: PointerEvent | null = null;
    let orbit = -1.28, elevation = 0.82, radius = 141, autoOrbit = !reduced;
    let yaw = 0, pitch = 0.105, x = 0, z = -95;
    let phase = -0.77, paused = reduced;

    function describe() {
        keys.clear();
        drag = null;
        hint.textContent = mode.value === "walk" ? "WASD / arrows to walk · Drag to look"
            : mode.value === "drone" ? "Drag to orbit · Scroll to zoom"
            : paused ? "Tap the view to start the tour" : "Tap the view to pause the tour";
        canvas.style.cursor = mode.value === "guide" ? "pointer" : "grab";
    }
    describe();
    mode.addEventListener("change", () => {
        describe();
        if (mode.value === "walk") canvas.focus({ preventScroll: true });
    }, { signal });
    canvas.addEventListener("pointerdown", (e) => {
        if (!e.isPrimary || e.button !== 0) return;
        canvas.focus({ preventScroll: true });
        if (mode.value === "guide") {
            paused = !paused;
            describe();
            return;
        }
        if (mode.value === "drone") autoOrbit = false;
        canvas.setPointerCapture(e.pointerId);
        drag = e;
        canvas.style.cursor = "grabbing";
    }, { signal });
    canvas.addEventListener("pointermove", (e) => {
        if (drag?.pointerId !== e.pointerId) return;
        const dx = e.clientX - drag.clientX, dy = e.clientY - drag.clientY;
        drag = e;
        if (mode.value === "drone") {
            orbit -= dx * 0.005;
            elevation = clamp(elevation + dy * 0.005, 0.71, 1.38);
        } else {
            yaw += dx * 0.004;
            pitch = clamp(pitch - dy * 0.004, -1.2, 1.32);
        }
    }, { signal });
    canvas.addEventListener("lostpointercapture", () => {
        drag = null;
        canvas.style.cursor = "grab";
    }, { signal });
    canvas.addEventListener("wheel", (e) => {
        if (mode.value !== "drone") return;
        e.preventDefault();
        autoOrbit = false;
        radius = clamp(radius + e.deltaY * 0.1, 116, 224);
    }, { passive: false, signal });
    window.addEventListener("keydown", (e) => {
        if (mode.value !== "walk" || e.altKey || e.metaKey || e.ctrlKey || document.querySelector("dialog[open]")) return;
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
        if (/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(e.code)) {
            e.preventDefault();
            keys.add(e.code);
        }
    }, { signal });
    window.addEventListener("keyup", (e) => keys.delete(e.code), { signal });
    window.addEventListener("blur", () => keys.clear(), { signal });
    const down = (a: string, b: string) => Number(keys.has(a) || keys.has(b));

    function update(dt: number) {
        if (mode.value === "guide") {
            if (!paused) phase += dt * 0.047;
            const forward = Math.cos(phase);
            const px = 2.1 * Math.sin(phase * 5), pz = 136 * Math.sin(phase);
            const y = 3.08 + 0.94 * Math.sin(phase * 3 + 1.3);
            camera.position.set(px, y, pz);
            const tilt = Math.atan2(0.086 * Math.sin(phase) + 0.054 * Math.cos(phase * 5), forward);
            camera.target.set(px + Math.sin(tilt) * 24, y + 2.35 + 0.97 * Math.cos(phase * 4), pz + Math.cos(tilt) * 24);
        } else if (mode.value === "drone") {
            if (autoOrbit) orbit += dt * 0.042;
            const r = radius * Math.cos(elevation);
            camera.position.set(r * Math.cos(orbit), 27 + radius * Math.sin(elevation), r * Math.sin(orbit));
            camera.target.set(0, 27, 0);
        } else {
            const forward = down("KeyW", "ArrowUp") - down("KeyS", "ArrowDown");
            const right = down("KeyD", "ArrowRight") - down("KeyA", "ArrowLeft");
            const step = 5.4 * dt / Math.max(1, Math.hypot(forward, right));
            const s = Math.sin(yaw), c = Math.cos(yaw);
            x = clamp(x + (forward * s + right * c) * step, -8.2, 8.2);
            z = clamp(z + (forward * c - right * s) * step, -170, 170);
            camera.position.set(x, 1.68, z);
            camera.target.set(x + s, 1.68 + Math.tan(pitch), z + c);
        }
    }
    update(0);
    return update;
}
