---
name: web-3d-controls-and-cameras
description: Design responsive camera navigation and user input for 3D web experiences - bounded orbit viewers, smooth interruptible camera transitions between hotspots, WASD/free-fly and banked flight cameras, unified keyboard/pointer/gamepad input, world-to-screen projection for 3D pins, reduced-motion accessibility, and mobile touch ergonomics. Use when building a 3D product viewer, walkthrough, game controller, hotspot camera tour, or fixing awkward camera feel, clipping under the floor, or input leaks.
license: Apache-2.0
metadata:
  engine: both
  babylon-lite: ">=1.44.0 <1.49.0"
  babylonjs: ">=9.39.0 <9.41.0"
  last-verified: "2026-12-09"
---

# Camera feel, navigation, and input for 3D web experiences

Camera movement is the first thing users feel in any 3D web experience. Good controls constrain the
camera so users never get lost, yield immediately when the user grabs the viewport, work across
mouse, touch, keyboard, and gamepad, and respect motion preferences.

Default to Babylon Lite (`@babylonjs/lite`); use Babylon.js (`@babylonjs/core`) when you need WebGL
fallback or built-in `FollowCamera`/`UniversalCamera` rigs (see `choose-babylon-engine` and
`babylonjs-features-not-in-lite`).

## 1. Choose the interaction model

| Experience | Camera & control pattern | Key guardrails |
|---|---|---|
| Product / model viewer | Orbit camera + limits (`createArcRotateCamera`, `attachControl`, `setCameraLimits`) | Clamp `upperBetaLimit` above the floor (`~Math.PI / 2 - 0.05`) and set `lowerRadiusLimit`/`upperRadiusLimit` so users can't clip inside or lose the subject |
| Guided tour / hotspot inspection | Orbit camera + `interpolateArcRotateCamera` | Respect `prefers-reduced-motion`, cancel cleanly via `AbortController`, and let user drag interrupt immediately |
| Walkthrough / interior / editor fly | Free camera + `attachConfigurableFreeControl` | Configure `fastKeys` / `fastMultiplier` for sprint, vertical `upKeys` / `downKeys`, and tight `nearPlane`/`farPlane` |
| Flight / space / banked vehicle | `createBankedFreeCamera` | Mutate `camera.upVector` to roll smoothly without gimbal lock |
| Globe / planetary map | `createGeospatialCamera` + `attachGeospatialControls` | See `web-3d-large-worlds-and-crowds` |

## 2. Bounded orbit with keyboard support and smooth hotspot flights

For product showcases and configurators:

1. Clamp elevation and zoom with `setCameraLimits` — it returns a disposer you call on teardown.
2. Enable arrow-key orbit for keyboard accessibility by calling `enableArcRotateKeyboardControls()`
   once and passing `keyboard: true` to `attachControl`.
3. Use `interpolateArcRotateCamera` for smooth hotspot transitions. It automatically rejects if the
   user drags, zooms, or starts another transition — treat that rejection as a normal interruption,
   not an error.
4. Respect `prefers-reduced-motion: reduce`: snap camera pose directly instead of animating.

