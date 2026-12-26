---
name: lite-csg
description: Combine meshes with constructive solid geometry (CSG) in Babylon Lite - boolean subtract, intersect and union with the robust Manifold-based CSG2 (lazy WASM initialization, material slots, disposal) or the synchronous BSP CSG, plus choosing between them, preparing inputs, materials and normals on results, bundle size and performance. Use when carving holes, cutting one mesh with another, merging solids into one mesh, making rounded or hollow shapes procedurally, building simple level or CAD-like geometry, or porting Babylon.js CSG or CSG2 code to Lite.
license: Apache-2.0
metadata:
  engine: lite
  babylon-lite: ">=1.43.0 <1.49.0"
  last-verified: "2026-12-09"
---

# Constructive solid geometry in Babylon Lite

Lite has two CSG implementations. Both read a mesh's retained CPU geometry, bake its current world
transform into a solid, run boolean operations, and create a new mesh. They aren't classes:
Babylon.js `CSG.FromMesh` and `CSG2` methods map to standalone functions.

| | CSG2 (Manifold) | CSG (BSP) |
|---|---|---|
| Create solid | `createCsg2FromMesh(mesh, slot?)` | `createCsgFromMesh(mesh)` |
| Subtract / intersect / union | `csg2Subtract`, `csg2Intersect`, `csg2Add` | `csgSubtract`, `csgIntersect`, `csgUnion` |
| To mesh | `createMeshFromCsg2(engine, solid, name?)` or `createMeshesFromCsg2(engine, solid, materials, name?)` | `createMeshFromCsg(engine, solid, name?)` |
| Setup | `await initializeCsg2Async()` once; `isCsg2Ready()` | none |
| Cleanup | `disposeCsg2(solid)` for every solid | garbage collected |

## Choose an implementation

Use **CSG2** by default. Manifold produces watertight results and handles dense or coplanar
inputs well. It keeps material slots, so each source can keep its own material.

- Its runtime (manifold-3d with its WASM embedded as base64) is a lazily imported chunk of about
  1.5 MB inside `@babylonjs/lite`. It loads on the first `initializeCsg2Async` call, and apps that
  never call it don't download it. No WASM file or CDN needs hosting.
- The WASM is fetched from a `data:` URL. A strict Content Security Policy must allow `data:` in
  `connect-src` and `'wasm-unsafe-eval'` in `script-src`.
- Inputs must be closed, manifold solids. An open mesh such as a plane, or a mesh with holes, fails
  with `Error while creating CSG2 from mesh "<name>"` (cause: `Not manifold`). Lite's box, sphere
  and cylinder factories are closed.
- It runs in the browser build only; `initializeCsg2Async` fails in Node.

Use **CSG** (BSP) for small inputs when the operation must be synchronous or you want no WASM
download. It splits polygons along the other solid's planes, so output size and run time grow
quickly with input density. It returns one mesh, so assign one material to the result.
Its BSP tree is built recursively, so dense inputs overflow the JavaScript call stack: intersecting a
2-unit box with a 48-segment sphere throws `RangeError: Maximum call stack size exceeded` in Chrome,
while 32 segments works. Use CSG2 for anything denser.

## CSG2: box minus sphere with two materials

[assets/main.ts](assets/main.ts) is a complete page with this CSG2 cut beside a BSP intersection.

```ts
import {
    createBox,
    createCsg2FromMesh,
    createMeshesFromCsg2,
    createSphere,
    csg2Subtract,
    disposeCsg2,
    initializeCsg2Async,
    type EngineContext,
    type Material,
} from "@babylonjs/lite";

export async function carve(engine: EngineContext, body: Material, cutSurface: Material) {
    await initializeCsg2Async(); // once per app; later calls resolve immediately

    const box = createBox(engine, { size: 2 });
    const sphere = createSphere(engine, { diameter: 2.6, segments: 48 });
    sphere.position.y = 0.4; // transforms are baked when the solid is created

    const boxSolid = createCsg2FromMesh(box, 0); // material slot 0
    const sphereSolid = createCsg2FromMesh(sphere, 1); // material slot 1
    const result = csg2Subtract(boxSolid, sphereSolid);
    try {
        // One mesh per slot present in the result, named "carved_sub0", "carved_sub1".
        return createMeshesFromCsg2(engine, result, [body, cutSurface], "carved");
    } finally {
        [boxSolid, sphereSolid, result].forEach(disposeCsg2);
    }
}
```

