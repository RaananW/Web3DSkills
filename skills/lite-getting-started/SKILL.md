---
name: lite-getting-started
description: Set up and run a Babylon Lite (@babylonjs/lite) WebGPU app - install, bundler and TypeScript setup, canvas sizing, the create/add/register/start lifecycle, camera, light, mesh and material, per-frame updates, loading a glTF model, WebGPU availability checks, error decoding and teardown. Use when creating a new Babylon Lite project or scene, adding Lite to an existing web app, debugging a Lite scene that renders nothing, or converting a Babylon.js "hello world" to Lite.
license: Apache-2.0
metadata:
  engine: lite
  babylon-lite: ">=1.43.0 <1.49.0"
  last-verified: "2026-12-09"
---

# Getting started with Babylon Lite

Babylon Lite is a WebGPU-only engine with no classes. Every object (engine, scene, camera, light,
mesh, material) is plain data created by a factory function, and behavior lives in standalone
functions imported from `@babylonjs/lite`.

## 1. Install

```bash
npm install --save-exact @babylonjs/lite
npm install --save-dev @webgpu/types
```

- Pin the exact version. Lite's API is still young and can change between minor versions.
- For TypeScript, add `"types": ["@webgpu/types"]` (or include it in your existing list) in
  `tsconfig.json`, since Lite's types reference WebGPU types.
- Use an ESM bundler. Vite works best, and Rollup, Rolldown, webpack and esbuild also work.
- Put startup code in an `async function main()` rather than top-level `await` in the entry module.
  Top-level `await` there makes bundlers emit extra up-front chunks.
- With esbuild, compare bundles with and without `--splitting`. Splitting turns each lazy Lite
  feature into its own chunk.

## 2. Give the canvas a real size

Lite resizes the canvas backing store every frame to `clientWidth × clientHeight × devicePixelRatio`.
A canvas with no CSS size (0×0) renders nothing. Size it with CSS, and set `touch-action: none` so
camera controls receive touch input.

```html
<canvas id="renderCanvas" style="display: block; width: 100%; height: 100%; touch-action: none"></canvas>
```

A complete page is in [assets/index.html](assets/index.html).

## 3. The first scene

Every Lite app follows four steps in this order: **create → add → register → start**.

```ts
import {
    addToScene,
    attachControl,
    createArcRotateCamera,
    createEngine,
    createHemisphericLight,
    createPbrMaterial,
    createSceneContext,
    createSphere,
    onBeforeRender,
    registerScene,
    startEngine,
} from "@babylonjs/lite";

async function main(): Promise<void> {
    const canvas = document.getElementById("renderCanvas") as HTMLCanvasElement;

    // 1. Create: acquires the WebGPU device and configures the canvas.
    const engine = await createEngine(canvas);
    const scene = createSceneContext(engine);

    // 2. Add: the scene owns everything that renders. Adding a camera makes it the active camera.
    const camera = createArcRotateCamera(-Math.PI / 2, Math.PI / 2.5, 4, { x: 0, y: 0, z: 0 });
    addToScene(scene, camera);
    attachControl(camera, canvas, scene);

    addToScene(scene, createHemisphericLight([0, 1, 0], 1.0));

    const sphere = createSphere(engine, { diameter: 2, segments: 32 });
    sphere.material = createPbrMaterial({ baseColorFactor: [0.9, 0.1, 0.1, 1], metallicFactor: 0.1, roughnessFactor: 0.4 });
    addToScene(scene, sphere);

    onBeforeRender(scene, (deltaMs) => {
        sphere.rotation.y += deltaMs * 0.001;
    });

    // 3. Register: builds pipelines for everything added so far.
    await registerScene(scene);
    // 4. Start: runs the render loop; resolves after the first frame.
    await startEngine(engine);
}

main().catch(console.error);
```

[assets/main.ts](assets/main.ts) is the same scene with a WebGPU check, error decoding and a
teardown function.

## 4. Core concepts

- **Plain data plus functions.** Create objects with factories such as `createSphere`, `createBox`,
  `createGround` and `createFreeCamera`, then pass them to functions. Set properties directly:
  `mesh.position.set(0, 1, 0)`, `mesh.rotation.y = 1`, `mesh.scaling.x = 2`.
- **The scene is the only owner.** Objects don't know about the scene. Anything not passed to
  `addToScene` doesn't render. `removeFromScene` takes it out again.
