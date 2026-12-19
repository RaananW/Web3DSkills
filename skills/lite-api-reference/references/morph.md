# @babylonjs/lite API: morph

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `adoptMeshMorphTargets(mesh: Mesh, morphTargets: MorphTargetData): void` — Replace a mesh's morph targets with a newly-created resource whose initial ownership transfers to the mesh.
- `createMorphTargets(engine: EngineContext, targets: { positions: Float32Array; normals: Float32Array | null; }[], vertexCount: number, morphWeights: number[] | null, names?: readonly string[]): MorphTargetData` — Create morph target GPU data from parsed glTF targets.
- `releaseMorphTargets(morphTargets: MorphTargetData): void` — Release a non-mesh morph-target ownership claim and destroy the resource when it was the last claim.
- `retainMorphTargets(morphTargets: MorphTargetData): void` — Retain a morph-target resource for a non-mesh owner such as a compatibility manager.
- `setMorphTargetWeight(engine: EngineContext, morphTargets: MorphTargetData, index: number, value: number): void` — Update one morph weight without allocating or copying the complete weight vector.
- `setMorphTargetWeights(engine: EngineContext, morphTargets: MorphTargetData, weights: ArrayLike<number>): void` — Update morph target weights on CPU and GPU.
- `shareMeshMorphTargets(mesh: Mesh, morphTargets: MorphTargetData | null): void` — Replace a mesh's morph targets with an existing shared resource, retaining and releasing ownership claims.

## Interfaces

- `interface MorphTargetData` — Morph target GPU data — delta storage buffer + weights storage buffer.

