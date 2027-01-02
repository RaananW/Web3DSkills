# @babylonjs/lite API: render

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `createLinearDepthMaterial(options?: LinearDepthMaterialOptions): ShaderMaterial` — Create a linear-depth ShaderMaterial that writes `(d, d, d, 1)` per fragment.
- `getAlphaToCoverage<T extends AlphaToCoverageTarget>(target: SupportedAlphaToCoverageTarget<T>): boolean` — Return whether alpha-to-coverage was requested for a pipeline-owning target.
- `setAlphaToCoverage<T extends AlphaToCoverageTarget>(target: SupportedAlphaToCoverageTarget<T>, enabled: boolean): void` — Enable or disable alpha-to-coverage for one pipeline-owning target.

## Interfaces

- `interface LinearDepthMaterialOptions` — Options for `createLinearDepthMaterial()`.

## Types

- `type AlphaToCoverageTarget = StandardMaterialProps | PbrMaterialProps | ShaderMaterial | TextRenderable | Sprite2DLayer | BillboardSpriteSystem` — A public object that owns or selects an immutable WebGPU render pipeline.

