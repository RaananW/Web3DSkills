---
name: web-3d-app-integration
description: Embed a 3D viewport cleanly inside a web app (React, Vue, Svelte, or plain HTML) with leak-free mounting, async cancellation, responsive sizing, mobile DPR budgets, staged loading screens, compressed KTX2 asset delivery, visibility pausing, and graceful WebGPU fallback or device-loss recovery. Use when adding a 3D viewer or canvas to a SPA or marketing page, fixing React StrictMode double-mount leaks, adding loading/fallback UX, pausing off-screen rendering, or optimizing mobile battery and memory.
license: Apache-2.0
metadata:
  engine: both
  babylon-lite: ">=1.44.0 <1.49.0"
  babylonjs: ">=9.39.0 <9.41.0"
  last-verified: "2026-12-09"
---

# Integrating 3D into a web app

A great 3D experience feels like a native part of the page: it mounts cleanly inside any UI framework,
never leaks GPU memory on route changes, stays sharp without melting mobile batteries, shows useful
feedback while loading, and degrades gracefully when a browser cannot run it.

Default to Babylon Lite (`@babylonjs/lite`) for small bundles and fast WebGPU rendering; use Babylon.js
(`@babylonjs/core`) only when the page must render interactively in browsers without WebGPU (see
`choose-babylon-engine`).

## 1. Keep the 3D scene in a framework-agnostic controller

Never tie GPU setup directly to component render cycles. Put the 3D viewport behind a small controller
module that takes a `<canvas>` and returns a **synchronous** `dispose()` handle plus imperative methods
for UI state updates. React, Vue, Svelte, and vanilla pages then stay thin wrappers around that handle.

Key invariants that prevent the most common web-app leaks:

- **Guard every `await` against unmount.** Framework dev modes (such as React StrictMode) mount, unmount,
  and remount immediately. If `dispose()` runs while `createEngine` or asset loading is still pending,
  tear down the newly created resources as soon as the promise resolves and never start the render loop.
- **Sync UI state imperatively.** When a user clicks a color swatch or toggles an option in React/Vue,
  call `controller.setColor(...)` on a ref instead of recreating the scene or engine.
- **Throttle 3D → UI updates.** Push discrete events (selection changed, loading state changed) to the
  UI framework — never call `setState` every animation frame.

```ts engine=lite
import {
    addToScene,
    attachControl,
    createArcRotateCamera,
    createBox,
    createEngine,
    createHemisphericLight,
    createPbrMaterial,
    createSceneContext,
    disposeEngine,
    disposeScene,
    enableDeviceLostSceneRecovery,
    registerScene,
    resizeEngine,
    startEngine,
    stopEngine,
} from "@babylonjs/lite";

export interface ViewportCallbacks {
    onReady?: () => void;
    onError?: (message: string) => void;
    onDeviceLost?: (lost: boolean) => void;
}

export interface ViewportHandle {
    setAccentColor(rgba: [number, number, number, number]): void;
    setPaused(paused: boolean): void;
    dispose(): void;
}

/** Mount a self-contained 3D viewport with StrictMode-safe async cancellation and clean teardown. */
export function mountViewport(canvas: HTMLCanvasElement, callbacks: ViewportCallbacks = {}): ViewportHandle {
    let disposed = false;
    let paused = false;
    let cleanup: (() => void) | null = null;
    let setColor: ((rgba: [number, number, number, number]) => void) | null = null;
    let setRunState: ((run: boolean) => void) | null = null;

    if (!("gpu" in navigator)) {
        callbacks.onError?.("WebGPU is unavailable in this browser.");
        return { setAccentColor() {}, setPaused() {}, dispose() {} };
    }

    void (async () => {
        const engine = await createEngine(canvas, {
            // Cap mobile 3x/4x screens so fill-rate and VRAM stay bounded.
            maxDevicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
        });
        if (disposed) {
            disposeEngine(engine);
            return;
        }

        const recovery = enableDeviceLostSceneRecovery(engine, {
            onLost: () => callbacks.onDeviceLost?.(true),
            onRecovered: () => callbacks.onDeviceLost?.(false),
            onRecoveryFailed: () => callbacks.onError?.("Graphics device lost and could not recover."),
        });

        const scene = createSceneContext(engine);
        scene.clearColor = { r: 0.08, g: 0.09, b: 0.12, a: 1 };

        const camera = createArcRotateCamera(-Math.PI / 2, Math.PI / 2.6, 4.2, { x: 0, y: 0, z: 0 });
        addToScene(scene, camera);
        const detachControl = attachControl(camera, canvas, scene);

        addToScene(scene, createHemisphericLight([0, 1, 0], 1.1));

        const material = createPbrMaterial({ baseColorFactor: [0.22, 0.58, 0.95, 1], metallicFactor: 0.15, roughnessFactor: 0.35 });
        const mesh = createBox(engine, { size: 1.4 });
        mesh.material = material;
        addToScene(scene, mesh);

        await registerScene(scene);
        if (disposed) {
            detachControl();
            recovery.disable();
            disposeScene(scene);
            disposeEngine(engine);
            return;
        }

        const observer = new ResizeObserver(() => resizeEngine(engine));
        observer.observe(canvas);

        const onVisibility = (): void => {
            if (document.hidden) stopEngine(engine);
            else if (!paused) void startEngine(engine);
        };
        document.addEventListener("visibilitychange", onVisibility);

        setColor = (rgba) => {
            material.baseColorFactor = rgba;
        };
        setRunState = (run) => {
            if (run && !document.hidden) void startEngine(engine);
            else stopEngine(engine);
        };
        cleanup = () => {
            document.removeEventListener("visibilitychange", onVisibility);
            observer.disconnect();
            detachControl();
            recovery.disable();
            stopEngine(engine);
            disposeScene(scene);
            disposeEngine(engine);
        };

        if (!paused && !document.hidden) await startEngine(engine);
        callbacks.onReady?.();
    })().catch(async (error) => {
        if (disposed) return;
        const { decodeError } = await import("@babylonjs/lite");
        callbacks.onError?.(decodeError(error));
    });

    return {
        setAccentColor(rgba) {
            setColor?.(rgba);
        },
        setPaused(next) {
            paused = next;
            setRunState?.(!next);
        },
        dispose() {
            disposed = true;
            cleanup?.();
            cleanup = null;
        },
    };
}
```

