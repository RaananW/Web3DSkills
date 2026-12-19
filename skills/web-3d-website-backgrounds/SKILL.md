---
name: web-3d-website-backgrounds
description: Add 3D backgrounds, hero headers, floating transparent-canvas 3D models, invisible shadow catchers, scroll-driven 3D scenes, mouse parallax, and multi-canvas 3D widgets to websites and landing pages. Use when building a 3D website header or hero background, placing a 3D product or sculpture directly over HTML/CSS with real shadows on the page, animating a 3D scene on scroll, rendering a fullscreen WGSL aurora/gradient backdrop, or putting multiple 3D canvases on one page without exhausting WebGPU/WebGL contexts.
license: Apache-2.0
metadata:
  engine: both
  babylon-lite: ">=1.44.0 <1.49.0"
  babylonjs: ">=9.39.0 <10.0.0"
  last-verified: "2026-12-10"
---

# 3D website backgrounds, hero headers, and scroll-driven scenes

Adding 3D to a website is different from building a full-screen game or CAD viewer. The webpage's
HTML typography, buttons, scrolling, and light/dark theme come first—the 3D canvas supports them
without trapping scroll gestures, washing out text contrast, or burning battery after the user
scrolls past the header.

Use Babylon Lite (`@babylonjs/lite`) by default for WebGPU websites; use Babylon.js
(`@babylonjs/core`) when WebGL2 fallback is required.

## 1. Choose the right website-3D pattern

| Website goal | Pattern | Babylon Lite | Babylon.js (WebGL2 fallback) |
|---|---|---|---|
| Animated gradient, aurora, waves, or noise behind a hero header | Zero-geometry fullscreen shader | `createEffectWrapper` + `createEffectRenderer` | `EffectWrapper` + `EffectRenderer` |
| Floating 3D object composited directly over CSS background | Transparent canvas + invisible shadow catcher | `alphaMode: "premultiplied"`, `clearColor.a = 0`, `setShadowOnly` | `alpha: true` canvas, `clearColor = new Color4(0, 0, 0, 0)`, `ShadowOnlyMaterial` |
| Camera or object animated by page scroll (scrollytelling) | Damped scroll progress (`0..1`) driving transforms | `onBeforeRender` + `scrollProgress` | `scene.onBeforeRenderObservable` + `scrollProgress` |
| Several 3D cards or section canvases on one page | Shared single GPU device across canvases | `createSurface(engine, canvas)` + `createSceneContext(surface)` | `engine.registerView(canvas, camera)` |

## 2. Layout, readability, and scroll ergonomics

Always separate the 3D canvas layer from the HTML content layer so native scrolling, text
selection, links, and accessibility keep working:

- **Never trap page scroll on a background canvas.** Set `pointer-events: none` on the canvas
  wrapper (and do not attach wheel-zoom orbit controls to a full-bleed header background). Read
  subtle pointer parallax from `window` `pointermove` instead.
- **Protect headline contrast.** Place a soft CSS radial/linear gradient scrim between the canvas
  and foreground text, or frame the 3D hero off-center on desktop so the headline sits over calmer
  negative space.
- **Pause when off-screen.** Observe the hero container with `IntersectionObserver` (plus
  `document.visibilityState`) and pause rendering (`stopEngine` / `startEngine`, or
  `unregisterScene` / `unregisterEffectRenderer` in multi-scene pages) as soon as the header
  scrolls out of view.
- **Respect `prefers-reduced-motion: reduce`.** Render one crisp static frame (or ultra-slow drift)
  instead of continuous parallax/scroll motion when the user prefers reduced motion.
- **Cap pixel ratio.** Pass `maxDevicePixelRatio: 2` in Lite (or `engine.setHardwareScalingLevel`
  in Babylon.js) so 3x mobile displays stay smooth and cool.

## 3. Fullscreen procedural WGSL hero backdrop (zero geometry)

