import {
    AcesToneMapping,
    addToScene,
    attachControl,
    attachSceneSsaoPipeline,
    computeProceduralSkySunColor,
    createArcRotateCamera,
    createBox,
    createCsgFromMesh,
    createCylinder,
    createDirectionalLight,
    createEngine,
    createGround,
    createHemisphericLight,
    createMeshFromCsg,
    createPbrMaterial,
    createPcfDirectionalShadowGenerator,
    createPointLight,
    createSceneContext,
    createSceneSsaoPipeline,
    createSphere,
    csgIntersect,
    csgSubtract,
    csgUnion,
    disposeEngine,
    disposeMeshGpu,
    disposeScene,
    disposeSceneSsaoPipeline,
    enableArcRotateKeyboardControls,
    enableDeviceLostSceneRecovery,
    exportSceneAsGlb,
    getMeshGeometry,
    getMeshIndexedDrawInfo,
    interpolateArcRotateCamera,
    loadProceduralSkyEnvironment,
    onBeforeRender,
    registerSceneWithShadowSupport,
    removeFromScene,
    resizeEngine,
    setCameraLimits,
    setMeshVisible,
    setPbrAnisotropy,
    setPbrClearCoat,
    setPbrEmissive,
    setPbrIridescence,
    setShadowTaskCasterMeshes,
    startEngine,
    stopEngine,
    type ArcRotateInterpolationGoal,
    type CsgSolid,
    type EngineContext,
    type Material,
    type Mesh,
    type SceneContext,
} from "@babylonjs/lite";
import { bindVisibilityPause, prefersReducedMotion, showFallback } from "../shared/webgpu.js";
import { mountExampleMeta } from "../shared/meta.js";

type BaseKind = "box" | "sphere" | "cylinder";
type CutterKind = "sphere" | "cylinder" | "box" | "crossbore";
type Operation = "subtract" | "intersect" | "union";
type MaterialKey = "titanium" | "emerald" | "bronze" | "obsidian";

interface SculptState {
    base: BaseKind;
    cutter: CutterKind;
    operation: Operation;
    offset: { x: number; y: number; z: number };
    scale: number;
    material: MaterialKey;
    xray: boolean;
    orbit: boolean;
}

const PLINTH_HEIGHT = 0.5;
const HALF_HEIGHT = 1.1;
// The base solid rests exactly on the plinth top, so its centre defines the sculpt origin.
const SCULPT_Y = PLINTH_HEIGHT + HALF_HEIGHT;
const MIN_REBUILD_INTERVAL_MS = 28;

const SKY = {
    sunDirection: [0.5, 0.62, 0.6] as const,
    luminance: 0.55,
    turbidity: 3.2,
    rayleigh: 1.4,
    mieCoefficient: 0.004,
    mieDirectionalG: 0.8,
};

const VIEWS: Record<string, ArcRotateInterpolationGoal> = {
    hero: { alpha: -0.78, beta: 1.12, radius: 8.4, target: { x: 0, y: SCULPT_Y, z: 0 } },
    top: { alpha: -0.78, beta: 0.2, radius: 7.6, target: { x: 0, y: SCULPT_Y - 0.3, z: 0 } },
    close: { alpha: -0.25, beta: 1.3, radius: 4.4, target: { x: 0, y: SCULPT_Y, z: 0 } },
};

const OPERATION_LABEL: Record<Operation, string> = {
    subtract: "Subtract (A − B)",
    intersect: "Intersect (A ∩ B)",
    union: "Union (A ∪ B)",
};

function buildMaterial(key: MaterialKey): Material {
    switch (key) {
        case "titanium": {
            const mat = createPbrMaterial({
                baseColorFactor: [0.66, 0.67, 0.7, 1],
                metallicFactor: 1,
                roughnessFactor: 0.34,
            });
            setPbrAnisotropy(mat, { isEnabled: true, intensity: 0.55, direction: [1, 0] });
            return mat;
        }
        case "emerald": {
            const mat = createPbrMaterial({
                baseColorFactor: [0.02, 0.42, 0.2, 1],
                metallicFactor: 0.1,
                roughnessFactor: 0.3,
            });
            setPbrClearCoat(mat, { isEnabled: true, intensity: 1, roughness: 0.04 });
            return mat;
        }
        case "bronze":
            return createPbrMaterial({
                baseColorFactor: [0.86, 0.5, 0.2, 1],
                metallicFactor: 1,
                roughnessFactor: 0.26,
            });
        case "obsidian": {
            const mat = createPbrMaterial({
                baseColorFactor: [0.025, 0.027, 0.04, 1],
                metallicFactor: 0.7,
                roughnessFactor: 0.14,
            });
            setPbrClearCoat(mat, { isEnabled: true, intensity: 1, roughness: 0.05 });
            setPbrIridescence(mat, {
                isEnabled: true,
                intensity: 0.95,
                indexOfRefraction: 1.4,
                minimumThickness: 180,
                maximumThickness: 520,
            });
            return mat;
        }
    }
}