### Thin framework wrapper pattern

Any UI framework wraps `mountViewport` in its mount/unmount lifecycle without importing engine code:

```ts no-check
// React (works identically under StrictMode):
// useEffect(() => {
//     const canvas = canvasRef.current;
//     if (!canvas) return;
//     const handle = mountViewport(canvas, { onReady: () => setReady(true), onError: setError });
//     handleRef.current = handle;
//     return () => { handle.dispose(); handleRef.current = null; };
// }, []);
//
// Vue: call mountViewport in onMounted, handle.dispose() in onBeforeUnmount.
// Svelte: return () => handle.dispose() from onMount.
```

## 2. Responsive sizing, mobile ergonomics, and power budgets

- **Size the container, not hard-coded pixel attributes.** Give the canvas `display: block; width: 100%; height: 100%;`
  inside a sized wrapper and observe it with `ResizeObserver` so split panes, drawers, and mobile
  orientation changes resize cleanly without waiting for `window.resize`.
- **Match `touch-action` to the viewport's role:**
  - Interactive viewers / games: set `touch-action: none` on the canvas so dragging or pinching orbits
    and zooms instead of scrolling the page.
  - Decorative hero backgrounds: disable pointer capture and keep default page scrolling (`pointer-events: none`
    or `touch-action: pan-y`) so users are never trapped mid-scroll on mobile.
- **Cap pixel ratio on high-DPI phones.** A 3x–4x mobile display multiplies fragment cost by 9x–16x
  with minimal visual gain. Cap `maxDevicePixelRatio` at `2` (or `1.5` for heavy post-processing);
  in Lite you can also adjust `engine.maxDevicePixelRatio` at runtime before calling `resizeEngine(engine)`.
- **Pause when hidden or off-screen.** Combine `document.visibilitychange` with `IntersectionObserver`
  (for embedded below-the-fold viewports) to call `stopEngine` when not visible and `startEngine` when
  back in view.

## 3. Staged loading UX and compressed textures

Users judge perceived speed in the first second. Never block the page on a huge model download:

1. Render a lightweight HTML skeleton or poster image behind/over the canvas immediately.
2. Mount the engine and reveal the viewport as soon as the initial scene or low-cost placeholder is ready,
   then fade out the overlay.
3. Deliver GPU-compressed **KTX2 (Basis Universal)** textures and Draco/meshopt-compressed glTF assets
   so textures stay compressed in VRAM (often 4x–8x smaller than decoded PNG/JPEG).

In Lite, enable worker-thread KTX2 transcoding once before loading compressed textures so decoding
never stalls the main thread:

