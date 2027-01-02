# @babylonjs/lite API: mesh

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `addHierarchyInstance(pool: HierarchyInstancePool, matrix: Mat4): number` — Add one logical hierarchy instance and return its slot index.
- `addThinInstance(mesh: Mesh, matrix: Mat4): number` — Add one instance.
- `bakeCurrentTransformIntoVertices(mesh: GaussianSplattingMesh): void` — Bakes the mesh's current world matrix into its splat vertices, then resets the mesh's position, rotation, and scaling to identity so the visual result is unchanged.
- `bakeTransformIntoVertices(mesh: GaussianSplattingMesh, transform: Mat4): void` — Bakes a transform matrix directly into a mesh's splat vertices, rewriting each splat's position, scale, and orientation so the mesh renders identically with an identity transform.
- `clearThinInstanceLodPartner(fullMesh: Mesh): void` — Dissolve a `setThinInstanceLodPartner` pairing: `fullMesh` culling reverts to its single-bucket output and the former partner returns to independent rendering (drawing its own instance count again after the next rendera…
- `computeMaxExtents(meshes: readonly Mesh[], animationGroup?: AnimationGroup | null, engine?: EngineContext | null, animationStep?: number): MeshExtent[]` — Computes the maximum world-space extents of the given meshes, optionally stepping through an animation to capture the full swept volume (node, skeletal, and morph-target animation).
- `createBox(engine: EngineContext, options?: number | BoxOptions): Mesh` — Create a box mesh.
- `createBoxData(options?: number | BoxOptions): BoxData` — Create box CPU data.
- `createCapsule(engine: EngineContext, options?: CapsuleOptions): Mesh` — Create a capsule (cylinder capped by two hemispheres) mesh.
- `createCapsuleData(options?: CapsuleOptions): CapsuleData` — Build capsule geometry data.
- `createCsg2FromMesh(mesh: Mesh, materialSlot?: number): Csg2Solid` — Builds a `Csg2Solid` from a mesh's CPU geometry, baking its world transform.
- `createCsgFromMesh(mesh: Mesh, materialSlot?: number): CsgSolid` — Builds a `CsgSolid` from a mesh's CPU geometry, baking its world transform.
- `createCylinder(engine: EngineContext, options?: CylinderOptions): Mesh` — Create a cylinder (or cone / truncated cone / prism) mesh.
- `createCylinderData(options?: CylinderOptions): CylinderData` — Generate indexed vertex data for a cylinder, cone, truncated cone, or prism using Babylon-compatible defaults.
- `createDashedLines(engine: EngineContext, options: DashedLinesOptions): Mesh` — Build a dashed polyline as an indexed line-list of independent dash segments.
- `createDefaultMeshBlendRadiusDefinitions(): MeshBlendRadiusDefinitions` — Create Babylon-compatible defaults for all four packed radius classes.
- `createDisc(engine: EngineContext, options?: DiscOptions): Mesh` — Create a disc (or ring / pie slice via `arc`).
- `createExtrudeShape(engine: EngineContext, options: ExtrudeShapeOptions): Mesh` — Create an extruded shape (2D shape swept along a path).
- `createGround(engine: EngineContext, options?: GroundOptions): Mesh` — Create a flat ground mesh.
- `createGroundFromHeightMap(engine: EngineContext, url: string, options: GroundOptions): Promise<Mesh>` — Create a ground mesh from a heightmap URL.
- `createHierarchyInstancePool(root: SceneNode, capacity: number): HierarchyInstancePool` — Build a fixed-capacity thin-instance pool from a template hierarchy.
- `createLines(engine: EngineContext, options: LinesOptions): Mesh` — Create one polyline through the line-system implementation.
- `createLineSystem(engine: EngineContext, options: LineSystemOptions): Mesh` — Create a line-system mesh with an unlit line material unless one is supplied.
- `createLineSystemData(options: LineSystemDataOptions): LineSystemData` — Flatten independent polylines into one indexed line-list geometry.
- `createMeshesFromCsg2(engine: EngineContext, solid: Csg2Solid, materials: readonly Material[], name?: string): Mesh[]` — Triangulates a `Csg2Solid` into one mesh per material slot.
- `createMeshFromCsg(engine: EngineContext, solid: CsgSolid, name?: string): Mesh` — Triangulates a `CsgSolid` into a single renderable mesh.
- `createMeshFromCsg2(engine: EngineContext, solid: Csg2Solid, name?: string): Mesh` — Triangulates a `Csg2Solid` into a single renderable mesh.
- `createMeshFromData(engine: EngineContext, name: string, positions: Float32Array, normals: Float32Array, indices: Uint32Array, uvs?: Float32Array, uvs2?: Float32Array, tangents?: Float32Array, colors?: Float32Array): Mesh` — Create a Mesh from raw geometry data + GPU device.
- `createMeshFromStorageBuffer(engine: EngineContext, name: string, options: MeshFromStorageOptions): Mesh` — Create a mesh that draws straight from a GPU storage allocation.
- `createPlane(engine: EngineContext, options?: PlaneOptions): Mesh` — Create a plane (unit quad facing -Z).
- `createPolyhedron(engine: EngineContext, options?: PolyhedronOptions): Mesh` — Create a polyhedron (15 presets).
- `createProceduralGaussianSplattingMesh(scene: SceneContext, name: string, splatCount: number, fragments?: readonly GsShaderFragment[]): GaussianSplattingMesh` — Creates a Gaussian Splatting mesh with `splatCount` placeholder splats and attaches it to the scene's render pipeline.
- `createRibbon(engine: EngineContext, options: RibbonOptions): Mesh` — Create a ribbon from an array of parallel Vec3 paths.
- `createSphere(engine: EngineContext, options?: SphereOptions): Mesh` — Create a sphere mesh.
- `createSphereData(options?: SphereOptions): SphereMeshData` — Generate UV sphere geometry matching Babylon's CreateSphere exactly.
- `createTorus(engine: EngineContext, options?: TorusOptions): Mesh` — Create a torus mesh.
- `createTorusKnot(engine: EngineContext, options?: TorusKnotOptions): Mesh` — Create a torus-knot mesh.
- `createTorusKnotData(opts?: TorusKnotOptions): TorusKnotData` — Builds the CPU vertex data for a torus knot, matching Babylon.js byte-for-byte (same curve math, same Frenet frame, same ComputeNormals, same index winding).
- `createTube(engine: EngineContext, options: TubeOptions): Mesh` — Create a tube (circular cross-section swept along a path).
- `csg2Add(a: Csg2Solid, b: Csg2Solid): Csg2Solid` — Returns the boolean union (`a` ∪ `b`) of two solids as a new solid.
- `csg2Intersect(a: Csg2Solid, b: Csg2Solid): Csg2Solid` — Returns the boolean intersection (`a` ∩ `b`) of two solids as a new solid.
- `csg2Subtract(a: Csg2Solid, b: Csg2Solid): Csg2Solid` — Returns the boolean difference (`a` − `b`) of two solids as a new solid.
- `csgIntersect(a: CsgSolid, b: CsgSolid): CsgSolid` — Returns the boolean intersection (`a` ∩ `b`) of two solids.
- `csgSubtract(a: CsgSolid, b: CsgSolid): CsgSolid` — Returns the boolean difference (`a` − `b`) of two solids.
- `csgUnion(a: CsgSolid, b: CsgSolid): CsgSolid` — Returns the boolean union (`a` ∪ `b`) of two solids.
- `disposeCsg2(solid: Csg2Solid): void` — Frees the WASM memory backing a solid.
- `disposeMeshGpu(mesh: Mesh): void` — Destroy all GPU resources owned by a mesh (vertex buffers, skeleton, morph targets).
- `enableMirroredMeshes(scene: SceneContext): Promise<void>` — Enable triangle-winding reversal for mirrored meshes.
- `enableThinInstanceDynamicDrawCount(mesh: Mesh): void` — Opt a fixed-capacity thin-instance pool into stable indirect draw arguments before its count changes.
- `enableThinInstanceGpuCulling(mesh: Mesh, enabled?: boolean): void` — Enable or disable GPU frustum culling for an existing thin-instanced mesh.
- `enableThinInstanceWorldBounds(mesh: Mesh): void` — Enable exact `worldMatrix × instanceMatrix × localBounds` setup-time bounds for a thin-instance mesh.
- `encodeIdToColor(id: number): [number, number, number]` — CPU helper matching BJS `GaussianSplattingGpuPickingMaterialPlugin.EncodeIdToColor`.
- `flushThinInstances(mesh: Mesh): void` — Mark thin instance data dirty after direct array manipulation.
- `getMeshGeometry(mesh: Mesh): { positions: Float32Array; normals: Float32Array; indices: Uint32Array; uvs?: Float32Array; uvs2?: Float32Array; tangents?: Float32Array; colors?: Float32Array; } | null` — Return caller-owned copies of the CPU geometry retained by a mesh.
- `getMeshIndexedDrawInfo(mesh: Mesh): MeshIndexedDrawInfo` — Report physical index capacity and CPU-known counts without GPU readback.
- `getMeshOpacity(mesh: Mesh): number` — Read the clamped opacity of a Mesh, or 1 when unset.
- `getMeshTriangles(mesh: Mesh): { positions: Float32Array; indices: Uint32Array; } | null` — Return caller-owned copies of a mesh's indexed triangle positions.
- `initializeCsg2Async(): Promise<void>` — Loads the manifold-3d WASM runtime.
- `invalidateRenderBundles(engine: EngineContext): void` — Force cached render + shadow bundles to RE-RECORD on the next frame.
- `isCsg2Ready(): boolean` — Returns whether the manifold-3d runtime has finished loading and CSG2 is usable.
- `packMeshBlendingTag(groupId: number, radiusClass: number): number` — Pack a logical group and radius class into the geometry renderer's one-byte tag.
- `removeHierarchyInstance(pool: HierarchyInstancePool, index: number): void` — Remove one logical hierarchy instance with O(1) swap-remove semantics.
- `removeThinInstance(mesh: Mesh, index: number): void` — Remove instance by index.
- `resizeMeshGeometry(engine: EngineContext, mesh: Mesh, positions: Float32Array, normals: Float32Array, indices: Uint32Array, uvs?: Float32Array, uvs2?: Float32Array, tangents?: Float32Array, colors?: Float32Array): void` — Replace a mesh's GPU geometry IN PLACE with new (possibly larger or smaller) buffers, reusing the same Mesh object so existing references to it (scene entries, shadow-caster lists, materials) stay valid.
- `resizeSharedMeshGeometry(engine: EngineContext, meshes: readonly Mesh[], positions: Float32Array, normals: Float32Array, indices: Uint32Array, uvs?: Float32Array, uvs2?: Float32Array, tangents?: Float32Array, colors?: Float32Array): void` — Replace one shared geometry allocation and keep every mesh in `meshes` sharing the replacement.
- `resolveMeshBlendingTag(mesh: Mesh): number` — Resolve the tag owned by a mesh.
- `setHierarchyInstanceCount(pool: HierarchyInstancePool, count: number): void` — Set the active logical hierarchy instance count without reallocating buffers.
- `setHierarchyInstanceMatrix(pool: HierarchyInstancePool, index: number, matrix: Mat4): void` — Update one logical hierarchy instance's root matrix.
- `setMeshDrawRange(engine: EngineContext, mesh: Mesh, range: MeshDrawRange): void` — Select initialized geometry without uploading or replacing GPU buffers.
- `setMeshIndexedIndirect(mesh: Mesh, buffer: StorageBuffer | null, byteOffset?: number): void` — Borrow the five GPU-authored indexed-indirect words at an aligned byte offset.
- `setMeshOpacity(mesh: Mesh, opacity: number): void` — Set the opacity of one ordinary Standard/PBR mesh without modifying its material.
- `setThinInstanceColor(mesh: Mesh, index: number, r: number, g: number, b: number, a: number): void` — Update ONE instance's RGBA color in place — the color twin of `setThinInstanceMatrix`.
- `setThinInstanceColors(mesh: Mesh, colors: Float32Array): void` — Set per-instance RGBA colors for a thin-instanced mesh.
- `setThinInstanceCount(mesh: Mesh, count: number): void` — Update ONLY the active instance count (and re-upload the [0,count) matrix range), leaving `_capacity` — and therefore the already-allocated GPU buffer — untouched.
- `setThinInstanceCullBoundsPad(mesh: Mesh, pad: number): void` — Set an extra WORLD-SPACE radius added to every instance's GPU-culling sphere.
- `setThinInstanceDrawCount(mesh: Mesh, count: number): void` — Change only the active instance draw count for an established fixed-capacity pool.
- `setThinInstanceLodPartner(fullMesh: Mesh, lodMesh: Mesh, options: ThinInstanceLodPartnerOptions): void` — Pair a GPU-culled thin-instanced mesh with a lower-detail partner: when `fullMesh`'s compute cull runs, in-frustum instances closer than `options.distance` keep drawing through `fullMesh` while farther ones are compacte…
- `setThinInstanceMatrix(mesh: Mesh, index: number, matrix: Mat4): void` — Update one instance's matrix.
- `setThinInstances(mesh: Mesh, matrices: Float32Array | Float64Array, count: number): void` — Set all instances from a pre-built matrix array.
- `unpackMeshBlendingTag(tag: number): MeshBlendingTag` — Decode a validated packed mesh-blending tag.
- `updateDashedLines(engine: EngineContext, mesh: Mesh, options: DashedLinesUpdateOptions): void` — Update dashed-line positions while preserving the mesh's existing dash topology.
- `updateLineSystem(engine: EngineContext, mesh: Mesh, options: LineSystemUpdateOptions): void` — Update line positions and optional colors without changing line/point counts.
- `updateMeshColors(engine: EngineContext, mesh: Mesh, colors: Float32Array, vertexOffset?: number, vertexCount?: number, sourceVertexOffset?: number): void` — Re-upload (part of) a mesh's COLOR buffer — the twin of `updateMeshNormals`/`updateMeshPositions` for dynamically re-generated geometry whose per-vertex colors change (e.g. a procedural mesh whose parts are re-tinted ea…
- `updateMeshGeometry(engine: EngineContext, mesh: Mesh, positions: Float32Array, normals: Float32Array, indices: Uint32Array, uvs?: Float32Array, uvs2?: Float32Array, tangents?: Float32Array, colors?: Float32Array): void` — Replace every attribute + index value of a tightly-packed procedural mesh without replacing its GPU buffers.
- `updateMeshGeometryCapacity(engine: EngineContext, mesh: Mesh, positions: Float32Array, normals: Float32Array, indices: Uint32Array, uvs?: Float32Array, uvs2?: Float32Array, tangents?: Float32Array, colors?: Float32Array, reserveFactor?: number): MeshGeometryCapacityResult` — Update changing triangle-list geometry while retaining grow-only GPU buffer capacity.
  - `updateMeshGeometryCapacity(engine: EngineContext, mesh: Mesh, positions: Float32Array, normals: Float32Array, indices: Uint32Array, uvs: Float32Array | undefined, uvs2: Float32Array | undefined, tangents: Float32Array | undefined, colors: Float32Array | undefined, reserveFactor: number | undefined, ranges?: MeshGeometryUpdateRanges): MeshGeometryCapacityResult`
- `updateMeshNormals(engine: EngineContext, mesh: Mesh, normals: Float32Array, vertexOffset?: number, vertexCount?: number, sourceVertexOffset?: number): void` — Re-upload (part of) a mesh's NORMAL buffer — the twin of `updateMeshPositions` for dynamically re-generated geometry whose per-vertex normals change (e.g. a swept tube re-fitted each rebuild).
- `updateMeshPositions(engine: EngineContext, mesh: Mesh, positions: Float32Array, vertexOffset?: number, vertexCount?: number, sourceVertexOffset?: number): void` — Update a mesh's GPU vertex positions in place (e.g.
- `updateMeshTangents(engine: EngineContext, mesh: Mesh, tangents: Float32Array, vertexOffset?: number, vertexCount?: number, sourceVertexOffset?: number): void` — Re-upload (part of) a mesh's TANGENT buffer — the twin of `updateMeshColors` for dynamically re-generated geometry whose per-vertex tangent (vec4) payload changes each rebuild (e.g. a procedural batch that streams a per…
- `updateMeshUv2(engine: EngineContext, mesh: Mesh, uvs2: Float32Array, vertexOffset?: number, vertexCount?: number, sourceVertexOffset?: number): void` — Re-upload (part of) a mesh's second UV buffer (uv2) — the twin of `updateMeshUvs` for dynamically re-generated geometry whose per-vertex uv2 payload changes each rebuild (e.g. a procedural batch that re-bakes per-vertex…
- `updateMeshUvs(engine: EngineContext, mesh: Mesh, uvs: Float32Array, vertexOffset?: number, vertexCount?: number, sourceVertexOffset?: number): void` — Re-upload (part of) a mesh's UV buffer — the twin of `updateMeshNormals`/`updateMeshColors` for dynamically re-generated geometry whose per-vertex UVs change (e.g. a procedural mesh whose parts carry per-rebuild UV payl…
- `validatePackedMeshBlendingTag(tag: number): number` — Validate and return a packed mesh-blending tag.

## Constants

- `const CAP_ALL` — Cap mode: close both ends of the tube/extrusion.
- `const CAP_END` — Cap mode: close only the end of the tube/extrusion.
- `const CAP_NONE` — Cap mode: no caps on either end of the tube/extrusion.
- `const CAP_START` — Cap mode: close only the start of the tube/extrusion.
- `const gsAlphaBlendedDepthFragment: GsShaderFragment` — Alpha-blended depth variant (BJS `depthRenderer.alphaBlendedDepth = true`).
- `const gsGpuPickingFragment: GsShaderFragment` — Lite port of `GaussianSplattingGpuPickingMaterialPlugin`'s non-compound path: declare a `picking` UBO at `@group(2)
- `const gsLinearDepthFragment: GsShaderFragment` — Force-depth-write variant (BJS `forceDepthWriteTransparentMeshes = true`).

## Enums

- `enum MeshBlendingRadiusClass { Small, Medium, Large, ExtraLarge }` — Radius class encoded in the high two bits of a mesh-blending tag.

## Interfaces

- `interface BoxData` — CreateBox — procedural box mesh matching Babylon.js MeshBuilder.CreateBox()
- `interface BoxOptions` — Options for box dimensions.
- `interface CapsuleData` — Geometry buffers produced by `createCapsuleData`.
- `interface CapsuleOptions` — Options for `createCapsuleData`.
- `interface Csg2Solid` — A manifold-3d backed CSG solid for high-precision boolean mesh operations.
- `interface CsgSolid` — An immutable BSP-based CSG solid (set of polygons) for boolean mesh operations.
- `interface CylinderData` — CreateCylinder — matches Babylon.js MeshBuilder.CreateCylinder default options.
- `interface CylinderOptions` — Options for `createCylinderData`.
- `interface DashedLinesOptions`
- `interface DashedLinesUpdateOptions`
- `interface DiscOptions` — Options for `createDiscData`.
- `interface EngineContext extends SurfaceContext` — Handle to the WebGPU engine — pure state, no attached methods.
- `interface ExtrudeShapeOptions` — Options for `createExtrudeShapeData`: a 2D `shape` swept along a 3D `path`.
- `interface GroundOptions` — Options for `createFlatGroundData` and `createGroundFromHeightMap`.
- `interface GsShaderFragment` — Data-only descriptor of a GS shader plugin.
- `interface HierarchyInstancePool` — A fixed-capacity thin-instance pool for a transform-node hierarchy.
- `interface LinesOptions`
- `interface LineSystemData`
- `interface LineSystemDataOptions`
- `interface LineSystemOptions extends LineSystemDataOptions`
- `interface LineSystemUpdateOptions extends LineSystemDataOptions`
- `interface Mesh extends SceneNode` — A renderable mesh — plain data with transform, material, and GPU geometry.
- `interface MeshBlendingTag` — Decoded mesh-blending tag.
- `interface MeshDrawRange` — Exact indexed draw selection.
- `interface MeshExtent` — World-space axis-aligned extent of a single mesh.
- `interface MeshFromStorageOptions` — Describes a mesh whose vertices are produced on the GPU.
- `interface MeshGeometryCapacityResult`
- `interface MeshGeometryUpdateRanges` — Explicit uploads for an in-capacity update.
- `interface MeshIndexedDrawInfo` — CPU-visible draw information.
- `interface PlaneOptions` — Options for `createPlaneData`.
- `interface PolyhedronOptions` — Options for `createPolyhedronData`.
- `interface RibbonOptions` — Options for `createRibbonData`: a set of parallel paths joined into a strip.
- `interface SphereMeshData` — Procedural UV sphere — matches Babylon MeshBuilder.CreateSphere defaults.
- `interface SphereOptions` — Options for `createSphereData`.
- `interface ThinInstanceLodPartnerOptions` — Options for `setThinInstanceLodPartner`.
- `interface TorusKnotData` — CPU geometry for a torus knot: tightly-packed typed arrays ready for GPU upload.
- `interface TorusKnotOptions` — Options for `createTorusKnotData`.
- `interface TorusOptions` — Options for `createTorusData`.
- `interface TubeOptions` — Options for `createTubeData`: a circular cross-section swept along a path.

## Types

- `type MeshBlendRadiusDefinitions = readonly [MeshBlendRadiusDefinition, MeshBlendRadiusDefinition, MeshBlendRadiusDefinition, MeshBlendRadiusDefinition]` — The four radius definitions indexed by packed radius class.

