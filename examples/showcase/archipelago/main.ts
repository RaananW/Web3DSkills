import {
    StandardToneMapping, addMeshesToTask, addTaskAfter, addToScene, createCsmDirectionalShadowGenerator, createDirectionalLight,
    createEngine, createRenderTask, createSceneContext, createVolumetricFogDustTask, disposeEngine, disposeScene, disposeVolumetricFog,
    enableDeviceLostSceneRecovery, enableSurfaceResizeObserver, enableVolumetricFog, enableVolumetricFogEnvironmentAmbient,
    enableVolumetricFogFarField, enableVolumetricFogSunAttenuation, loadProceduralSkyEnvironment, onBeforeRender,
    registerSceneWithShadowSupport, setLightDiffuseColor, setLightIntensity, setShadowTaskCasterMeshes, startEngine,
    splitLinearSceneTasks, stopEngine, updateProceduralSkyEnvironment, type ProceduralSkyEnvironmentOptions, type VolumetricFog,
} from "@babylonjs/lite";
import { mountExampleMeta } from "../shared/meta.js";
import { bindVisibilityPause, prefersReducedMotion, showFallback } from "../shared/webgpu.js";
import { soundscape } from "./audio.js";
import { flight } from "./flight.js";
import { populate } from "./props.js";
import { mix, smooth, terrain, tint, type RGB } from "./terrain.js";
import { beaconLighting, waterSky } from "./waterSky.js";

function daylight(hour: number) {
    const night = smooth(18.1, 20.9, hour);
    const noon = Math.max(0, Math.sin(Math.PI * (hour - 6.25) / 12));
    const sunset = smooth(12, 18, hour);
    const altitude = 0.095 + noon * 1.19 + night * 0.33;
    const bearing = 0.51 - (hour - 6.5) * 0.27 + night * 4.08;
    const sun: RGB = [Math.sin(bearing) * Math.cos(altitude), Math.sin(altitude), Math.cos(bearing) * Math.cos(altitude)];
    const amber = tint([1.26, 0.63, 0.32], [1.54, 0.42, 0.135], sunset);
    const light = tint(tint(amber, [1.18, 1.1, 0.96], noon), [0.092, 0.16, 0.32], night);
    const haze = tint([1.32, 0.65, 0.4], [1.16, 0.32, 0.2], sunset);
    const horizon = tint(tint(haze, [0.65, 0.91, 1.18], noon), [0.044, 0.071, 0.156], night);
    const zenith = tint(tint([0.025, 0.112, 0.32], [0.044, 0.32, 0.76], noon), [0.002, 0.006, 0.027], night);
    const sky: ProceduralSkyEnvironmentOptions = {
        sunDirection: sun, luminance: 0.54 + 0.42 * noon + 0.6 * night, turbidity: 4.8 - 2 * noon,
        rayleigh: 1.95 - noon * 0.65, mieCoefficient: 0.005, mieDirectionalG: 0.8,
    };
    return { sun, light, horizon, zenith, sky, night, noon, beacon: 0.12 + 0.56 * (1 - noon) + night * 0.56 };
}

