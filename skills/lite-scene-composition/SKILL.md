---
name: lite-scene-composition
description: Compose Babylon Lite scenes with procedural mesh factories, custom geometry, transforms, transform-node hierarchies and parenting, arc-rotate/free/orthographic cameras, visibility, and GPU or ray picking. Use when arranging a scene graph, creating geometry, switching camera projection, selecting meshes from pointer input, or replacing Babylon.js MeshBuilder, TransformNode, camera, visibility, or Scene.pick idioms.
license: Apache-2.0
metadata:
  engine: lite
  babylon-lite: ">=1.43.0 <1.49.0"
  last-verified: "2026-12-09"
---

# Compose Babylon Lite scenes

Follow the create → add → register → start lifecycle from `lite-getting-started`. Create scene
objects as plain data, assign materials to meshes, and add the objects with `addToScene`.

## Choose a procedural mesh factory

Import every factory from the `@babylonjs/lite` package root. Every factory takes the engine first and an
options object second, with no name argument: `createBox(engine, { size: 1 })`, not
`createBox("box", { size: 1 })`.

| Shape | Factory | Common options |
|---|---|---|
| Box | `createBox` | `size`, or `width` / `height` / `depth` |
| Sphere | `createSphere` | `diameter`, axis diameters, `segments` |
| Cylinder, cone, prism | `createCylinder` | `height`, top/bottom diameters, `tessellation`, `subdivisions` |
| Ground | `createGround` | `width`, `height`, `subdivisions`, `uvScale` |
| Plane | `createPlane` | `size`, or `width` / `height` |
| Capsule | `createCapsule` | Check `lite-api-reference` for the exact options |
| Disc or ring | `createDisc` | `radius`, `tessellation`, `arc` |
| Torus / torus knot | `createTorus`, `createTorusKnot` | Check the exact options before use |
| Polyhedron | `createPolyhedron` | `type` selects one of the 15 presets |
| Lines | `createLines`, `createLineSystem`, `createDashedLines` | Points, optional colors, and line options |
| Swept geometry | `createRibbon`, `createTube`, `createExtrudeShape` | Paths and shape-specific options |

Factories return a `Mesh` without a usable material. Assign a PBR, Standard, line, or shader
material before adding the mesh.

## Build custom indexed geometry

Use `createMeshFromData` with tightly packed positions and normals plus `Uint32Array` triangle
indices. Optional UVs contain two floats per vertex; optional tangents and colors contain four.

```ts
import { addToScene, createEngine, createMeshFromData, createPbrMaterial, createSceneContext } from "@babylonjs/lite";

async function main(): Promise<void> {
    const canvas = document.getElementById("renderCanvas") as HTMLCanvasElement;
    const engine = await createEngine(canvas);
    const scene = createSceneContext(engine);

    const triangle = createMeshFromData(
        engine,
        "triangle",
        new Float32Array([-1, 0, 0, 1, 0, 0, 0, 2, 0]),
        new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]),
        new Uint32Array([0, 1, 2]),
    );
    triangle.material = createPbrMaterial({ baseColorFactor: [0.2, 0.7, 1, 1] });
    addToScene(scene, triangle);
}

main().catch(console.error);
```

Use `getMeshGeometry` when caller-owned copies of retained CPU geometry are needed. Use the
`updateMesh*` or `resizeMeshGeometry` APIs for changing geometry; do not replace internal GPU
buffers directly.

## Transform nodes and hierarchies

Every `SceneNode` has observable `position`, `rotationQuaternion`, Euler `rotation`, and `scaling`
values. Mutate them directly or with `.set(...)`.

```ts no-check
mesh.position.set(2, 1, -3);
mesh.rotation.y = Math.PI / 4;
mesh.scaling.set(2, 1, 0.5);
```

Use `createTransformNode(name, px, py, pz, qx, qy, qz, qw, sx, sy, sz)` as a non-rendering
hierarchy root. For a new hierarchy, put children in the root's `children` array, then add only the
root; recursive `addToScene` establishes parent links and adds all descendants.

