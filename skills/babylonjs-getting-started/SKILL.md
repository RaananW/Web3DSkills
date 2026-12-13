---
name: babylonjs-getting-started
description: Set up a Babylon.js (@babylonjs/core) app for the cases Babylon Lite can't handle - tree-shakable deep imports and the side-effect imports Babylon.js 9 needs, a WebGPU engine with WebGL2 fallback, scene, camera, light, mesh and material, glTF loading through @babylonjs/loaders, the render loop, resizing, disposal and opening the Inspector. Use when an app must run without WebGPU, needs a feature that has no Babylon Lite API, or already uses Babylon.js, and when a Babylon.js scene renders nothing, meshes are invisible, picking or animations silently do nothing, or a loader can't find a plugin, or when debugging a Babylon.js scene with the Inspector.
license: Apache-2.0
metadata:
  engine: babylonjs
  babylonjs: ">=9.38.0 <10.0.0"
  last-verified: "2026-12-03"
---

# Getting started with Babylon.js

This skill is for the cases Babylon Lite can't handle. Use Babylon.js only when:

- the app must run where WebGPU is unavailable (Babylon.js falls back to WebGL2);
- a required feature has no Lite API (check the `choose-babylon-engine` skill first; Lite adds
  features quickly);
- the project already uses Babylon.js.

Otherwise use Babylon Lite and the `lite-getting-started` skill. For features Lite lacks, see
`babylonjs-features-not-in-lite`; for 2D or in-world UI, see `babylonjs-gui`.

## 1. Install

```bash
npm install --save-exact @babylonjs/core @babylonjs/loaders
# only if needed: @babylonjs/gui @babylonjs/materials @babylonjs/inspector
```

- Keep every `@babylonjs/*` package (except `@babylonjs/havok`) on the same exact version.
- Use an ESM bundler (Vite, Rollup, webpack, esbuild). Never use the `BABYLON` global or the legacy
  UMD `babylonjs` packages.

## 2. Imports: deep paths plus side-effect imports

Import each class from the file that defines it, not from the package root.
`import { Scene } from "@babylonjs/core"` pulls in the whole engine (several MB).

```ts no-check
import { Scene } from "@babylonjs/core/scene";
import { ArcRotateCamera } from "@babylonjs/core/Cameras/arcRotateCamera";
import { CreateSphere } from "@babylonjs/core/Meshes/Builders/sphereBuilder";
```

In Babylon.js 9, optional features attach themselves to `Scene`, `Engine` and other classes only
when their module is imported. A deep import of a class registers that class. Features you reach
through another object need their own import. When the import is missing, the feature fails, often
silently:

| You use | Add this import once | Without it |
|---|---|---|
| A mesh with no material | `import "@babylonjs/core/Materials/standardMaterial";` (or assign a material) | The mesh is silently not drawn |
| `scene.pick`, pointer picking, mesh GUI clicks, decal placement | `import "@babylonjs/core/Culling/ray";` | Logs "Ray needs to be imported" and nothing is hit |
| `scene.beginAnimation` and the other `scene` animation methods | `import "@babylonjs/core/Animations/animatable";` | Silently return `undefined`; nothing moves |
| `scene.createDefaultCameraOrLight`, `createDefaultEnvironment` | `import "@babylonjs/core/Helpers/sceneHelpers";` | Silently does nothing (pulls in extra helper code) |
| Camera or mesh collisions (`checkCollisions`) | `import "@babylonjs/core/Collisions/collisionCoordinator";` | Throws on the first collision check |
| glTF, OBJ, STL, FBX, splat files | `registerBuiltInLoaders()` from `@babylonjs/loaders/dynamic` | "Unable to find a plugin to load .glb files" |
| `.babylon` files | `import "@babylonjs/core/Loading/Plugins/babylonFileLoader";` plus the classes in the file (see `babylonjs-features-not-in-lite`) | "No plugin or fallback for .babylon", or a silently partial scene |

- TypeScript helps: a method that a side-effect module adds (such as `createDefaultCameraOrLight`)
  is a type error until its module is imported. Add the import; don't cast to `any`.
- `AnimationGroup` (including glTF animations) registers animation support itself.
- To find a missing registration during development, call
  `SetMissingSideEffectWarningsEnabled(true)` from `@babylonjs/core/Misc/devTools` at startup. Each
  silent stub then logs once. Remove it for production.
- Babylon.js 9 also offers a side-effect-free barrel, `@babylonjs/core/pure`, where every feature,
  including engine extensions, is turned on with an explicit `RegisterXxx()` call. Pick one style
  per project. This skill uses the deep-path style.

## 3. Give the canvas a real size