When a header needs a flowing aurora, liquid silk, subtle grid, or organic gradient, skip scene
setup and meshes entirely. Drive one fullscreen WGSL shader directly to the canvas with
`createEffectWrapper` + `createEffectRenderer`:

```ts engine=lite
import {
    createEffectRenderer,
    createEffectWrapper,
    createEngine,
    disposeEffectRenderer,
    disposeEffectWrapper,
    disposeEngine,
    registerEffectRenderer,
    setEffectUniforms,
    startEngine,
    stopEngine,
    unregisterEffectRenderer,
} from "@babylonjs/lite";

const AURORA_WGSL = /* wgsl */ `
struct HeroUniforms {
    time: f32,
    aspect: f32,
    pointerX: f32,
    pointerY: f32,
};

@group(0) @binding(0) var<uniform> u: HeroUniforms;

@fragment
fn effectFragment(input: EffectVertexOutput) -> @location(0) vec4f {
    var p = input.uv * 2.0 - vec2f(1.0);
    p.x *= u.aspect;

    let cursor = vec2f((u.pointerX * 2.0 - 1.0) * u.aspect, -(u.pointerY * 2.0 - 1.0));
    let ripple = exp(-dot(p - cursor, p - cursor) * 2.8) * 0.18;

    let t = u.time * 0.45;
    let waveA = sin(p.x * 1.9 + t + sin(p.y * 1.6 - t * 0.7)) * 0.5 + 0.5;
    let waveB = cos(p.y * 2.2 - t * 0.8 + sin(p.x * 1.4 + t * 0.6)) * 0.5 + 0.5;
    let blend = clamp(waveA * 0.6 + waveB * 0.4 + ripple, 0.0, 1.0);

    let deep = vec3f(0.04, 0.06, 0.12);
    let indigo = vec3f(0.11, 0.22, 0.46);
    let teal = vec3f(0.08, 0.52, 0.62);
    let col = mix(mix(deep, indigo, blend), teal, smoothstep(0.45, 0.95, blend) * 0.7);
    let vignette = 1.0 - smoothstep(0.55, 1.55, length(p * vec2f(0.75, 1.0)));

    return vec4f(col * (0.65 + 0.35 * vignette), 1.0);
}
`;

export async function mountHeroShaderBackdrop(
    canvas: HTMLCanvasElement,
    section: HTMLElement,
): Promise<() => void> {
    const engine = await createEngine(canvas, { maxDevicePixelRatio: 2 });
    const wrapper = createEffectWrapper(engine, {
        name: "hero-aurora",
        fragmentWGSL: AURORA_WGSL,
        bindings: [{ binding: 0, kind: "uniform", uniformByteLength: 16 }],
    });
    const renderer = createEffectRenderer(engine, wrapper);
    registerEffectRenderer(renderer);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const uniforms = new Float32Array(4);
    let elapsed = 0;
    let lastTime = performance.now();
    let targetX = 0.5;
    let targetY = 0.5;
    let pointerX = 0.5;
    let pointerY = 0.5;
    let visible = true;

    const onPointerMove = (e: PointerEvent) => {
        const rect = section.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        targetX = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        targetY = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const observer = new IntersectionObserver(
        ([entry]) => {
            const nowVisible = Boolean(entry?.isIntersecting);
            if (nowVisible === visible) return;
            visible = nowVisible;
            if (visible) {
                lastTime = performance.now();
                registerEffectRenderer(renderer);
            } else {
                unregisterEffectRenderer(renderer);
            }
        },
        { threshold: 0.01 },
    );
    observer.observe(section);

    let rafId = 0;
    const tick = (now: number) => {
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;
        if (visible && !document.hidden) {
            if (!reducedMotion) {
                elapsed += dt;
                pointerX += (targetX - pointerX) * Math.min(1, dt * 6);
                pointerY += (targetY - pointerY) * Math.min(1, dt * 6);
            }
            uniforms[0] = elapsed;
            uniforms[1] = canvas.width / Math.max(1, canvas.height);
            uniforms[2] = pointerX;
            uniforms[3] = pointerY;
            setEffectUniforms(wrapper, uniforms);
        }
        rafId = requestAnimationFrame(tick);
    };

    startEngine(engine);
    rafId = requestAnimationFrame(tick);

    return () => {
        cancelAnimationFrame(rafId);
        observer.disconnect();
        window.removeEventListener("pointermove", onPointerMove);
        stopEngine(engine);
        unregisterEffectRenderer(renderer);
        disposeEffectRenderer(renderer);
        disposeEffectWrapper(wrapper);
        disposeEngine(engine);
    };
}
```

