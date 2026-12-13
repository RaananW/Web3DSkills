import {
    AcesToneMapping,
    addToScene,
    createDirectionalLight,
    createEffectRenderer,
    createEffectWrapper,
    createEngine,
    createFreeCamera,
    createGround,
    createHemisphericLight,
    createPbrMaterial,
    createPcfDirectionalShadowGenerator,
    createPointLight,
    createSceneContext,
    createSphere,
    createTorus,
    createTorusKnot,
    disposeEffectRenderer,
    disposeEffectWrapper,
    disposeEngine,
    disposeScene,
    loadProceduralSkyEnvironment,
    onBeforeRender,
    registerEffectRenderer,
    registerSceneWithShadowSupport,
    setEffectUniforms,
    setPbrClearCoat,
    setPbrEmissive,
    setPbrIridescence,
    setShadowOnly,
    setShadowTaskCasterMeshes,
    startEngine,
    stopEngine,
    unregisterEffectRenderer,
} from "@babylonjs/lite";
import { prefersReducedMotion, showFallback } from "../shared/webgpu.js";
import { mountExampleMeta } from "../shared/meta.js";

type HeroMode = "sculpture" | "aurora";

const HERO_AURORA_WGSL = /* wgsl */ `
struct HeroAuroraUniforms {
    time: f32,
    aspect: f32,
    pointerX: f32,
    pointerY: f32,
    scroll: f32,
    themeLight: f32,
    pad0: f32,
    pad1: f32,
};

@group(0) @binding(0) var<uniform> u: HeroAuroraUniforms;

fn hash21(p: vec2f) -> f32 {
    let q = fract(p * vec2f(123.34, 456.21));
    let r = q + dot(q, q + 45.32);
    return fract(r.x * r.y);
}

@fragment
fn effectFragment(input: EffectVertexOutput) -> @location(0) vec4f {
    var p = input.uv * 2.0 - vec2f(1.0);
    p.x *= u.aspect;

    let t = u.time * 0.36;
    let scrollShift = u.scroll * 0.85;
    let cursor = vec2f((u.pointerX * 2.0 - 1.0) * u.aspect, -(u.pointerY * 2.0 - 1.0));
    let distCursor = length(p - cursor);
    let cursorGlow = exp(-distCursor * distCursor * 2.2) * 0.28;

    let qx = p.x + 0.35 * sin(p.y * 1.45 - t * 0.9 + scrollShift);
    let qy = p.y + 0.28 * cos(p.x * 1.15 + t * 0.75 - scrollShift * 0.6);

    let ribbon1 = sin(qx * 1.85 + t + sin(qy * 1.65 - t * 0.65)) * 0.5 + 0.5;
    let ribbon2 = cos(qy * 2.15 - t * 0.8 + sin(qx * 1.35 + t * 0.55)) * 0.5 + 0.5;
    let ribbon3 = sin((qx + qy) * 2.4 - t * 1.1) * 0.5 + 0.5;

    let silk = clamp(ribbon1 * 0.48 + ribbon2 * 0.34 + ribbon3 * 0.18 + cursorGlow, 0.0, 1.0);
    let crest = smoothstep(0.62, 0.96, ribbon1 * 0.55 + ribbon3 * 0.45 + cursorGlow * 0.65);

    let darkBase = vec3f(0.035, 0.055, 0.115);
    let darkMid = vec3f(0.085, 0.21, 0.44);
    let darkAccent = vec3f(0.07, 0.58, 0.68);
    let darkGlow = vec3f(0.56, 0.46, 0.96);
    var darkCol = mix(darkBase, darkMid, smoothstep(0.1, 0.82, silk));
    darkCol = mix(darkCol, darkAccent, smoothstep(0.42, 0.92, silk) * 0.65);
    darkCol += darkGlow * crest * 0.32;
    darkCol += vec3f(0.18, 0.65, 0.95) * cursorGlow * 0.55;

    let lightBase = vec3f(0.965, 0.96, 0.945);
    let lightMid = vec3f(0.84, 0.91, 0.985);
    let lightAccent = vec3f(0.75, 0.86, 0.99);
    let lightWarm = vec3f(0.95, 0.84, 0.92);
    var lightCol = mix(lightBase, lightMid, smoothstep(0.15, 0.85, silk));
    lightCol = mix(lightCol, lightAccent, smoothstep(0.48, 0.95, silk) * 0.55);
    lightCol = mix(lightCol, lightWarm, crest * 0.42);
    lightCol = mix(lightCol, vec3f(0.66, 0.84, 1.0), cursorGlow * 0.45);

    var col = mix(darkCol, lightCol, u.themeLight);

    let grain = (hash21(input.uv * vec2f(640.0, 360.0) + fract(u.time)) - 0.5) * 0.012;
    col = clamp(col + vec3f(grain), vec3f(0.0), vec3f(1.0));

    return vec4f(col, 1.0);
}
`;

