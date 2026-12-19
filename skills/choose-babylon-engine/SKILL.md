---
name: choose-babylon-engine
description: Decide between Babylon Lite (@babylonjs/lite, WebGPU-only, tiny bundles) and Babylon.js (@babylonjs/core, WebGL and WebGPU, broadest features) for a web 3D or GPU project, using the features the project needs and the API that is actually installed. Use when starting a new 3D/WebGPU project, when a requested feature might be missing in Babylon Lite, when WebGL or older-browser support comes up, or when asked whether to migrate between Babylon.js and Babylon Lite.
license: Apache-2.0
metadata:
  engine: both
  babylon-lite: ">=1.43.0 <1.49.0"
  babylonjs: ">=9.0.0 <10.0.0"
  last-verified: "2026-12-19"
---

# Choose Babylon Lite or Babylon.js

Babylon Lite is the default. Switch to Babylon.js only for a concrete reason found in the steps below.
Both engines produce the same pixels for the same scene, and assets (glTF, `.env`, textures) work
in both, so the choice is low-risk.

## Decision steps

Work through these in order. Stop at the first step that decides.

1. **Is an engine already in the project?** Read `package.json`.
   - `@babylonjs/lite` → stay on Lite.
   - `@babylonjs/core` → stay on Babylon.js unless the user asks to migrate. Migrating only pays off
     when bundle size or frame time matters and every feature passes step 3.
   - Another engine (three.js, PlayCanvas, ...) → don't add Babylon next to it. Ask the user.
2. **Must it run without WebGPU?** Lite is WebGPU-only and will never fall back to WebGL. If users
   need WebGL (older Safari or Firefox, some in-app webviews, blocklisted GPUs), use Babylon.js with
   the `babylonjs-getting-started` skill, which uses WebGPU where available and WebGL2 otherwise. If
   showing an "unsupported browser" message is acceptable instead, stay on Lite.
3. **Does Lite have every required feature?** List the features the project needs, then check each one:
   1. Look it up in [references/lite-feature-status.md](references/lite-feature-status.md). This table
      is generated from the exports of the pinned `@babylonjs/lite` version.
   2. If a feature says "No Lite API found" or isn't listed, search the `lite-api-reference` skill (or
      the installed `node_modules/@babylonjs/lite/index.d.ts`) for related names before concluding
      that it's missing. Lite adds features quickly.
   3. A feature is truly missing only when no export covers it. Then either use Babylon.js, or keep
      Lite and build that one piece another way (for example HTML/CSS overlays instead of
      `@babylonjs/gui`). Pick the option the user prefers.
4. **Otherwise, use Lite.** It fits most when bundle size, startup time, frame time or memory matter,
   or when the app is new and targets modern browsers.

Tell the user which engine you picked and the step that decided it. Mention the trade-off that
applies:

- Lite's API is young and can change between minor versions, so pin the exact version.
- Babylon.js downloads much more code for the same scene.

## Things that don't change the decision

- **Custom shaders**: Lite supports WGSL `ShaderMaterial`, material plugins, Node Materials and
  compute. GLSL-only shader code is a reason to port the shader to WGSL, not to switch engines.
- **Coordinate system**: Lite is left-handed by default. Right-handed output is a bundler condition
  (`babylon-lite-rh`), not a reason to use Babylon.js.
- **Server-side or CI simulation**: both have a headless engine (`createNullEngine` in Lite).

## Don't

- Don't put Lite and Babylon.js objects in one scene. The engines don't share objects.
- Don't decide from memory or from the feature tables in older docs. They lag behind the package;
  for example, they listed WebXR, SSAO and particles as missing after Lite had shipped them.
- Don't treat "Babylon.js has a class for it" as proof that Lite lacks it. Lite uses different names,
  such as `createGlowPostProcessTask` instead of `GlowLayer`.