## 4. Transparent canvas + invisible shadow catcher over HTML/CSS

To float a 3D product, logo, or sculpture directly over a website's own CSS background (including
switching seamlessly between Light and Dark site themes) while casting a soft grounded shadow onto
the page:

1. Create the engine with `alphaMode: "premultiplied"`.
2. Set `scene.clearColor = { r: 0, g: 0, b: 0, a: 0 }`.
3. Place a ground plane beneath the hero object with `setShadowOnly(mat, { opacity, falloff })` and
   `receiveShadows = true`, then register with `registerSceneWithShadowSupport(scene)`.

```ts engine=lite
import {
    AcesToneMapping,
    addToScene,
    createDirectionalLight,
    createEngine,
    createFreeCamera,
    createGround,
    createHemisphericLight,
    createPbrMaterial,
    createPcfDirectionalShadowGenerator,
    createSceneContext,
    createTorusKnot,
    disposeEngine,
    disposeScene,
    onBeforeRender,
    registerSceneWithShadowSupport,
    setPbrClearCoat,
    setPbrIridescence,
    setShadowOnly,
    setShadowTaskCasterMeshes,
    startEngine,
    stopEngine,
} from "@babylonjs/lite";

export async function mountFloatingHeroObject(
    canvas: HTMLCanvasElement,
    section: HTMLElement,
): Promise<() => void> {
    // 1. Premultiplied alpha lets the webpage's CSS background show through cleanly.
    const engine = await createEngine(canvas, {
        alphaMode: "premultiplied",
        maxDevicePixelRatio: 2,
    });
    const scene = createSceneContext(engine);
    scene.clearColor = { r: 0, g: 0, b: 0, a: 0 };
    scene.imageProcessing = {
        exposure: 1.05,
        contrast: 1.06,
        toneMappingEnabled: true,
        toneMapping: AcesToneMapping,
    };

    const camera = createFreeCamera({ x: 0, y: 1.5, z: -5.4 }, { x: 0, y: 0.7, z: 0 });
    addToScene(scene, camera);

    const hemi = createHemisphericLight([0, 1, 0], 0.85);
    hemi.groundColor = [0.25, 0.28, 0.36];
    addToScene(scene, hemi);

    const key = createDirectionalLight([-0.45, -1.0, 0.35], 2.2);
    key.position.set(3.5, 6.5, -2.5);
    addToScene(scene, key);

    const hero = createTorusKnot(engine, {
        radius: 0.85,
        tube: 0.26,
        radialSegments: 96,
        tubularSegments: 28,
    });
    hero.position.set(0.9, 1.15, 0);
    const heroMat = createPbrMaterial({
        baseColorFactor: [0.18, 0.34, 0.72, 1],
        metallicFactor: 0.65,
        roughnessFactor: 0.16,
    });
    setPbrClearCoat(heroMat, { isEnabled: true, intensity: 0.9, roughness: 0.08 });
    setPbrIridescence(heroMat, { isEnabled: true, intensity: 0.75, maximumThickness: 480 });
    hero.material = heroMat;
    addToScene(scene, hero);

    // 2. Invisible shadow catcher: transparent everywhere except where a real shadow falls.
    const catcher = createGround(engine, { width: 10, height: 10 });
    const catcherMat = createPbrMaterial({ baseColorFactor: [1, 1, 1, 1] });
    setShadowOnly(catcherMat, {
        color: [0.05, 0.07, 0.14],
        opacity: 0.32,
        falloff: 0.75,
    });
    catcher.material = catcherMat;
    catcher.receiveShadows = true;
    addToScene(scene, catcher);

    const shadow = createPcfDirectionalShadowGenerator(engine, key, { mapSize: 1024 });
    key.shadowGenerator = shadow;
    setShadowTaskCasterMeshes(shadow, [hero]);

    await registerSceneWithShadowSupport(scene);

    // 3. Damped scroll-driven motion + subtle cursor parallax.
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let targetScroll = 0;
    let scroll = 0;
    let targetPx = 0;
    let targetPy = 0;
    let px = 0;
    let py = 0;
    let time = 0;

    const readScroll = () => {
        const rect = section.getBoundingClientRect();
        const travel = Math.max(1, rect.height);
        targetScroll = Math.min(1, Math.max(0, -rect.top / travel));
    };
    const onPointerMove = (e: PointerEvent) => {
        targetPx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
        targetPy = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    };
    readScroll();
    window.addEventListener("scroll", readScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const observer = new IntersectionObserver(
        ([entry]) => {
            if (entry?.isIntersecting) startEngine(engine);
            else stopEngine(engine);
        },
        { threshold: 0.01 },
    );
    observer.observe(section);

    onBeforeRender(scene, (deltaMs) => {
        const step = Math.min(deltaMs / 1000, 0.05);
        if (!reducedMotion) {
            time += step;
            scroll += (targetScroll - scroll) * Math.min(1, step * 8);
            px += (targetPx - px) * Math.min(1, step * 5);
            py += (targetPy - py) * Math.min(1, step * 5);
        }
        hero.position.y = 1.15 + Math.sin(time * 1.4) * 0.08 - scroll * 0.25;
        hero.rotation.y = time * 0.35 + scroll * Math.PI * 1.1 + px * 0.35;
        hero.rotation.x = 0.2 + py * 0.22 + scroll * 0.4;
    });

    startEngine(engine);

    return () => {
        observer.disconnect();
        window.removeEventListener("scroll", readScroll);
        window.removeEventListener("pointermove", onPointerMove);
        stopEngine(engine);
        disposeScene(scene);
        disposeEngine(engine);
    };
}
```