function clock(signal: AbortSignal) {
    const slider = document.querySelector<HTMLInputElement>("#hour")!;
    const output = document.querySelector("output")!;
    const presets = document.querySelectorAll<HTMLButtonElement>("[data-hour]");
    function select() {
        const minutes = Math.round(slider.valueAsNumber * 60);
        output.value = `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
        slider.setAttribute("aria-valuetext", output.value);
        for (const preset of presets) preset.setAttribute("aria-pressed", String(slider.value === preset.dataset.hour));
    }
    slider.addEventListener("input", select, { signal });
    for (const preset of presets) {
        preset.addEventListener("click", () => {
            slider.value = preset.dataset.hour!;
            select();
        }, { signal });
    }
    select();
    return () => slider.valueAsNumber;
}

async function main() {
    mountExampleMeta("archipelago");
    if (!("gpu" in navigator)) {
        showFallback("fallback", "WebGPU is unavailable", "Open Archipelago Dawn in a WebGPU-enabled browser over HTTPS or localhost.");
        return;
    }
    const canvas = document.querySelector<HTMLCanvasElement>("#renderCanvas")!;
    const telemetry = document.querySelector<HTMLElement>("#telemetry")!;
    const controller = new AbortController();
    const { signal } = controller;
    const reduced = prefersReducedMotion();
    let release: (() => void) | undefined;
    function close() {
        controller.abort();
        release?.();
        release = undefined;
    }
    window.addEventListener("pagehide", close, { once: true, signal });

    // Lite keeps the culling, shadow cascades and fog on one WebGPU frame graph.
    const engine = await createEngine(canvas, { msaaSamples: 4, maxDevicePixelRatio: 1.25 });
    if (signal.aborted) return disposeEngine(engine);
    const scene = createSceneContext(engine);
    let fog: VolumetricFog | undefined;
    let unbind: (() => void) | undefined;
    const resize = enableSurfaceResizeObserver(engine);
    const recovery = enableDeviceLostSceneRecovery(engine, {
        onRecoveryFailed: error => showFallback("fallback", "Graphics device lost", `Reload to restart the flight. ${error}`),
    });
    function dispose() {
        stopEngine(engine);
        unbind?.();
        resize();
        recovery.disable();
        if (fog) disposeVolumetricFog(fog);
        disposeScene(scene);
        disposeEngine(engine);
    }
    try {
        scene.imageProcessing = { exposure: 1.12, contrast: 1.06, toneMappingEnabled: true, toneMapping: StandardToneMapping };
        const target = clock(signal);
        let hour = target(), mood = daylight(hour);
        const sky = await loadProceduralSkyEnvironment(scene, mood.sky);
        if (signal.aborted) return dispose();
        const { land, ocean, sample } = terrain(engine, scene);
        const pilot = flight(scene, canvas, sample, reduced, signal);
        const world = populate(engine, scene, sample);
        const sun = createDirectionalLight([-mood.sun[0], -mood.sun[1], -mood.sun[2]], 2.7);
        addToScene(scene, sun);
        const shadow = createCsmDirectionalShadowGenerator(engine, sun, {
            mapSize: 1536, numCascades: 3, shadowMaxZ: 305, lambda: 0.44,
            stabilizeCascades: true, cascadeBlendPercentage: 0.12, darkness: 0.14, worldSpaceBias: 0.055,
        });
        sun.shadowGenerator = shadow;
        setShadowTaskCasterMeshes(shadow, [land, ...world.casters]);
        const mist = enableVolumetricFog(scene, engine, {
            density: 0.0062, height: 2, heightFalloff: 0.075, maxDensity: 0.014,
            albedo: [0.86, 0.925, 1], sun, sunRadianceScale: 1.28, shadowsEnabled: true,
            anisotropy: 0.55, maxDistance: 112, tileSize: 16, depthSlices: 48,
        });
        fog = mist;
        enableVolumetricFogEnvironmentAmbient(mist, { intensity: 0.38 });
        enableVolumetricFogFarField(mist, { maxOpacity: 0.72, skyDistance: 640 });
        enableVolumetricFogSunAttenuation(mist);
        const dust = createVolumetricFogDustTask(mist, {
            count: 1800, radius: 12, size: 0.009, intensity: 5, timeScale: reduced ? 0 : 1,
        });
        // The fog pass accepts only built-in linear materials. Insert our linear WGSL draws
        // between terrain and fog, loading both HDR color and the MSAA target's own depth.
        const phases = splitLinearSceneTasks(scene, engine);
        const coast = createRenderTask({
            name: "Sky, waves and beacon", rt: phases.sceneTexture, sharedRt: true,
            clr: false, depthClear: false, autoMirror: false,
        }, engine, scene);
        addMeshesToTask(scene.defaultRenderTask!, scene.meshes);
        const sea = waterSky(engine, pilot.camera, ocean, world.lantern);
        for (const mesh of sea.meshes) addToScene(scene, mesh);
        addMeshesToTask(coast, sea.meshes);
        const pointLighting = beaconLighting(coast, world.tower, world.light);
        addTaskAfter(scene, coast, phases.opaqueTask);
        addTaskAfter(scene, dust, phases.afterOpaqueTask);

        function illuminate() {
            const [x, y, z] = mood.sun;
            sun.position.set(200 * x, 200 * y, 200 * z);
            sun.direction.set(-x, -y, -z);
            sun.specular = mood.light;
            setLightDiffuseColor(sun, mood.light);
            setLightIntensity(sun, 2.7 - 0.42 * mood.noon - 1.36 * mood.night);
            mist.density = 0.0062 - 0.0027 * mood.noon + 0.0008 * mood.night;
            mist.ambientRadiance = tint(mood.zenith, mood.horizon, 0.22);
            world.illuminate(mood.beacon);
            pointLighting();
            sea.illuminate(mood);
        }
        illuminate();
        sea.animate(0);
        world.sail(0);
        await registerSceneWithShadowSupport(scene);
        if (signal.aborted) return dispose();
        const listen = soundscape(pilot.camera, world.lantern, signal);
        let time = 0, display = 0, iblHour = hour, iblDelay = 0, busy = false;
        onBeforeRender(scene, delta => {
            const dt = Math.min(delta, 80) / 1000;
            time += reduced ? 0 : dt;
            const mode = pilot.update(dt);
            const goal = target();
            if (hour !== goal) {
                hour = reduced || Math.abs(hour - goal) < 0.008 ? goal : mix(hour, goal, 1 - Math.exp(-3.2 * dt));
                mood = daylight(hour);
                illuminate();
            }
            // Regenerating the irradiance cube is asynchronous. Coalesce slider events, including the last tick.
            iblDelay -= dt;
            if (!busy && iblDelay <= 0 && iblHour !== hour) {
                busy = true;
                iblDelay = 0.2;
                iblHour = hour;
                void updateProceduralSkyEnvironment(sky, mood.sky).catch(error => {
                    if (!signal.aborted) console.error("Failed to update sky lighting", error);
                }).finally(() => { busy = false; });
            }
            sea.animate(time);
            if (!reduced) world.sail(time);
            listen();
            display -= dt;
            if (display <= 0) {
                telemetry.textContent = `${world.count.toLocaleString()} instances · ${Math.round(pilot.camera.position.y)} m · ${mode}`;
                display = 0.15;
            }
        });
        const start = () => {
            void startEngine(engine).then(() => document.getElementById("loading")?.remove());
        };
        unbind = bindVisibilityPause(() => stopEngine(engine), start);
        release = dispose;
        if (!document.hidden) start();
    } catch (error) {
        dispose();
        if (!signal.aborted) {
            controller.abort();
            throw error;
        }
    }
}

void main().catch(async error => {
    console.error("Archipelago Dawn could not start", error);
    const { decodeError } = await import("@babylonjs/lite");
    showFallback("fallback", "Could not start the flight", decodeError(error));
});
