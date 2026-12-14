import HavokPhysics from "@babylonjs/havok";
import {
    addToScene, createEngine, createFreeCamera, createHavokWorld, createSceneContext, createSurface,
    disposeEngine, disposePhysics, disposeScene, disposeSurface, enableHavokFloatingOrigin,
    enableSurfaceResizeObserver, onBeforeRender, registerScene, registerSceneWithShadowSupport,
    setPhysicsTimestep, startEngine, stopEngine, type Vec3,
} from "@babylonjs/lite";
import { mountExampleMeta } from "../shared/meta.js";
import { bindVisibilityPause, prefersReducedMotion, showFallback } from "../shared/webgpu.js";
import { atmosphere, lightSky } from "./atmosphere.js";
import { createRocks, createStations } from "./models.js";
import { createSimulation } from "./physics.js";
import { createTerrain, ground, sites } from "./terrain.js";

mountExampleMeta("canyon-outpost");
const element = (id: string) => document.getElementById(id)!;
const canvas = document.querySelector<HTMLCanvasElement>("#renderCanvas")!;
const wires = document.querySelector<HTMLCanvasElement>("#debug-layer")!;
const reduced = prefersReducedMotion();
const events = new AbortController();
const { signal } = events;
const cleanup: (() => void)[] = [];

function dispose() {
    events.abort();
    while (cleanup.length) cleanup.pop()!();
}

function fail(error: unknown) {
    if (signal.aborted) return;
    console.error("Canyon Outpost", error);
    dispose();
    showFallback("fallback", "Unable to start Canyon Outpost", error instanceof Error ? error.message : String(error));
}