Size the canvas with CSS and set `touch-action: none` so camera controls receive touch input. A
complete page is in [assets/index.html](assets/index.html).

```html
<canvas id="renderCanvas" style="display: block; width: 100%; height: 100%; touch-action: none"></canvas>
```

Babylon.js does not follow the canvas size by itself. Call `engine.resize()` when it changes; a
`ResizeObserver` on the canvas also covers layout changes that don't resize the window.

## 4. Engine with WebGPU and a WebGL2 fallback

```ts
import type { AbstractEngine } from "@babylonjs/core/Engines/abstractEngine";
import { Engine } from "@babylonjs/core/Engines/engine";
import { WebGPUEngine } from "@babylonjs/core/Engines/webgpuEngine";

export async function createBabylonEngine(canvas: HTMLCanvasElement): Promise<AbstractEngine> {
    if (await WebGPUEngine.IsSupportedAsync) {
        const engine = new WebGPUEngine(canvas, { antialias: true, adaptToDeviceRatio: true });
        await engine.initAsync(); // required before creating a scene
        return engine;
    }
    return new Engine(canvas, true, { adaptToDeviceRatio: true }); // WebGL2
}
```

- `WebGPUEngine.IsSupportedAsync` is a static getter that returns a promise. Don't call it, and
  don't use `WebGPUEngine.IsSupported`, which always returns `false`.
- Import the engines from `Engines/engine` and `Engines/webgpuEngine`. Those modules register the
  engine extensions (textures, alpha blending, render targets). `EngineFactory.CreateAsync` imports
  the side-effect-free engine modules instead, so on its own it skips them.
- `adaptToDeviceRatio: true` renders at the device pixel ratio. On high-DPI screens, cap the cost
  with `engine.setHardwareScalingLevel(...)` (values above 1 render fewer pixels).
- Write custom shaders in WGSL for the WebGPU engine. A GLSL `ShaderMaterial` on WebGPU makes the
  engine download the glslang and twgsl converters from the Babylon.js CDN at runtime. The WebGL2
  fallback still needs GLSL, so a custom shader needs both versions. Built-in materials handle this
  for you.

## 5. The first scene

[assets/main.ts](assets/main.ts) is the complete, runnable version, with a resize observer and a
teardown function.

```ts
import { ArcRotateCamera } from "@babylonjs/core/Cameras/arcRotateCamera";
import { Engine } from "@babylonjs/core/Engines/engine";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { CreateSphere } from "@babylonjs/core/Meshes/Builders/sphereBuilder";
import { Scene } from "@babylonjs/core/scene";

function main(): void {
    const canvas = document.getElementById("renderCanvas") as HTMLCanvasElement;
    const engine = new Engine(canvas, true, { adaptToDeviceRatio: true });
    const scene = new Scene(engine);

    const camera = new ArcRotateCamera("camera", -Math.PI / 2, Math.PI / 2.5, 5, Vector3.Zero(), scene);
    camera.attachControl(canvas, true);
    new HemisphericLight("light", new Vector3(0, 1, 0), scene);

    const sphere = CreateSphere("sphere", { diameter: 2, segments: 32 }, scene);
    const material = new StandardMaterial("red", scene);
    material.diffuseColor = new Color3(0.9, 0.1, 0.1);
    sphere.material = material;

    scene.onBeforeRenderObservable.add(() => {
        sphere.rotation.y += engine.getDeltaTime() * 0.001; // milliseconds since the last frame
    });

    engine.runRenderLoop(() => scene.render());
    window.addEventListener("resize", () => engine.resize());
}

main();
```

- Babylon.js API shape: classes with a name first and the scene last
  (`new HemisphericLight("light", direction, scene)`), and mesh builder functions
  (`CreateBox`, `CreateSphere`, `CreateGround`, one module each under `Meshes/Builders/`).
- Vectors and colors are classes: `new Vector3(x, y, z)`, `new Color3(r, g, b)`,
  `new Color4(r, g, b, a)` for `scene.clearColor`.
- Objects join the scene they're constructed with. There's no separate "add" step.
- Use `engine.getDeltaTime()` in per-frame code so motion doesn't depend on frame rate.

## 6. Load a glTF model

```ts
import { ArcRotateCamera } from "@babylonjs/core/Cameras/arcRotateCamera";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { LoadAssetContainerAsync } from "@babylonjs/core/Loading/sceneLoader";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import type { Scene } from "@babylonjs/core/scene";
import { registerBuiltInLoaders } from "@babylonjs/loaders/dynamic";

registerBuiltInLoaders(); // once, at startup; each loader is downloaded on first use

export async function addModel(scene: Scene, url: string): Promise<void> {
    new HemisphericLight("light", new Vector3(0, 1, 0), scene);
    const container = await LoadAssetContainerAsync(url, scene);
    container.addAllToScene();

    const camera = new ArcRotateCamera("camera", -Math.PI / 2, Math.PI / 2.5, 5, Vector3.Zero(), scene);
    camera.attachControl(true);
    camera.zoomOn(container.meshes); // frame the model
}
```