```ts engine=lite
import {
    addToScene,
    attachControl,
    createArcRotateCamera,
    createEngine,
    createSceneContext,
    enableArcRotateKeyboardControls,
    interpolateArcRotateCamera,
    setCameraLimits,
    type ArcRotateCamera,
    type ArcRotateInterpolationGoal,
    type SceneContext,
} from "@babylonjs/lite";

export interface HotspotNavigator {
    focus(goal: ArcRotateInterpolationGoal): Promise<void>;
    dispose(): void;
}

export async function setupBoundedOrbit(
    canvas: HTMLCanvasElement,
): Promise<{ scene: SceneContext; camera: ArcRotateCamera; nav: HotspotNavigator }> {
    const engine = await createEngine(canvas);
    const scene = createSceneContext(engine);

    const camera = createArcRotateCamera(-Math.PI / 2, 1.15, 6, { x: 0, y: 0.5, z: 0 });
    camera.fov = 0.7; // ~40° vertical FOV avoids wide-angle distortion on hero objects.
    addToScene(scene, camera);

    enableArcRotateKeyboardControls();
    const detachControl = attachControl(camera, canvas, scene, { keyboard: true });
    const clearLimits = setCameraLimits(
        camera,
        {
            lowerBetaLimit: 0.15,
            upperBetaLimit: Math.PI / 2 - 0.05, // Keep camera above ground plane.
            lowerRadiusLimit: 2.2,
            upperRadiusLimit: 14,
        },
        scene,
    );

    let activeAbort: AbortController | null = null;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const nav: HotspotNavigator = {
        async focus(goal) {
            activeAbort?.abort();
            if (reducedMotion.matches) {
                if (goal.alpha !== undefined) camera.alpha = goal.alpha;
                if (goal.beta !== undefined) camera.beta = goal.beta;
                if (goal.radius !== undefined) camera.radius = goal.radius;
                if (goal.target) camera.target = { ...goal.target };
                return;
            }
            const controller = new AbortController();
            activeAbort = controller;
            try {
                await interpolateArcRotateCamera(camera, scene, goal, controller.signal, { interpolationFactor: 0.12 });
            } catch {
                // Interrupted by user drag/zoom or a newer focus() call — expected.
            } finally {
                if (activeAbort === controller) activeAbort = null;
            }
        },
        dispose() {
            activeAbort?.abort();
            clearLimits();
            detachControl();
        },
    };

    return { scene, camera, nav };
}
```

## 3. Unified keyboard, pointer, and gamepad input

When building games, character controllers, or custom camera rigs, decouple input capture from
camera controls. Lite provides lightweight, non-intrusive observers (`createKeyboardInput`,
`createPointerInput`) and zero-listener gamepad polling (`readGamepad`):

- Read `pointer.deltaX` / `pointer.deltaY` / `pointer.wheelY` inside `onBeforeRender`, then call
  `resetPointerInput(pointer)` at the end of the frame so deltas don't accumulate.
- Always apply an analog **deadzone** (typically `0.15`) to gamepad axes before scaling by `dt`.
- Use physical key codes (`"KeyW"`, `"ShiftLeft"`, `"Space"`) via `isKeyboardKeyDown` so WASD
  works on non-QWERTY layouts (AZERTY, Dvorak, etc.).

```ts engine=lite
import {
    createKeyboardInput,
    createPointerInput,
    disposeKeyboardInput,
    disposePointerInput,
    isKeyboardKeyDown,
    onBeforeRender,
    readGamepad,
    resetPointerInput,
    type SceneContext,
} from "@babylonjs/lite";

function applyDeadzone(value: number, threshold = 0.15): number {
    return Math.abs(value) < threshold ? 0 : (value - Math.sign(value) * threshold) / (1 - threshold);
}

export function attachPlayerInput(
    canvas: HTMLCanvasElement,
    scene: SceneContext,
    onMove: (forward: number, strafe: number, lookX: number, lookY: number, dtSec: number) => void,
): () => void {
    const keyboard = createKeyboardInput(window);
    const pointer = createPointerInput(canvas);

    onBeforeRender(scene, (deltaMs) => {
        const dt = Math.min(deltaMs, 100) / 1000;
        let forward = (isKeyboardKeyDown(keyboard, "KeyW") ? 1 : 0) - (isKeyboardKeyDown(keyboard, "KeyS") ? 1 : 0);
        let strafe = (isKeyboardKeyDown(keyboard, "KeyD") ? 1 : 0) - (isKeyboardKeyDown(keyboard, "KeyA") ? 1 : 0);
        let lookX = pointer.deltaX * 0.004;
        let lookY = pointer.deltaY * 0.004;

        const pad = readGamepad(0);
        if (pad && pad.mapping === "standard") {
            strafe += applyDeadzone(pad.axes[0] ?? 0);
            forward -= applyDeadzone(pad.axes[1] ?? 0);
            lookX += applyDeadzone(pad.axes[2] ?? 0) * 2.2 * dt;
            lookY += applyDeadzone(pad.axes[3] ?? 0) * 1.6 * dt;
        }

        if (forward !== 0 || strafe !== 0 || lookX !== 0 || lookY !== 0) {
            onMove(forward, strafe, lookX, lookY, dt);
        }
        resetPointerInput(pointer);
    });

    return () => {
        disposeKeyboardInput(keyboard);
        disposePointerInput(pointer);
    };
}
```

### Walkthrough and banked flight cameras

