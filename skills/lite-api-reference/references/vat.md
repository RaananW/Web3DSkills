# @babylonjs/lite API: vat

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `attachVat(engine: EngineContext, mesh: Mesh, baked: VatBakeResult, clip?: string): VatHandle` — Attach a baked VAT to a mesh: builds the settings UBO, sets `mesh.vat` (reusing the skeleton's joints/weights vertex buffers), and DROPS the live skeleton so it's no longer CPU-updated.
- `bakeVat(engine: EngineContext, mesh: Mesh, groups: AnimationGroup[], opts?: VatBakeOptions): VatBakeResult` — Bake the given animation clips of a skinned mesh into a VAT texture.
- `bakeVatMany(engine: EngineContext, targets: readonly VatBakeTarget[], groups: readonly AnimationGroup[]): VatBakeResult[]` — Bake sibling skinned meshes together.
- `createVatBakeResult(engine: EngineContext, prepared: PreparedVatBakeResult): VatBakeResult` — Upload an offline-prepared VAT payload and reconstruct the result consumed by `attachVat`.
- `createVatBakeResults(engine: EngineContext, prepared: readonly PreparedVatBakeResult[]): VatBakeResult[]` — Upload a batch of offline-prepared VAT payloads.
- `prepareVat(mesh: Mesh, groups: AnimationGroup[], opts?: VatBakeOptions): PreparedVatBakeResult` — Evaluate one skinned mesh into a CPU VAT payload without allocating or uploading a GPU texture.
- `prepareVatMany(targets: readonly VatBakeTarget[], groups: readonly AnimationGroup[]): PreparedVatBakeResult[]` — Evaluate sibling skinned meshes together without allocating or uploading GPU textures.
- `setVatInstanceStorage(engine: EngineContext, mesh: Mesh, buffer: StorageBuffer | null): void` — Publish the authoritative dual-clip instance params used by a custom VAT material.
- `setVatTime(engine: EngineContext, mesh: Mesh, seconds: number): void` — Set the absolute VAT clock shared by a custom material and derived mesh passes.

## Interfaces

- `interface PreparedVatBakeResult` — CPU data for a VAT baked outside the current runtime.
- `interface VatBakeOptions` — Optional extras to capture while baking (nothing is captured unless requested).
- `interface VatBakeResult` — Result of baking — the GPU texture plus a per-clip row map for choosing playback params.
- `interface VatBakeTarget extends VatBakeOptions` — One mesh in a batched VAT bake, with optional per-mesh capture extras.
- `interface VatHandle` — Runtime VAT playback handle for one mesh (the analogue of BJS BakedVertexAnimationManager + the per-mesh settings).