interface SharedMotionState {
    targetScroll: number;
    scroll: number;
    targetPx: number;
    targetPy: number;
    px: number;
    py: number;
    time: number;
    reducedMotion: boolean;
    lightTheme: boolean;
    inViewport: boolean;
}

interface MountedMode {
    setPaused: (paused: boolean) => void;
    dispose: () => void;
}

async function mountSculptureMode(
    canvas: HTMLCanvasElement,
    state: SharedMotionState,
): Promise<MountedMode> {
    const engine = await createEngine(canvas, {
        alphaMode: "premultiplied",
        maxDevicePixelRatio: 2,
    });

    const scene = createSceneContext(engine);
    scene.clearColor = { r: 0, g: 0, b: 0, a: 0 };
    scene.imageProcessing = {
        exposure: 1.08,
        contrast: 1.08,
        toneMappingEnabled: true,
        toneMapping: AcesToneMapping,
    };

    // Procedural sky provides rich PBR IBL reflections without painting an opaque skybox.
    await loadProceduralSkyEnvironment(scene, {
        sunDirection: [0.5, 0.55, -0.65],
        luminance: 1.0,
        turbidity: 3.2,
        rayleigh: 1.4,
        mieCoefficient: 0.004,
        mieDirectionalG: 0.78,
    });

    const isNarrow = () => window.innerWidth <= 860;
    const camera = createFreeCamera({ x: 0, y: 1.65, z: -6.2 }, { x: 0.1, y: 1.05, z: 0 });
    addToScene(scene, camera);

    // Studio 3-point lighting rig (key + cool rim + warm bounce accent)
    const hemi = createHemisphericLight([0.1, 1, -0.2], 0.9);
    hemi.diffuseColor = [0.95, 0.97, 1.0];
    hemi.groundColor = [0.22, 0.26, 0.36];
    addToScene(scene, hemi);

    const key = createDirectionalLight([-0.42, -1.0, 0.38], 2.5);
    key.diffuse = [1.0, 0.97, 0.93];
    key.specular = [1.0, 0.98, 0.95];
    key.position.set(3.8, 7.2, -3.0);
    addToScene(scene, key);

    const rim = createDirectionalLight([0.65, -0.35, -0.68], 1.75);
    rim.diffuse = [0.62, 0.84, 1.0];
    rim.specular = [0.78, 0.92, 1.0];
    addToScene(scene, rim);

    const accentFill = createPointLight([3.4, 2.2, -2.5], 3.2);
    accentFill.diffuse = [1.0, 0.78, 0.56];
    accentFill.specular = [1.0, 0.86, 0.72];
    accentFill.range = 12;
    addToScene(scene, accentFill);

    // Hero centerpiece: clearcoat iridescent torus knot
    const anchorX = () => (isNarrow() ? 0 : 1.55);
    const knot = createTorusKnot(engine, {
        radius: 0.84,
        tube: 0.25,
        radialSegments: 112,
        tubularSegments: 32,
        p: 2,
        q: 3,
    });
    knot.position.set(anchorX(), 1.55, 0);
    const knotMat = createPbrMaterial({
        baseColorFactor: [0.12, 0.24, 0.58, 1],
        metallicFactor: 0.82,
        roughnessFactor: 0.14,
    });
    setPbrClearCoat(knotMat, { isEnabled: true, intensity: 1.0, roughness: 0.05 });
    setPbrIridescence(knotMat, {
        isEnabled: true,
        intensity: 0.92,
        indexOfRefraction: 1.38,
        minimumThickness: 140,
        maximumThickness: 520,
    });
    setPbrEmissive(knotMat, [0.03, 0.07, 0.16]);
    knot.material = knotMat;
    addToScene(scene, knot);

    // Kinetic brushed-gold outer ring
    const outerRing = createTorus(engine, {
        diameter: 2.75,
        thickness: 0.065,
        tessellation: 72,
    });
    outerRing.position.set(anchorX(), 1.55, 0);
    const goldMat = createPbrMaterial({
        baseColorFactor: [0.92, 0.74, 0.42, 1],
        metallicFactor: 0.96,
        roughnessFactor: 0.22,
    });
    outerRing.material = goldMat;
    addToScene(scene, outerRing);

    // Inner platinum accent ring
    const innerRing = createTorus(engine, {
        diameter: 2.15,
        thickness: 0.042,
        tessellation: 64,
    });
    innerRing.position.set(anchorX(), 1.55, 0);
    const platinumMat = createPbrMaterial({
        baseColorFactor: [0.86, 0.91, 0.97, 1],
        metallicFactor: 0.95,
        roughnessFactor: 0.16,
    });
    innerRing.material = platinumMat;
    addToScene(scene, innerRing);

    // Three floating orbital accent spheres (ceramic pearl, cyan glass-like coat, warm coral)
    const accentSpecs = [
        { radius: 1.65, speed: 0.55, phase: 0.4, size: 0.26, color: [0.95, 0.94, 0.92, 1] as [number, number, number, number], metal: 0.05, rough: 0.12 },
        { radius: 1.48, speed: -0.48, phase: 2.5, size: 0.21, color: [0.16, 0.72, 0.88, 1] as [number, number, number, number], metal: 0.5, rough: 0.1 },
        { radius: 1.75, speed: 0.42, phase: 4.4, size: 0.18, color: [0.92, 0.45, 0.52, 1] as [number, number, number, number], metal: 0.25, rough: 0.18 },
    ];
    const accents = accentSpecs.map((spec) => {
        const s = createSphere(engine, { diameter: spec.size, segments: 24 });
        const mat = createPbrMaterial({
            baseColorFactor: spec.color,
            metallicFactor: spec.metal,
            roughnessFactor: spec.rough,
        });
        setPbrClearCoat(mat, { isEnabled: true, intensity: 0.85, roughness: 0.06 });
        s.material = mat;
        addToScene(scene, s);
        return { mesh: s, spec };
    });

    // Invisible shadow catcher floor: transparent everywhere except where real PCF shadows fall
    const catcher = createGround(engine, { width: 12, height: 12 });
    catcher.position.set(anchorX(), 0, 0);
    const catcherMat = createPbrMaterial({ baseColorFactor: [1, 1, 1, 1] });
    setShadowOnly(catcherMat, {
        color: [0.04, 0.07, 0.16],
        opacity: 0.34,
        falloff: 0.72,
    });
    catcher.material = catcherMat;
    catcher.receiveShadows = true;
    addToScene(scene, catcher);

    const shadow = createPcfDirectionalShadowGenerator(engine, key, { mapSize: 1024 });
    key.shadowGenerator = shadow;
    setShadowTaskCasterMeshes(shadow, [knot, outerRing, innerRing, ...accents.map((a) => a.mesh)]);

    await registerSceneWithShadowSupport(scene);

    let paused = false;

    onBeforeRender(scene, (deltaMs) => {
        const dt = Math.min(deltaMs / 1000, 0.05);
        if (!state.reducedMotion) {
            state.time += dt;
            state.scroll += (state.targetScroll - state.scroll) * Math.min(1, dt * 8);
            state.px += (state.targetPx - state.px) * Math.min(1, dt * 5);
            state.py += (state.targetPy - state.py) * Math.min(1, dt * 5);
        }

        const ax = anchorX();
        const t = state.time;
        const sc = state.scroll;
        const hoverY = 1.58 + Math.sin(t * 1.35) * 0.08 - sc * 0.32;

        knot.position.set(ax + state.px * 0.12, hoverY, -sc * 0.45);
        knot.rotation.y = t * 0.32 + sc * Math.PI * 1.15 + state.px * 0.38;
        knot.rotation.x = 0.25 + state.py * 0.22 + sc * 0.42;

        outerRing.position.set(ax + state.px * 0.08, hoverY, -sc * 0.35);
        outerRing.rotation.set(0.68 + Math.sin(t * 0.55) * 0.14 + state.py * 0.16, t * 0.24 - sc * 0.85, 0.35);

        innerRing.position.set(ax + state.px * 0.06, hoverY, -sc * 0.35);
        innerRing.rotation.set(-0.75 + Math.cos(t * 0.65) * 0.18, -t * 0.38 + sc * 1.1, 0.9);

        catcher.position.set(ax, 0, 0);

        for (const { mesh, spec } of accents) {
            const angle = t * spec.speed + spec.phase + sc * 1.8;
            mesh.position.set(
                ax + Math.cos(angle) * spec.radius,
                hoverY + Math.sin(angle * 1.3) * 0.55,
                Math.sin(angle) * spec.radius * 0.72 - sc * 0.3,
            );
        }

        camera.position.set(state.px * 0.28, 1.65 - state.py * 0.16 + sc * 0.35, -6.2 + sc * 0.65);
        camera.target.set(isNarrow() ? 0 : 0.15, 1.05 - sc * 0.12, 0);
    });

    if (state.inViewport && !document.hidden) {
        startEngine(engine);
    } else {
        paused = true;
    }

    return {
        setPaused(nextPaused) {
            if (nextPaused === paused) return;
            paused = nextPaused;
            if (paused) stopEngine(engine);
            else startEngine(engine);
        },
        dispose() {
            stopEngine(engine);
            disposeScene(scene);
            disposeEngine(engine);
        },
    };
}

