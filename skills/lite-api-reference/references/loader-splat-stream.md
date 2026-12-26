# @babylonjs/lite API: loader-splat-stream

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `attachGaussianSplatStream(scene: SceneContext, stream: GaussianSplatStream): void` — Attaches one stream to one scene.
- `disposeGaussianSplatStream(scene: SceneContext, stream: GaussianSplatStream): void` — Detaches and idempotently disposes a stream and its pending/resident resources.
- `loadGaussianSplatStream(engine: EngineContext, metadataUrl: string, options?: GaussianSplatStreamOptions): Promise<GaussianSplatStream>` — Loads and validates a streamed Gaussian hierarchy, then starts its coarse bootstrap.

## Interfaces

- `interface GaussianSplatStream extends SceneNode`
- `interface GaussianSplatStreamOptions`