- **Two vector shapes.** Camera positions and targets are `Vec3` objects (`{ x: 0, y: 1, z: 0 }`),
  while light directions and positions and all colors are tuples (`[0, 1, 0]`). Check the signature
  before passing either.
- **Meshes need a material.** `createBox`, `createSphere` and the other mesh factories return
  meshes without a usable material. Assign `createPbrMaterial(...)` or `createStandardMaterial()`.
- **Add before you register.** `registerScene` builds pipelines in one batch. Meshes added later are
  built at runtime and can cause a frame hitch. Calling `registerScene` again on a registered scene
  does nothing.
- **Per-frame logic** goes in `onBeforeRender(scene, (deltaMs) => ...)`. Use `deltaMs` so motion
  doesn't depend on frame rate.
- **Hide instead of dispose** with `setMeshVisible(mesh, false)`, which also hides children.
- **Many copies of one mesh** use thin instances (`setThinInstances(mesh, matrices, count)`). Lite
  has no `InstancedMesh`.

## 5. Load a glTF model

`loadGltf` returns an asset container. Pass it to `addToScene` like any other object.
`createDefaultCamera` frames everything already in the scene and makes itself active, so call it
after adding the model.

```ts
import { addToScene, attachControl, createDefaultCamera, createEngine, createHemisphericLight, createSceneContext, loadGltf, registerScene, startEngine } from "@babylonjs/lite";

async function main(): Promise<void> {
    const canvas = document.getElementById("renderCanvas") as HTMLCanvasElement;
    const engine = await createEngine(canvas);
    const scene = createSceneContext(engine);

    addToScene(scene, createHemisphericLight([0, 1, 0], 1.0));
    addToScene(scene, await loadGltf(engine, "https://playground.babylonjs.com/scenes/BoomBox.glb"));
    attachControl(createDefaultCamera(scene), canvas, scene);

    await registerScene(scene);
    await startEngine(engine);
}

main().catch(console.error);
```

Image-based lighting uses `loadEnvironment(scene, envUrl, options?)`. Lite bundles the BRDF lookup
table it needs, so a `.env` URL is enough. See the `lite-asset-loading` skill for skyboxes, DDS, HDR and
procedural skies.

## 6. WebGPU availability and errors

- Check `"gpu" in navigator` before `createEngine`, and show a message when it's missing. Even with
  WebGPU present, `createEngine` throws when no adapter is available (error `#70`). Catch that too.
- Lite errors are numeric codes such as `#70`. To read them, `import()` `decodeError` lazily in the
  `catch` block, as in [assets/main.ts](assets/main.ts). In development builds only, you can call
  `enableErrorDecoding()` once at startup. Importing either function statically adds the whole
  message table to the bundle.
- For long-running apps, `onEngineDeviceLost(engine, callback)` reports GPU device loss, and
  `enableDeviceLostSceneRecovery(engine)` rebuilds registered scenes on a new device.

## 7. Resize and pixel ratio

Resizing is automatic. To avoid a per-frame layout read, call `enableSurfaceResizeObserver(engine)`
once. On high-DPI screens, cap the rendering cost with `createEngine(canvas, { maxDevicePixelRatio: 2 })`.

## 8. Teardown (single-page apps, hot reload, tests)

```ts no-check
detachControl();          // the function returned by attachControl
stopEngine(engine);
disposeScene(scene);      // for each scene
disposeEngine(engine);
```

## 9. Coordinate system

Lite is left-handed by default, like Babylon.js. For right-handed output, add the `babylon-lite-rh`
resolve condition to your bundler (in Vite, `resolve.conditions`). No code changes are needed, and
the setting applies to the whole bundle.

## Don't

- Don't use Babylon.js APIs. These don't exist in Lite: `new Engine`, `new Scene`, `MeshBuilder`,
  `SceneLoader`, `Vector3`, `engine.runRenderLoop`, `scene.render()`, `mesh.dispose()`.
- Don't import from `@babylonjs/core` or deep-import `@babylonjs/lite/lib/...`.
- Don't call `canvas.getContext("webgpu")` or `navigator.gpu.requestAdapter()`. `createEngine` does
  that.
- Don't add objects after `registerScene` and expect it to batch them. Add them before.
- Don't pass an array where a `Vec3` object is expected (camera targets), or an object where a
  tuple is expected (light directions, colors).
- Don't guess option names. Check the `lite-api-reference` skill.
