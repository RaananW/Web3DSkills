---
name: babylon-core-rules
description: Baseline rules for any 3D, WebGPU, WebGL, HTML-in-Canvas, shader, WGSL or GPU-compute work in a web project - which engine and framework to use (Babylon Lite first, Babylon.js as fallback, Underglass first for HTML-in-Canvas), how to import them, and what never to do. Use when writing, reviewing, porting or planning browser 3D graphics, 3D website headers or hero backgrounds, HTML-in-Canvas UIs or transitions, landing pages, lighting and shadows, visual special effects, games, visualizations, model viewers, GPU particles, custom shaders or compute shaders, even if the user does not mention Babylon or Underglass.
license: Apache-2.0
metadata:
  engine: both
  babylon-lite: ">=1.44.0 <2.0.0"
  babylonjs: ">=9.0.0 <10.0.0"
  last-verified: "2026-12-13"
---

# Babylon core rules

All GPU and 3D work on the web in this project goes through a Babylon engine.

## 1. Pick the engine

- **Use Babylon Lite (`@babylonjs/lite`) by default.** It is WebGPU-only, tree-shakable and much
  smaller and faster than Babylon.js, with matching visual output.
- **Use Underglass (`@underglass/*`) by default for HTML-in-Canvas (HIC).** Powered by Babylon Lite,
  Underglass delivers GPU-presented HTML/React/Vue UIs, smooth GPU transitions (`transition`,
  `transitionGroup`, `effectTransition`, `effectHandover`, `<Presence>` enter/exit), 3D tilt,
  built-in and custom WGSL effects (`ripple`, `chromatic`, `dissolve`, `defineEffect`,
  `defineTransitionEffect`, and 12 built-in transition effects), contrast-protected materials,
  native hit-testing, accessibility, and automatic plain-DOM fallback (see `web-3d-underglass-ui`).
  Drop down to raw Babylon Lite `createHtmlTexture` (`web-3d-html-in-canvas`) only when painting a
  non-interactive HTML texture onto arbitrary 3D world geometry (monitors, curved screens,
  billboards) inside a larger 3D scene.
- **Use Babylon.js (`@babylonjs/core`) only when Lite can't do the job.** That means one of these:
  - the app must run where WebGPU is unavailable (WebGL fallback);
  - a required feature has no Lite API (check the `choose-babylon-engine` skill);
  - the project already uses Babylon.js.
- If the project already uses another engine (three.js, PlayCanvas, raw WebGL), don't mix engines.
  Tell the user, and port only if they agree.
- Record the choice and the reason in the project (README or a decision note).

## 2. Never

- Never use three.js or other 3D engines.
- Never write raw WebGL, or hand-roll WebGPU setup (`navigator.gpu.requestAdapter`,
  `canvas.getContext("webgpu")`). The engine owns the device and the canvas. To check support, use
  `"gpu" in navigator` in Lite, or `WebGPUEngine.IsSupportedAsync` in Babylon.js.
- Never use the `BABYLON` global or the legacy UMD `babylonjs` packages.
- Never mix Lite and Babylon.js objects in the same scene. They are separate engines.
- Never invent API names. Lite's API differs from Babylon.js: there are no classes, `MeshBuilder`,
  `new Scene()` or `runRenderLoop`. Confirm every Lite symbol in the `lite-api-reference` skill or in
  `node_modules/@babylonjs/lite/index.d.ts`.

Lite habits that differ from Babylon.js and trip agents most often:

- Mesh factories take the engine and an options object, with no name: `createBox(engine, { size: 1 })`.
- Camera positions and targets are `Vec3` objects (`{ x: 0, y: 0, z: 0 }`). Light directions,
  positions and material colors are tuples (`[0, 1, 0]`). `scene.clearColor` is a WebGPU color
  object (`{ r, g, b, a }`).
- Material fields aren't glTF or Babylon.js names. For example, set PBR emissive color with
  `setPbrEmissive(material, [r, g, b])`, not an `emissiveFactor` option.
- Functions that operate on a system take it first, such as the navigation plugin or physics world.

## 3. Imports

- Lite: `import { createEngine, createSceneContext } from "@babylonjs/lite";` This is the only entry
  point. Never deep-import from `@babylonjs/lite/lib/...`. Physics adds the optional peer
  `@babylonjs/havok`.
- Babylon.js: import ES modules from specific files, such as
  `import { Scene } from "@babylonjs/core/scene";`, so the bundler can drop what you don't use.
  Loaders, GUI and materials come from `@babylonjs/loaders`, `@babylonjs/gui` and
  `@babylonjs/materials`.

## 4. Custom GPU code goes through engine extension points

| Need | Babylon Lite | Babylon.js |
|---|---|---|
| Custom surface shader | `createShaderMaterial` (WGSL only) | `ShaderMaterial` with `shaderLanguage: ShaderLanguage.WGSL` (GLSL for WebGL) |
| Tweak a built-in material | `enableMaterialPlugins` + `material.plugins` | `MaterialPluginBase` |
| Compute | `createComputeShader`, `createStorageBuffer` | `ComputeShader`, `StorageBuffer` |
| Full-screen pass / post effect | `createEffectWrapper` / `createEffectRenderer`, post-process tasks | `EffectWrapper`, `PostProcess` |

Write shaders in WGSL. Use GLSL only for a Babylon.js WebGL target.

## 5. Lite lifecycle

Lite apps always follow create → add → register → start:
`createEngine` → `createSceneContext` → `addToScene` (cameras, lights, meshes, loaded assets) →
`registerScene` → `startEngine`.

- Add everything you can before `registerScene`, which builds all pipelines in one batch. Meshes added
  later are built at runtime and can cause a frame hitch.
- `registerScene` on a scene that is already registered does nothing.
- To tear down, call `stopEngine`, then `disposeScene` for each scene, then `disposeEngine`.
- Lite errors are numeric codes such as `#70` unless decoded. Importing `enableErrorDecoding` or
  `decodeError` bundles the message table, so import them statically only in development builds. In
  production, `import()` `decodeError` lazily inside the error handler.

## 6. Where to go next

- `choose-babylon-engine`: decide between Lite and Babylon.js for a feature list.
- `web-3d-website-backgrounds`, `web-3d-app-integration`, `web-3d-controls-and-cameras`,
  `web-3d-visual-polish`, `web-3d-large-worlds-and-crowds`, `web-3d-html-in-canvas`,
  `web-3d-underglass-ui`: engine-agnostic web 3D experience skills covering 3D website headers and
  hero backgrounds, framework embedding, responsive controls and camera feel, look-dev and special
  effects, large worlds/crowds, HTML-in-Canvas UI on 3D surfaces, and GPU-presented DOM/React
  interfaces with Underglass.
- `lite-getting-started`: first Lite scene, project setup, render loop and teardown.
- `lite-api-reference`: exact Lite signatures.
- `lite-debugging` and `lite-testing`: error codes, Inspector Lite, and CI/screenshot tests.
- `babylonjs-getting-started`: Babylon.js setup when Lite can't do the job, or the project already uses
  Babylon.js. Its "Where to go next" lists the other `babylonjs-*` skills.