interface CutterPart {
    mesh: Mesh;
    // Euler XYZ rotation of the part before the cutter-wide spin about world Y.
    rotation: readonly [number, number, number];
}

function buildCutterParts(engine: EngineContext): Record<CutterKind, CutterPart[]> {
    const bore = () => createCylinder(engine, { height: 3.4, diameter: 0.56, tessellation: 20 });
    return {
        sphere: [{ mesh: createSphere(engine, { diameter: 1.6, segments: 16 }), rotation: [0, 0, 0] }],
        cylinder: [
            {
                mesh: createCylinder(engine, { height: 3.4, diameter: 0.82, tessellation: 24 }),
                rotation: [0, 0, Math.PI / 2],
            },
        ],
        box: [{ mesh: createBox(engine, { size: 1.3 }), rotation: [0, 0, 0] }],
        crossbore: [
            { mesh: bore(), rotation: [0, 0, 0] },
            { mesh: bore(), rotation: [0, 0, Math.PI / 2] },
            { mesh: bore(), rotation: [Math.PI / 2, 0, 0] },
        ],
    };
}

function requireElement<T extends HTMLElement>(id: string): T {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing #${id}`);
    return el as T;
}

async function main(): Promise<void> {
    mountExampleMeta("csg-sculptor");

    const status = requireElement<HTMLElement>("status");

    if (!("gpu" in navigator)) {
        status.textContent = "WebGPU unavailable";
        status.classList.add("warn");
        showFallback(
            "fallback",
            "WebGPU is not available in this browser",
            "The CSG Sculptor renders through Babylon Lite on WebGPU. Open this showcase in a recent Chrome, Edge or Safari with WebGPU enabled.",
        );
        return;
    }

    const canvas = requireElement<HTMLCanvasElement>("renderCanvas");

    let engine: EngineContext;
    try {
        engine = await createEngine(canvas, {
            msaaSamples: 4,
            maxDevicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
        });
    } catch (error) {
        status.textContent = "GPU init failed";
        status.classList.add("warn");
        showFallback(
            "fallback",
            "Could not initialize WebGPU",
            error instanceof Error ? error.message : String(error),
        );
        return;
    }

    const reduced = prefersReducedMotion();
    let disposed = false;

    const recovery = enableDeviceLostSceneRecovery(engine, {
        onLost: () => setStatus("GPU device lost — recovering…", true),
        onRecovered: () => setStatus("GPU recovered"),
        onRecoveryFailed: () => setStatus("GPU recovery failed — reload the page", true),
    });

    const scene = createSceneContext(engine);
    scene.clearColor = { r: 0.035, g: 0.045, b: 0.07, a: 1 };
    scene.imageProcessing = {
        exposure: 1.0,
        contrast: 1.1,
        toneMappingEnabled: true,
        toneMapping: AcesToneMapping,
    };

    // ---- Camera ------------------------------------------------------------------------------
    const hero = VIEWS.hero;
    const camera = createArcRotateCamera(hero.alpha ?? 0, hero.beta ?? 1, hero.radius ?? 8, {
        ...(hero.target ?? { x: 0, y: SCULPT_Y, z: 0 }),
    });
    camera.fov = 0.72;
    addToScene(scene, camera);
    enableArcRotateKeyboardControls();
    const detachControls = attachControl(camera, canvas, scene, { keyboard: true });
    const clearLimits = setCameraLimits(
        camera,
        {
            lowerBetaLimit: 0.12,
            upperBetaLimit: Math.PI / 2 - 0.05,
            lowerRadiusLimit: 3.2,
            upperRadiusLimit: 15,
        },
        scene,
    );

    // ---- Lighting: procedural sky IBL + 3-point rig ------------------------------------------
    await loadProceduralSkyEnvironment(scene, SKY);

    const sunColor = computeProceduralSkySunColor(SKY);
    const key = createDirectionalLight([-0.55, -0.95, -0.62], 2.5);
    key.diffuse = sunColor;
    key.specular = sunColor;
    key.position.set(6, 9, 7);
    addToScene(scene, key);

    const fill = createHemisphericLight([0, 1, 0], 0.35);
    fill.diffuseColor = [0.62, 0.72, 0.95];
    fill.groundColor = [0.16, 0.12, 0.1];
    addToScene(scene, fill);

    // Cool rim from behind-left keeps the silhouette separated from the dark studio backdrop.
    const rim = createDirectionalLight([0.6, -0.25, 0.75], 1.1);
    rim.diffuse = [0.55, 0.78, 1];
    rim.specular = [0.55, 0.78, 1];
    addToScene(scene, rim);

    const kicker = createPointLight([-3.2, 2.4, -3.4], 14);
    kicker.diffuse = [1, 0.72, 0.5];
    kicker.specular = [1, 0.72, 0.5];
    kicker.range = 12;
    addToScene(scene, kicker);

    // ---- Studio set -------------------------------------------------------------------------
    const floor = createGround(engine, { width: 300, height: 300 });
    floor.material = createPbrMaterial({
        baseColorFactor: [0.05, 0.055, 0.07, 1],
        metallicFactor: 0,
        roughnessFactor: 0.78,
    });
    floor.receiveShadows = true;
    addToScene(scene, floor);

    const plinth = createCylinder(engine, { height: PLINTH_HEIGHT, diameter: 4.4, tessellation: 56 });
    plinth.position.y = PLINTH_HEIGHT / 2;
    plinth.material = createPbrMaterial({
        baseColorFactor: [0.11, 0.12, 0.15, 1],
        metallicFactor: 0.1,
        roughnessFactor: 0.55,
    });
    plinth.receiveShadows = true;
    addToScene(scene, plinth);

    // ---- CSG sources -------------------------------------------------------------------------
    const baseMeshes: Record<BaseKind, Mesh> = {
        box: createBox(engine, { size: HALF_HEIGHT * 2 }),
        sphere: createSphere(engine, { diameter: HALF_HEIGHT * 2, segments: 24 }),
        cylinder: createCylinder(engine, { height: HALF_HEIGHT * 2, diameter: 1.9, tessellation: 40 }),
    };
    const baseSolids = {} as Record<BaseKind, CsgSolid>;
    for (const kind of Object.keys(baseMeshes) as BaseKind[]) {
        const mesh = baseMeshes[kind];
        mesh.position.y = SCULPT_Y;
        baseSolids[kind] = createCsgFromMesh(mesh);
        // Only the immutable solid is needed; release the unused GPU buffers.
        disposeMeshGpu(mesh);
    }

    // X-ray cutter meshes double as CSG sources: createCsgFromMesh bakes whatever transform they hold.
    const cutterParts = buildCutterParts(engine);
    const xrayMaterial = createPbrMaterial({
        baseColorFactor: [0.25, 0.85, 1, 0.3],
        metallicFactor: 0,
        roughnessFactor: 0.35,
        alphaBlend: true,
        alpha: 0.3,
        doubleSided: true,
    });
    setPbrEmissive(xrayMaterial, [0.04, 0.32, 0.46]);
    for (const parts of Object.values(cutterParts)) {
        for (const part of parts) {
            part.mesh.material = xrayMaterial;
            part.mesh.receiveShadows = false;
            addToScene(scene, part.mesh);
            setMeshVisible(part.mesh, false);
        }
    }

    // ---- State ------------------------------------------------------------------------------
    const state: SculptState = {
        base: "box",
        cutter: "sphere",
        operation: "subtract",
        offset: { x: 0.6, y: 0.5, z: 0.6 },
        scale: 1,
        material: "titanium",
        xray: true,
        orbit: false,
    };

    const materials = new Map<MaterialKey, Material>();
    const getMaterial = (key: MaterialKey): Material => {
        let mat = materials.get(key);
        if (!mat) {
            mat = buildMaterial(key);
            materials.set(key, mat);
        }
        return mat;
    };
    // Compile the initial material variant in the batched registerScene build.
    getMaterial(state.material);

    let sculpt: Mesh | null = null;
    let lastResult: CsgSolid | null = null;
    let lastRebuildCostMs = 0;
    let lastRebuildAt = -Infinity;
    let dirty = true;
    let orbitTime = 0;

    const shadow = createPcfDirectionalShadowGenerator(engine, key, { mapSize: 2048 });
    key.shadowGenerator = shadow;

    const elements = {
        vertices: requireElement<HTMLElement>("stat-vertices"),
        triangles: requireElement<HTMLElement>("stat-triangles"),
        op: requireElement<HTMLElement>("stat-op"),
        ms: requireElement<HTMLElement>("stat-ms"),
        exportBtn: requireElement<HTMLButtonElement>("export-glb"),
    };

    function setStatus(text: string, warn = false): void {
        status.textContent = text;
        status.classList.toggle("warn", warn);
        status.classList.toggle("ok", !warn);
    }

    function effectiveOffset(): { x: number; y: number; z: number } {
        if (!state.orbit) return state.offset;
        return {
            x: state.offset.x + Math.cos(orbitTime) * 0.95,
            y: state.offset.y + Math.sin(orbitTime * 1.7) * 0.35,
            z: state.offset.z + Math.sin(orbitTime) * 0.95,
        };
    }

    function placeCutter(): void {
        const offset = effectiveOffset();
        const spin = state.orbit ? orbitTime * 0.8 : 0;
        for (const [kind, parts] of Object.entries(cutterParts) as [CutterKind, CutterPart[]][]) {
            const active = kind === state.cutter;
            for (const part of parts) {
                setMeshVisible(part.mesh, active && state.xray);
                if (!active) continue;
                part.mesh.position.set(offset.x, SCULPT_Y + offset.y, offset.z);
                part.mesh.scaling.set(state.scale, state.scale, state.scale);
                // Spin about world Y only for single-part cutters; cross-bore stays axis-aligned.
                const spinY = parts.length === 1 ? spin : 0;
                part.mesh.rotation.set(part.rotation[0], spinY, part.rotation[2]);
            }
        }
    }

    function buildCutterSolid(): CsgSolid {
        const [first, ...rest] = cutterParts[state.cutter];
        let solid = createCsgFromMesh(first.mesh);
        for (const part of rest) solid = csgUnion(solid, createCsgFromMesh(part.mesh));
        return solid;
    }

    function updateStats(mesh: Mesh | null, ms: number): void {
        const triangles = mesh ? Math.round((getMeshIndexedDrawInfo(mesh).indexCount ?? 0) / 3) : 0;
        const vertices = mesh ? Math.round((getMeshGeometry(mesh)?.positions.length ?? 0) / 3) : 0;
        elements.vertices.textContent = vertices.toLocaleString();
        elements.triangles.textContent = triangles.toLocaleString();
        elements.op.textContent = OPERATION_LABEL[state.operation];
        elements.ms.textContent = `${ms.toFixed(1)} ms`;
        elements.ms.classList.toggle("warn", ms > 60);
    }

    function applyResult(mesh: Mesh | null): void {
        if (mesh) {
            mesh.material = getMaterial(state.material);
            mesh.receiveShadows = true;
            addToScene(scene, mesh);
        }
        if (sculpt) removeFromScene(scene, sculpt);
        sculpt = mesh;
        setShadowTaskCasterMeshes(shadow, mesh ? [plinth, mesh] : [plinth]);
    }

    function rebuild(): void {
        dirty = false;
        placeCutter();

        const started = performance.now();
        try {
            const cutter = buildCutterSolid();
            const base = baseSolids[state.base];
            const result =
                state.operation === "subtract"
                    ? csgSubtract(base, cutter)
                    : state.operation === "intersect"
                      ? csgIntersect(base, cutter)
                      : csgUnion(base, cutter);

            let mesh: Mesh | null = null;
            try {
                mesh = createMeshFromCsg(engine, result, "csg-sculpture");
            } catch {
                mesh = null;
            }
            // Solids that do not overlap produce zero polygons; never draw an empty mesh.
            if (mesh && (getMeshGeometry(mesh)?.positions.length ?? 0) === 0) {
                disposeMeshGpu(mesh);
                mesh = null;
            }
            const ms = performance.now() - started;
            lastRebuildCostMs = ms;
            lastResult = mesh ? result : null;
            applyResult(mesh);
            updateStats(mesh, ms);
            elements.exportBtn.disabled = mesh === null;
            if (mesh) setStatus(`${OPERATION_LABEL[state.operation]} · ready`);
            else setStatus("Empty result — move the cutter into the solid", true);
        } catch (error) {
            // A dense BSP tree can overflow the JS call stack; keep the previous valid sculpture.
            lastRebuildCostMs = performance.now() - started;
            setStatus(error instanceof RangeError ? "Cut too dense — adjust the cutter" : "CSG failed", true);
        }
        lastRebuildAt = performance.now();
    }

    // Initial carve happens before registration so the batched pipeline build includes it.
    rebuild();

    // ---- Post-processing: subtle SSAO grounding ----------------------------------------------
    const ssao = createSceneSsaoPipeline(
        { radius: 0.55, intensity: 0.85, base: 0.1, resolutionScale: 0.5 },
        engine,
        scene,
        camera,
    );
    attachSceneSsaoPipeline(ssao);

    await registerSceneWithShadowSupport(scene);
    if (disposed) return;

    // ---- Per-frame loop ----------------------------------------------------------------------
    onBeforeRender(scene, (deltaMs) => {
        const dt = Math.min(deltaMs, 100) / 1000;
        if (state.orbit && !reduced) {
            orbitTime += dt * 0.9;
            dirty = true;
        }
        if (!dirty) return;
        // Back off when a rebuild is expensive so the frame loop stays responsive.
        const minInterval = Math.max(MIN_REBUILD_INTERVAL_MS, lastRebuildCostMs * 1.5);
        if (performance.now() - lastRebuildAt >= minInterval) rebuild();
    });

    // ---- UI wiring ---------------------------------------------------------------------------
    function bindChoice<K extends string>(
        attr: string,
        current: () => K,
        apply: (value: K) => void,
    ): (value: K) => void {
        const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>(`button[data-${attr}]`));
        const sync = (value: K): void => {
            for (const b of buttons) {
                const active = b.dataset[attr] === value;
                b.classList.toggle("active", active);
                b.setAttribute("aria-pressed", String(active));
            }
        };
        for (const b of buttons) {
            b.addEventListener("click", () => {
                const value = b.dataset[attr] as K;
                if (value === current()) return;
                apply(value);
                sync(value);
                dirty = true;
            });
        }
        return sync;
    }

    bindChoice<BaseKind>("base", () => state.base, (v) => (state.base = v));
    const syncCutter = bindChoice<CutterKind>("cutter", () => state.cutter, (v) => (state.cutter = v));
    bindChoice<Operation>("op", () => state.operation, (v) => (state.operation = v));
    bindChoice<MaterialKey>("material", () => state.material, (v) => (state.material = v));

    const sliders = {
        x: requireElement<HTMLInputElement>("offset-x"),
        y: requireElement<HTMLInputElement>("offset-y"),
        z: requireElement<HTMLInputElement>("offset-z"),
        scale: requireElement<HTMLInputElement>("cutter-scale"),
    };
    const writeSlider = (input: HTMLInputElement, value: number): void => {
        input.value = String(value);
        requireElement<HTMLElement>(`${input.id}-out`).textContent = value.toFixed(2);
    };
    const readSliders = (): void => {
        state.offset.x = Number(sliders.x.value);
        state.offset.y = Number(sliders.y.value);
        state.offset.z = Number(sliders.z.value);
        state.scale = Number(sliders.scale.value);
        for (const input of Object.values(sliders)) writeSlider(input, Number(input.value));
        dirty = true;
    };
    for (const input of Object.values(sliders)) input.addEventListener("input", readSliders);
    readSliders();

    const xrayBtn = requireElement<HTMLButtonElement>("xray");
    xrayBtn.addEventListener("click", () => {
        state.xray = !state.xray;
        xrayBtn.classList.toggle("active", state.xray);
        xrayBtn.setAttribute("aria-pressed", String(state.xray));
        placeCutter();
    });

    const orbitBtn = requireElement<HTMLButtonElement>("orbit");
    if (reduced) {
        orbitBtn.disabled = true;
        orbitBtn.title = "Disabled because your system prefers reduced motion";
    }
    orbitBtn.addEventListener("click", () => {
        state.orbit = !state.orbit;
        orbitBtn.classList.toggle("active", state.orbit);
        orbitBtn.setAttribute("aria-pressed", String(state.orbit));
        dirty = true;
    });

    const rand = (min: number, max: number): number => min + Math.random() * (max - min);
    requireElement<HTMLButtonElement>("randomize").addEventListener("click", () => {
        const kinds: CutterKind[] = ["sphere", "cylinder", "box", "crossbore"];
        state.cutter = kinds[Math.floor(Math.random() * kinds.length)];
        syncCutter(state.cutter);
        writeSlider(sliders.x, Math.round(rand(-1.2, 1.2) * 50) / 50);
        writeSlider(sliders.y, Math.round(rand(-0.9, 0.9) * 50) / 50);
        writeSlider(sliders.z, Math.round(rand(-1.2, 1.2) * 50) / 50);
        writeSlider(sliders.scale, Math.round(rand(0.65, 1.45) * 50) / 50);
        readSliders();
    });

    // ---- Smooth, interruptible camera presets ------------------------------------------------
    let activeAbort: AbortController | null = null;
    const focusView = async (goal: ArcRotateInterpolationGoal): Promise<void> => {
        activeAbort?.abort();
        if (reduced) {
            if (goal.alpha !== undefined) camera.alpha = goal.alpha;
            if (goal.beta !== undefined) camera.beta = goal.beta;
            if (goal.radius !== undefined) camera.radius = goal.radius;
            if (goal.target) camera.target = { ...goal.target };
            return;
        }
        const controller = new AbortController();
        activeAbort = controller;
        try {
            await interpolateArcRotateCamera(camera, scene, goal, controller.signal, { interpolationFactor: 0.11 });
        } catch {
            // Interrupted by a user drag or a newer preset.
        } finally {
            if (activeAbort === controller) activeAbort = null;
        }
    };
    for (const button of document.querySelectorAll<HTMLButtonElement>("button[data-view]")) {
        button.addEventListener("click", () => {
            const goal = VIEWS[button.dataset.view ?? ""];
            if (goal) void focusView(goal);
        });
    }

    // ---- GLB export of only the sculpted solid -----------------------------------------------
    let exporting = false;
    elements.exportBtn.addEventListener("click", async () => {
        if (exporting || !lastResult) return;
        exporting = true;
        // Export from a scratch scene so the plinth, floor and cutter preview stay out of the file.
        const exportScene: SceneContext = createSceneContext(engine);
        try {
            const mesh = createMeshFromCsg(engine, lastResult, "csg-sculpture");
            mesh.material = buildMaterial(state.material);
            mesh.position.y = -SCULPT_Y;
            addToScene(exportScene, mesh);
            const blob = await exportSceneAsGlb(exportScene);
            const url = URL.createObjectURL(blob);
            const anchor = document.createElement("a");
            anchor.href = url;
            anchor.download = `csg-sculpture-${state.base}-${state.operation}-${state.cutter}.glb`;
            anchor.click();
            window.setTimeout(() => URL.revokeObjectURL(url), 1000);
            setStatus(`Exported GLB · ${(blob.size / 1024).toFixed(1)} KB`);
        } catch (error) {
            setStatus("GLB export failed", true);
            console.error(error);
        } finally {
            disposeScene(exportScene);
            exporting = false;
        }
    });

    // ---- Lifecycle: resize, tab visibility, teardown -----------------------------------------
    const resizeObserver = new ResizeObserver(() => resizeEngine(engine));
    resizeObserver.observe(canvas);
    const unbindVisibility = bindVisibilityPause(
        () => stopEngine(engine),
        () => void startEngine(engine),
    );

    if (!document.hidden) await startEngine(engine);
    setStatus(`${OPERATION_LABEL[state.operation]} · ready`);

    const dispose = (): void => {
        disposed = true;
        activeAbort?.abort();
        unbindVisibility();
        resizeObserver.disconnect();
        clearLimits();
        detachControls();
        recovery.disable();
        stopEngine(engine);
        disposeSceneSsaoPipeline(ssao);
        disposeScene(scene);
        disposeEngine(engine);
    };
    window.addEventListener("pagehide", dispose, { once: true });
}

main().catch(async (error: unknown) => {
    // decodeError bundles the message table, so load it lazily and only on failure.
    const { decodeError } = await import("@babylonjs/lite");
    const detail = decodeError(error);
    console.error(error);
    showFallback("fallback", "The CSG Sculptor could not start", String(detail));
});