Add the returned meshes with `addToScene`. They aren't added for you, and neither are the sources.

## Results, materials and normals

- Result vertices are in world space and the result's own transform is identity. Move the result
  with its `position`, not by moving the sources afterwards.
- Positions, normals and UVs come from the sources and are interpolated across cut edges. CSG2
  results give every triangle its own three vertices, so they shade faceted where sources were flat.
- `createMeshFromCsg2` and `createMeshFromCsg` return a mesh with no material. Set
  `mesh.material` before adding it.
- `createMeshesFromCsg2` needs a material for every slot index present in the result. It sorts the
  meshes by slot, but a slot that contributes no triangles is skipped, so find meshes by their
  `_sub<slot>` name suffix rather than by array position. Slots are integers from 0 to 65535.
- **CSG2 subtraction keeps the cutter's original normals**, so the carved surface shades inside
  out. Flip that slot's normals with `getMeshGeometry` and `updateMeshGeometry` (see
  `flipNormals` in the asset). The BSP CSG flips them for you, and union and intersection don't
  need the fix.
- An empty CSG2 result, for example the intersection of solids that don't touch, makes
  `createMeshFromCsg2` throw `#639` ("Manifold has 0 vertices"); `createMeshesFromCsg2` returns an
  empty array. By contrast, BSP `createMeshFromCsg` returns a zero-vertex mesh without throwing,
  and drawing it logs a WebGPU `"index count of 0"` warning—check
  `(getMeshGeometry(mesh)?.positions.length ?? 0) === 0` and call `disposeMeshGpu(mesh)` instead
  of adding an empty BSP result to the scene.

## Prepare and clean up inputs

- Sources need retained CPU positions, normals and indices. Lite's mesh factories and the glTF
  loader keep them. Otherwise CSG throws `#627`-`#629` (BSP) or `#633`-`#635` (CSG2).
- Sources don't need to be in the scene. If you only built them for CSG, release their GPU buffers
  with `disposeMeshGpu(mesh)` after creating the solids. A disposed mesh can't be added later.
- If a source has a parent, its full world transform is baked in.
- Call `disposeCsg2` on every CSG2 solid, including intermediate results, once you no longer need
  it. A disposed solid throws `#632` when used. Use `try/finally` so a failed operation doesn't leak
  WASM memory.

## Performance

- Do CSG once at load or in response to an edit, never every frame. Each call rebuilds the solids
  and allocates a new GPU mesh.
- Reuse a solid for several operations instead of recreating it from the mesh.
- Keep sphere and cylinder segment counts modest: both implementations scale with triangle count,
  and the BSP CSG scales much worse.
- For an interactive edit, remove the previous result with `removeFromScene(scene, prev)` before
  adding the new mesh (`removeFromScene` automatically disposes a mesh's GPU resources when removed
  from its last scene; do not add a removed mesh back). If the replaced mesh casts shadows, call
  `setShadowTaskCasterMeshes` again with the updated caster list.

## Don't

- Don't call CSG2 functions before `initializeCsg2Async()` resolves; they throw `#631`.
- Don't use Babylon.js `CSG`, `CSG2`, `InitializeCSG2Async` or `MeshBuilder` in a Lite scene.
- Don't import `manifold-3d` or host `manifold.wasm` yourself; Lite bundles the runtime.
- Don't feed open meshes (planes, single-sided shells) to CSG2.
- Don't forget `disposeCsg2`; Manifold memory isn't garbage collected.
- Don't index `createMeshesFromCsg2` results by slot number; match the `_sub<slot>` suffix.
- Don't expect CSG2 to run in a Node or null-engine test.
- Don't feed dense meshes (for example spheres above ~32 segments) to the BSP CSG; use CSG2.
