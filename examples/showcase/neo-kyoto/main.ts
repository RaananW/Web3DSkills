import {
    addMeshesToTask, addTask, addTaskAfter, addToScene, createBloomPostProcessTask,
    createChromaticAberrationPostProcessTask, createEngine, createHemisphericLight, createRenderTarget,
    createRenderTask, createSceneContext, createVolumetricFogDustTask, disposeEngine, disposeScene,
    disposeVolumetricFog, enableSurfaceResizeObserver, enableVolumetricFog, enableVolumetricFogClusteredLights,
    enableVolumetricFogFarField, onBeforeRender, onEngineDeviceLost, onEngineGpuError, registerScene,
    splitLinearSceneTasks, StandardToneMapping, startEngine, stopEngine, type EngineContext, type SceneContext,
} from "@babylonjs/lite";
import { mountExampleMeta } from "../shared/meta.js";
import { bindVisibilityPause, prefersReducedMotion, showFallback } from "../shared/webgpu.js";
import { createTour } from "./camera.js";
import { createDistrict } from "./city.js";

mountExampleMeta("neo-kyoto");
const canvas = document.querySelector<HTMLCanvasElement>("#renderCanvas")!;
const loading = document.querySelector<HTMLElement>("#loading")!;
const reduced = prefersReducedMotion();
const lifetime = new AbortController();
const { signal } = lifetime;

function buildDistrict(engine: EngineContext, scene: SceneContext) {
    scene.clearColor = { r: 0.01, g: 0.018, b: 0.058, a: 1 };
    scene.imageProcessing = { exposure: 0.97, contrast: 1.13, toneMappingEnabled: true, toneMapping: StandardToneMapping };
    const tour = createTour(scene, canvas, reduced, signal);
    const sky = createHemisphericLight([0.3, 1, -0.2], 0.68);
    sky.diffuseColor = [0.33, 0.56, 1];
    sky.groundColor = [0.25, 0.13, 0.39];
    addToScene(scene, sky);
    const district = createDistrict(engine, scene);

    // Lite's fog requires an opaque PBR scene. Own depth on the HDR target so the WGSL
    // pass can load both attachments before the fog reconstructs the visible surfaces.
    const rt = createRenderTarget({ format: "rgba16float", dFormat: "depth24plus-stencil8", samples: 1, size: engine });
    const opaque = createRenderTask({ name: "scene", rt, clrColor: scene.clearColor, autoMirror: false }, engine, scene);
    addMeshesToTask(opaque, scene.meshes);
    addTask(scene, opaque);
    const fog = enableVolumetricFog(scene, engine, {
        density: 0.0126, height: 1, heightFalloff: 0.016, maxDensity: 0.04, maxDistance: 95,
        ambientRadiance: [0.036, 0.045, 0.124], albedo: [0.87, 0.93, 1],
        tileSize: 16, depthSlices: 56, anisotropy: 0.27,
    });
    enableVolumetricFogClusteredLights(fog, district.cluster, { falloff: "standard", radianceScale: 0.14 });
    enableVolumetricFogFarField(fog, { maxOpacity: 0.94, skyDistance: 410 });
    const linear = splitLinearSceneTasks(scene, engine);
    const surfaces = createRenderTask({
        name: "Wet streets and holograms", rt: linear.sceneTexture, sharedRt: true,
        clr: false, depthClear: false, autoMirror: false,
    }, engine, scene);
    for (const mesh of district.surfaces) addToScene(scene, mesh);
    addMeshesToTask(surfaces, district.surfaces);
    addTaskAfter(scene, surfaces, linear.opaqueTask);
    const mist = createVolumetricFogDustTask(fog, {
        count: 6400, radius: 16, size: 0.014, intensity: 4.4, drift: [0.75, -4.2, 0.14],
        turbulence: 0.12, twinkle: 0.28, timeScale: reduced ? 0 : 1,
    });
    addTaskAfter(scene, mist, linear.afterOpaqueTask);
    const bloom = createBloomPostProcessTask({
        name: "Neon spill", sourceTexture: linear.sceneTexture, threshold: 0.76, kernel: 52, weight: 0.43,
    }, engine, scene);
    const lens = createChromaticAberrationPostProcessTask({
        name: "Chromatic lens", sourceTexture: bloom.outputTexture, aberrationAmount: 0, radialIntensity: 1.2,
    }, engine, scene);
    addTaskAfter(scene, bloom, linear.transparentTask);
    addTaskAfter(scene, lens, bloom);
    linear.source = lens.outputTexture;

    let seed = district.seed;
    const seedLabel = document.querySelector<HTMLOutputElement>("#seed")!;
    const mood = document.querySelector<HTMLSelectElement>("#mood")!;
    const density = document.querySelector<HTMLInputElement>("#density")!;
    const chromatic = document.querySelector<HTMLInputElement>("#lens")!;
    seedLabel.value = String(seed);
    document.querySelector("#traffic")!.textContent = district.trafficCount.toLocaleString("en-US");
    document.querySelector("#lights")!.textContent = String(district.cluster.pointLights.length + district.cluster.spotLights.length);
    mood.addEventListener("change", () => district.setMood(mood.selectedIndex), { signal });
    density.addEventListener("input", () => {
        fog.density = density.valueAsNumber * 0.0003;
        document.querySelector("#fogValue")!.textContent = `${density.value}%`;
    }, { signal });
    chromatic.addEventListener("change", () => {
        lens.aberrationAmount = chromatic.checked ? 9 : 0;
        lens.updateUniforms();
    }, { signal });
    document.querySelector("#regenerate")!.addEventListener("click", () => {
        seed = (seed + 0x9e3779b9) >>> 0;
        district.generate(seed, mood.selectedIndex);
        seedLabel.value = String(seed);
    }, { signal });
    let elapsed = 0;
    onBeforeRender(scene, (ms) => {
        const dt = Math.min(ms, 100) / 1000;
        tour(dt);
        if (!reduced) {
            elapsed += dt;
            district.tick(elapsed);
        }
    });
    return fog;
}