**Babylon.js equivalent (when WebGL2 fallback is required):** pass `{ alpha: true, premultipliedAlpha: true }`
to `Engine` (or `WebGPUEngine`), set `scene.clearColor = new Color4(0, 0, 0, 0)`, and use
`ShadowOnlyMaterial` from `@babylonjs/materials/shadowOnly/shadowOnlyMaterial`:

```ts engine=babylonjs
import { Engine } from "@babylonjs/core/Engines/engine";
import { Scene } from "@babylonjs/core/scene";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { DirectionalLight } from "@babylonjs/core/Lights/directionalLight";
import { ShadowGenerator } from "@babylonjs/core/Lights/Shadows/shadowGenerator";
import "@babylonjs/core/Lights/Shadows/shadowGeneratorSceneComponent";
import { CreateGround } from "@babylonjs/core/Meshes/Builders/groundBuilder";
import { ShadowOnlyMaterial } from "@babylonjs/materials/shadowOnly/shadowOnlyMaterial";

export function createTransparentShadowStage(canvas: HTMLCanvasElement): {
    engine: Engine;
    scene: Scene;
    shadowGenerator: ShadowGenerator;
} {
    const engine = new Engine(canvas, true, { alpha: true, premultipliedAlpha: true });
    const scene = new Scene(engine);
    scene.clearColor = new Color4(0, 0, 0, 0);

    const key = new DirectionalLight("key", new Vector3(-0.4, -1, 0.35), scene);
    key.position = new Vector3(3, 6, -2);

    const shadowGenerator = new ShadowGenerator(1024, key);
    shadowGenerator.usePercentageCloserFiltering = true;

    const catcher = CreateGround("catcher", { width: 10, height: 10 }, scene);
    const mat = new ShadowOnlyMaterial("shadowCatcher", scene);
    mat.shadowColor = new Color3(0.05, 0.07, 0.14);
    mat.alpha = 0.35;
    mat.activeLight = key;
    catcher.material = mat;
    catcher.receiveShadows = true;

    return { engine, scene, shadowGenerator };
}
```