async function mountAuroraMode(
    canvas: HTMLCanvasElement,
    state: SharedMotionState,
): Promise<MountedMode> {
    const engine = await createEngine(canvas, { maxDevicePixelRatio: 2 });
    const wrapper = createEffectWrapper(engine, {
        name: "hero-aurora-backdrop",
        fragmentWGSL: HERO_AURORA_WGSL,
        bindings: [{ binding: 0, kind: "uniform", uniformByteLength: 32 }],
    });
    const renderer = createEffectRenderer(engine, wrapper);
    registerEffectRenderer(renderer);

    const uniforms = new Float32Array(8);
    let paused = false;
    let disposed = false;
    let rafId = 0;
    let lastNow = performance.now();

    const writeUniforms = () => {
        uniforms[0] = state.time;
        uniforms[1] = canvas.width / Math.max(1, canvas.height);
        uniforms[2] = state.px * 0.5 + 0.5;
        uniforms[3] = state.py * 0.5 + 0.5;
        uniforms[4] = state.scroll;
        uniforms[5] = state.lightTheme ? 1.0 : 0.0;
        uniforms[6] = 0;
        uniforms[7] = 0;
        setEffectUniforms(wrapper, uniforms);
    };

    const tick = (now: number) => {
        if (disposed) return;
        const dt = Math.min((now - lastNow) / 1000, 0.05);
        lastNow = now;
        if (!paused) {
            if (!state.reducedMotion) {
                state.time += dt;
                state.scroll += (state.targetScroll - state.scroll) * Math.min(1, dt * 8);
                state.px += (state.targetPx - state.px) * Math.min(1, dt * 5);
                state.py += (state.targetPy - state.py) * Math.min(1, dt * 5);
            }
            writeUniforms();
        }
        rafId = requestAnimationFrame(tick);
    };

    writeUniforms();
    if (state.inViewport && !document.hidden) {
        startEngine(engine);
    } else {
        paused = true;
    }
    rafId = requestAnimationFrame(tick);

    return {
        setPaused(nextPaused) {
            if (nextPaused === paused) return;
            paused = nextPaused;
            if (paused) {
                stopEngine(engine);
            } else {
                lastNow = performance.now();
                writeUniforms();
                startEngine(engine);
            }
        },
        dispose() {
            disposed = true;
            cancelAnimationFrame(rafId);
            stopEngine(engine);
            unregisterEffectRenderer(renderer);
            disposeEffectRenderer(renderer);
            disposeEffectWrapper(wrapper);
            disposeEngine(engine);
        },
    };
}