async function main() {
    if (!("gpu" in navigator)) {
        showFallback("fallback", "WebGPU required", "Open this district in a WebGPU-enabled browser over HTTPS or localhost.");
        return;
    }
    const engine = await createEngine(canvas, { msaaSamples: 1, maxDevicePixelRatio: 1.5 });
    if (signal.aborted) {
        disposeEngine(engine);
        return;
    }
    const scene = createSceneContext(engine, { defaultRenderTask: false });
    const unsubscribeLost = onEngineDeviceLost(engine, (info) => {
        if (info.reason !== "destroyed") fail(new Error(info.message || "Graphics device lost. Reload to reconnect."));
    });
    const unsubscribeError = onEngineGpuError(engine, (error) => fail(new Error(error.message)));
    let fog: ReturnType<typeof buildDistrict> | undefined;
    let resizeOff: (() => void) | undefined;
    let visibilityOff: (() => void) | undefined;
    function dispose() {
        visibilityOff?.();
        resizeOff?.();
        stopEngine(engine);
        unsubscribeLost();
        unsubscribeError();
        if (fog) disposeVolumetricFog(fog);
        disposeScene(scene);
        disposeEngine(engine);
    }
    try {
        fog = buildDistrict(engine, scene);
        await registerScene(scene);
    } finally {
        if (signal.aborted) dispose();
        else signal.addEventListener("abort", dispose, { once: true });
    }
    if (signal.aborted) return;
    resizeOff = enableSurfaceResizeObserver(engine);
    async function resume() {
        await startEngine(engine);
        if (!signal.aborted) loading.hidden = true;
    }
    visibilityOff = bindVisibilityPause(() => stopEngine(engine), () => void resume().catch(fail));
    if (!document.hidden) await resume();
}

async function fail(error: unknown) {
    if (signal.aborted) return;
    lifetime.abort();
    console.error(error);
    const { decodeError } = await import("@babylonjs/lite");
    showFallback("fallback", "Could not render Neo-Kyoto", decodeError(error));
}

window.addEventListener("pagehide", () => lifetime.abort(), { once: true, signal });
void main().catch(fail);
