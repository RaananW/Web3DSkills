---
name: lite-xr
description: Build immersive WebXR (VR and AR) experiences with Babylon Lite - XR support detection, the XR-compatible GPU adapter, entering and exiting sessions from a user gesture, per-frame input, controller pointer selection, controller models, hand tracking, teleportation and snap turn, gamepad buttons and thumbsticks, and cleanup. Use when adding "Enter VR" or "Enter AR" to a Lite scene, handling headset controllers or hands, teleporting the user, or deciding whether Lite or Babylon.js should drive a WebXR app.
license: Apache-2.0
metadata:
  engine: lite
  babylon-lite: ">=1.43.0 <1.49.0"
  last-verified: "2026-12-09"
---

# WebXR in Babylon Lite

Babylon Lite renders immersive sessions through the **draft WebXR/WebGPU binding**
(`XRGPUBinding`). As of Lite 1.43, Lite itself notes that no browser ships this binding yet, so
`isWebGpuXrSupported()` returns `false` in shipping browsers and `enterXr` rejects. Write Lite XR code
so it degrades cleanly, and say so to the user:

- If the app must run in headsets **today**, use Babylon.js WebXR
  (`WebXRDefaultExperience.CreateAsync` from `@babylonjs/core/XR/webXRDefaultExperience`, on WebGL).
  That is a valid reason to choose Babylon.js; see `babylonjs-xr` and `choose-babylon-engine`.
- If the app is Lite-first and XR is optional, gate the XR button on `isXrSessionSupported` and keep
  the normal canvas experience working.

[assets/xr-app.ts](assets/xr-app.ts) is a complete VR app (compile-checked; it needs a headset and a
browser with the binding to run). Lite XR has no default-experience UI: you create the button.

## Setup order

1. Call `enableXrCompatibleAdapter()` **before** `createEngine`. It only affects devices created
   afterwards; WebGPU can't make an existing device XR-compatible, and `enterXr` then rejects.
2. Build the scene and `await registerScene(scene)`. `enterXr` needs a registered scene.
3. `startEngine(engine)` for the normal canvas view.
4. Check support once with `await isXrSessionSupported("immersive-vr")` (or `"immersive-ar"`). It
   never throws; it is `false` when WebXR, the binding or the mode is missing. `isWebXrPresent()` and
   `isWebGpuXrSupported()` tell you which part is missing.
5. Enable an "Enter VR" button. In its click handler, call `enterXr` directly. Browsers only grant an
   immersive session during a user gesture, so don't put other `await`s before it.

```ts
import {
    addToScene,
    createArcRotateCamera,
    createEngine,
    createHemisphericLight,
    createSceneContext,
    enableXrCompatibleAdapter,
    enterXr,
    exitXr,
    isXrSessionSupported,
    registerScene,
    startEngine,
    type XrSessionContext,
} from "@babylonjs/lite";

async function main(): Promise<void> {
    const canvas = document.getElementById("renderCanvas") as HTMLCanvasElement;
    const button = document.getElementById("enterVr") as HTMLButtonElement;

    enableXrCompatibleAdapter();
    const engine = await createEngine(canvas);
    const scene = createSceneContext(engine);
    addToScene(scene, createArcRotateCamera(-Math.PI / 2, 1.2, 3, { x: 0, y: 1.2, z: 0 }));
    addToScene(scene, createHemisphericLight([0, 1, 0], 1));
    await registerScene(scene);
    await startEngine(engine);

    button.disabled = !(await isXrSessionSupported("immersive-vr"));
    let session: XrSessionContext | null = null;
    button.addEventListener("click", () => {
        if (session) {
            void exitXr(session);
            return;
        }
        enterXr(scene, { mode: "immersive-vr", onEnd: () => (session = null) })
            .then((ctx) => (session = ctx))
            .catch(console.error);
    });
}

main().catch(console.error);
```

## What happens during a session

- Lite stops the canvas render loop (`stopEngine`) and renders each `XRView` with its own per-eye
  camera into the headset's projection layer. When the session ends (from `exitXr`, the headset UI,
  or the device), it disposes the session's features and resumes the canvas loop.
- `onBeforeRender` callbacks and animations still run once per XR frame.
- Tasks you added to the scene's frame graph, such as post-processing, are not run for the headset
  eyes; only the scene itself is drawn.
- The reference space defaults to `"local-floor"` (falling back to `"local"`): the origin is on the
  floor under the user, units are meters, `+Y` is up, and in Lite's default left-handed world the
  user starts facing `+Z`. Place content at about 1–1.5 m height and positive Z.