async function main() {
    if (!("gpu" in navigator)) {
        showFallback("fallback", "WebGPU required", "Open this example in a WebGPU-capable browser on HTTPS or localhost.");
        return;
    }
    // Lite 1.44 rejects useFloatingOrigin with volumetric fog (#1192). Keep high precision
    // matrices and explicitly move the entire render/physics frame together instead.
    const engine = await createEngine(canvas, {
        useHighPrecisionMatrix: true, maxDevicePixelRatio: 1.5, msaaSamples: devicePixelRatio > 1 ? 1 : 4,
    });
    if (signal.aborted) return disposeEngine(engine);
    cleanup.push(() => disposeEngine(engine), enableSurfaceResizeObserver(engine));
    const scene = createSceneContext(engine);
    cleanup.push(() => disposeScene(scene));
    const camera = createFreeCamera({ x: 2, y: 3, z: -7 }, { x: 0, y: 2, z: 0 });
    camera.nearPlane = 0.16;
    camera.farPlane = 7200;
    camera.fov = 1.02;
    addToScene(scene, camera);
    const [havok] = await Promise.all([HavokPhysics(), lightSky(scene)]);
    if (signal.aborted) return;
    const world = createHavokWorld(scene, havok, { x: 0, y: -8.4, z: 0 });
    cleanup.push(() => disposePhysics(world));
    // Keep the entire contact island inside one Havok region, including probes at the tile edges.
    await enableHavokFloatingOrigin(world, 512);
    if (signal.aborted) return;
    setPhysicsTimestep(world, 0);

    // Lite's linear fog pass accepts only opaque lit materials, not the viewer's line material.
    const surface = createSurface(engine, wires, { alphaMode: "premultiplied", maxDevicePixelRatio: 1 });
    cleanup.push(() => disposeSurface(surface), enableSurfaceResizeObserver(surface));
    const overlay = createSceneContext(surface);
    cleanup.push(() => disposeScene(overlay));
    overlay.clearColor = { r: 0, g: 0, b: 0, a: 0 };
    const lens = createFreeCamera({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 1 });
    lens.nearPlane = camera.nearPlane;
    lens.farPlane = camera.farPlane;
    addToScene(overlay, lens);
    const sim = createSimulation(engine, scene, overlay, world);
    cleanup.push(sim.dispose);
    const stations = createStations(engine, scene);
    const rocks = createRocks(engine, scene);
    const casters = scene.meshes.slice();
    const terrain = createTerrain(engine, scene);
    const origin = { x: 0, y: 0, z: 0 };
    const worldPosition = new Float64Array(3);
    let focus: Vec3 = origin;
    let site = 0, shifts = 0, clock = 0, lastHud = -1;
    let scout = false, preview = false, snapCamera = true;
    let angle = -0.19, pitch = -0.15, orbit = -0.19, lift = 2.24;
    const velocity = { x: 0, y: 0, z: 0 };
    const keys = new Set<string>();
    const warpButtons = document.querySelectorAll<HTMLButtonElement>("[data-site]");

    function center(at: Vec3) {
        focus = at;
        const mesh = terrain(at, origin);
        rocks.center(at, origin);
        stations.center(origin, at);
        return mesh;
    }

    function shift(next: Vec3, reset: boolean) {
        const delta = { x: next.x - origin.x, y: next.y - origin.y, z: next.z - origin.z };
        if (delta.x || delta.y || delta.z) shifts++;
        origin.x = next.x;
        origin.y = next.y;
        origin.z = next.z;
        const p = camera.position;
        p.set(p.x - delta.x, p.y - delta.y, p.z - delta.z);
        sim.rebase(center(origin), delta, reset);
        lastHud = -1;
    }

    shift(sites[0], true);
    const air = atmosphere(engine, scene, casters, reduced);
    cleanup.push(air.dispose);

    function toggle(id: string, enabled: boolean, text: string) {
        const button = element(id);
        button.setAttribute("aria-pressed", String(enabled));
        button.textContent = text;
    }

    function mode(fly: boolean) {
        scout = fly;
        keys.clear();
        velocity.x = velocity.y = velocity.z = 0;
        if (fly) {
            const a = camera.position, b = camera.target;
            angle = Math.atan2(b.x - a.x, b.z - a.z);
            pitch = Math.atan2(b.y - a.y, Math.hypot(b.x - a.x, b.z - a.z));
        } else {
            snapCamera = true;
            orbit = -0.19;
            lift = 2.24;
            if (focus !== origin) center(origin);
        }
        toggle("camera", fly, fly ? "Free-Fly Scout" : "Rover Chase");
        element("tips").textContent = fly ? "WASD to fly · Drag to look · E / Q rise / fall · Shift fast"
            : "WASD / arrows to drive · Drag to orbit · Space to jump";
    }

    function warp(index: number) {
        site = index;
        if (!reduced) element("exposure").animate([{ opacity: 0.55 }, { opacity: 0 }], { duration: 350 });
        shift(sites[site], true);
        mode(false);
        warpButtons.forEach((button, i) => button.setAttribute("aria-pressed", String(site === i)));
        element("site").textContent = sites[site].name;
    }

    function follow(yaw: number, dt: number) {
        const p = sim.position;
        const eye = camera.position;
        const t = snapCamera || reduced ? 1 : 1 - Math.exp(-dt * 8.5);
        angle += Math.atan2(Math.sin(yaw + orbit - angle), Math.cos(yaw + orbit - angle)) * t;
        const portrait = canvas.clientWidth < 650;
        const distance = portrait ? 11 : site === 1 ? 10 : 8.3;
        const x = p.x - distance * Math.sin(angle), z = p.z - distance * Math.cos(angle);
        const y = Math.max(p.y + lift, ground(origin.x + x, origin.z + z) - origin.y + 1.25);
        eye.set(x, eye.y + (y - eye.y) * t, z);
        eye.y = Math.max(eye.y, ground(origin.x + x, origin.z + z) - origin.y + 0.7);
        camera.target.set(p.x, p.y + (portrait ? -0.2 : site === 1 ? 2.1 : 1.66), p.z);
        snapCamera = false;
    }

    function fly(forward: number, right: number, climb: number, dt: number) {
        const dx = Math.sin(angle), dz = Math.cos(angle), cp = Math.cos(pitch), sp = Math.sin(pitch);
        const rate = keys.has("ShiftLeft") || keys.has("ShiftRight") ? 115 : 33;
        const t = reduced ? 1 : 1 - Math.exp(-dt * 8);
        velocity.x += ((forward * dx * cp + right * dz) * rate - velocity.x) * t;
        velocity.z += ((forward * dz * cp - right * dx) * rate - velocity.z) * t;
        velocity.y += ((forward * sp + climb) * rate - velocity.y) * t;
        const p = camera.position;
        p.x += velocity.x * dt;
        p.z += velocity.z * dt;
        const x = p.x + origin.x, z = p.z + origin.z;
        p.y = Math.max(ground(x, z) - origin.y + 1.3, p.y + velocity.y * dt);
        camera.target.set(p.x + dx * cp, p.y + sp, p.z + dz * cp);
        if (Math.hypot(x - focus.x, z - focus.z) > 176) center(anchor(x, z));
    }

    function anchor(x: number, z: number) {
        x = 2 * Math.round(x / 2);
        z = 2 * Math.round(z / 2);
        return { x, y: Math.round(ground(x, z)), z };
    }

    function axis(up: string, down: string, altUp = up, altDown = down) {
        return Number(keys.has(up) || keys.has(altUp)) - Number(keys.has(down) || keys.has(altDown));
    }

    function frame(ms: number) {
        const dt = Math.min(ms, 100) / 1000;
        clock += dt;
        const p = sim.position;
        worldPosition[0] = origin.x + p.x;
        worldPosition[1] = origin.y + p.y;
        worldPosition[2] = origin.z + p.z;
        if (Math.hypot(p.x, p.z) > 176) shift(anchor(worldPosition[0], worldPosition[2]), false);
        const forward = axis("KeyW", "KeyS", "ArrowUp", "ArrowDown");
        const right = axis("KeyD", "KeyA", "ArrowRight", "ArrowLeft");
        const time = reduced ? 0 : clock;
        const { speed, yaw, ulp } = sim.update(dt, time, origin, scout ? 0 : forward, scout ? 0 : right, preview);
        if (scout) fly(forward, right, axis("KeyE", "KeyQ"), dt);
        else follow(yaw, dt);
        stations.update(time);
        const eye = camera.position, aim = camera.target;
        rocks.detail(eye.x + origin.x, eye.z + origin.z, origin);
        lens.fov = camera.fov;
        lens.position.set(eye.x, eye.y, eye.z);
        lens.target.set(aim.x, aim.y, aim.z);
        air.dome.position.set(eye.x, eye.y, eye.z);
        air.fog.height = focus.y - origin.y;
        if (clock - lastHud > 0.1) {
            lastHud = clock;
            element("coords").textContent = Array.from(worldPosition, v => (v / 1000).toFixed(5)).join("  ");
            element("speed").textContent = `${Math.round(speed * 3.6)} km/h`;
            element("shifts").textContent = String(shifts);
            element("precision").textContent = preview ? `Naive Float32 · ${(ulp * 1000).toFixed(3)} mm ULP · error ×128` : "";
        }
    }

    frame(0);
    onBeforeRender(scene, frame);
    await registerSceneWithShadowSupport(scene);
    if (signal.aborted) return;
    await registerScene(overlay);
    if (signal.aborted) return;

    function click(id: string, action: () => void) {
        element(id).addEventListener("click", action, { signal });
    }
    document.querySelector(".hud-dock")!.addEventListener("click", e => {
        if (e instanceof MouseEvent && e.detail > 0) canvas.focus({ preventScroll: true });
    }, { signal });
    warpButtons.forEach((button, index) => button.addEventListener("click", () => warp(index), { signal }));
    click("reset", () => warp(site));
    click("camera", () => mode(!scout));
    click("boost", sim.hop);
    click("beacon", sim.launch);
    click("debug", () => {
        wires.hidden = !wires.hidden;
        sim.setDebug(!wires.hidden);
        toggle("debug", !wires.hidden, `Havok Debug · ${wires.hidden ? "Off" : "On"}`);
    });
    click("origin", () => {
        preview = !preview;
        toggle("origin", !preview, `Floating Origin · ${preview ? "Off" : "On"}`);
    });
    window.addEventListener("keydown", event => {
        if (document.querySelector("dialog[open]") || event.metaKey || event.ctrlKey || event.altKey) return;
        if (event.code === "Space" && event.target instanceof HTMLButtonElement && event.target.matches(":focus-visible")) return;
        if (event.code.startsWith("Arrow") || event.code === "Space") event.preventDefault();
        if (event.repeat) return;
        keys.add(event.code);
        if (event.code === "Space") sim.hop();
        if (event.code === "KeyF") sim.launch();
        if (event.code === "KeyR") warp(site);
    }, { signal });
    window.addEventListener("keyup", e => keys.delete(e.code), { signal });
    window.addEventListener("blur", () => keys.clear(), { signal });
    document.querySelector("[data-open-meta]")?.addEventListener("click", () => keys.clear(), { signal });
    for (const button of document.querySelectorAll<HTMLButtonElement>("[data-key]")) {
        button.addEventListener("pointerdown", e => {
            button.setPointerCapture(e.pointerId);
            keys.add(button.dataset.key!);
        }, { signal });
        button.addEventListener("lostpointercapture", () => keys.delete(button.dataset.key!), { signal });
    }
    canvas.addEventListener("pointerdown", e => canvas.setPointerCapture(e.pointerId), { signal });
    canvas.addEventListener("pointermove", e => {
        if (!canvas.hasPointerCapture(e.pointerId)) return;
        if (scout) {
            angle += e.movementX * 0.005;
            pitch = Math.max(-1.5, Math.min(1.5, pitch - e.movementY * 0.005));
        } else {
            orbit -= e.movementX * 0.006;
            lift = Math.max(0.6, Math.min(8, lift + e.movementY * 0.025));
        }
    }, { signal });
    cleanup.push(bindVisibilityPause(() => {
        keys.clear();
        stopEngine(engine);
    }, () => void startEngine(engine).catch(fail)), () => stopEngine(engine));
    if (!document.hidden) await startEngine(engine);
    if (!signal.aborted) element("loading").hidden = true;
}

window.addEventListener("pagehide", dispose, { once: true, signal });
void main().catch(fail);