async function main(): Promise<void> {
    mountExampleMeta("hero-header");

    if (!("gpu" in navigator)) {
        showFallback(
            "fallback",
            "WebGPU Required",
            "This 3D header demo uses Babylon Lite (WebGPU). Open it in Chrome, Edge, or Safari with WebGPU enabled.",
        );
        return;
    }

    const heroSection = document.getElementById("heroSection") as HTMLElement;
    const canvas = document.getElementById("heroCanvas") as HTMLCanvasElement;
    const renderStatus = document.getElementById("renderStatus") as HTMLElement;
    const renderStatusText = document.getElementById("renderStatusText") as HTMLElement;
    const modeBadge = document.getElementById("modeBadge") as HTMLElement;
    const scrollOut = document.getElementById("scrollOut") as HTMLElement;
    const alphaOut = document.getElementById("alphaOut") as HTMLElement;
    const lightOut = document.getElementById("lightOut") as HTMLElement;
    const themeToggle = document.getElementById("themeToggle") as HTMLButtonElement;
    const motionToggle = document.getElementById("motionToggle") as HTMLButtonElement;
    const quickSwapBtn = document.getElementById("quickSwapBtn") as HTMLButtonElement;
    const modeButtons = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-mode]"));

    const state: SharedMotionState = {
        targetScroll: 0,
        scroll: 0,
        targetPx: 0,
        targetPy: 0,
        px: 0,
        py: 0,
        time: 0,
        reducedMotion: prefersReducedMotion(),
        lightTheme: true,
        inViewport: true,
    };

    let activeMode: HeroMode = "sculpture";
    let mounted: MountedMode | null = null;
    let mountGeneration = 0;

    const syncStatusPill = () => {
        const paused = !state.inViewport || document.hidden;
        renderStatus.classList.toggle("paused", paused);
        renderStatusText.textContent = paused
            ? "Paused · Off-screen"
            : state.reducedMotion
              ? "Active · Reduced motion"
              : "Hero active";
        mounted?.setPaused(paused);
    };

    const syncMotionUI = () => {
        motionToggle.textContent = state.reducedMotion ? "Motion: Reduced" : "Motion: On";
        motionToggle.setAttribute("aria-pressed", String(state.reducedMotion));
        motionToggle.classList.toggle("active", state.reducedMotion);
        syncStatusPill();
    };

    const syncThemeUI = () => {
        document.documentElement.dataset.theme = state.lightTheme ? "light" : "dark";
        themeToggle.textContent = state.lightTheme ? "Theme: Light" : "Theme: Dark";
        themeToggle.setAttribute("aria-pressed", String(!state.lightTheme));
    };

    const syncModeUI = () => {
        for (const btn of modeButtons) {
            const selected = btn.dataset.mode === activeMode;
            btn.classList.toggle("active", selected);
            btn.setAttribute("aria-pressed", String(selected));
        }
        if (activeMode === "sculpture") {
            modeBadge.textContent = "Transparent Canvas + Shadow Catcher";
            alphaOut.textContent = "premultiplied";
            lightOut.textContent = "IBL + 3-Point + PCF";
            quickSwapBtn.textContent = "Switch to WGSL Aurora";
        } else {
            modeBadge.textContent = "Zero-Geometry WGSL Shader";
            alphaOut.textContent = "fullscreen pass";
            lightOut.textContent = "Procedural WGSL";
            quickSwapBtn.textContent = "Switch to Floating 3D";
        }
    };

    const switchMode = async (next: HeroMode) => {
        activeMode = next;
        syncModeUI();
        const gen = ++mountGeneration;
        mounted?.dispose();
        mounted = null;

        try {
            const nextMounted =
                next === "sculpture"
                    ? await mountSculptureMode(canvas, state)
                    : await mountAuroraMode(canvas, state);
            if (gen !== mountGeneration) {
                nextMounted.dispose();
                return;
            }
            mounted = nextMounted;
            syncStatusPill();
        } catch (err) {
            showFallback(
                "fallback",
                "WebGPU Initialization Failed",
                err instanceof Error ? err.message : String(err),
            );
        }
    };

    const readScroll = () => {
        const rect = heroSection.getBoundingClientRect();
        const travel = Math.max(1, rect.height);
        state.targetScroll = Math.min(1, Math.max(0, -rect.top / travel));
        scrollOut.textContent = `${Math.round(state.targetScroll * 100)}%`;
    };

    const onPointerMove = (e: PointerEvent) => {
        const rect = heroSection.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const nx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        const ny = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
        state.targetPx = nx * 2 - 1;
        state.targetPy = ny * 2 - 1;
    };

    const observer = new IntersectionObserver(
        ([entry]) => {
            state.inViewport = Boolean(entry?.isIntersecting);
            syncStatusPill();
        },
        { threshold: 0.01 },
    );
    observer.observe(heroSection);

    window.addEventListener("scroll", readScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", syncStatusPill);

    for (const btn of modeButtons) {
        btn.addEventListener("click", () => {
            const mode = btn.dataset.mode as HeroMode | undefined;
            if (mode && mode !== activeMode) void switchMode(mode);
        });
    }

    quickSwapBtn.addEventListener("click", () => {
        void switchMode(activeMode === "sculpture" ? "aurora" : "sculpture");
    });

    themeToggle.addEventListener("click", () => {
        state.lightTheme = !state.lightTheme;
        syncThemeUI();
    });

    motionToggle.addEventListener("click", () => {
        state.reducedMotion = !state.reducedMotion;
        syncMotionUI();
    });

    window.addEventListener("beforeunload", () => {
        observer.disconnect();
        window.removeEventListener("scroll", readScroll);
        window.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("visibilitychange", syncStatusPill);
        mounted?.dispose();
    });

    readScroll();
    syncThemeUI();
    syncMotionUI();
    await switchMode("sculpture");
}

main().catch((err) => {
    showFallback("fallback", "Unexpected Error", err instanceof Error ? err.message : String(err));
});