- `"immersive-ar"` forces `scene.clearColor.a` to `0` for passthrough and restores it afterwards.
- `depthNear` defaults to `0.02` m. Add native WebXR features with `requiredFeatures` and
  `optionalFeatures`; `"webgpu"` is always required.
- `ctx.cameras` holds the per-eye `XrCamera`s once the first frame has rendered. `scene.camera` is
  unused while in XR.

## Input

Input tracking is on by default. Pass callbacks through `input`, and read per-frame state in
`onFrame`, which runs after poses update and before rendering:

```ts no-check
const ctx = await enterXr(scene, {
    input: {
        onSelect: (input) => console.log(input.handedness, "trigger"),
        onSqueeze: (input) => console.log(input.handedness, "grip"),
        onInputSourcesChange: (added, removed) => console.log(added.length, removed.length),
    },
    onFrame: (ctx, frame) => {
        for (const input of ctx.input?.inputSources ?? []) {
            if (input.gripTracked) {
                const [x, y, z] = [input.gripMatrix[12], input.gripMatrix[13], input.gripMatrix[14]];
            }
            const pad = readXrController(input); // null for hands and gaze
            if (pad?.thumbstickAxes) console.log(pad.thumbstickAxes);
        }
    },
});
```

- `targetRayMatrix` and `gripMatrix` are column-major 4×4 world matrices in Lite's world (already
  converted from WebXR's right-handed space). Read them only when `targetRayTracked` /
  `gripTracked` is true.
- `selecting` and `squeezing` are true between the start and end events.
- `readXrController` decodes the `xr-standard` gamepad into `trigger`, `squeeze`, `thumbstick`,
  `buttonA`, `buttonB`, `touchpad` (each `{ pressed, touched, value }` or `null`) and
  `thumbstickAxes` / `touchpadAxes`. It returns a fresh snapshot, so diff it against the previous
  frame to detect presses.
- `input: false` disables tracking. Every built-in feature below needs input tracking and throws if
  it is disabled.

## Built-in features

Pass feature specs in `features`. The session creates them, updates them every frame and disposes
them when it ends:

| Feature | Use |
|---|---|
| `pointerSelection(options)` | Laser and cursor per controller; `onHoverStart`, `onHoverEnd`, `onSelect(mesh, pickInfo, input)`; `predicate` filters pickable meshes. |
| `teleportation({ floorMeshes })` | Thumbstick forward to aim a parabolic arc, release to teleport; sideways to snap-turn. Use `pickBlockerMeshes` or `blockAllPickableMeshes` for walls. |
| `controllerModels(options)` | Handle-box controllers; `profiles: true` loads real WebXR Input Profiles models from a CDN. |
| `handTracking(options)` | Requests the `hand-tracking` feature; draws a rigged hand from Babylon's CDN, or joint spheres with `handMeshes: false`. |

- `controllerModels({ profiles: true })` and `handTracking()` with default hand meshes fetch assets
  from the network. Set `handMeshBaseUrl` or use `handMeshes: false` for offline apps.
- `attachXrFeature(ctx, spec)` adds a feature to a running session, but it can't request native
  session features after the session started. Pass `handTracking()` to `enterXr` up front.
- The `createXrPointer`/`updateXrPointer`/`disposeXrPointer` family (and the matching hand,
  controller-model and teleportation functions) exists for custom frame loops. Prefer the feature
  specs: only `teleportation()` can apply the teleported reference space to the session.
- Write your own feature as `{ sessionFeatures?: string[], create(ctx) { return { update(frame,
  time) {}, dispose() {} }; } }`.

## Don't

- Don't call `enableXrCompatibleAdapter` after `createEngine`; the binding throws
  `InvalidStateError` for a non-XR-compatible device.
- Don't call `enterXr` before `registerScene` or outside a user gesture.
- Don't promise users that Lite XR works in current browsers; check `isXrSessionSupported` and fall
  back, or use Babylon.js WebXR when headset support is required now.
- Don't use Babylon.js names (`createDefaultXRExperienceAsync`, `WebXRFeatureName`,
  `xr.baseExperience`) in Lite code.
- Don't call `startEngine` or `stopEngine` yourself during a session; Lite hands the loop back when the
  session ends.
- Don't pass `input: false` together with pointer, teleportation, controller-model or hand features.
- Don't place content at negative Z expecting it in front of the user in the default left-handed world.