For first-person exploration or editor fly-throughs without building custom movement math, use
`attachConfigurableFreeControl` (or `createBankedFreeCamera` when the camera needs roll):

```ts engine=lite
import {
    addToScene,
    attachConfigurableFreeControl,
    createBankedFreeCamera,
    createEngine,
    createSceneContext,
} from "@babylonjs/lite";

export async function setupFlightCamera(canvas: HTMLCanvasElement): Promise<() => void> {
    const engine = await createEngine(canvas);
    const scene = createSceneContext(engine);
    const camera = createBankedFreeCamera({ x: 0, y: 2, z: -8 }, { x: 0, y: 1, z: 0 });
    addToScene(scene, camera);

    const detach = attachConfigurableFreeControl(camera, canvas, scene, {
        upKeys: ["KeyE", "Space"],
        downKeys: ["KeyQ", "ControlLeft"],
        fastKeys: ["ShiftLeft", "ShiftRight"],
        fastMultiplier: 3,
    });
    return detach;
}
```

## 4. Projecting 3D hotspots to screen coordinates

To pin HTML callouts, tooltips, or off-screen indicators onto 3D anchors, use `projectWorldToScreen`
(or the zero-allocation `projectWorldToScreenToRef` inside your render loop). Hide or convert pins
when `result.behindCamera` or `result.offscreen` is true.

```ts engine=lite
import {
    getViewMatrix,
    getViewProjectionMatrix,
    projectWorldToScreenToRef,
    resolveCameraViewport,
    type Camera,
    type ScreenProjectionResult,
    type Vec3,
} from "@babylonjs/lite";

const projected: ScreenProjectionResult = {
    x: 0,
    y: 0,
    z: 0,
    cssX: 0,
    cssY: 0,
    clipW: 0,
    behindCamera: false,
    clipped: false,
    offscreen: false,
};

export function placeHtmlPin(pin: HTMLElement, worldPoint: Vec3, camera: Camera, canvas: HTMLCanvasElement): void {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const aspect = rect.width / rect.height;
    const viewport = resolveCameraViewport(camera, canvas.width, canvas.height);

    projectWorldToScreenToRef(
        worldPoint,
        getViewMatrix(camera),
        getViewProjectionMatrix(camera, aspect),
        {
            viewport,
            backingWidth: canvas.width,
            backingHeight: canvas.height,
            cssWidth: rect.width,
            cssHeight: rect.height,
        },
        projected,
    );

    pin.hidden = projected.behindCamera || projected.offscreen;
    if (!pin.hidden) {
        pin.style.transform = `translate(${projected.cssX.toFixed(1)}px, ${projected.cssY.toFixed(1)}px)`;
    }
}
```

## 5. Mobile touch & Babylon.js note

- Set `touch-action: none` on interactive canvases so one-finger orbit and two-finger pinch zoom work
  reliably on iOS Safari and Android Chrome.
- Keep interactive UI buttons outside or above the canvas (`pointer-events: auto` on controls,
  `pointer-events: none` on passive HUD wrappers) so taps never accidentally orbit the camera.
- On **Babylon.js** (`@babylonjs/core`), `ArcRotateCamera` exposes the same clamp properties
  (`lowerBetaLimit`, `upperBetaLimit`, `lowerRadiusLimit`, `upperRadiusLimit`) and built-in
  `camera.interpolateTo(...)`; for chase or FPS rigs, see `FollowCamera` and `UniversalCamera` in
  `babylonjs-features-not-in-lite`.

## 6. Runnable example

See [assets/index.html](assets/index.html) and [assets/main.ts](assets/main.ts) for a bounded orbit
showcase with smooth interruptible hotspot buttons, keyboard orbit + WASD nudge via `createKeyboardInput`,
and a live projected HTML hotspot pin.

## 7. Don't

- Don't leave `ArcRotateCamera` unbounded in a showcase: users will flip upside-down, clip under the
  floor, or zoom to infinity.
- Don't forget `resetPointerInput(pointer)` at the end of each frame when using `createPointerInput`.
- Don't log or display an error when `interpolateArcRotateCamera` rejects after a user drags the
  canvas — interruption is intentional.
- Don't animate camera flights when `prefers-reduced-motion: reduce` is enabled.
- Don't match `KeyboardEvent.key` (`"w"`) for movement; use physical `KeyboardEvent.code` (`"KeyW"`).
