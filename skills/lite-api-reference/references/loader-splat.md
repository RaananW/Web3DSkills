# @babylonjs/lite API: loader-splat

<!-- Generated from @babylonjs/lite@1.48.0 by tools/gen-api-index.ts. Do not edit. -->

## Functions

- `loadSOG(scene: SceneContext, url: string): Promise<GaussianSplattingMesh>` — Fetch + parse a `.sog` archive and attach the resulting splat cloud to `scene`.
- `loadSplat(scene: SceneContext, url: string, fragments?: readonly GsShaderFragment[]): Promise<GaussianSplattingMesh>` — Fetch + parse a Gaussian-splat asset and attach it to `scene`.
- `loadSPZ(scene: SceneContext, url: string): Promise<GaussianSplattingMesh>` — Fetch + parse a `.spz` asset and attach the splat cloud to `scene`.

## Interfaces

- `interface GaussianSplattingMesh extends SceneNode` — Public Gaussian-splatting mesh handle.