## 5. Multiple 3D canvases on one webpage (one GPU device)

Never create a separate `createEngine` or `new Engine()` per product card—browsers cap active
WebGL/WebGPU contexts per tab (typically 8–16) and duplicate device memory for each one. Share a
single engine across multiple visible canvases instead.

**Babylon Lite:** create one `EngineContext` on the primary canvas, then create auxiliary surfaces
with `createSurface(engine, canvas)` and bind each card's scene to its own `SurfaceContext`:

```ts engine=lite
import {
    createEngine,
    createSceneContext,
    createSurface,
    disposeEngine,
    disposeScene,
    disposeSurface,
    registerScene,
    resizeSurface,
    startEngine,
    stopEngine,
} from "@babylonjs/lite";

export async function mountMultiCanvasPage(
    heroCanvas: HTMLCanvasElement,
    cardCanvas: HTMLCanvasElement,
): Promise<() => void> {
    const engine = await createEngine(heroCanvas, {
        alphaMode: "premultiplied",
        maxDevicePixelRatio: 2,
    });
    const heroScene = createSceneContext(engine);

    // Auxiliary canvas shares the same WebGPU device & queues.
    const cardSurface = createSurface(engine, cardCanvas, {
        alphaMode: "premultiplied",
        maxDevicePixelRatio: 2,
    });
    const cardScene = createSceneContext(cardSurface);

    const ro = new ResizeObserver(() => resizeSurface(cardSurface));
    ro.observe(cardCanvas);

    await registerScene(heroScene);
    await registerScene(cardScene);
    startEngine(engine);

    return () => {
        ro.disconnect();
        stopEngine(engine);
        disposeScene(cardScene);
        disposeScene(heroScene);
        disposeSurface(cardSurface);
        disposeEngine(engine);
    };
}
```

**Babylon.js:** import `@babylonjs/core/Engines/Extensions/engine.views`, create one offscreen or
primary `Engine`, and call `engine.registerView(cardCanvas, cardCamera, true)` (with
`clearBeforeCopy = true` when the scene has transparent `clearColor`) and
`engine.unRegisterView(cardCanvas)` on teardown.

## 6. Common mistakes

- Omitting `alphaMode: "premultiplied"` in `createEngine` and wondering why `clearColor.a = 0`
  still renders a black opaque rectangle over the webpage.
- Putting an orbit camera with wheel zoom on a full-bleed hero canvas, hijacking vertical page
  scrolling.
- Leaving a hero header rendering at 60 fps while the user is reading three screens below the fold
  instead of pausing via `IntersectionObserver`.
- Spawning one `createEngine` per card on a gallery or pricing page instead of sharing one engine
  with `createSurface` (Lite) or `engine.registerView` (Babylon.js).
- Forgetting `registerSceneWithShadowSupport` when using `setShadowOnly`—the shadow catcher stays
  completely invisible because no shadow map is generated.
- Ignoring `prefers-reduced-motion: reduce` on scroll-linked camera sweeps and parallax headers.

## Where to go next

- `web-3d-app-integration`: React/Vue/Svelte lifecycle, StrictMode double-mount cleanup, loading
  screens, WebGPU fallback, and device-loss recovery.
- `web-3d-visual-polish`: studio lighting, HDR bloom, glass/dispersion/iridescent special effects,
  and tone mapping.
- `lite-lights-shadows`: studio 3-point + `createRectAreaLight` softbox lighting and `setShadowOnly`
  tuning.
- `lite-postprocess` / `babylonjs-postprocess`: glow, bloom, chromatic aberration, and fullscreen
  post-process chains.
