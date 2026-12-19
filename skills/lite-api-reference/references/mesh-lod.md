# @babylonjs/lite API: mesh-lod

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `addMeshLoDToScene(scene: SceneContext, instance: MeshLoDInstance): void` — Register an instance into a scene.
- `createMeshLoDInstance(asset: MeshLoDAsset, material: PbrMaterialProps, options?: MeshLoDInstanceOptions): MeshLoDInstance` — Create a placed instance of an asset using a supported opaque PBR material.
- `disposeMeshLoDAsset(asset: MeshLoDAsset): void` — Dispose an asset: abort outstanding work, invalidate completions, mark scene batches non-drawable, retire the GPU arena/selection buffers after frame safety, release retained CPU bytes, and mark it disposed.
- `getMeshLoDDiagnostics(asset: MeshLoDAsset): MeshLoDDiagnostics` — Return the asset's live, read-only diagnostics object.
- `isMeshLoDError(error: unknown): error is MeshLoDError` — Type guard for `MeshLoDError`.
- `loadMeshLoD(engine: EngineContext, source: MeshLoDSource, options?: MeshLoDLoadOptions): Promise<MeshLoDAsset>` — Load, validate, and prepare a MeshLoD asset.
- `removeMeshLoDFromScene(scene: SceneContext, instance: MeshLoDInstance): void` — Remove an instance from a scene.
- `setMeshLoDCacheBudget(asset: MeshLoDAsset, bytes: number): void` — Set the effective GPU residency budget (bytes).
- `setMeshLoDDebugView(asset: MeshLoDAsset, view: MeshLoDDebugView): void` — Select a diagnostic debug view (or `"none"`).
- `setMeshLoDScreenSpaceError(asset: MeshLoDAsset, pixels: number): void` — Set the target screen-space error (pixels) for an asset.
- `setMeshLoDSelectionMode(asset: MeshLoDAsset, mode: MeshLoDSelectionMode): void` — Choose CPU (reference/diagnostic) or GPU (production) selection.
- `setMeshLoDStreamingPaused(asset: MeshLoDAsset, paused: boolean): void` — Pause or resume fine-page streaming.

## Interfaces

- `interface MeshLoDAsset` — A loaded MeshLoD asset: immutable metadata plus mutable runtime state.
- `interface MeshLoDDiagnostics` — Live, read-only diagnostics snapshot for one asset (updated each frame).
- `interface MeshLoDError extends Error` — A MeshLoD error.
- `interface MeshLoDInstance extends SceneNode` — A placed instance of an asset: plain `SceneNode` state carrying its immutable asset and material.
- `interface MeshLoDInstanceOptions` — Options for `createMeshLoDInstance`.
- `interface MeshLoDLoadOptions` — Options for `loadMeshLoD`.

## Types

- `type MeshLoDDebugView = "none" | "meshlet-id" | "lod-depth" | "selected-group" | "page-residency" | "requested-pages" | "meshlet-cone"`
- `type MeshLoDSelectionMode = "cpu" | "gpu"`
- `type MeshLoDSource = string | ArrayBuffer | Blob` — A loadable MeshLoD source: a URL/path, or the full container bytes.

