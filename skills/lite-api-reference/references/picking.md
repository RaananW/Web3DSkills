# @babylonjs/lite API: picking

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `computeDeformedPositionToRef(mesh: Mesh, vertexIndex: number, out: Vec3): boolean` — Writes the deformed MESH-LOCAL position of a single vertex into `out`, applying the mesh's active morph targets and skeletal skinning for the current frame.
- `createGpuPicker(scene: SceneContext): GpuPicker` — Create a GPU picker bound to the given scene.
- `createPickingRay(x: number, y: number, vpMatrix: Mat4, width: number, height: number): Ray | null` — Create a picking ray from screen coordinates.
- `disposePicker(picker: GpuPicker): void` — Dispose GPU resources owned by this picker.
- `enableDetailedPicking(picker: GpuPicker): void` — Enable detailed results for subsequent `pickAsync` calls on `picker`.
- `getPickedNormal(info: PickingInfo, useWorldCoordinates?: boolean): [number, number, number] | null` — Get the interpolated normal at the picked point.
- `getPickedUV(info: PickingInfo): [number, number] | null` — Get the interpolated UV coordinates at the picked point.
- `pickAsync(picker: GpuPicker, x: number, y: number, options?: PickOptions): Promise<PickingInfo>` — Pick the mesh at CSS-space canvas coordinates, matching Babylon.js Scene.pick.
- `pickMeshesWithRay(meshes: Iterable<Mesh>, ray: Ray, options?: RayPickOptions): PickingInfo` — Cast a ray against an explicit mesh collection instead of a scene's registered mesh list.
- `pickMeshesWithRayPrecise(meshes: Iterable<Mesh>, ray: Ray, options?: PreciseRayPickOptions): PickingInfo` — Triangle-precise synchronous ray pick over an explicit mesh collection.
- `pickWithRay(scene: SceneContext, ray: Ray, options?: RayPickOptions): PickingInfo` — Cast a ray through the scene and return the nearest picked mesh (CPU, synchronous).
- `pickWithRayPrecise(scene: SceneContext, ray: Ray, options?: PreciseRayPickOptions): PickingInfo` — Triangle-precise synchronous ray pick over a scene's meshes.

## Interfaces

- `interface GpuPicker` — GPU-based picker — pure state.
- `interface PickingInfo` — Result of a GPU pick operation.
- `interface PickOptions` — Options for `pickAsync`.
- `interface PreciseRayPickOptions` — Options for the opt-in triangle-precise synchronous picker.
- `interface Ray` — A ray defined by origin, direction, and length.
- `interface RayPickOptions` — Options for `pickWithRay`.

