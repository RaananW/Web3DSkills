# @babylonjs/lite API: collision

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `loadSplatVoxelCollision(metadataUrl: string, signal?: AbortSignal): Promise<SplatVoxelCollision>` — Load a bounded HTTP(S) .voxel.json/.voxel.bin pair, preserving the URL query on both requests.
- `moveSplatVoxelCamera(collision: SplatVoxelCollision, from: Point, to: Point, radius?: number): Point` — Sweep a box of the given half-extent from a clear starting point, with wall sliding and blocked grid boundaries.
- `parseSplatVoxelCollision(metadata: unknown, buffer: ArrayBuffer): SplatVoxelCollision` — Validate voxel format 1.1 metadata and copy its little-endian binary into owned storage.

## Interfaces

- `interface SplatVoxelCollision` — Validated voxel octree in the dataset's coordinate frame.