```ts no-check
const root = createTransformNode("vehicle");
root.children.push(body, leftWheel, rightWheel);
addToScene(scene, root);
```

Use `setParent(child, parent)` for runtime reparenting. It maintains both parents' `children`
arrays and preserves the child's current world transform. Add a freshly loaded container before
reparenting one of its nodes so its parent chain and world matrix are established. Pass `null` to
detach while preserving the world transform.

`cloneTransformNode(root)` deep-clones a hierarchy. Cloned meshes share ref-counted GPU geometry,
while transforms remain independent.

## Choose and configure a camera

- Use `createArcRotateCamera(alpha, beta, radius, target)` for orbit/zoom/pan. Add it to the scene,
  then call `attachControl(camera, canvas, scene)`.
- Use `createFreeCamera(position, target)` for first-person/fly navigation. Add it, then call
  `attachFreeControl(camera, canvas, scene)` or `attachConfigurableFreeControl`.
- Store and call the cleanup function returned by either control attachment. Canvas listeners are
  not removed automatically by `disposeScene`.
- Adding a camera makes it active. Assign `scene.camera` explicitly when selecting among cameras.

Switch either camera to orthographic projection with `enableOrthographicCamera`. The returned
bounds object is live and mutable; change `halfHeight` to zoom. Unspecified left/right extents track
the target aspect ratio.

```ts no-check
const bounds = enableOrthographicCamera(camera, { halfHeight: 4 });
bounds.halfHeight = 2; // zoom in
disableOrthographicCamera(camera); // restore perspective projection
```

## Hide and reveal hierarchies

Call `setMeshVisible(node, false)` (an alias of `setSubtreeVisible`) to update the node and every
descendant and invalidate cached render bundles. Call it again with `true` to reveal the subtree.
Do not assign `node.visible` directly; it is read-only because a plain write would not cascade or
invalidate render state. Visibility does not define CPU ray-picking eligibility; set
`mesh.pickable = false` or use a predicate when a mesh must not be picked.

## Pick meshes

Use a reusable GPU picker for canvas pointer coordinates. `pickAsync` accepts CSS-space coordinates
relative to the canvas, accounts for device pixel ratio and camera viewport, and returns a
`PickingInfo`. Calls on one picker are serialized, so high-frequency hover and click requests can
share it.

```ts
import { createGpuPicker, disposePicker, enableDetailedPicking, pickAsync } from "@babylonjs/lite";
import type { SceneContext } from "@babylonjs/lite";

async function pickAt(scene: SceneContext, x: number, y: number): Promise<void> {
    const picker = createGpuPicker(scene);
    enableDetailedPicking(picker);
    const hit = await pickAsync(picker, x, y, { filter: (mesh) => mesh.pickable !== false });
    if (hit.hit) console.log(hit.pickedMesh, hit.pickedPoint, hit.faceId);
    disposePicker(picker);
}
```

`pickedMesh` is `Mesh | GaussianSplattingMesh | null`. Before passing it to a function that takes a
`Mesh` (for example to change its material), narrow it: `if (hit.pickedMesh && "material" in hit.pickedMesh)`.

Enable detailed picking before calls that need `faceId`, barycentric coordinates, interpolated
normals, or UV helpers. Dispose the picker when its scene or interaction ends.

For synchronous world-space rays, use `pickWithRay(scene, ray)` for bounds-based picking or
`pickWithRayPrecise` for retained CPU triangle geometry. Precise CPU picking skips actively skinned,
morphed, or vertex-animated meshes; use GPU picking for those.

A complete procedural hierarchy with click selection is in [assets/main.ts](assets/main.ts).

## Don't

- Don't use `MeshBuilder`, `TransformNode` constructors, `Vector3`, `scene.pick`, or
  `mesh.setParent`; those are Babylon.js APIs.
- Don't deep-import mesh, scene, camera, or picking modules.
- Don't add both a hierarchy root and each of its descendants; recursive `addToScene` already does it.
- Don't assign `visible` directly; use `setMeshVisible`.
- Don't pass backing-store pixels to `pickAsync`; pass CSS pixels relative to the canvas.
- Don't forget to assign a material before adding a procedural or custom mesh.
