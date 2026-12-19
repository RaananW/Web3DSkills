---
name: lite-api-reference
description: Exact public API of Babylon Lite (@babylonjs/lite) - every exported function, interface, type, enum and constant with signatures, grouped by module. Use when you need to confirm that a Babylon Lite function or option exists, look up its parameters, find the Lite equivalent of a Babylon.js API, or check what a module (camera, material, compute, physics, xr, ...) provides before writing Lite code.
license: Apache-2.0
metadata:
  engine: lite
  babylon-lite: ">=1.48.0 <1.49.0"
  range-policy: "pinned"
  last-verified: "2026-12-19"
---

# Babylon Lite API reference

Babylon Lite has no classes. Everything is a plain data object plus standalone, tree-shakable functions,
all imported from the single entry point `@babylonjs/lite`. Its API is not the Babylon.js API, and
names you remember from Babylon.js are often wrong in Lite.

## The calls agents get wrong most

These shapes differ from Babylon.js and are worth knowing before you search:

```ts
import {
    addToScene,
    createArcRotateCamera,
    createBox,
    createEngine,
    createHemisphericLight,
    createPbrMaterial,
    createSceneContext,
    setPbrEmissive,
} from "@babylonjs/lite";

async function main(): Promise<void> {
    const engine = await createEngine(document.getElementById("renderCanvas") as HTMLCanvasElement);
    const scene = createSceneContext(engine);
    // Mesh factories: engine first, options second, no name argument.
    const box = createBox(engine, { size: 1 });
    // Materials are plain objects; emissive color has its own setter.
    box.material = createPbrMaterial({ baseColorFactor: [1, 0.5, 0.2, 1] });
    setPbrEmissive(box.material, [0.2, 0.1, 0]);
    addToScene(scene, box);
    // Camera targets are Vec3 objects; light directions and colors are tuples.
    addToScene(scene, createArcRotateCamera(-Math.PI / 2, 1.2, 5, { x: 0, y: 0, z: 0 }));
    addToScene(scene, createHemisphericLight([0, 1, 0], 1));
}

main().catch(console.error);
```

## How to look something up

1. Open [references/index.md](references/index.md) to find the module (category) that owns the topic.
   Categories follow Lite's source folders: `engine`, `scene`, `camera`, `light`, `mesh`, `material`,
   `loader-gltf`, `compute`, `effect`, `frame-graph`, `physics`, `xr`, and so on.
2. Open that category file, for example [references/camera.md](references/camera.md). Each entry shows
   the exact signature and the first sentence of its documentation. Overloads are listed under the
   first signature.
3. Interfaces and types appear in the category of the functions that use them. Types not used by any
   function are in [references/types.md](references/types.md).
4. Searching is usually faster than reading: search the `references/` folder for a word such as
   `Shadow`, `Thin`, `Xr` or `Compute`.

## Rules

- Treat these files as the source of truth for the version below. If a name isn't listed here, it is
  not public API. Don't call it, and don't guess a similar name.
- When the project has a different `@babylonjs/lite` version installed, its
  `node_modules/@babylonjs/lite/index.d.ts` wins over these files. Search it the same way.
- Import only from `"@babylonjs/lite"`. Never deep-import from `@babylonjs/lite/lib/...`.
- Entries marked **Deprecated** still work but have a replacement. Read the full doc comment in
  `index.d.ts` before using them.
- Functions named `enable*` (for example `enableMaterialPlugins`, `enableErrorDecoding`) are opt-in
  features. They pull a module into the bundle only when called. Call them once, before
  `registerScene`, unless their documentation says otherwise.
- Factory functions return plain objects, so set properties directly
  (`material.roughnessFactor = 0.4`). Use the dedicated function when one exists (for example
  `setMeshVisible`), because it also updates caches.

## Version

The reference files are generated from the `@babylonjs/lite` version named at the top of
[references/index.md](references/index.md). They are regenerated whenever that version changes, so
don't edit them by hand.