- `ImportMeshAsync(source, scene)` adds the meshes directly and returns them with their animation
  groups and skeletons. `LoadAssetContainerAsync` loads without adding, so you can add, remove or
  instantiate the content later. `AppendSceneAsync` adds everything to the scene.
- The source can be a URL, a `File` (from an `<input>` or drag-and-drop) or a `data:` string. With a
  `File` or bytes, pass `{ pluginExtension: ".glb" }` when the name doesn't reveal the format.
- These module-level functions replace the deprecated `SceneLoader` class.
- glTF materials are `PBRMaterial`. They look flat with lights only; for reflections add an
  environment (`scene.environmentTexture`), for example a prefiltered `.env` file you host loaded
  with `CubeTexture.CreateFromPrefilteredData` from `@babylonjs/core/Materials/Textures/cubeTexture`.

## 7. Open the Inspector in development

The full Inspector's root entry point exports `ShowInspector(scene, options)`. It returns a token
whose async `dispose()` hides the UI. Load it only behind a compile-time development flag so React,
Fluent UI and the Inspector stay out of production output:

```ts
import type { Scene } from "@babylonjs/core/scene";

declare const __DEV__: boolean;

export async function showInspector(scene: Scene): Promise<() => Promise<void>> {
    if (!__DEV__) {
        return async () => {};
    }

    const { ShowInspector } = await import("@babylonjs/inspector");
    const inspector = ShowInspector(scene, { layoutMode: "overlay" });
    return async () => {
        if (!inspector.isDisposed) {
            await inspector.dispose();
        }
    };
}
```

Keep `@babylonjs/inspector` on the same exact 9.x version as `@babylonjs/core`. The root entry also
attaches Inspector v2 to `scene.debugLayer` for backward compatibility, but prefer `ShowInspector`
for an explicit token and deterministic async cleanup. The `Inspector.Show(scene, options)` class
and `scene.debugLayer.show()` still work but are deprecated compatibility paths.

## 8. Teardown (single-page apps, hot reload, tests)

```ts no-check
resizeObserver.disconnect(); // and remove any window listeners you added
engine.dispose();            // stops the render loop, disposes every scene, releases the context
```

Call `scene.dispose()` alone to drop one scene and keep the engine.

## Where to go next

- `babylonjs-asset-loading`: asset containers, loader options, Draco/KTX2/meshopt decoders,
  environments, splats and export.
- `babylonjs-materials-lighting`: PBR, textures, image-based lighting, lights and shadows.
- `babylonjs-postprocess`: HDR bloom, tone mapping, GlowLayer, HighlightLayer, SelectionOutlineLayer, and SSAO2.
- `babylonjs-shaders-and-compute`: WGSL/GLSL shader materials, material plugins, Node Material, compute.
- `babylonjs-animation`, `babylonjs-physics`, `babylonjs-audio`, `babylonjs-particles` and
  `babylonjs-navigation`: clips/blending, Havok Physics V2, Audio V2, CPU/GPU/Node particles, and
  Recast navmeshes/crowds.
- `babylonjs-performance`: instancing, freezing, LOD, snapshot rendering and measuring.
- `babylonjs-gui`, `babylonjs-xr` and `babylonjs-features-not-in-lite` for UI, WebXR and features Lite lacks.

## Don't

- Don't import from `@babylonjs/core` (the root) or `@babylonjs/core/Legacy/legacy`. Use deep paths.
- Don't use Babylon Lite APIs here (`createEngine`, `createSceneContext`, `addToScene`,
  `registerScene`). The engines don't share objects; never mix them in one scene.
- Don't leave meshes without a material unless `Materials/standardMaterial` is imported; they
  render nothing and pick only by bounding box.
- Don't silence "Property ... does not exist on type 'Scene'" with a cast. Import the module that
  adds the method (see the table in section 2).
- Don't use `WebGPUEngine` without awaiting `initAsync()`, or `IsSupportedAsync` without `await`.
- Don't use `SceneLoader.ImportMesh` or `SceneLoader.Append` in new code; use `ImportMeshAsync`,
  `LoadAssetContainerAsync` or `AppendSceneAsync`.
- Don't statically import `@babylonjs/inspector` in production entry code.
- Don't write `canvas.getContext("webgl2")` or `navigator.gpu.requestAdapter()` yourself. The
  engine owns the canvas.