```ts engine=lite
import {
    createEngine,
    createPbrMaterial,
    enableKtx2WorkerDecoding,
    loadKtx2Texture2D,
} from "@babylonjs/lite";

export async function createCompressedMaterial(canvas: HTMLCanvasElement, albedoKtx2Url: string): Promise<void> {
    // Decode Basis/KTX2 off the main thread in a small worker pool.
    enableKtx2WorkerDecoding({ workerCount: 2 });
    const engine = await createEngine(canvas);
    const albedo = await loadKtx2Texture2D(engine, albedoKtx2Url, true);
    const material = createPbrMaterial({
        baseColorTexture: albedo,
        metallicFactor: 0,
        roughnessFactor: 0.6,
    });
    void material;
}
```

For full glTF/environment loading and self-hosting decoders without CDN calls, see `lite-asset-loading`
(or `babylonjs-asset-loading` when on Babylon.js).

## 4. Graceful unsupported-browser fallback and device loss

Decide upfront what users without WebGPU should experience:

- **Marketing / embedded viewer where a static fallback is fine:** Stay on Babylon Lite. Check
  `"gpu" in navigator` before loading heavy 3D chunks (dynamic `import()` your viewport module only when
  supported) and render a crisp static poster image or `<picture>` fallback otherwise.
- **Interactive 3D required on every browser (including WebGL2-only devices):** Use Babylon.js
  (`@babylonjs/core`) with WebGPU-first, WebGL2-fallback creation inside the same controller pattern:

```ts engine=babylonjs
import { WebGPUEngine } from "@babylonjs/core/Engines/webgpuEngine";
import { Engine } from "@babylonjs/core/Engines/engine";
import { Scene } from "@babylonjs/core/scene";
import { ArcRotateCamera } from "@babylonjs/core/Cameras/arcRotateCamera";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { CreateSphere } from "@babylonjs/core/Meshes/Builders/sphereBuilder";
import "@babylonjs/core/Materials/standardMaterial";

export function mountUniversalViewport(canvas: HTMLCanvasElement): () => void {
    let disposed = false;
    let cleanup: (() => void) | null = null;

    void (async () => {
        let engine: WebGPUEngine | Engine;
        if (await WebGPUEngine.IsSupportedAsync) {
            const gpu = new WebGPUEngine(canvas, { antialias: true });
            await gpu.initAsync();
            engine = gpu;
        } else {
            engine = new Engine(canvas, true);
        }
        if (disposed) {
            engine.dispose();
            return;
        }
        engine.setHardwareScalingLevel(1 / Math.min(window.devicePixelRatio || 1, 2));

        const scene = new Scene(engine);
        const camera = new ArcRotateCamera("cam", -Math.PI / 2, Math.PI / 2.5, 4, Vector3.Zero(), scene);
        camera.attachControl(canvas, true);
        new HemisphericLight("hemi", new Vector3(0, 1, 0), scene);
        CreateSphere("hero", { diameter: 1.5 }, scene);

        const observer = new ResizeObserver(() => engine.resize());
        observer.observe(canvas);
        engine.runRenderLoop(() => scene.render());

        cleanup = () => {
            observer.disconnect();
            engine.stopRenderLoop();
            scene.dispose();
            engine.dispose();
        };
    })();

    return () => {
        disposed = true;
        cleanup?.();
        cleanup = null;
    };
}
```

For WebGPU device loss on Lite, call `enableDeviceLostSceneRecovery(engine, callbacks)` right after
`createEngine` (and `enableDeviceLostSpriteRecovery` / `enableDeviceLostTextRecovery` if you also
register sprite or text renderers) so backgrounded tabs or GPU resets recover instead of freezing on
a blank canvas.

## 5. Runnable example

See [assets/index.html](assets/index.html) and [assets/main.ts](assets/main.ts) for a complete,
self-contained viewport controller with a staged loading overlay, mount/unmount toggle, live color
state sync, visibility pausing, and DPR capping.

## 6. Don't

- Don't call `createEngine` directly inside a component body or recreate the engine when React/Vue
  props change.
- Don't forget to check `disposed` after every `await` in an async mount; otherwise StrictMode or
  fast route navigation leaks a live GPU device and render loop.
- Don't import `decodeError` or `enableErrorDecoding` statically in production bundles; load
  `decodeError` lazily inside the error handler.
- Don't set `touch-action: none` on a decorative full-bleed background canvas; mobile users won't be
  able to scroll past it.
- Don't leave rendering running in hidden tabs or off-screen cards.
